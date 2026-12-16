# SikkeKirp: zemini ayrilmis eser PNG'sini (KonuAyir ciktisi) temizler ve kenarindan kirpar.
#  --elips: alfa maskesine moment yontemiyle elips oturtup disini atar (muze vitrin tirnaklari ve kenardaki
#           kumas yansimasi gider); --daralt ile elips kucultulur (oran).
#  --kenar: alfa maskesini piksel cinsinden iceri ceker (renkli sacak temizligi).
# Kullanim: ~/.local/share/uv/tools/mflux/bin/python Araclar/SikkeKirp.py <girdi.png> <cikti.png> [--elips] [--daralt 0.96] [--kenar 2] [--bosluk 12]
import argparse

import numpy as np
from PIL import Image, ImageFilter

a = argparse.ArgumentParser()
a.add_argument("girdi")
a.add_argument("cikti")
a.add_argument("--elips", action="store_true")
a.add_argument("--daralt", type=float, default=0.96)
a.add_argument("--kenar", type=int, default=0)
a.add_argument("--bosluk", type=int, default=12)
a.add_argument("--kirmiziTemizle", action="store_true", help="kirmizi kumas zeminden kalan sacagi siler (altin tonlarina dokunmaz)")
g = a.parse_args()

r = Image.open(g.girdi).convert("RGBA")
alfa = np.asarray(r)[:, :, 3].astype(np.float32) / 255

if g.kirmiziTemizle:
    rgb = np.asarray(r)[:, :, :3].astype(np.float32)
    kirmizilik = rgb[:, :, 0] / (rgb[:, :, 1] + 8)  # altin ~1.2, kumas kirmizisi 2'nin uzerinde
    maske = np.clip((2.1 - kirmizilik) / 0.5, 0, 1)
    # Yalnizca dis kenar seridinde uygula: icerideki koyu kizil gölgeler eserin kendisidir
    serit = max(6, int(0.035 * max(alfa.shape)))
    ic = Image.fromarray(((alfa > 0.5) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(serit * 2 + 1))
    ic = np.asarray(ic.filter(ImageFilter.GaussianBlur(serit / 3))).astype(np.float32) / 255
    maske = np.maximum(maske, ic)
    temizMaske = Image.fromarray((maske * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))
    alfa = alfa * (np.asarray(temizMaske).astype(np.float32) / 255)

if g.elips:
    # En buyuk agirlikli kitleye elips oturt (ikinci momentler); tirnaklar kucuk oldugundan etkisi azdir
    ys, xs = np.nonzero(alfa > 0.5)
    w = alfa[ys, xs]
    cx, cy = np.average(xs, weights=w), np.average(ys, weights=w)
    kov = np.cov(np.vstack([xs - cx, ys - cy]), aweights=w)
    ozDeg, ozVek = np.linalg.eigh(kov)
    yaricap = 2.0 * np.sqrt(ozDeg) * g.daralt  # duzgun dolu elipste yari eksen = 2 * sigma
    yy, xx = np.mgrid[0 : alfa.shape[0], 0 : alfa.shape[1]]
    d = np.stack([xx - cx, yy - cy], axis=-1) @ ozVek
    uzaklik = np.sqrt((d[..., 0] / yaricap[0]) ** 2 + (d[..., 1] / yaricap[1]) ** 2)
    elips = np.clip((1.0 - uzaklik) * max(yaricap) / 1.5, 0, 1)  # ~1.5 piksellik yumusak kenar
    alfa = np.minimum(alfa, elips)

if g.kenar > 0:
    m = Image.fromarray((alfa * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(g.kenar * 2 + 1))
    alfa = np.asarray(m.filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32) / 255

piks = np.asarray(r).copy()
piks[:, :, 3] = (alfa * 255).astype(np.uint8)
ys, xs = np.nonzero(alfa > 0.02)
b = g.bosluk
kutu = (max(0, xs.min() - b), max(0, ys.min() - b), min(alfa.shape[1], xs.max() + b + 1), min(alfa.shape[0], ys.max() + b + 1))
Image.fromarray(piks).crop(kutu).save(g.cikti)
print(f"Yazildi: {g.cikti} ({kutu[2] - kutu[0]}x{kutu[3] - kutu[1]})")
