# HaritaEkleri: TarihiSinirlar.py ciktisindaki bir kartin bolgelerinden harita ek katmanlari uretir (ortak altyapi, Kural 9).
#   - ortak sinirlar: her komsu bolge cifti icin paylasilan sinir cizgisi (cizgi cizme ve vurgulama icin)
#   - duz parcalar: sadelestirilmis ortak sinirlarda belli bir uzunlugun ustundeki duz parcalar (enlem/boylam veya baska duz cizgi)
#   - nehirler: Natural Earth 10m nehir orta cizgilerinden adla secilen nehirler
#   - elle cizgiler: tanim dosyasinda boylam-enlem noktalariyla verilen cizgiler (kaynagi tanimda yazilir)
# Cikti koordinatlari Web Mercator dunya birimidir (0-256), UyduHarita.tsx ve TarihiSinirlar.py ile ayni.
# Kullanim:
#   python -I Araclar/HaritaEkleri.py --sinirlar Sinirlar.json --kart Ulkeler --ne HamNE --cikti Ekler.json \
#       [--nehirler "Congo,Niger"] [--duzEnAz 1.5] [--cizgiler Cizgiler.json] [--haric "AV-"]
# Cizgiler.json: {"cizgiler": [{"id": "...", "kaynak": "...", "noktalar": [[lon, lat], ...]}]}
import argparse
import json
import math

import shapefile
from shapely.geometry import LineString, MultiLineString, Polygon, shape
from shapely.ops import linemerge, unary_union


def lonlat(x, y):
	lon = x / 256.0 * 360.0 - 180.0
	lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / 256.0))))
	return lon, lat


def mercator(lon, lat):
	lat = max(-85.0, min(85.0, lat))
	return (lon + 180.0) / 360.0 * 256.0, (1.0 - math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) / math.pi) / 2.0 * 256.0


def yuvarla(koordinatlar):
	return [[round(x, 4), round(y, 4)] for x, y in koordinatlar]


def cizgiler(g):
	if g.is_empty:
		return []
	if g.geom_type == 'LineString':
		return [g]
	if g.geom_type == 'MultiLineString':
		return list(g.geoms)
	if g.geom_type == 'GeometryCollection':
		return [p for q in g.geoms for p in cizgiler(q)]
	return []


ap = argparse.ArgumentParser()
ap.add_argument('--sinirlar', required=True)
ap.add_argument('--kart', required=True)
ap.add_argument('--ne', required=True)
ap.add_argument('--cikti', required=True)
ap.add_argument('--nehirler', default='')
ap.add_argument('--duzEnAz', type=float, default=1.5, help='duz parca en az uzunlugu (derece)')
ap.add_argument('--duzTolerans', type=float, default=0.03, help='duzluk icin sadelestirme toleransi (derece)')
ap.add_argument('--cizgiler')
ap.add_argument('--haric', default='', help='bu onekle baslayan bolgeler atlanir (virgulle)')
a = ap.parse_args()

veri = json.load(open(a.sinirlar, encoding='utf-8'))
kart = next(k for k in veri['kartlar'] if k['id'] == a.kart)
haric = [h for h in a.haric.split(',') if h]

# Bolgeleri boylam-enlem poligonlarina geri cevir (komsuluk ve duzluk derece cinsinden olculur)
bolgeler = {}
for b in kart['bolgeler']:
	if any(b['id'].startswith(h) for h in haric):
		continue
	parcalar = []
	for poligon in b['p']:
		halkalar = [[lonlat(x, y) for x, y in halka] for halka in poligon]
		p = Polygon(halkalar[0], halkalar[1:])
		if not p.is_valid:
			p = p.buffer(0)
		parcalar.append(p)
	bolgeler[b['id']] = unary_union(parcalar)

ortak = []
duz = []
kimlikler = sorted(bolgeler)
for i, k1 in enumerate(kimlikler):
	g1 = bolgeler[k1]
	for k2 in kimlikler[i + 1:]:
		g2 = bolgeler[k2]
		if not g1.buffer(0.02).intersects(g2):
			continue
		# paylasilan sinir: iki sinirin birbirine cok yakin kisimlari (kucuk tamponla kesisim)
		paylasilan = g1.boundary.intersection(g2.buffer(0.01))
		parcalar = [c for c in cizgiler(linemerge(cizgiler(paylasilan)) if cizgiler(paylasilan) else paylasilan) if c.length > 0.05]
		if not parcalar:
			continue
		uzunluk = sum(c.length for c in parcalar)
		ortak.append({'a': k1, 'b': k2, 'uzunluk': round(uzunluk, 2), 'cizgiler': [yuvarla(mercator(x, y) for x, y in c.coords) for c in parcalar]})
		# duz parcalar: sadelestirilmis cizgide uzun tek parcalar
		for c in parcalar:
			s = c.simplify(a.duzTolerans, preserve_topology=False)
			nk = list(s.coords)
			for p, q in zip(nk, nk[1:]):
				d = math.hypot(q[0] - p[0], q[1] - p[1])
				if d >= a.duzEnAz:
					# parca gercekten duz mu: ozgun cizginin bu araliktaki noktalari dogruya yakin mi
					dogru = LineString([p, q])
					yakin = c.intersection(dogru.buffer(a.duzTolerans * 1.5))
					if sum(x.length for x in cizgiler(yakin)) >= 0.9 * d:
						yon = math.degrees(math.atan2(q[1] - p[1], q[0] - p[0])) % 180
						tur = 'enlem' if min(yon, 180 - yon) < 1.5 else 'boylam' if abs(yon - 90) < 1.5 else 'diger'
						duz.append({'a': k1, 'b': k2, 'tur': tur, 'uzunluk': round(d, 2), 'cizgi': yuvarla([mercator(*p), mercator(*q)])})

nehirler = []
istenen = [n.strip() for n in a.nehirler.split(',') if n.strip()]
if istenen:
	r = shapefile.Reader(f'{a.ne}/ne_10m_rivers_lake_centerlines/ne_10m_rivers_lake_centerlines.shp')
	alanlar = [f[0] for f in r.fields[1:]]
	for kayit, sekil in zip(r.iterRecords(), r.iterShapes()):
		ad = kayit[alanlar.index('name')] if 'name' in alanlar else ''
		if ad in istenen:
			g = shape(sekil.__geo_interface__)
			for c in cizgiler(g):
				nehirler.append({'ad': ad, 'cizgi': yuvarla(mercator(x, y) for x, y in c.simplify(0.01).coords)})

elle = []
if a.cizgiler:
	for c in json.load(open(a.cizgiler, encoding='utf-8'))['cizgiler']:
		elle.append({'id': c['id'], 'kaynak': c.get('kaynak', ''), 'cizgi': yuvarla(mercator(lon, lat) for lon, lat in c['noktalar'])})

# Kiyi: tum bolgelerin birlesiminin dis halkalari (adalar dahil, goller haric)
birlesim = unary_union([g.buffer(0.005) for g in bolgeler.values()]).buffer(-0.005)
kiyi = []
for p in (birlesim.geoms if birlesim.geom_type == 'MultiPolygon' else [birlesim]):
	if p.area >= 0.02:
		kiyi.append(yuvarla(mercator(x, y) for x, y in p.exterior.simplify(0.01).coords))

json.dump({'kart': a.kart, 'ortakSinirlar': ortak, 'duzParcalar': duz, 'nehirler': nehirler, 'cizgiler': elle, 'kiyi': kiyi}, open(a.cikti, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'ortak sinir {len(ortak)}, duz parca {len(duz)} ({sum(d["uzunluk"] for d in duz):.0f} der), nehir parcasi {len(nehirler)}, elle cizgi {len(elle)}')
