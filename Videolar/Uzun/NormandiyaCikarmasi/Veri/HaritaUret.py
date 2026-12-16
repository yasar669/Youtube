# Normandiya videosu harita verisi uretimi (videoya ozgu): Avrupa 1944 sinir karti tanimi (Araclar/TarihiSinirlar.py girdisi)
# ve Atlantik Duvari kiyi cizgisi. Kaynaklar: HaritaNoktalari.json (avrupa1944 ulke listeleri, dogu ve Italya cephe
# hatlari; Arastirma/HaritaVerisi.md), Natural Earth 10m (kamu mali).
# Kullanim (depo kokunden): <python: shapely, pyshp> -I Videolar/Uzun/NormandiyaCikarmasi/Veri/HaritaUret.py
import json
from pathlib import Path

import shapefile
from shapely.geometry import LineString, MultiLineString, Polygon, box, shape
from shapely.ops import linemerge, unary_union

KOK = Path('Videolar/Uzun/NormandiyaCikarmasi/Veri')
d = json.load(open(KOK / 'HaritaNoktalari.json', encoding='utf-8'))
C = {c['id']: c['noktalar'] for c in d['cizgiler']}
dogu = C['dogu_cephesi_1944_06_06']
italya = C['italya_cephesi_1944_06_06']

# Cephe hattinin batisini (Mihver tarafini) kapsayan poligon
bati = dogu + [[dogu[-1][0], 30.0], [-15.0, 30.0], [-15.0, 73.0], [dogu[0][0], 73.0]]
italyaKuzey = italya + [[italya[-1][0] + 0.3, italya[-1][1] + 0.2], [14.6, 48.0], [6.0, 48.0], [6.0, 41.6]]
p = lambda ns: 'poligon:' + ';'.join(f'{x:.4f},{y:.4f}' for x, y in ns)

reich = ['ne0:DEU', '+ne0:AUT']
isgal = ['ne0:FRA', '+ne0:BEL', '+ne0:NLD', '+ne0:LUX', '+ne0:DNK', '+ne0:NOR', '+ne0:CZE', '+ne0:SVK', '+ne0:HUN',
	'+ne0:GRC', '+ne0:ALB', '+ne0:SRB', '+ne0:MNE', '+ne0:KOS', '+ne0:MKD', '+ne0:SVN', '+ne0:HRV', '+ne0:BIH', '-kutu:8.4,41.2,9.7,43.1']
isgalDogu = ['ne0:POL', '+ne0:EST', '+ne0:LVA', '+ne0:LTU', '+ne0:BLR', '+ne0:UKR', '+ne0:MDA', '&' + p(bati)]
italyaB = ['ne0:ITA', '&' + p(italyaKuzey)]
mihver = ['ne0:FIN', '+ne0:BGR']
mihverDogu = ['ne0:ROU', '&' + p(bati)]
tarafsiz = ['ne0:SWE', '+ne0:CHE', '+ne0:ESP', '+ne0:PRT', '+ne0:IRL', '+ne0:TUR']
tanim = {
	'aciklama': 'Normandiya videosu: 6 Haziran 1944 Avrupa durumu. Isgal = Alman isgali veya Alman denetimindeki kukla/muttefik devletler (Macaristan Mart 1944 isgali dahil); cephe hatlari HaritaNoktalari.json (West Point Atlas, CMH). Bugunku ulke poligonlariyla yaklasik gosterimdir.',
	'kutu': [-14, 30, 56, 72],
	'tolerans': 0.02,
	'minAlan': 0.02,
	'minDelik': 0.5,
	'kaynaklar': ['Natural Earth 10m (kamu mali): ulke sinirlari, kara, goller', 'Cephe hatlari ve ulke durumu: Veri/HaritaNoktalari.json (Arastirma/HaritaVerisi.md)'],
	'kartlar': [{'id': 'Avrupa1944', 'bolgeler': [
		{'id': 'Reich', 'ifade': reich},
		{'id': 'Isgal', 'ifade': isgal, 'acma': 0.02},
		{'id': 'IsgalDogu', 'ifade': isgalDogu, 'acma': 0.02},
		{'id': 'ItalyaKuzey', 'ifade': italyaB, 'acma': 0.02},
		{'id': 'Mihver', 'ifade': mihver, 'acma': 0.02},
		{'id': 'MihverDogu', 'ifade': mihverDogu, 'acma': 0.02},
		{'id': 'Tarafsiz', 'ifade': tarafsiz},
	]}],
}
json.dump(tanim, open(KOK / 'Kartlar.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# Atlantik Duvari: isgal altindaki Atlantik, Mans ve Kuzey Denizi kiyilari (Akdeniz ve Baltik haric), Norvec'ten Ispanya sinirina
def katman(ad):
	r = shapefile.Reader(f'{KOK}/Ham/NaturalEarth/{ad}/{ad}.shp')
	return [(dict(zip([f[0] for f in r.fields[1:]], s.record)), shape(s.shape.__geo_interface__)) for s in r.shapeRecords()]
ulke = {k['ADM0_A3']: g for k, g in katman('ne_10m_admin_0_countries') if k['ADM0_A3'] in ('FRA', 'BEL', 'NLD', 'DEU', 'DNK', 'NOR', 'ESP', 'POL', 'SWE', 'LUX', 'CHE')}
secim = {
	'FRA': box(-5.5, 43.3, 2.6, 51.2).difference(box(-1.0, 43.3, 2.6, 46.2)),
	'BEL': box(2.4, 50.5, 4.5, 51.6), 'NLD': box(3.2, 51.2, 7.3, 53.7),
	'DEU': box(6.5, 53.2, 9.2, 55.2), 'DNK': box(7.9, 54.8, 9.6, 57.8), 'NOR': box(4.0, 57.8, 31.5, 71.5),
}
komsu = unary_union([g.buffer(0.03) for a, g in ulke.items() if a not in ('FRA', 'BEL', 'NLD', 'DEU', 'DNK', 'NOR')])
parcalar = []
for a, kutu in secim.items():
	g = ulke[a].intersection(box(-14, 30, 56, 72))
	sinir = g.boundary.intersection(kutu).difference(komsu)
	for b, g2 in ulke.items():
		if b != a and b in secim:
			sinir = sinir.difference(g2.buffer(0.03))
	parcalar.append(sinir)
cizgi = linemerge(unary_union(parcalar)).simplify(0.03)
hatlar = [cizgi] if isinstance(cizgi, LineString) else list(cizgi.geoms)
hatlar = [h for h in hatlar if h.length > 0.25]
out = {'kaynak': 'Natural Earth 10m ulke sinirlarindan kiyi parcalari (FRA Atlantik/Mans, BEL, NLD, DEU ve DNK Kuzey Denizi, NOR); yaklasik', 'atlantikDuvari': [[[round(x, 3), round(y, 3)] for x, y in h.coords] for h in hatlar]}
json.dump(out, open('Remotion/Public/Videolar/NormandiyaCikarmasi/AtlantikDuvari.json', 'w', encoding='utf-8'), separators=(',', ':'))
print('atlantik duvari parca', len(hatlar), 'nokta', sum(len(h.coords) for h in hatlar))
