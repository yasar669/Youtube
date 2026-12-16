# YuzIzle: measures a portrait with a transparent background (KonuAyir's output) for the line-drawn character (shared
# tool, Rule 9). Writes JSON (pixels, origin top left) that Remotion reads (Kimlik/KarakterYasar.ts,
# Ortak/CizgiKarakter.tsx, Ortak/IzlemeGorunumu.tsx, Ortak/YuzDetaylari.ts):
#   genislik, yukseklik  the picture's size
#   yuz                  the face box {x, y, w, h} ({} when no face is found)
#   noktalar             face landmarks: face contour, eyes, brows, nose, lips, pupils, with Vision's region names and
#                        point counts (Ortak/VisionModels.py LANDMARK_REGIONS)
#   konturlar            outlines of the whole subject (siluet), the skin of face, ears and neck (ten) and the dark parts,
#                        hair and headphones (koyu)
# A port of YuzIzle.swift. The masks and outlines are numpy and give the Swift tool's numbers on every system; the face
# comes from Ortak/VisionModels.py (VISION_BACKEND=apple or open):
#   apple  (the default on a Mac) Vision gets the picture as the Swift tool gave it, so the JSON is the Swift tool's,
#          byte for byte
#   open   MediaPipe face-mesh points in Vision's regions and order, and the YuNet face box (shaped like Vision's);
#          close to apple, not equal (other models)
# The outline steps rebuild Vision's contour request (VNDetectContoursRequest) and its polygonApproximation exactly:
# marching squares on the cleaned mask with diagonal foreground pixels joined, started on the right edge of the
# component's last pixel in reading order, then Ramer-Douglas-Peucker in float32 on width-normalised coordinates.
# Usage (repo root): python -I Araclar/YuzIzle.py <portre.png> <cikti.json> [ten_cr_esigi=140] [koyu_esigi=0.2]
#   ten_cr_esigi  lowest Cr (YCbCr, 0-255) counted as skin; lower it when the face outline misses pale skin
#   koyu_esigi    highest luminance (0-1) counted as dark hair
# Needs numpy and Pillow; the face needs the packages of the VisionModels backend in use.
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent / 'Ortak'))
import VisionModels  # noqa: E402

F32, F64 = np.float32, np.float64
EPSILON = F32(0.0015)  # polygonApproximation(epsilon:), in width-normalised units
CLEAN_RADIUS = {'siluet': 4, 'ten': 9, 'koyu': 7}


def fail(message, code=1):
    sys.stderr.write(message + '\n')
    raise SystemExit(code)


def swift_double(text, default):
    """Swift's Double(text) ?? default: decimal, hexadecimal, inf or nan; no spaces or underscores."""
    if re.fullmatch(r'[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?|[+-]?(inf|infinity|nan)', text, re.IGNORECASE | re.ASCII):
        return float(text)
    if re.fullmatch(r'[+-]?0[xX]([0-9a-fA-F]+\.?[0-9a-fA-F]*|\.[0-9a-fA-F]+)([pP][+-]?\d+)?', text, re.ASCII):
        return float.fromhex(text)
    return default


# ---------- picture ----------

def read_picture(path):
    """Straight RGBA as stored (no EXIF rotation; the Swift tool's CGImageSource did not apply it either) and the
    premultiplied sRGB pixels Core Graphics drew from it (8 bits, rounded to nearest), plus whether it has alpha."""
    try:
        im = Image.open(path)
    except OSError:
        fail('Resim okunamadi')
    with im:
        has_alpha = im.mode in ('RGBA', 'LA', 'PA') or 'transparency' in im.info
        profile = im.info.get('icc_profile')
        rgba = im.convert('RGBA')
        if profile:
            rgba = to_srgb(rgba, profile)
        rgba = np.asarray(rgba).copy()
    alpha = rgba[..., 3:4].astype(np.uint32)
    premultiplied = rgba.copy()
    premultiplied[..., :3] = ((rgba[..., :3].astype(np.uint32) * alpha + 127) // 255).astype(np.uint8)
    return rgba, premultiplied, has_alpha


def to_srgb(rgba, profile):
    """Colour-manage a picture with an embedded profile other than sRGB into sRGB, as drawing into the sRGB context did."""
    try:
        import io
        from PIL import ImageCms
        source = ImageCms.ImageCmsProfile(io.BytesIO(profile))
        if 'sRGB' in ImageCms.getProfileDescription(source):
            return rgba
        rgb = ImageCms.profileToProfile(rgba.convert('RGB'), source, ImageCms.createProfile('sRGB'), outputMode='RGB')
    except Exception:  # no LittleCMS or a broken profile: the values are used as they are
        return rgba
    rgb.putalpha(rgba.getchannel('A'))
    return rgb


# ---------- face ----------

def face(rgba, premultiplied, has_alpha):
    """(box, landmarks) of the first face, or ({}, {})."""
    if VisionModels.backend() == 'apple':
        # straight RGBA becomes the same CGImage the Swift tool handed to Vision; the points match it exactly
        found = VisionModels.face_landmarks(rgba if has_alpha else np.ascontiguousarray(rgba[..., :3]))
        return (found['kutu'], found['noktalar']) if found else ({}, {})
    rgb = np.ascontiguousarray(premultiplied[..., :3])  # the subject on black, as Vision sees a transparent picture
    boxes = VisionModels.face_boxes(rgb)
    found = VisionModels.face_landmarks(rgb)
    if found is None and boxes:
        found = landmarks_in_crop(rgb, boxes[0])
    if found is None:
        return {}, {}
    if not boxes:
        return found['kutu'], found['noktalar']
    # YuNet's box is shaped like Vision's (VisionModels measures the fit); take the one around these landmarks
    eyes = np.array(found['noktalar']['solGoz'] + found['noktalar']['sagGoz'])
    cx, cy = eyes.mean(axis=0)
    box = min(boxes, key=lambda b: (b['x'] + b['w'] / 2 - cx) ** 2 + (b['y'] + b['h'] / 2 - cy) ** 2)
    return {k: box[k] for k in ('x', 'y', 'w', 'h')}, found['noktalar']


def landmarks_in_crop(rgb, box, size=512):
    """MediaPipe's face detector misses faces that fill only a small part of the picture (Vision finds them). Looks
    again in a square around YuNet's box, scaled to `size`, and maps the points back."""
    side = 2.4 * max(box['w'], box['h'])
    x0 = int(round(box['x'] + box['w'] / 2 - side / 2))
    y0 = int(round(box['y'] + box['h'] / 2 - side / 2))
    s = max(1, int(round(side)))
    h, w = rgb.shape[:2]
    crop = np.zeros((s, s, 3), np.uint8)
    sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(w, x0 + s), min(h, y0 + s)
    if sx1 <= sx0 or sy1 <= sy0:
        return None
    crop[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = rgb[sy0:sy1, sx0:sx1]
    scale = size / s
    found = VisionModels.face_landmarks(np.asarray(Image.fromarray(crop).resize((size, size), Image.LANCZOS)))
    if found is None:
        return None
    back = lambda p: [x0 + p[0] / scale, y0 + p[1] / scale]
    k = found['kutu']
    return {'kutu': {'x': x0 + k['x'] / scale, 'y': y0 + k['y'] / scale, 'w': k['w'] / scale, 'h': k['h'] / scale},
            'noktalar': {name: [back(p) for p in pts] for name, pts in found['noktalar'].items()}}


# ---------- region masks ----------

def region_masks(premultiplied, skin_cr, dark):
    """siluet, ten and koyu as bool masks, in the Swift tool's float64 arithmetic and order."""
    a = premultiplied[..., 3].astype(F64) / 255
    opaque = ~(a < 0.5)
    with np.errstate(divide='ignore', invalid='ignore'):  # transparent pixels are left out by `opaque`
        r = premultiplied[..., 0] / a  # premultiplied values divided by alpha
        g = premultiplied[..., 1] / a
        b = premultiplied[..., 2] / a
    cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b
    cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b
    luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
    skin = opaque & (cr >= skin_cr) & (cr <= 180) & (cb >= 77) & (cb <= 130) & (luma > 0.25)
    return {'siluet': opaque, 'ten': skin, 'koyu': opaque & (luma < dark)}


def clean(mask, radius):
    """Box blur and threshold at 0.5 (removes small holes and noise), in float32 like the Swift tool: the horizontal
    sums of 0/1 are whole numbers, the vertical pass keeps its running sum and so its rounding."""
    h, w = mask.shape
    k = 2 * radius + 1
    scale = F32(1) / F32(k)
    padded = np.pad(mask.astype(np.int64), ((0, 0), (radius, radius)), mode='edge')
    sums = np.concatenate([np.zeros((h, 1), np.int64), np.cumsum(padded, axis=1)], axis=1)
    rows = (sums[:, k:k + w] - sums[:, :w]).astype(F32) * scale
    out = np.empty((h, w), bool)
    s = np.zeros(w, F32)
    for y in range(-radius, radius + 1):
        s = s + rows[min(h - 1, max(0, y))]
    for y in range(h):
        out[y] = s * scale > F32(0.5)
        s = s + (rows[min(h - 1, y + radius + 1)] - rows[max(0, y - radius)])
    return out


# ---------- outline (VNDetectContoursRequest + polygonApproximation) ----------

def boundaries(mask):
    """Every boundary of the mask as unit pixel edges with the foreground on their left (outer outlines run
    anticlockwise on screen, holes clockwise). Foreground pixels touching at a corner are joined (8-connected).
    Returns (edge kind, row, column) arrays, the next edge of each and the edges' midpoints."""
    h, w = mask.shape
    p = np.zeros((h + 2, w + 2), bool)
    p[1:-1, 1:-1] = mask
    fg = lambda r, c: p[r + 1, c + 1]
    # 0 north: vertical edge x = c, row r, foreground (r, c-1) on the west; 1 south: foreground (r, c) on the east;
    # 2 west: horizontal edge y = r, column c, foreground (r, c) below; 3 east: foreground (r-1, c) above
    present = [p[1:h + 1, 0:w + 1] & ~p[1:h + 1, 1:w + 2], p[1:h + 1, 1:w + 2] & ~p[1:h + 1, 0:w + 1],
               p[1:h + 2, 1:w + 1] & ~p[0:h + 1, 1:w + 1], p[0:h + 1, 1:w + 1] & ~p[1:h + 2, 1:w + 1]]
    index, rows, cols, kinds = [], [], [], []
    count = 0
    for kind, m in enumerate(present):
        r, c = np.nonzero(m)
        idx = np.full(m.shape, -1, np.int64)
        idx[r, c] = np.arange(count, count + r.size)
        count += r.size
        index.append(idx)
        rows.append(r)
        cols.append(c)
        kinds.append(np.full(r.size, kind, np.int8))
    nxt = np.empty(count, np.int64)
    # at the edge's end corner: ahead-right foreground turns right, ahead-left foreground goes straight, else left
    r, c = rows[0], cols[0]
    nxt[index[0][r, c]] = np.where(fg(r - 1, c), index[3][r, np.minimum(c, w - 1)],
                                   np.where(fg(r - 1, c - 1), index[0][np.maximum(r - 1, 0), c], index[2][r, np.maximum(c - 1, 0)]))
    r, c = rows[1], cols[1]
    nxt[index[1][r, c]] = np.where(fg(r + 1, c - 1), index[2][r + 1, np.maximum(c - 1, 0)],
                                   np.where(fg(r + 1, c), index[1][np.minimum(r + 1, h - 1), c], index[3][r + 1, np.minimum(c, w - 1)]))
    r, c = rows[2], cols[2]
    nxt[index[2][r, c]] = np.where(fg(r - 1, c - 1), index[0][np.maximum(r - 1, 0), c],
                                   np.where(fg(r, c - 1), index[2][r, np.maximum(c - 1, 0)], index[1][np.minimum(r, h - 1), c]))
    r, c = rows[3], cols[3]
    nxt[index[3][r, c]] = np.where(fg(r, c + 1), index[1][np.minimum(r, h - 1), c + 1],
                                   np.where(fg(r - 1, c + 1), index[3][r, np.minimum(c + 1, w - 1)], index[0][np.maximum(r - 1, 0), c + 1]))
    kind = np.concatenate(kinds)
    row = np.concatenate(rows).astype(F64)
    col = np.concatenate(cols).astype(F64)
    vertical = kind < 2
    x = np.where(vertical, col, col + 0.5)
    y = np.where(vertical, row + 0.5, row)
    return kind, row, col, nxt, x, y


def largest_outline(mask):
    """Vision's raw points of the largest outer outline in pixels (origin top left), or None."""
    kind, row, col, nxt, x, y = boundaries(mask)
    n = nxt.size
    if n == 0:
        return None
    # label every closed boundary with its smallest edge index (pointer doubling)
    label, jump, step = np.arange(n), nxt.copy(), 1
    while step < n:
        label = np.minimum(label, label[jump])
        jump = jump[jump]
        step *= 2
    # twice the signed area, exact in float64 (half-pixel coordinates); outer outlines are negative here
    area = np.bincount(label, weights=x * y[nxt] - x[nxt] * y, minlength=n)
    first_edge = np.where(kind == 0, row * (mask.shape[1] + 2) + col, -1)
    # Vision lists the outer outlines from the top of the picture; the first of equal areas wins (Swift's `>`)
    outer = np.nonzero(area < 0)[0]
    top_row = np.full(n, np.inf)
    np.minimum.at(top_row, label, y)
    outer = outer[np.lexsort((outer, top_row[outer]))]
    best = outer[np.argmax(-area[outer])]
    # the outline starts on the right edge of its component's last pixel in reading order (largest row, then column)
    edges = np.nonzero(label == best)[0]
    start = edges[np.argmax(first_edge[edges])]
    order = np.empty(edges.size, np.int64)
    e = start
    for i in range(edges.size):
        order[i] = e
        e = nxt[e]
    return np.stack([x[order], y[order]], axis=1)


def normalized(points, w, h):
    """Vision's normalised float32 points (origin bottom left): x times 1/w, y as fma(-y, 1/h, 1)."""
    nx = points[:, 0].astype(F32) * (F32(1) / F32(w))
    ny = (-points[:, 1] * F64(F32(1) / F32(h)) + 1.0).astype(F32)  # the product and the sum are exact in float64
    return nx, ny


def simplify(nx, ny, aspect):
    """VNContour.polygonApproximation(epsilon: 0.0015): Ramer-Douglas-Peucker on the open point list (first and last
    point kept) in float32, with y divided by the aspect ratio so that distances are in widths. Returns kept indices."""
    px, py = nx, ny / aspect
    keep = np.zeros(nx.size, bool)
    keep[0] = keep[-1] = True
    stack = [(0, nx.size - 1)]
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        dx, dy = px[b] - px[a], py[b] - py[a]
        length = np.sqrt(dx * dx + dy * dy)
        dx, dy = dx / length, dy / length
        vx, vy = px[a + 1:b] - px[a], py[a + 1:b] - py[a]
        along = (F64(dx) * vx + (dy * vy)).astype(F32)  # fused multiply-add, as Vision computes the projection
        ox, oy = vx - along * dx, vy - along * dy
        d = np.sqrt(ox * ox + oy * oy)
        i = int(np.argmax(d))  # the first of equal distances
        if d[i] > EPSILON:
            keep[a + 1 + i] = True
            stack += [(a, a + 1 + i), (a + 1 + i, b)]
    return np.nonzero(keep)[0]


def outline(mask):
    """The Swift tool's enBuyukKontur: the largest outer outline, simplified, in pixels (origin top left)."""
    h, w = mask.shape
    points = largest_outline(mask)
    if points is None:
        return []
    nx, ny = normalized(points, w, h)
    aspect = F32(w / h)
    kept = simplify(nx, ny, aspect)
    sx, sy = nx[kept], ((ny[kept] / aspect) * aspect).astype(F32)  # y goes back through the aspect ratio
    return [[F64(a) * w, (1 - F64(b)) * h] for a, b in zip(sx, sy)]


# ---------- output ----------

def to_json(value):
    """JSONSerialization with .sortedKeys: compact, doubles as %.17g, integers as integers."""
    if isinstance(value, dict):
        return '{' + ','.join(json.dumps(k) + ':' + to_json(value[k]) for k in sorted(value)) + '}'
    if isinstance(value, (list, tuple)):
        return '[' + ','.join(to_json(v) for v in value) + ']'
    if isinstance(value, (int, np.integer)):
        return str(int(value))
    return '%.17g' % float(value)


def counts(d):
    """Region sizes printed like a Swift dictionary."""
    return '[' + (', '.join(f'"{k}": {len(v)}' for k, v in sorted(d.items())) or ':') + ']'


def main(argv):
    if len(argv) < 3:
        fail('Kullanim: YuzIzle <portre.png> <cikti.json> [ten_cr_esigi] [koyu_esigi]', 2)
    skin_cr = swift_double(argv[3], 140) if len(argv) > 3 else 140
    dark = swift_double(argv[4], 0.2) if len(argv) > 4 else 0.2
    rgba, premultiplied, has_alpha = read_picture(argv[1])
    h, w = rgba.shape[:2]
    box, points = face(rgba, premultiplied, has_alpha)
    masks = region_masks(premultiplied, skin_cr, dark)
    outlines = {name: outline(clean(masks[name], radius)) for name, radius in CLEAN_RADIUS.items()}
    info = {'genislik': w, 'yukseklik': h, 'yuz': box, 'noktalar': points, 'konturlar': outlines}
    Path(argv[2]).write_text(to_json(info), encoding='utf-8')
    print('noktalar:', counts(points), 'konturlar:', counts(outlines))


if __name__ == '__main__':
    main(sys.argv)
