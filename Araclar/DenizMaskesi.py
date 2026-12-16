# DenizMaskesi: uydu mozaiginde acik denizi duz bir renge boyar (ortak arac, Kural 9). Gunluk uydu katmanlarinda (HLS gibi)
# denizde uydu gecislerinin birlesim izleri, parlama ve bulut golgeleri gorunur; haritada bunlar dikkat dagitir. Kara maskesi
# Natural Earth 10m kara poligonundan (kamu mali) cizilir ve kiyidan biraz denize tasan bir tamponla genisletilir; boylece
# kumsal, gelgit duzlugu ve kiyi seridi korunur, yalnizca acik deniz duzlesir. Gecis yumusak (bulanik maske) yapilir.
# Girdi UyduMozaik.py ciktisidir (<ad>.jpg ve <ad>.json); sonuc ayni dosyanin uzerine yazilir, ozgun <ad>Ham.jpg olarak saklanir.
# Kullanim:
#   python -I Araclar/DenizMaskesi.py --mozaik Remotion/Public/Ortak/Uydu/NormandiyaHlsZ11 --kara <ne_10m_land klasoru veya .geojson> \
#       [--renk 0B1826] [--tampon 0.003] [--yumusatma 4] [--doku 0.18] [--referans Remotion/Public/Ortak/Uydu/FransaZ8]
# --referans: kara piksellerinin kanal ortalamasini baska bir mozaigin (ornegin Blue Marble) ayni bolgedeki kara ortalamasina
#   esitler; boylece ince mozaik kaba mozaigin uzerinde ton farki (dikdortgen izi) birakmaz. --yalnizParlaklik ile tek kazanc
#   kullanilir (ton korunur, yalnizca parlaklik esitlenir; kanal kanal esitleme Kore'de karayi kiremit tonuna kaydirmisti).
# --doku: denizde ozgun goruntunun ne kadarinin (0-1) dusuk frekansli olarak birakilacagi (tamamen duz deniz yapay gorunmesin)
import argparse
import json
import math
import shutil
from pathlib import Path

import shapefile
from PIL import Image, ImageChops, ImageDraw, ImageFilter
from shapely.geometry import box, shape
from shapely.ops import unary_union

Image.MAX_IMAGE_PIXELS = None
a = argparse.ArgumentParser()
a.add_argument("--mozaik", required=True)
a.add_argument("--kara", required=True)
a.add_argument("--renk", default="0B1826")
a.add_argument("--tampon", type=float, default=0.003)
a.add_argument("--yumusatma", type=float, default=4)
a.add_argument("--doku", type=float, default=0.18)
a.add_argument("--referans", default=None)
a.add_argument("--yalnizParlaklik", action="store_true", help="referansla esitlemede kanallara ayni kazanc: ton degismez, yalnizca parlaklik esitlenir")
g = a.parse_args()

yol = Path(g.mozaik)
bilgi = json.loads(yol.with_suffix(".json").read_text(encoding="utf-8"))
ham = yol.with_name(yol.name + "Ham.jpg")
if not ham.exists():
	shutil.copy(yol.with_suffix(".jpg"), ham)
im = Image.open(ham).convert("RGB")
z, kx, ky = bilgi["zum"], bilgi["karoX"], bilgi["karoY"]
W, H = im.size


def px(lon, lat):
	n = 256 * 2**z
	x = (lon + 180) / 360 * n - kx * 256
	y = (1 - math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) / math.pi) / 2 * n - ky * 256
	return x, y


def lonlat(x, y):
	n = 256 * 2**z
	lon = (x + kx * 256) / n * 360 - 180
	lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (y + ky * 256) / n))))
	return lon, lat


b0 = lonlat(0, H)
b1 = lonlat(W, 0)
kutu = box(b0[0] - 0.1, b0[1] - 0.1, b1[0] + 0.1, b1[1] + 0.1)
# --kara: ne_10m_land shapefile klasoru veya ayni verinin GeoJSON dosyasi (.geojson)
if str(g.kara).endswith(".geojson"):
	sekiller = [shape(f["geometry"]) for f in json.loads(Path(g.kara).read_text(encoding="utf-8"))["features"]]
else:
	sekiller = [shape(s.__geo_interface__) for s in shapefile.Reader(f"{g.kara}/ne_10m_land.shp").shapes()]
kara = unary_union([s.intersection(kutu) for s in sekiller if s.intersects(kutu)])
kara = kara.buffer(g.tampon)
maske = Image.new("L", (W, H), 0)
d = ImageDraw.Draw(maske)
for p in getattr(kara, "geoms", [kara]):
	if p.is_empty:
		continue
	d.polygon([px(x, y) for x, y in p.exterior.coords], fill=255)
	for i in p.interiors:
		d.polygon([px(x, y) for x, y in i.coords], fill=0)
if g.referans:
	import numpy as np
	ref = Path(g.referans)
	rb = json.loads(ref.with_suffix(".json").read_text(encoding="utf-8"))
	rim = Image.open(ref.with_suffix(".jpg")).convert("RGB")
	rz = rb["zum"]
	def rpx(lon, lat):
		n = 256 * 2**rz
		return (lon + 180) / 360 * n - rb["karoX"] * 256, (1 - math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) / math.pi) / 2 * n - rb["karoY"] * 256
	# referansin bu mozaik kutusuna dusen bolgesi, ayni boyuta olceklenir
	x0, y0 = rpx(b0[0], b1[1])
	x1, y1 = rpx(b1[0], b0[1])
	rk = np.asarray(rim.crop((round(x0), round(y0), round(x1), round(y1))).resize((W // 8, H // 8), Image.BILINEAR)).astype(float)
	ik = np.asarray(im.resize((W // 8, H // 8), Image.BILINEAR)).astype(float)
	mk = np.asarray(maske.resize((W // 8, H // 8))) > 200
	mk &= rk.sum(2) > 30  # referansta veri olmayan kenarlar disarida
	kazanc = rk[mk].mean(0) / np.maximum(1, ik[mk].mean(0))
	if g.yalnizParlaklik:
		# kanal kanal esitleme renk tonunu kaydirabilir (ornegin yesili sicak kahveye); burada tek kazanc kullanilir
		kazanc = np.full(3, rk[mk].mean() / max(1.0, ik[mk].mean()))
	print("renk kazanci (R, G, B):", [round(k, 3) for k in kazanc])
	im = Image.fromarray(np.clip(np.asarray(im).astype(float) * kazanc, 0, 255).astype("uint8"))
	bilgiRenk = [round(float(k), 3) for k in kazanc]
maske = maske.filter(ImageFilter.GaussianBlur(g.yumusatma))
renk = tuple(int(g.renk[i : i + 2], 16) for i in (0, 2, 4))
duz = Image.new("RGB", (W, H), renk)
if g.doku > 0:
	# ozgun denizin cok bulanik hali, dusuk oranda: renk gecisleri kalir, birlesim izleri ve keskin kenarlar kaybolur
	yumusak = im.resize((max(1, W // 64), max(1, H // 64)), Image.BILINEAR).resize((W, H), Image.BILINEAR)
	duz = Image.blend(duz, yumusak, g.doku)
sonuc = Image.composite(im, duz, maske)
sonuc.save(yol.with_suffix(".jpg"), quality=90, optimize=True)
bilgi["denizMaskesi"] = f"Natural Earth 10m kara (tampon {g.tampon} derece), deniz rengi #{g.renk}, doku {g.doku}" + (f", renk esleme {g.referans} kazanc {bilgiRenk}" if g.referans else "")
yol.with_suffix(".json").write_text(json.dumps(bilgi, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"yazildi: {yol.with_suffix('.jpg')} ({W}x{H}); ozgun: {ham.name}")
