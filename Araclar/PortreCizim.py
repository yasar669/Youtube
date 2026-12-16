# PortreCizim: turns a retouched portrait (the output of Araclar/PortreRotus) into a caricature drawing that looks like
# the person, with clean shapes. The shapes come straight from the photo, which is where the likeness comes from; the
# drawing idealises: flat smooth skin, bright clear eyes, glossy hair locks, thin outlines and a clean shoulder crop
# instead of a selfie arm. The look is set from outside with key=value settings (Rule 9).
# Usage: python Araclar/PortreCizim.py <input.png> <output.png> [key=value ...]
#   kiyafet=#RRGGBB    clothes colour (default: the colour in the photo)
#   kontur=#RRGGBB     line colour (default #2A1915)
#   gozBuyutme=1.06  gozAcma=1.12  sicaklik=0.25  doygunluk=1.12  konturKalinlik=1
# Output: a PNG with a transparent background and the face JSON (same format as PortreRotus).
# A port of PortreCizim.swift; the shared code and the apple / open backends (VISION_BACKEND) are in Ortak/Goruntu.py.
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent / 'Ortak'))
import Goruntu as G  # noqa: E402
from Goruntu import F, clamp, color, ellipse, line, luma, mix, polygon, rect, scaled, smoothstep  # noqa: E402


def adjust(c, warmth, saturation):
    """Warmth and saturation of a colour (3,) or an image (H, W, 3)."""
    warmth, saturation = F(warmth), F(saturation)
    r = c[..., 0] * (1 + F(0.06) * warmth)
    g = c[..., 1] * (1 + F(0.01) * warmth)
    b = c[..., 2] * (1 - F(0.08) * warmth)
    l = luma(r, g, b)
    return np.stack([clamp(l + (r - l) * saturation), clamp(l + (g - l) * saturation), clamp(l + (b - l) * saturation)], axis=-1)


def main(argv):
    if len(argv) < 3:
        G.fail('Kullanim: PortreCizim <girdi.png> <cikti.png> [anahtar=deger ...]', 2)
    settings = {}
    for a in argv[3:]:
        key, sep, value = a.partition('=')
        if sep and key and value:
            settings[key] = value

    def setting(key, default):
        return F(G.number(settings[key], default) if key in settings else default)

    clothes = G.hex_color(settings['kiyafet']) if 'kiyafet' in settings else None
    outline_color = (G.hex_color(settings['kontur']) if 'kontur' in settings else None)
    outline_color = color(0.165, 0.098, 0.082) if outline_color is None else outline_color
    eye_scale = float(setting('gozBuyutme', 1.06))
    eye_open = float(setting('gozAcma', 1.12))
    warmth = setting('sicaklik', 0.25)
    saturation = setting('doygunluk', 1.12)
    outline_width = setting('konturKalinlik', 1)

    # ---------- reading and face measures ----------
    out_path = Path(argv[2])
    photo = G.read_rgba(argv[1])
    H, W = photo.shape[:2]
    rgb = np.ascontiguousarray(photo[..., :3])
    R, Gr, B, A = photo[..., 0], photo[..., 1], photo[..., 2], photo[..., 3]
    face = G.face_points(G.on_background(photo))
    d = face.eye_distance
    D = float(d)
    (ax, ay), (bx, by) = face.eye_a, face.eye_b
    eye_mid = ((ax + bx) / 2, (ay + by) / 2)
    chin = max((p[1] for p in face.contour), default=eye_mid[1] + 1.5 * D)
    print(f'Boyut {W}x{H}, goz arasi {int(d)} px, goz hatti {int(eye_mid[1])}, cene {int(chin)}')

    ref = G.skin_reference(rgb, face)
    Y = luma(R, Gr, B)
    K = (1 - smoothstep(0.26, 0.4, Y)) * A  # dark: hair, brows, stubble, headphones
    T = G.skin_probability(R, Gr, B, ref, pale=7) * A

    # ---------- regions: skin, hair, clothes ----------
    # Skin: face (forehead and ears too) and neck; beard and brows stay inside the skin region by closing. Everything
    # inside the face contour (ear to ear over the chin) is skin; beard and the shadow under the chin keep to it.
    fx, fy, fw, fh = face.box
    rx, ry = fw * 0.68, fh * 0.78
    skin_bound = G.gauss(G.draw(W, H, [ellipse(fx + fw / 2 - rx, fy + fh / 2 - fh * 0.06 - ry, 2 * rx, 2 * ry),
                                       rect(eye_mid[0] - D * 0.85, chin - D * 0.4, D * 1.7, D * 1.4)]), d * F(0.02))
    contour_inside = G.gauss(G.draw(W, H, [polygon(face.contour)]), d * F(0.01))
    Tb = G.gauss(T, d * F(0.035))
    TB = np.maximum(smoothstep(0.28, 0.42, Tb) * skin_bound, contour_inside) * A

    # Hair: inside the head ellipse, above the chin line and only where dark tones close up (a light arm is not hair).
    # Clothes: below the chin, inside the shoulder template and fully opaque (a selfie arm stays outside the template).
    rx, ry = fw * 0.7, fh * 0.95
    head = G.gauss(G.draw(W, H, [ellipse(fx + fw / 2 - rx, fy + fh / 2 - fh * 0.25 - ry, 2 * rx, 2 * ry)]), d * F(0.03))
    rx, ry = D * 2.45, D * 1.85
    shoulders = G.gauss(G.draw(W, H, [ellipse(eye_mid[0] - rx, chin + D * 1.95 - ry, 2 * rx, 2 * ry)]), d * F(0.012))
    Kc = G.gauss(K, d * F(0.03))
    above = (1 - smoothstep(F(chin) - F(0.45) * d, F(chin) - F(0.05) * d, np.arange(H, dtype=F)))[:, None]
    SB = A * (1 - TB) * above * head * smoothstep(0.25, 0.45, Kc)
    KY = smoothstep(0.01, 0.06, A) * (1 - TB) * (1 - SB) * (1 - above) * shoulders

    # Face details do not weigh in the skin toning (eyes, brows, lips); the gaps fill from the skin around them
    shapes = [polygon(scaled(face.left_eye, 1.3)), polygon(scaled(face.right_eye, 1.3))]
    for brow in (face.left_brow, face.right_brow):
        shapes += [line(brow, D * 0.24), polygon(brow)]
    shapes.append(polygon(scaled(face.outer_lips, 1.1)))
    details = G.gauss(G.draw(W, H, shapes), d * F(0.008))

    # ---------- tone (cel) shading ----------
    # The local colour (albedo) is held flat over a wide region; light and shadow come down to a few flat tones.
    # thresholds: percentiles of the region's shading ratio; factors: brightness of each tone (len(thresholds) + 1)
    def toon(cover, weight, sigma_color, sigma_shade, thresholds, factors, soft=0.016):
        albedo = G.fill_gauss(rgb, weight, sigma_color)
        inside = cover > 0.002
        with np.errstate(divide='ignore', invalid='ignore'):
            ratio = np.where(inside, Y / np.maximum(luma(albedo[..., 0], albedo[..., 1], albedo[..., 2]), F(0.02)), F(1))
        shade = G.fill_gauss(ratio, weight, sigma_shade)
        sample = np.sort(shade.ravel()[::5][weight.ravel()[::5] > 0.6])
        if len(sample):
            n = F(len(sample))
            thresholds = [sample[min(len(sample) - 1, int(F(e) * n))] for e in thresholds]
        factors = [F(c) for c in factors]
        v = np.full(shade.shape, factors[0], F)
        for k, e in enumerate(thresholds):
            e = F(e)
            v = v + (factors[k + 1] - factors[k]) * smoothstep(e - F(soft), e + F(soft), shade)
        q = np.where(inside, v, F(1))
        return np.where(inside[..., None], albedo * v[..., None], F(1)), q

    # ---------- composite (premultiplied) ----------
    out = np.zeros((H, W, 3), F)
    out_a = np.zeros((H, W), F)

    def layer(m, paint):
        nonlocal out, out_a
        on = m > 0.001
        a = m[..., None]
        out = np.where(on[..., None], out * (1 - a) + paint * a, out)
        out_a = np.where(on, out_a * (1 - m) + m, out_a)

    # Clothes: large, plain shadow shapes
    weight = KY * ((1 - K * F(0.5)) * A)
    t, q = toon(KY, weight, d * F(0.25), d * F(0.07), [0.25, 0.82], [0.78, 1.0, 1.12])
    layer(KY, clothes * q[..., None] if clothes is not None else adjust(t, 0.1, 1.05))

    # Skin: one local colour, four flat tones
    weight = TB * ((1 - K) * (1 - details))
    t, q = toon(TB, weight, d * F(0.25), d * F(0.045), [0.07, 0.3, 0.9], [0.72, 0.86, 1.0, 1.08], soft=0.02)
    paint = adjust(t, warmth, saturation)
    k = np.maximum(F(0), 1 - q)  # warmer and more saturated in shadow
    paint[..., 0] = clamp(paint[..., 0] * (1 + F(0.1) * k))
    paint[..., 2] = clamp(paint[..., 2] * (1 - F(0.06) * k))
    layer(TB, paint)

    # Hair colour (also for brows, lashes and beard)
    hair = color(0.16, 0.11, 0.09)
    pick = ((SB > 0.8) & (K > 0.8)).ravel()[::3]
    if pick.any():
        n = F(pick.sum())
        hair = np.array([G.f32_sum(photo[..., c].ravel()[::3][pick]) / n for c in range(3)], F)

    # Beard: density of dark hair in the skin region; from mid nose down, face details out; two soft tones
    nose = G.gauss(G.draw(W, H, [polygon(scaled(face.nose, 1.2))]), d * F(0.01))
    below = smoothstep(F(eye_mid[1]) + F(0.45) * d, F(eye_mid[1]) + F(0.65) * d, np.arange(H, dtype=F))[:, None]
    raw = np.where(below > 0, K * TB * (1 - details) * (1 - nose) * below, F(0))
    S = G.gauss(raw, d * F(0.05))
    most = S.max() if S.size else F(0)
    with np.errstate(divide='ignore', invalid='ignore'):
        density = np.where(S > 0, (F(0.34) * smoothstep(F(0.22) * most, F(0.3) * most, S)
                                   + F(0.16) * smoothstep(F(0.5) * most, F(0.58) * most, S)) * TB, F(0))
    layer(density, mix(hair, color(0.12, 0.1, 0.1), 0.3))

    # Nostrils: the darkest small shapes in the nose region
    nose = G.gauss(G.draw(W, H, [polygon(face.nose)]), d * F(0.006))
    m = np.where(nose > 0.01, nose * (1 - smoothstep(0.2, 0.27, Y)), F(0))
    mb = G.gauss(m, d * F(0.006))
    layer(np.where(mb > 0, smoothstep(0.3, 0.5, mb) * F(0.75), F(0)), color(0.36, 0.19, 0.15))

    # Lips and the mouth line
    lips = G.gauss(G.draw(W, H, [polygon(face.outer_lips)]), d * F(0.004)) * A
    t, _ = toon(lips, lips, d * F(0.06), d * F(0.015), [0.3, 0.82], [0.85, 1.0, 1.1])
    layer(lips, adjust(t, 0.15, 1.15))
    mouth = G.gauss(G.draw(W, H, [line(face.inner_lips, D * 0.022, closed=True)]), d * F(0.003))
    layer(mouth * F(0.8), color(0.4, 0.19, 0.17))

    # Brows: pixels darker than the skin and far from the skin colour; one clean tone
    shapes = []
    for brow in (face.left_brow, face.right_brow):
        shapes += [line(brow, D * 0.3), polygon(brow)]
    region = G.gauss(G.draw(W, H, shapes), d * F(0.012))
    raw = np.where(region > 0.01, (1 - smoothstep(0.3, 0.48, Y)) * (1 - T * F(0.6)) * region, F(0))
    hb = G.gauss(raw, d * F(0.012))
    layer(np.where(hb > 0.01, smoothstep(0.3, 0.45, hb), F(0)), mix(hair, color(0.08, 0.06, 0.05), 0.35))

    # ---------- eyes: the photo's eye shape (a little more open), a bright iris and a catch light ----------
    def draw_eye(p0, pupil):
        nonlocal out, out_a
        if len(p0) < 6:
            return
        mx, my = G.center(p0)
        p = scaled(p0, eye_scale, eye_scale * eye_open)
        left = min(p, key=lambda q: q[0])
        right = max(p, key=lambda q: q[0])
        width = max(1.0, right[0] - left[0])

        def line_y(x):
            return left[1] + (right[1] - left[1]) * (x - left[0]) / width
        upper = sorted([q for q in p if q[1] <= line_y(q[0]) + 0.5], key=lambda q: q[0])
        lower = sorted([q for q in p if q[1] >= line_y(q[0]) - 0.5], key=lambda q: q[0])
        top = min((q[1] for q in upper), default=my)
        bottom = max((q[1] for q in lower), default=my)
        height = max(1.0, bottom - top)

        # Iris centre: the pupil point pulled a little towards the eye centre, scaled with the enlargement
        ox, oy = pupil if pupil is not None else (mx, my)
        ox, oy = ox + (mx - ox) * 0.3, oy + (my - oy) * 0.3
        cx, cy = mx + (ox - mx) * eye_scale, my + (oy - my) * eye_scale * eye_open
        ir = width * 0.22
        irf = F(ir)

        # Iris colour: the mid tones of the photo's iris region, livened up
        r0 = max(2, int(ir / eye_scale * 0.8))
        icx, icy = int(ox), int(oy)
        ys = np.arange(max(0, icy - r0), min(H - 1, icy + r0) + 1)
        xs = np.arange(max(0, icx - r0), min(W - 1, icx + r0) + 1)
        inside = ((xs[None, :] - icx) ** 2 + (ys[:, None] - icy) ** 2 <= r0 * r0)
        yb = Y[ys[:, None], xs[None, :]]
        inside &= (yb > 0.14) & (yb < 0.62)
        if inside.any():
            n = F(inside.sum())
            mean = np.array([G.f32_sum(photo[ys[:, None], xs[None, :], c][inside]) / n for c in range(3)], F)
        else:
            mean = color(0.42, 0.52, 0.6)
        iris = adjust(mean, 0, 1.5)

        sclera = G.gauss(G.draw(W, H, [polygon(p)]), d * F(0.0035))
        aa = d * F(0.004)
        x0, x1 = max(0, int(left[0] - ir)), min(W - 1, int(right[0] + ir))
        y0, y1 = max(0, int(top - ir)), min(H - 1, int(bottom + ir))
        if x1 < x0 or y1 < y0:
            return
        xs, ys = np.arange(x0, x1 + 1, dtype=np.float64), np.arange(y0, y1 + 1, dtype=np.float64)
        s = sclera[y0:y1 + 1, x0:x1 + 1]
        fx = np.broadcast_to((xs - cx).astype(F)[None, :], s.shape)
        fy = np.broadcast_to((ys - cy).astype(F)[:, None], s.shape)
        r = np.sqrt(fx * fx + fy * fy)
        # Sclera: a little shadow towards the corners and under the upper lid
        corner = smoothstep(0.55, 1.0, (np.abs(xs - mx) / (width / 2)).astype(F))[None, :]
        lid = (1 - smoothstep(0, 0.45, ((ys - top) / height).astype(F)))[:, None]
        c = mix(color(0.95, 0.935, 0.91), color(0.72, 0.66, 0.64), F(0.35) * corner + F(0.3) * lid)
        # Iris: lid shadow at the top, light at the bottom; dark outer ring; pupil
        iris_a = 1 - smoothstep(irf - aa, irf + aa, r)
        vertical = clamp((fy / irf + 1) / 2)
        k = F(0.68) + F(0.45) * vertical
        k = k * (1 - F(0.5) * smoothstep(0.7, 0.94, r / irf))
        inner = clamp(iris * k[..., None])
        inner = mix(inner, color(0.05, 0.045, 0.045), 1 - smoothstep(irf * F(0.4) - aa, irf * F(0.4) + aa, r))
        c = np.where((iris_a > 0)[..., None], mix(c, inner, iris_a), c)
        # Catch lights: a large one top left, a small one bottom right
        p1x, p1y = fx + irf * F(0.34), fy + irf * F(0.36)
        p1 = 1 - smoothstep(irf * F(0.2) - aa, irf * F(0.2) + aa, np.sqrt(p1x * p1x + p1y * p1y))
        p2x, p2y = fx - irf * F(0.3), fy - irf * F(0.32)
        p2 = 1 - smoothstep(irf * F(0.09) - aa, irf * F(0.09) + aa, np.sqrt(p2x * p2x + p2y * p2y))
        c = mix(c, color(1, 1, 1), np.maximum(p1 * F(0.95), p2 * F(0.8)) * iris_a)
        on = s > 0.002
        block, block_a = out[y0:y1 + 1, x0:x1 + 1], out_a[y0:y1 + 1, x0:x1 + 1]
        block[...] = np.where(on[..., None], block * (1 - s[..., None]) + c * s[..., None], block)
        block_a[...] = np.where(on, block_a * (1 - s) + s, block_a)

        # Lash line (upper lid), a little longer at the outer corner; lower lid and lid crease thin
        lash = list(upper)
        if mx < eye_mid[0] and lash:
            lash.insert(0, (lash[0][0] - D * 0.035, lash[0][1] - D * 0.012))
        elif mx >= eye_mid[0] and lash:
            lash.append((lash[-1][0] + D * 0.035, lash[-1][1] - D * 0.012))
        lashes = G.gauss(G.draw(W, H, [line(lash, D * 0.032)]), d * F(0.002))
        lower_lid = G.gauss(G.draw(W, H, [line(lower, D * 0.012)]), d * F(0.002))
        crease = [(x, y - D * 0.1) for x, y in scaled(upper[1:-1], 1.12)]
        crease = G.gauss(G.draw(W, H, [line(crease, D * 0.012)]), d * F(0.002))
        dark = mix(hair, color(0.05, 0.04, 0.04), 0.5)
        layer(lashes, dark)
        layer(lower_lid * F(0.4), dark)
        layer(crease * F(0.35), color(0.45, 0.27, 0.22))

    draw_eye(face.left_eye, face.left_pupil)
    draw_eye(face.right_eye, face.right_pupil)

    # ---------- hair (and headphones): local colour kept, glossy locks stand out ----------
    weight = SB * (F(0.3) + F(0.7) * K)
    t, _ = toon(SB, weight, d * F(0.06), d * F(0.02), [0.42, 0.88], [0.6, 1.0, 1.55])
    layer(SB, adjust(t, 0.1, 1.1))

    # ---------- outlines: thin lines along the silhouette and the skin edge (hairline, ears, collar) ----------
    Ab = G.gauss(out_a, d * F(0.008) * outline_width)
    TBb = G.gauss(TB, d * F(0.005) * outline_width)
    outer = smoothstep(0.06, 0.24, Ab) * (1 - smoothstep(0.5, 0.75, Ab))
    e = 1 - np.abs(2 * TBb - 1)
    inner_line = smoothstep(0.55, 0.9, e) * smoothstep(0.9, 0.99, Ab) * F(0.6)
    layer(np.maximum(outer, inner_line) * F(0.9), outline_color)

    # ---------- output ----------
    with np.errstate(divide='ignore', invalid='ignore'):
        straight = np.where(out_a[..., None] > 0, out / out_a[..., None], F(0))
    visible = (out_a > 0)[..., None]
    result = np.where(visible, np.dstack([G.to_byte(straight), G.to_byte(out_a)]), np.uint8(0))
    G.write_png(out_path, result)
    G.write_face_json(out_path, W, H, face)
    print(f'Yazildi: {out_path.absolute()} ({W}x{H})')


if __name__ == '__main__':
    main(sys.argv)
