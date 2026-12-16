# Moskova Kapisi Shorts'u icin nehir cizgileri: Natural Earth 10m "rivers_lake_centerlines" (kamu mali) katmanindan Bati
# Rusya kutusundaki buyuk nehirleri Web Mercator dunya birimine (0-256; Ortak/Video/UyduHarita.tsx ile ayni) cevirir.
# 1238 kis seferinde Mogollarin donmus nehirler boyunca ilerledigi doğrulandi (Arastirma/Kaynaklar.md); kis sahnelerinde
# nehirler buz mavisi parlar. Kullanim: <python: pyshp> -I Nehirler.py <NaturalEarth klasoru> <cikti.json>
import json
import math
import sys

import shapefile

KUTU = (20.0, 50.0, 47.0, 60.5)
ADLAR = {'Volga', 'Oka', 'Moskva', 'Klyazma', 'Dnieper', 'Western Dvina', 'Daugava', 'Neman', 'Nemunas', 'Don', 'Desna', 'Ugra', 'Sozh', 'Berezina', 'Pripyat', 'Seym', 'Tvertsa', 'Lovat', 'Volkhov', 'Msta', 'Sukhona', 'Kostroma', 'Unzha', 'Sura', 'Tsna', 'Moksha', 'Pra', 'Nara', 'Protva', 'Ruza', 'Istra'}


def merkator(lon, lat):
	x = (lon + 180.0) / 360.0 * 256.0
	y = (1.0 - math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) / math.pi) / 2.0 * 256.0
	return round(x, 3), round(y, 3)


ne = sys.argv[1]
r = shapefile.Reader(f'{ne}/ne_10m_rivers_lake_centerlines/ne_10m_rivers_lake_centerlines.shp')
alanlar = [f[0] for f in r.fields[1:]]
cikti = []
for kayit, sekil in zip(r.records(), r.shapes()):
	d = dict(zip(alanlar, kayit))
	ad = d.get('name_en') or d.get('name') or ''
	sira = d.get('scalerank', 9)
	if ad not in ADLAR and sira > 6:
		continue
	parcalar = list(sekil.parts) + [len(sekil.points)]
	for i in range(len(parcalar) - 1):
		nok = sekil.points[parcalar[i]:parcalar[i + 1]]
		ic = [p for p in nok if KUTU[0] <= p[0] <= KUTU[2] and KUTU[1] <= p[1] <= KUTU[3]]
		if len(ic) < 2:
			continue
		cikti.append({'ad': ad, 'sira': sira, 'p': [merkator(*p) for p in nok if KUTU[0] - 1 <= p[0] <= KUTU[2] + 1 and KUTU[1] - 1 <= p[1] <= KUTU[3] + 1]})
json.dump({'kaynak': 'Natural Earth 10m rivers_lake_centerlines (kamu mali)', 'nehirler': cikti}, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
print(len(cikti), 'parca;', sorted({c['ad'] for c in cikti}))
