# PortreRotus: retouches a portrait photo for one-frame designs such as the profile picture and thumbnails and cuts it
# out of its background (shared infrastructure, Rule 9). The face shape is not changed; only what a retouching desk
# does is applied, and the person looks like themselves:
#   - subject mask (Vision) and edge colour cleanup: the background colour does not bleed into the hair edge
#   - skin: frequency separation; tone evened, flush and shine reduced; pore texture and beard kept
#   - eyes, brows, hair and clothes: light sharpening
#   - arms and shoulders cut by the frame: a soft fade towards the edge (no cut line in a round crop)
# Output: a PNG with a transparent background (straight alpha) and a JSON beside it (KonuAyir's fields plus the eye
# centres), which Remotion reads (Remotion/Kaynak/Kok.tsx).
# Usage: python Araclar/PortreRotus.py <input> <output.png> [long_edge=2400] [retouch_strength=1] [comparison.png]
# A port of PortreRotus.swift; the shared code and the apple / open backends (VISION_BACKEND) are in Ortak/Goruntu.py.
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent / 'Ortak'))
import Goruntu as G  # noqa: E402
from Goruntu import F, clamp, ellipse, line, luma, polygon, scaled, smoothstep  # noqa: E402


def main(argv):
    if len(argv) < 3:
        sys.stderr.write('Kullanim: PortreRotus <girdi> <cikti.png> [uzun_kenar] [rotus_gucu] [karsilastirma.png]\n')
        raise SystemExit(2)
    out_path = Path(argv[2])
    long_edge = G.number(argv[3], 2400) if len(argv) > 3 else 2400
    strength = F(G.number(argv[4], 1) if len(argv) > 4 else 1)
    comparison = argv[5] if len(argv) > 5 else None

    # ---------- reading and scaling ----------
    pixels, source = G.read_scaled(argv[1], long_edge)
    H, W = pixels.shape[:2]
    rgb = pixels[..., :3].astype(F) / F(255)

    # ---------- Vision: face landmarks and subject mask ----------
    face = G.face_points(source)
    d = face.eye_distance
    D = float(d)
    bx, by, bw, bh = face.box
    print(f'Boyut {W}x{H}, goz arasi {int(d)} px, yuz kutusu {int(bx)},{int(by)} {int(bw)}x{int(bh)}')

    # Only the subject instances that meet the face (a curtain or a cupboard stays out of the mask)
    dx, dy = -bw * 0.35, -bh * 0.35
    x0, y0 = bx + dx, by + dy
    A, total, chosen = G.subject_mask(source, (x0, y0, x0 + (bw - 2 * dx), y0 + (bh - 2 * dy)))
    print(f'Konu ornekleri: {total}, secilen: {chosen}')

    # ---------- region masks ----------
    # The face ellipse takes in the forehead; eyes, brows and lips stay out of the skin retouch
    mx, my = bx + bw / 2, by + bh / 2 - bh * 0.06
    rx, ry = bw * 0.6, bh * 0.74
    face_ellipse = G.draw(W, H, [ellipse(mx - rx, my - ry, 2 * rx, 2 * ry)])
    shapes = [polygon(scaled(face.left_eye, 1.45)), polygon(scaled(face.right_eye, 1.45))]
    for brow in (face.left_brow, face.right_brow):
        if len(brow) > 1:
            shapes += [line(brow, D * 0.2), polygon(brow)]
    shapes.append(polygon(scaled(face.outer_lips, 1.18)))
    excluded = G.draw(W, H, shapes)

    ref = G.skin_reference(rgb, face)
    ref_y, ref_cb, ref_cr = ref
    print(f'Ten referansi Y {ref_y:.1f} Cb {ref_cb:.1f} Cr {ref_cr:.1f}')

    R, Gr, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    region = face_ellipse * (1 - excluded) * A
    M = np.where(region > 0.001, G.skin_probability(R, Gr, B, ref, pale=10) * region, F(0))
    M = G.gauss(M, d * F(0.02))
    M = M * ((1 - G.gauss(excluded, d * F(0.012))) * A)

    # ---------- skin: frequency separation ----------
    s1, s2 = d * F(0.022), d * F(0.085)
    fine = G.masked_gauss(rgb, M, s1, G.gauss(M, s1))
    coarse = G.masked_gauss(rgb, M, s2, G.gauss(M, s2))
    k_tone, k_flush, k_shine, k_texture = F(0.5) * strength, F(0.6) * strength, F(0.4) * strength, F(0.28) * strength
    # Low frequency: tone evening
    low = fine + k_tone * (coarse - fine)
    # Flush and shine: only the part above the reference is reduced
    yy, cb, cr = G.ycc(low[..., 0], low[..., 1], low[..., 2])
    cr = np.where(cr > ref_cr, cr - (cr - ref_cr) * k_flush, cr)
    cb = cb + (ref_cb - cb) * F(0.3) * strength
    threshold = ref_y * F(1.1)
    yy = np.where(yy > threshold, yy - (yy - threshold) * k_shine, yy)
    low = np.dstack(G.rgb_from_ycc(yy, cb, cr))
    # High frequency: small texture is reduced, strong detail such as hair and lashes kept
    high = rgb - fine
    amplitude = np.abs(luma(high[..., 0], high[..., 1], high[..., 2]))
    kd = 1 - k_texture * (1 - smoothstep(0.035, 0.11, amplitude))
    out = np.where((M > 0.002)[..., None], rgb + (low + high * kd[..., None] - rgb) * M[..., None], rgb)

    # ---------- sharpening: hair, brows, beard and clothes (not skin), then the eyes ----------
    blurred = G.gauss(out, d * F(0.0045))
    w = A * (1 - M) * F(0.45)
    out = np.where((w > 0)[..., None], clamp(out + (out - blurred) * w[..., None]), out)
    eye_mask = G.gauss(G.draw(W, H, [polygon(scaled(face.left_eye, 1.25)), polygon(scaled(face.right_eye, 1.25))]), d * F(0.01))
    sharp = clamp((rgb + (rgb - G.gauss(rgb, d * F(0.006))) * F(0.8)) * F(1.03))
    out = np.where((eye_mask > 0.002)[..., None], out + (sharp - out) * eye_mask[..., None], out)

    # ---------- edge cleanup: no background colour on the silhouette edge, the edge pulled in slightly ----------
    ab = G.gauss(A, d * F(0.01))
    k4 = ab * ab * ab * ab
    inner = k4 * k4  # the inside colour comes only from pixels away from the edge
    s = d * F(0.02)
    inside = G.masked_gauss(out, inner, s, G.gauss(inner, s))
    # Semi-transparent edge pixels take the inside colour; in the edge band, pixels clearly lighter than the inside
    # (bleed) are pulled to it
    k = 1 - smoothstep(0.5, 0.97, A)
    band = A * (1 - smoothstep(0.86, 0.995, ab))
    lighter = luma(out[..., 0], out[..., 1], out[..., 2]) - luma(inside[..., 0], inside[..., 1], inside[..., 2])
    k = np.where(band > 0.002, np.maximum(k, band * smoothstep(0.01, 0.08, lighter)), k)
    out = np.where((k > 0)[..., None], out + (inside - out) * k[..., None], out)
    alpha = A * smoothstep(0.15, 0.7, ab)

    # ---------- comparison (optional): the face region before and after ----------
    if comparison:
        dx, dy = -bw * 0.35, -bh * 0.45
        x0, y0 = bx + dx, by + dy
        x1, y1 = x0 + (bw - 2 * dx), y0 + (bh - 2 * dy)
        x0, y0, x1, y1 = max(x0, 0.0), max(y0, 0.0), min(x1, float(W)), min(y1, float(H))
        cx, cy, cw, ch = int(x0), int(y0), int(x1 - x0), int(y1 - y0)
        a = alpha[cy:cy + ch, cx:cx + cw, None]
        before = (rgb[cy:cy + ch, cx:cx + cw] * 255 + F(0.5)).astype(np.uint8)
        after = G.to_byte(out[cy:cy + ch, cx:cx + cw] * a + F(0.42) * (1 - a))
        side = np.concatenate([before, after], axis=1)
        G.write_png(comparison, np.dstack([side, np.full(side.shape[:2], 255, np.uint8)]))

    # ---------- edge fade: subject touching the picture edge (arm, shoulder) fades out towards it, so a round crop
    # shows no cut line (not at the top: room is left above the head) ----------
    fade = F(W) * F(0.12)
    xs, ys = np.arange(W), np.arange(H)
    dk = np.minimum(np.minimum(xs, W - 1 - xs)[None, :], (H - 1 - ys)[:, None]).astype(F)
    alpha = np.where(dk < fade, alpha * smoothstep(0, fade, dk), alpha)

    # ---------- output ----------
    G.write_png(out_path, np.dstack([G.to_byte(out), G.to_byte(alpha)]))
    G.write_face_json(out_path, W, H, face)
    print(f'Yazildi: {out_path.absolute()} ({W}x{H})')


if __name__ == '__main__':
    main(sys.argv)
