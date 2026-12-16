# UyduMozaik: NASA GIBS WMTS (EPSG:3857) karolarindan bir bolgenin uydu mozaigini indirir ve tek JPEG'e birlestirir
# (ortak altyapi, Kural 9). Cikti Remotion'daki Ortak/Video/UyduHarita.tsx bileseninin bekledigi bicimdedir:
#   <ad>.jpg ve <ad>.json = {"zum", "karoX", "karoY", "genislik", "yukseklik", "katman", "kaynak"}
# Katmanlar (kamu mali, NASA): BlueMarble_NextGeneration, BlueMarble_ShadedRelief, BlueMarble_ShadedRelief_Bathymetry (zum <= 8).
# Yuksek cozunurluk: gunluk katmanlar --tarih, --matris ve --uzanti ile secilir; ornegin HLS (Harmonized Landsat Sentinel-2,
# ~30 m) icin: --katman HLS_S30_Nadir_BRDF_Adjusted_Reflectance --tarih 2025-07-11 --matris GoogleMapsCompatible_Level12
# --uzanti png --kaynak "NASA GIBS, HLS S30; Contains modified Copernicus Sentinel data 2025" (atif zorunlu).
# Indirme Kural 8'e uyar: her karo arasinda rastgele kisa bekleme, her 20 karoda bir daha uzun mola; karolar onbellege alinir.
# Kullanim:
#   python3 -I Araclar/UyduMozaik.py --kutu -26 -38 58 40 --zum 6 --cikti Remotion/Public/Ortak/Uydu/AfrikaZ6 \
#       [--katman BlueMarble_ShadedRelief_Bathymetry] [--onbellek <klasor>]
# --kutu: bati guney dogu kuzey (derece)
# --url: NASA GIBS disindaki WMTS kaynaklari icin karo adresi sablonu ({z}, {x}, {y}); ornegin EOX Sentinel-2 cloudless 2016
#   (CC BY 4.0, atif zorunlu): https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg
#   Lisansi her kaynak icin ayrica dogrulanir; NC lisansli katmanlar (EOX 2018 ve sonrasi) kullanilmaz (Kural 10).
#   EOX 2017 katmani (CC BY 4.0) Kore gibi bazi bolgelerde bos (beyaz) karo dondurur; once tek karo ile sinanir.
import argparse
import io
import json
import math
import random
import time
import urllib.request
from pathlib import Path

from PIL import Image

KAYNAK = "NASA Earth Observatory, Blue Marble; NASA GIBS uzerinden (kamu mali)"
URL = "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/{katman}/default/{tarih}/{matris}/{z}/{y}/{x}.{uzanti}"
UA = {"User-Agent": "MapTileClient/1.0 (python-urllib)"}


def karo(lon: float, lat: float, z: int) -> tuple[float, float]:
	lat = max(-85.0, min(85.0, lat))
	n = 2**z
	x = (lon + 180.0) / 360.0 * n
	y = (1.0 - math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) / math.pi) / 2.0 * n
	return x, y


a = argparse.ArgumentParser()
a.add_argument("--kutu", nargs=4, type=float, required=True, metavar=("BATI", "GUNEY", "DOGU", "KUZEY"))
a.add_argument("--zum", type=int, required=True)
a.add_argument("--cikti", required=True, help="uzantisiz cikti yolu; .jpg ve .json yazilir")
a.add_argument("--katman", default="BlueMarble_ShadedRelief_Bathymetry")
a.add_argument("--onbellek", default=None)
a.add_argument("--kalite", type=int, default=90)
a.add_argument("--tarih", default="default", help="gunluk katmanlarda YYYY-AA-GG")
a.add_argument("--matris", default="GoogleMapsCompatible_Level8", help="TileMatrixSet; zum ust siniri adindaki sayidir")
a.add_argument("--uzanti", default="jpeg")
a.add_argument("--kaynak", default=None, help="json'a yazilacak kaynak ve atif metni")
a.add_argument("--url", default=None, help="karo adresi sablonu ({z}, {x}, {y}); verilmezse NASA GIBS")
g = a.parse_args()

enFazla = 18 if g.url else int("".join(ch for ch in g.matris.split("Level")[-1] if ch.isdigit()) or 8)
if not 0 <= g.zum <= enFazla:
	raise SystemExit(f"{g.matris} en fazla zum {enFazla} sunar")
bati, guney, dogu, kuzey = g.kutu
x0f, y0f = karo(bati, kuzey, g.zum)
x1f, y1f = karo(dogu, guney, g.zum)
x0, y0, x1, y1 = int(math.floor(x0f)), int(math.floor(y0f)), int(math.floor(x1f)), int(math.floor(y1f))
sutun, satir = x1 - x0 + 1, y1 - y0 + 1
print(f"zum {g.zum}: karo x {x0}-{x1}, y {y0}-{y1} ({sutun * satir} karo, {sutun * 256}x{satir * 256} px)")

onbellekAdi = ("Url" + "".join(ch for ch in g.url.split("/wmts/")[-1].split("/")[1] if ch.isalnum())) if g.url else f"{g.katman}{'' if g.tarih == 'default' else g.tarih}"
onbellek = Path(g.onbellek or Path(g.cikti).parent / f".Onbellek{onbellekAdi}") / str(g.zum)
onbellek.mkdir(parents=True, exist_ok=True)
mozaik = Image.new("RGB", (sutun * 256, satir * 256))
sayac = 0
for ty in range(y0, y1 + 1):
	for tx in range(x0, x1 + 1):
		dosya = onbellek / f"{tx}_{ty}.jpg"
		if not dosya.exists():
			url = g.url.format(z=g.zum, x=tx, y=ty) if g.url else URL.format(katman=g.katman, tarih=g.tarih, matris=g.matris, uzanti=g.uzanti, z=g.zum, x=tx, y=ty)
			for deneme in range(4):
				try:
					with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
						dosya.write_bytes(r.read())
					break
				except Exception as e:  # noqa: BLE001
					bekle = 5 * (deneme + 1) + random.uniform(0, 3)
					print(f"  {tx},{ty} hata ({e}); {bekle:.0f} sn sonra tekrar")
					time.sleep(bekle)
			else:
				raise SystemExit(f"karo indirilemedi: {url}")
			sayac += 1
			time.sleep(random.uniform(0.3, 1.0))
			if sayac % 20 == 0:
				time.sleep(random.uniform(3, 6))
		karo_ = Image.open(io.BytesIO(dosya.read_bytes()))
		if karo_.mode in ("RGBA", "LA", "P"):
			karo_ = karo_.convert("RGBA")
			zemin = Image.new("RGBA", karo_.size, (8, 14, 24, 255))  # veri olmayan (seffaf) alanlar koyu deniz tonu
			karo_ = Image.alpha_composite(zemin, karo_)
		mozaik.paste(karo_.convert("RGB"), ((tx - x0) * 256, (ty - y0) * 256))

cikti = Path(g.cikti)
cikti.parent.mkdir(parents=True, exist_ok=True)
mozaik.save(cikti.with_suffix(".jpg"), quality=g.kalite, optimize=True)
bilgi = {
	"zum": g.zum,
	"karoX": x0,
	"karoY": y0,
	"genislik": mozaik.width,
	"yukseklik": mozaik.height,
	"katman": g.url.split("/wmts/")[-1].split("/")[1] if g.url else g.katman,
	"kaynak": g.kaynak or KAYNAK,
	**({"tarih": g.tarih} if g.tarih != "default" else {}),
}
cikti.with_suffix(".json").write_text(json.dumps(bilgi, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"yazildi: {cikti.with_suffix('.jpg')} ({mozaik.width}x{mozaik.height}), yeni indirilen karo {sayac}")
