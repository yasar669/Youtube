# Goruntu: the image processing the portrait tools share (PortreRotus, PortreCizim; Rule 9), on numpy and OpenCV.
# A port of Goruntu.swift. The backend is VisionModels.backend() (VISION_BACKEND=apple|open):
#   apple  macOS: Core Image reads and scales the photo, Core Graphics reads PNGs and draws the region masks and Vision
#          finds the face and the subject, all through PyObjC, as the Swift tools did; the results match theirs to the
#          8-bit level
#   open   every system: Pillow reads (embedded ICC profile converted to sRGB) and scales in linear light as Core Image
#          does, OpenCV and numpy draw the masks, VisionModels' open models find the face (MediaPipe) and the subject
#          (rembg); close to apple, not equal (another JPEG decoder, other models)
# Arrays are float32, H x W (or H x W x C), values 0-1, origin top left; points are (x, y) tuples in pixels.
# The arithmetic follows the Swift code in float32 and in the same order, so the two agree to rounding.
# Needs numpy, opencv-python and Pillow; apple also pyobjc-framework-Vision and pyobjc-framework-Quartz.
import math
import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import VisionModels  # noqa: E402

try:
    import cv2
except ImportError:
    raise SystemExit(f'opencv-python is not installed in this Python ({sys.executable}): pip install opencv-python')

F = np.float32


def fail(message, code=1):
    sys.stderr.write(message + '\n')
    raise SystemExit(code)


def is_apple():
    return VisionModels.backend() == 'apple'


def number(text, default):
    """Swift's Float(text) ?? default."""
    try:
        return float(text)
    except (TypeError, ValueError):
        return default


# ---------- arithmetic (float32, as the Swift tools) ----------

def clamp(x, a=0.0, b=1.0):
    return np.minimum(F(b), np.maximum(F(a), x))


def smoothstep(a, b, x):
    a, b = F(a), F(b)
    t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)


def luma(r, g, b):
    return 0.299 * r + 0.587 * g + 0.114 * b


def ycc(r, g, b):
    """RGB (0-1) to YCbCr (0-255)."""
    r8, g8, b8 = r * 255, g * 255, b * 255
    return (0.299 * r8 + 0.587 * g8 + 0.114 * b8,
            128 - 0.168736 * r8 - 0.331264 * g8 + 0.5 * b8,
            128 + 0.5 * r8 - 0.418688 * g8 - 0.081312 * b8)


def rgb_from_ycc(y, cb, cr):
    """YCbCr (0-255) to RGB (0-1)."""
    return ((y + 1.402 * (cr - 128)) / 255,
            (y - 0.344136 * (cb - 128) - 0.714136 * (cr - 128)) / 255,
            (y + 1.772 * (cb - 128)) / 255)


def mix(a, b, t):
    """a + (b - a) * t per channel; a and b are colors (3,) or images (H, W, 3), t a number or an H x W weight."""
    t = np.asarray(t, F)
    return a + (b - a) * (t[..., None] if t.ndim else t)


def color(r, g, b):
    return np.array([r, g, b], F)


def hex_color(text):
    h = text[1:] if text.startswith('#') else text
    if len(h) != 6 or any(c not in '0123456789abcdefABCDEF' for c in h):
        return None
    v = int(h, 16)
    return np.array([(v >> 16) & 255, (v >> 8) & 255, v & 255], F) / F(255)


def f32_sum(values):
    """Sum accumulated one by one in float32, as a Swift loop does."""
    values = np.asarray(values, F).ravel()
    return np.cumsum(values, dtype=F)[-1] if values.size else F(0)


def swift_round(x):
    """Swift's rounded(): half away from zero."""
    return math.floor(x + 0.5) if x >= 0 else math.ceil(x - 0.5)


# ---------- blur ----------

def _box_rows(a, r):
    """Box blur along axis 0 with the border pixel repeated, as Goruntu.swift's kutuDikey computes it: a running
    float32 sum, bit for bit. Each step adds whole rows (vectorised), which is far faster than np.cumsum on axis 0."""
    n = a.shape[0]
    rate = F(1) / F(2 * r + 1)
    out = np.empty(a.shape, F)
    t = np.zeros(a.shape[1:], F)
    for k in range(-r, r + 1):
        t += a[min(max(k, 0), n - 1)]
    out[0] = t
    d = np.empty(a.shape[1:], F)
    for y in range(1, n):
        np.subtract(a[min(y + r, n - 1)], a[max(y - r - 1, 0)], out=d)
        np.add(out[y - 1], d, out=out[y])
    out *= rate
    return out


def _transpose(a):
    """Swaps the first two axes into a contiguous array (OpenCV's blocked transpose up to 4 channels)."""
    if a.ndim == 2 or 1 < a.shape[2] <= 4:
        return cv2.transpose(a)
    return np.ascontiguousarray(np.swapaxes(a, 0, 1))


def _box(a, r):
    """A box blur of radius r: on apple the Swift tools' running sum exactly (values that land on a rounding boundary,
    as sharpened pixels often do, round the same way), elsewhere OpenCV's faster box filter (within 1e-6 of it)."""
    if is_apple():
        # horizontal (kutuYatay) as a row pass on the transposed picture, then vertical (kutuDikey)
        return _box_rows(_transpose(_box_rows(_transpose(a), r)), r)
    k = 2 * r + 1
    if a.ndim == 3 and a.shape[2] > 4:
        return np.dstack([cv2.blur(np.ascontiguousarray(a[..., c]), (k, k), borderType=cv2.BORDER_REPLICATE) for c in range(a.shape[2])])
    return cv2.blur(a, (k, k), borderType=cv2.BORDER_REPLICATE)


def gauss(a, sigma):
    """Three box blurs that approach a Gaussian; time does not grow with sigma. Edges repeat the border pixel.
    a is H x W or H x W x C."""
    sigma = F(sigma)
    if sigma < 0.4:
        return np.array(a, F)
    n = F(3)
    wl = int(np.sqrt(F(12) * sigma * sigma / n + F(1)))
    if wl % 2 == 0:
        wl -= 1
    m = (F(12) * sigma * sigma - n * F(wl * wl) - F(4) * n * F(wl) - F(3) * n) / (F(-4) * F(wl) - F(4))
    m = swift_round(float(m))
    b = np.ascontiguousarray(a, F)
    for i in range(3):
        r = ((wl if i < m else wl + 2) - 1) // 2
        if r > 0:
            b = _box(b, r)
    return b


def _per_pixel(w, like):
    return w[..., None] if like.ndim == 3 and w.ndim == 2 else w


def masked_gauss(c, m, sigma, blurred_mask):
    """Weighted blur: only pixels with weight enter the average (neighbouring regions do not bleed into each other)."""
    bc = gauss(c * _per_pixel(m, c), sigma)
    bm = _per_pixel(blurred_mask, c)
    with np.errstate(divide='ignore', invalid='ignore'):
        return np.where(bm > 1e-3, bc / bm, c)


def fill_gauss(c, m, sigma, scales=6):
    """Weighted blur that also fills wide gaps: where there is no weight (around the eyes and brows, say) the value comes
    from the nearest weighted neighbours at ever larger scales."""
    cm = c * _per_pixel(m, c)
    o = np.zeros_like(c, dtype=F)
    rest = np.ones(m.shape, F)
    s = F(sigma)
    with np.errstate(divide='ignore', invalid='ignore'):
        for _ in range(scales):
            bm, bc = gauss(m, s), gauss(cm, s)
            active = (rest > 1e-4) & (bm > 1e-6)
            g = smoothstep(0.02, 0.12, bm)
            o = np.where(_per_pixel(active, c), o + bc / _per_pixel(bm, c) * _per_pixel(g, c) * _per_pixel(rest, c), o)
            rest = np.where(active, rest * (1 - g), rest)
            s = s * F(2)
    left = rest > 1e-4
    return np.where(_per_pixel(left, c), o + c * _per_pixel(rest, c), o)


# ---------- reading and writing ----------

_LINEAR = None


def _srgb_to_linear():
    global _LINEAR
    if _LINEAR is None:
        v = np.arange(256) / 255
        _LINEAR = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4).astype(F)
    return _LINEAR


def _linear_to_srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - 0.055)


def _premultiply(rgba):
    """uint8 straight alpha to premultiplied, rounded as Core Graphics does (measured: round(c * a / 255))."""
    a = rgba[..., 3:4].astype(np.uint32)
    out = rgba.copy()
    out[..., :3] = ((rgba[..., :3].astype(np.uint32) * a + 127) // 255).astype(np.uint8)
    return out


def _pillow_srgb(im):
    """A Pillow image as RGBA in sRGB: an embedded ICC profile (Display P3, Adobe RGB) is converted, as Core Image does."""
    import io
    from PIL import ImageCms
    icc = im.info.get('icc_profile')
    rgba = im.convert('RGBA')
    if icc:
        try:
            source = ImageCms.ImageCmsProfile(io.BytesIO(icc))
            rgb = ImageCms.profileToProfile(rgba.convert('RGB'), source, ImageCms.createProfile('sRGB'), outputMode='RGB')
            rgb.putalpha(rgba.getchannel('A'))
            rgba = rgb
        except (ImageCms.PyCMSError, OSError, ValueError):
            pass
    return np.asarray(rgba.convert('RGBA'), dtype=np.uint8).copy()


def read_scaled(path, long_edge):
    """The photo with its EXIF orientation applied and scaled down (never up) to long_edge pixels on its long side with
    a Lanczos filter in linear light. Returns (pixels, source): pixels uint8 H x W x 4 with premultiplied colour (what
    PortreRotus read); source is the picture to hand to face_points and subject_mask. On apple that is Core Image's own
    bitmap: once scaled, its edge pixels are partly transparent (the outside is clear) and Vision answers differently
    when it sees them opaque."""
    if is_apple():
        return _apple_read_scaled(path, long_edge)
    from PIL import Image, ImageOps
    try:
        with Image.open(path) as im:
            rgba = _pillow_srgb(ImageOps.exif_transpose(im))
    except OSError:
        fail('Resim okunamadi')
    h, w = rgba.shape[:2]
    scale = min(1.0, long_edge / max(w, h))
    if scale < 1:
        # Core Image's extent: the scaled size rounded up, the last partial row and column covering part of a pixel;
        # outside the picture is clear, so the linear premultiplied picture is padded with zeros all round
        W, H = math.ceil(w * scale - 1e-9), math.ceil(h * scale - 1e-9)
        lin = _srgb_to_linear()[rgba[..., :3]] * (rgba[..., 3:4] / F(255))
        alpha = rgba[..., 3].astype(F) / 255
        pad = int(math.ceil(3 / scale)) + 2
        planes = [np.pad(p, pad) for p in (lin[..., 0], lin[..., 1], lin[..., 2], alpha)]
        box = (pad, pad, pad + W / scale, pad + H / scale)
        out = [np.asarray(Image.fromarray(np.ascontiguousarray(p), 'F').resize((W, H), Image.LANCZOS, box=box)) for p in planes]
        a = np.clip(out[3], 0, 1)
        with np.errstate(divide='ignore', invalid='ignore'):
            straight = np.where(a[..., None] > 0, np.dstack(out[:3]) / a[..., None], 0)
        # 8-bit premultiplied, as Core Graphics stores it
        rgb = np.floor(_linear_to_srgb(straight) * a[..., None] * 255 + 0.5)
        rgba = np.dstack([rgb, np.floor(a * 255 + 0.5)]).clip(0, 255).astype(np.uint8)
    else:
        rgba = _premultiply(rgba)
    return rgba, np.ascontiguousarray(rgba[..., :3])


def read_rgba(path):
    """A PNG as float32 H x W x 4 with straight alpha. Drawn into a premultiplied 8-bit sRGB bitmap first, as
    Goruntu.swift read it, so low-alpha colours carry the same rounding."""
    if is_apple():
        px = _apple_read_premultiplied(path)
    else:
        from PIL import Image
        try:
            with Image.open(path) as im:
                px = _premultiply(_pillow_srgb(im))
        except OSError:
            fail(f'Resim okunamadi: {Path(path).absolute()}')
    a = px[..., 3].astype(F) / F(255)
    with np.errstate(divide='ignore', invalid='ignore'):
        rgb = np.where(a[..., None] > 0, np.minimum(F(1), px[..., :3].astype(F) / F(255) / a[..., None]), F(0))
    return np.dstack([rgb, a]).astype(F)


def on_background(rgba, background=0.5):
    """The picture over a flat background as uint8 RGB (face detection on transparent portraits)."""
    a = rgba[..., 3:4]
    return (clamp(rgba[..., :3] * a + F(background) * (1 - a)) * 255).astype(np.uint8)


def to_byte(x):
    """UInt8(clamp(x) * 255 + 0.5)"""
    return (clamp(x) * 255 + F(0.5)).astype(np.uint8)


def write_png(path, rgba):
    """uint8 H x W x 4, straight alpha, tagged sRGB as Core Graphics writes it."""
    from PIL import Image, PngImagePlugin
    info = PngImagePlugin.PngInfo()
    info.add(b'sRGB', b'\x00')
    try:
        Image.fromarray(np.ascontiguousarray(rgba), 'RGBA').save(path, format='PNG', pnginfo=info)
    except (OSError, ValueError):
        fail(f'PNG yazilamadi: {Path(path).absolute()}')


def _json_text(value, level=0):
    """JSONSerialization's pretty printing with sorted keys: two-space indent, ' : ', doubles as %.17g."""
    pad = '  ' * level
    if isinstance(value, dict):
        rows = [f'{pad}  "{k}" : {_json_text(value[k], level + 1)}' for k in sorted(value, key=lambda k: (k.lower(), k))]
        return '{\n' + ',\n'.join(rows) + '\n' + pad + '}'
    if isinstance(value, (list, tuple)):
        return '[\n' + ',\n'.join(f'{pad}  {_json_text(v, level + 1)}' for v in value) + '\n' + pad + ']'
    if isinstance(value, (int, np.integer)) and not isinstance(value, bool):
        return str(int(value))
    return format(float(value), '.17g')


def write_face_json(png_path, w, h, face):
    """The face JSON beside the PNG (same name, .json): size, face box, eye centres and eye distance."""
    box = face.box
    info = {
        'genislik': w,
        'yukseklik': h,
        'yuzler': [{'x': box[0], 'y': box[1], 'w': box[2], 'h': box[3]}],
        'gozler': [list(face.eye_a), list(face.eye_b)],
        'gozMesafesi': float(face.eye_distance),
    }
    Path(png_path).with_suffix('.json').write_bytes(_json_text(info).encode('utf-8'))


# ---------- region drawing (origin top left) ----------
# A drawing is a list of shapes, filled or stroked in white on black with round caps and joins, as an 8-bit grey
# bitmap; draw() returns it as float32 0-1.

def ellipse(x, y, w, h):
    return ('ellipse', (x, y, w, h))


def rect(x, y, w, h):
    return ('rect', (x, y, w, h))


def polygon(points):
    return ('polygon', list(points))


def line(points, width, closed=False):
    return ('line', list(points), width, closed)


def center(points):
    # a plain running sum like Swift's reduce(0, +): Python 3.12's sum() of floats is compensated and may differ by an ulp
    sx = sy = 0.0
    for x, y in points:
        sx += x
        sy += y
    n = max(len(points), 1)
    return (sx / n, sy / n)


def scaled(points, kx, ky=None):
    ky = kx if ky is None else ky
    mx, my = center(points)
    return [(mx + (x - mx) * kx, my + (y - my) * ky) for x, y in points]


def draw(w, h, shapes):
    return _apple_draw(w, h, shapes) if is_apple() else _open_draw(w, h, shapes)


def _open_draw(w, h, shapes):
    """Coverage of every pixel: ellipses and rectangles analytically, polygons and strokes supersampled; each shape is
    laid over the previous ones with its coverage as alpha and the result kept in 8 bits, as Core Graphics does."""
    out = np.zeros((h, w), F)
    for shape in shapes:
        found = _coverage(w, h, shape)
        if found is None:
            continue
        cov, x0, y0 = found
        sub = out[y0:y0 + cov.shape[0], x0:x0 + cov.shape[1]]
        sub += (1 - sub) * cov
    return np.floor(out * 255 + F(0.5)) / F(255)


def _bounds(w, h, x0, y0, x1, y1):
    ix0, iy0 = max(0, math.floor(x0) - 1), max(0, math.floor(y0) - 1)
    ix1, iy1 = min(w, math.ceil(x1) + 1), min(h, math.ceil(y1) + 1)
    return (ix0, iy0, ix1, iy1) if ix1 > ix0 and iy1 > iy0 else None


_ARC = None


def _arc_radius(angle):
    """Core Graphics draws an ellipse as four cubic Bezier arcs, which bulge out of the true curve by up to 0.027% of the
    radius between the axes and the diagonals: the radius of that curve on a unit circle, by angle."""
    global _ARC
    if _ARC is None:
        k = 4 / 3 * (math.sqrt(2) - 1)
        t = np.linspace(0, 1, 2001)[:, None]
        p0, p1, p2, p3 = np.array([1, 0]), np.array([1, k]), np.array([k, 1]), np.array([0, 1])
        q = (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3
        _ARC = (np.arctan2(q[:, 1], q[:, 0]), np.hypot(q[:, 0], q[:, 1]))
    folded = np.abs(np.mod(angle + np.pi / 4, np.pi / 2) - np.pi / 4)  # every quadrant mirrors the first
    return np.interp(np.minimum(folded, np.pi / 2 - folded), *_ARC)


def _edge_coverage(dist, nx, ny):
    """The part of a pixel inside a straight edge at signed distance dist from its centre (positive outside) with the
    unit normal (nx, ny): the exact area, which depends on the edge's angle."""
    a, b = np.maximum(np.abs(nx), np.abs(ny)), np.minimum(np.abs(nx), np.abs(ny))
    lo, hi = (a - b) / 2, (a + b) / 2
    with np.errstate(divide='ignore', invalid='ignore'):
        linear = 0.5 - dist / a
        corner = np.where(dist > 0, (hi - dist) ** 2 / (2 * a * b), 1 - (hi + dist) ** 2 / (2 * a * b))
    cov = np.where(np.abs(dist) <= lo, linear, corner)
    return np.where(dist >= hi, 0.0, np.where(dist <= -hi, 1.0, cov))


def _coverage(w, h, shape):
    kind = shape[0]
    if kind == 'ellipse':
        x, y, ew, eh = shape[1]
        b = _bounds(w, h, x, y, x + ew, y + eh)
        if b is None or ew <= 0 or eh <= 0:
            return None
        ix0, iy0, ix1, iy1 = b
        rx, ry = ew / 2, eh / 2
        px = (np.arange(ix0, ix1) + 0.5 - (x + rx))[None, :]
        py = (np.arange(iy0, iy1) + 0.5 - (y + ry))[:, None]
        f = np.sqrt((px / rx) ** 2 + (py / ry) ** 2)
        gx, gy = px / rx ** 2, py / ry ** 2
        grad = np.sqrt(gx * gx + gy * gy)
        with np.errstate(divide='ignore', invalid='ignore'):
            rho = _arc_radius(np.arctan2(py / ry, px / rx))
            dist = np.where(grad > 0, (f - rho) * f / grad, -np.inf)  # signed distance to the outline, in pixels
            nx, ny = np.where(grad > 0, gx / grad, 1.0), np.where(grad > 0, gy / grad, 0.0)
        return np.clip(_edge_coverage(dist, nx, ny), 0, 1).astype(F), ix0, iy0
    if kind == 'rect':
        x, y, rw, rh = shape[1]
        b = _bounds(w, h, x, y, x + rw, y + rh)
        if b is None or rw <= 0 or rh <= 0:
            return None
        ix0, iy0, ix1, iy1 = b
        cx = np.clip(np.minimum(np.arange(ix0, ix1) + 1, x + rw) - np.maximum(np.arange(ix0, ix1), x), 0, 1)
        cy = np.clip(np.minimum(np.arange(iy0, iy1) + 1, y + rh) - np.maximum(np.arange(iy0, iy1), y), 0, 1)
        return np.outer(cy, cx).astype(F), ix0, iy0
    points = np.array(shape[1], np.float64).reshape(-1, 2)
    if kind == 'polygon' and len(points) <= 2 or kind == 'line' and len(points) <= 1:
        return None
    half = shape[2] / 2 if kind == 'line' else 0
    b = _bounds(w, h, points[:, 0].min() - half, points[:, 1].min() - half, points[:, 0].max() + half, points[:, 1].max() + half)
    if b is None:
        return None
    ix0, iy0, ix1, iy1 = b
    bw, bh = ix1 - ix0, iy1 - iy0
    k = max(2, min(16, int(math.sqrt(32e6 / (bw * bh)))))
    hi = np.zeros((bh * k, bw * k), np.uint8)
    shift = 8
    # a high-resolution pixel's centre is OpenCV's integer coordinate
    fixed = np.round(((points - (ix0, iy0)) * k - 0.5) * (1 << shift)).astype(np.int32).reshape(-1, 1, 2)
    if kind == 'polygon':
        cv2.fillPoly(hi, [fixed], 255, cv2.LINE_8, shift)
    else:
        thickness = max(1, int(round(shape[2] * k)))
        cv2.polylines(hi, [fixed], shape[3], 255, thickness, cv2.LINE_8, shift)
    cov = hi.reshape(bh, k, bw, k).mean(axis=(1, 3), dtype=F) / F(255)
    return cov, ix0, iy0


# ---------- face ----------

@dataclass
class Face:
    """The largest face: box (x, y, w, h) and landmark regions, in pixels, origin top left."""
    box: tuple
    left_eye: list
    right_eye: list
    left_brow: list
    right_brow: list
    outer_lips: list
    inner_lips: list
    nose: list
    contour: list
    left_pupil: tuple = None
    right_pupil: tuple = None

    @property
    def eye_a(self):
        return center(self.left_eye)

    @property
    def eye_b(self):
        return center(self.right_eye)

    @property
    def eye_distance(self):
        (ax, ay), (bx, by) = self.eye_a, self.eye_b
        return F(math.hypot(bx - ax, by - ay))


def face_points(image):
    """The largest face of a uint8 RGB picture (or read_scaled's source), or the tool stops with 'Yuz bulunamadi'."""
    return _apple_face(image) if is_apple() else _open_face(image)


def skin_reference(rgb, face):
    """Y, Cb, Cr of the cheeks below the eyes (clean skin away from moustache, nose and eyes)."""
    h, w = rgb.shape[:2]
    D = float(face.eye_distance)
    (ax, ay), (bx, by) = face.eye_a, face.eye_b
    mid_x = (ax + bx) / 2
    parts = []
    for gx, gy in ((ax, ay), (bx, by)):
        side = -1.0 if gx < mid_x else 1.0
        x0, x1 = int(gx - D * 0.2 + side * D * 0.05), int(gx + D * 0.2 + side * D * 0.05)
        y0, y1 = int(gy + D * 0.38), int(gy + D * 0.7)
        block = rgb[max(0, y0):max(max(0, y0), min(h, y1)), max(0, x0):max(max(0, x0), min(w, x1))]
        parts.append(np.stack(ycc(block[..., 0], block[..., 1], block[..., 2]), axis=-1).reshape(-1, 3))
    values = np.concatenate(parts)
    if not len(values):
        fail('Ten referans bolgesi bos')
    n = F(len(values))
    return tuple(f32_sum(values[:, c]) / n for c in range(3))


def skin_probability(r, g, b, ref, pale=10):
    """Skin likelihood (0-1): colour close to the reference; flush and shine count as skin, dark hair and brows do not.
    pale: tolerance for tones less red than the reference (small values tell beige clothes from skin better)."""
    ry, rcb, rcr = (F(v) for v in ref)
    yy, cb, cr = ycc(r, g, b)
    wide = 1 + F(2.5) * np.maximum(F(0), yy / ry - 1)
    db = (cb - rcb) / (10 * wide)
    dr = np.where(cr >= rcr, (cr - rcr) / (22 * wide), (rcr - cr) / (F(pale) * wide))
    return np.exp(F(-0.5) * (db * db + dr * dr)) * smoothstep(F(0.32) * ry, F(0.6) * ry, yy)


def subject_mask(image, region):
    """The subject mask (float32 H x W) made of the subject instances that overlap region (x0, y0, x1, y1): a curtain or
    a cupboard Vision takes for a separate subject stays out. image: uint8 RGB or read_scaled's source.
    Returns (mask, instances, chosen)."""
    return _apple_subject(image, region) if is_apple() else _open_subject(image, region)


def _region_mean(m, region):
    h, w = m.shape
    x0, y0, x1, y1 = region
    ys, xs = max(0, int(y0)), max(0, int(x0))
    grid = m[ys:max(ys, min(h, int(y1))):4, xs:max(xs, min(w, int(x1))):4]
    return float(grid.sum(dtype=np.float64)) / grid.size if grid.size else 0.0


# ---------- open backend ----------

def _open_face(rgb):
    marks = VisionModels.face_landmarks(rgb)
    if marks is None:
        # MediaPipe's face mesh misses small faces in a wide picture: run it again on a crop around the largest face box
        boxes = VisionModels.face_boxes(rgb)
        if not boxes:
            fail('Yuz bulunamadi')
        b = boxes[0]
        h, w = rgb.shape[:2]
        x0, y0 = max(0, int(b['x'] - b['w'])), max(0, int(b['y'] - b['h']))
        x1, y1 = min(w, int(b['x'] + 2 * b['w'])), min(h, int(b['y'] + 2 * b['h']))
        marks = VisionModels.face_landmarks(np.ascontiguousarray(rgb[y0:y1, x0:x1]))
        if marks is None:
            fail('Yuz bulunamadi')
        marks['kutu']['x'] += x0
        marks['kutu']['y'] += y0
        marks['noktalar'] = {k: [[x + x0, y + y0] for x, y in v] for k, v in marks['noktalar'].items()}
    pts = {k: [(float(x), float(y)) for x, y in v] for k, v in marks['noktalar'].items()}
    mesh = marks['kutu']
    # Vision's face box is a square centred on the nose; measured on the reference portraits against the face mesh's
    # bounds: side 1.11 mesh widths (0.99 heights), centre 0.015 widths left of the mesh centre, 0.51 heights down
    side = 0.5 * (1.11 * mesh['w'] + 0.993 * mesh['h'])
    cx, cy = mesh['x'] + mesh['w'] * 0.485, mesh['y'] + mesh['h'] * 0.51
    return Face(box=(cx - side / 2, cy - side / 2, side, side),
                left_eye=pts['solGoz'], right_eye=pts['sagGoz'], left_brow=pts['solKas'], right_brow=pts['sagKas'],
                outer_lips=pts['disDudak'], inner_lips=pts['icDudak'], nose=pts['burun'], contour=pts['yuzHatti'],
                left_pupil=(pts.get('solGozBebegi') or [None])[0], right_pupil=(pts.get('sagGozBebegi') or [None])[0])


def _open_subject(rgb, region):
    mask = np.clip(np.asarray(VisionModels.subject_mask(rgb), F), 0, 1)
    if mask.shape != rgb.shape[:2]:
        fail(f'Maske boyutu beklenmedik: {mask.shape[1]}x{mask.shape[0]}')
    # rembg gives one mask; its separate pieces stand in for Vision's instances
    count, labels = cv2.connectedComponents((mask > 0.02).astype(np.uint8), connectivity=8)
    pieces = list(range(1, count))
    chosen = [i for i in pieces if _region_mean(np.where(labels == i, mask, 0), region) > 0.04]
    if not chosen:
        return mask, len(pieces), len(pieces)
    return np.where(np.isin(labels, chosen), mask, F(0)), len(pieces), len(chosen)


# ---------- apple backend ----------

def _apple_cgimage(rgb):
    import Quartz
    pixels = np.ascontiguousarray(np.dstack([rgb[..., :3], np.full(rgb.shape[:2], 255, np.uint8)]))
    h, w = pixels.shape[:2]
    provider = Quartz.CGDataProviderCreateWithCFData(pixels.tobytes())
    return Quartz.CGImageCreate(w, h, 8, 32, w * 4, Quartz.CGColorSpaceCreateWithName(Quartz.kCGColorSpaceSRGB),
                                Quartz.kCGImageAlphaNoneSkipLast, provider, None, False, Quartz.kCGRenderingIntentDefault)


def _apple_size(image):
    import Quartz
    if isinstance(image, np.ndarray):
        return image.shape[1], image.shape[0]
    return Quartz.CGImageGetWidth(image), Quartz.CGImageGetHeight(image)


def _apple_perform(image, *requests):
    """Runs Vision requests on a uint8 RGB array (as an opaque sRGB bitmap) or on a CGImage."""
    import Vision
    from Foundation import NSDictionary
    cg = _apple_cgimage(image) if isinstance(image, np.ndarray) else image
    handler = Vision.VNImageRequestHandler.alloc().initWithCGImage_options_(cg, NSDictionary.dictionary())
    ok, error = handler.performRequests_error_(list(requests), None)
    if not ok:
        fail(f'Vision failed: {error}')
    return handler


def _apple_face(image):
    import Vision
    request = Vision.VNDetectFaceLandmarksRequest.alloc().init()
    _apple_perform(image, request)
    faces = list(request.results() or [])
    face = max(faces, key=lambda f: f.boundingBox().size.width) if faces else None
    if face is None or face.landmarks() is None:
        fail('Yuz bulunamadi')
    w, h = _apple_size(image)
    W, H = float(w), float(h)
    marks = face.landmarks()

    def points(region):
        if region is None:
            return []
        found = region.pointsInImageOfSize_((W, H))
        return [(float(found[i].x), H - float(found[i].y)) for i in range(region.pointCount())]

    k = face.boundingBox()
    box = (k.origin.x * W, (1 - (k.origin.y + k.size.height)) * H, k.size.width * W, k.size.height * H)
    return Face(box=box, left_eye=points(marks.leftEye()), right_eye=points(marks.rightEye()),
                left_brow=points(marks.leftEyebrow()), right_brow=points(marks.rightEyebrow()),
                outer_lips=points(marks.outerLips()), inner_lips=points(marks.innerLips()), nose=points(marks.nose()),
                contour=points(marks.faceContour()), left_pupil=(points(marks.leftPupil()) or [None])[0],
                right_pupil=(points(marks.rightPupil()) or [None])[0])


def _apple_mask(buffer, w, h):
    import Quartz
    Quartz.CVPixelBufferLockBaseAddress(buffer, Quartz.kCVPixelBufferLock_ReadOnly)
    try:
        bw, bh = Quartz.CVPixelBufferGetWidth(buffer), Quartz.CVPixelBufferGetHeight(buffer)
        if (bw, bh) != (w, h):
            fail(f'Maske boyutu beklenmedik: {bw}x{bh}')
        stride = Quartz.CVPixelBufferGetBytesPerRow(buffer)
        raw = Quartz.CVPixelBufferGetBaseAddress(buffer).as_buffer(stride * h)
        kind = Quartz.CVPixelBufferGetPixelFormatType(buffer)
        if kind == Quartz.kCVPixelFormatType_OneComponent32Float:
            return np.frombuffer(raw, F).reshape(h, stride // 4)[:, :w].copy()
        if kind == Quartz.kCVPixelFormatType_OneComponent8:
            return np.frombuffer(raw, np.uint8).reshape(h, stride)[:, :w].astype(F) / F(255)
        fail(f'Beklenmeyen maske bicimi: {kind}')
    finally:
        Quartz.CVPixelBufferUnlockBaseAddress(buffer, Quartz.kCVPixelBufferLock_ReadOnly)


def _apple_subject(image, region):
    import Vision
    from Foundation import NSIndexSet, NSMutableIndexSet, NSNotFound
    request = Vision.VNGenerateForegroundInstanceMaskRequest.alloc().init()
    handler = _apple_perform(image, request)
    results = request.results() or []
    if not results:
        fail('Konu bulunamadi')
    found = results[0]
    w, h = _apple_size(image)

    def mask(instances):
        buffer, error = found.generateScaledMaskForImageForInstances_fromRequestHandler_error_(instances, handler, None)
        if buffer is None:
            fail(f'Vision mask failed: {error}')
        return _apple_mask(buffer, w, h)

    every = found.allInstances()
    indices, i = [], every.firstIndex()
    while i != NSNotFound:
        indices.append(i)
        i = every.indexGreaterThanIndex_(i)
    chosen = NSMutableIndexSet.indexSet()
    for i in indices:
        if _region_mean(mask(NSIndexSet.indexSetWithIndex_(i)), region) > 0.04:
            chosen.addIndex_(i)
    if chosen.count() == 0:
        chosen = every
    return mask(chosen), len(indices), chosen.count()


def _apple_read_scaled(path, long_edge):
    import Quartz
    from Foundation import NSDictionary, NSURL
    url = NSURL.fileURLWithPath_(str(Path(path).absolute()))
    options = NSDictionary.dictionaryWithObject_forKey_(True, Quartz.kCIImageApplyOrientationProperty)
    ci = Quartz.CIImage.alloc().initWithContentsOfURL_options_(url, options)
    if ci is None:
        fail('Resim okunamadi')
    extent = ci.extent()
    scale = min(1.0, long_edge / max(extent.size.width, extent.size.height))
    if scale < 1:
        f = Quartz.CIFilter.filterWithName_('CILanczosScaleTransform')
        f.setValue_forKey_(ci, Quartz.kCIInputImageKey)
        f.setValue_forKey_(scale, Quartz.kCIInputScaleKey)
        f.setValue_forKey_(1.0, Quartz.kCIInputAspectRatioKey)
        ci = f.outputImage()
        extent = ci.extent()
    w, h = int(extent.size.width), int(extent.size.height)
    srgb = Quartz.CGColorSpaceCreateWithName(Quartz.kCGColorSpaceSRGB)
    context = Quartz.CIContext.alloc().init()
    cg = context.createCGImage_fromRect_format_colorSpace_(ci, Quartz.CGRectMake(extent.origin.x, extent.origin.y, w, h), Quartz.kCIFormatRGBA8, srgb)
    if cg is None:
        fail('Resim islenemedi')
    return _apple_bitmap(cg, w, h), cg


def _apple_bitmap(cg, w, h):
    """A CGImage drawn into a premultiplied RGBA 8-bit sRGB bitmap, as uint8 H x W x 4."""
    import Quartz
    srgb = Quartz.CGColorSpaceCreateWithName(Quartz.kCGColorSpaceSRGB)
    context = Quartz.CGBitmapContextCreate(None, w, h, 8, w * 4, srgb, Quartz.kCGImageAlphaPremultipliedLast)
    Quartz.CGContextClearRect(context, Quartz.CGRectMake(0, 0, w, h))
    Quartz.CGContextDrawImage(context, Quartz.CGRectMake(0, 0, w, h), cg)
    stride = Quartz.CGBitmapContextGetBytesPerRow(context)
    raw = Quartz.CGBitmapContextGetData(context).as_buffer(stride * h)
    return np.frombuffer(raw, np.uint8).reshape(h, stride)[:, :w * 4].reshape(h, w, 4).copy()


def _apple_read_premultiplied(path):
    import Quartz
    from Foundation import NSURL
    source = Quartz.CGImageSourceCreateWithURL(NSURL.fileURLWithPath_(str(Path(path).absolute())), None)
    cg = Quartz.CGImageSourceCreateImageAtIndex(source, 0, None) if source is not None else None
    if cg is None:
        fail(f'Resim okunamadi: {Path(path).absolute()}')
    return _apple_bitmap(cg, Quartz.CGImageGetWidth(cg), Quartz.CGImageGetHeight(cg))


def _apple_draw(w, h, shapes):
    import Quartz
    context = Quartz.CGBitmapContextCreate(None, w, h, 8, w, Quartz.CGColorSpaceCreateDeviceGray(), Quartz.kCGImageAlphaNone)
    Quartz.CGContextSetGrayFillColor(context, 0, 1)
    Quartz.CGContextFillRect(context, Quartz.CGRectMake(0, 0, w, h))
    Quartz.CGContextTranslateCTM(context, 0, h)
    Quartz.CGContextScaleCTM(context, 1, -1)
    Quartz.CGContextSetGrayFillColor(context, 1, 1)
    Quartz.CGContextSetGrayStrokeColor(context, 1, 1)
    Quartz.CGContextSetLineCap(context, Quartz.kCGLineCapRound)
    Quartz.CGContextSetLineJoin(context, Quartz.kCGLineJoinRound)
    for shape in shapes:
        kind = shape[0]
        if kind == 'ellipse':
            Quartz.CGContextFillEllipseInRect(context, Quartz.CGRectMake(*shape[1]))
        elif kind == 'rect':
            Quartz.CGContextFillRect(context, Quartz.CGRectMake(*shape[1]))
        elif kind == 'polygon':
            if len(shape[1]) > 2:
                Quartz.CGContextBeginPath(context)
                Quartz.CGContextAddLines(context, shape[1], len(shape[1]))
                Quartz.CGContextClosePath(context)
                Quartz.CGContextFillPath(context)
        else:
            points, width, closed = shape[1:]
            if len(points) > 1 or closed and points:
                Quartz.CGContextSetLineWidth(context, width)
                Quartz.CGContextBeginPath(context)
                Quartz.CGContextAddLines(context, points, len(points))
                if closed:
                    Quartz.CGContextClosePath(context)
                Quartz.CGContextStrokePath(context)
    stride = Quartz.CGBitmapContextGetBytesPerRow(context)
    raw = Quartz.CGBitmapContextGetData(context).as_buffer(stride * h)
    return np.frombuffer(raw, np.uint8).reshape(h, stride)[:, :w].astype(F) / F(255)
