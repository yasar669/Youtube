# Iran-Irak ortak sinir hattini (Natural Earth 10m) cikarir; guney ucu Sattularap'taki talveg sinirdir (1975 Cezayir Anlasmasi).
# Cikti: Remotion/Public/Videolar/IranIrakSavasi/Hatlar.json  {iranIrak: [[lon, lat], ...] kuzeyden guneye, sattularap: [...]}
# Kullanim (repo kokunden): <uv python> -I Videolar/Shorts/IranIrakSavasi/Veri/SinirHatti.py
import json
from pathlib import Path
import shapefile
from shapely.geometry import shape
from shapely.ops import linemerge

KOK = Path(__file__).resolve().parents[4]
NE = KOK / 'Videolar/Shorts/TurkiyeTarihi/Veri/Ham/NaturalEarth/ne_10m_admin_0_countries/ne_10m_admin_0_countries'
r = shapefile.Reader(str(NE))
alan = [f[0] for f in r.fields[1:]]
geo = {}
for kayit in r.shapeRecords():
	d = dict(zip(alan, kayit.record))
	kod = d.get('ADM0_A3') or d.get('ISO_A3')
	if kod in ('IRQ', 'IRN'):
		geo[kod] = shape(kayit.shape.__geo_interface__)
ortak = geo['IRQ'].boundary.intersection(geo['IRN'].buffer(0.004))
cizgi = linemerge(ortak) if ortak.geom_type != 'LineString' else ortak
parcalar = list(cizgi.geoms) if hasattr(cizgi, 'geoms') else [cizgi]
parcalar.sort(key=lambda g: -g.length)
ana = parcalar[0]
nok = [(round(x, 4), round(y, 4)) for x, y in ana.simplify(0.004).coords]
if nok[0][1] < nok[-1][1]:
	nok = nok[::-1]  # kuzeyden guneye
satt = [p for p in nok if p[1] < 30.5 and p[0] > 47.9]
cikti = KOK / 'Remotion/Public/Videolar/IranIrakSavasi/Hatlar.json'
cikti.write_text(json.dumps({'kaynak': 'Natural Earth 10m admin 0 (kamu mali)', 'iranIrak': nok, 'sattularap': satt}, indent=0), encoding='utf-8')
print('parca', len(parcalar), 'ana uzunluk', round(ana.length, 2), 'nokta', len(nok), 'sattularap', len(satt), satt[:2], satt[-2:])
