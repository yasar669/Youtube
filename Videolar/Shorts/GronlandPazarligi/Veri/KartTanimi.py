# Gronland Pazarligi Shorts'unun sinir bolgelerini tanimlar ve Araclar/TarihiSinirlar.py'nin okudugu Kartlar.json'u uretir.
# Bolgeler (her biri kendi donem bayragiyla Remotion'da doldurulur):
#   abd1800   1803 oncesi ABD: Mississippi'nin dogusu (Natural Earth nehir hatti, MississippiHatti.json), guneyde 1795 San
#             Lorenzo (Pinckney) Antlasmasi hatti: 31. paralel (Mississippi'den Chattahoochee'ye), Chattahoochee-Flint
#             birlesimi, St. Marys Nehri; Florida ve Bati Florida Ispanya'da. Kuzey ve dogu Natural Earth bugunku ABD
#             siniriyla kesilir (Maine siniri 1842'ye kadar tartismaliydi). Yaklasik.
#   luisiana  1803 Louisiana Satin Alimi, yaklasik: doguda Mississippi (New Orleans ile Isle of Orleans dahil: Bayou Manchac,
#             Maurepas ve Pontchartrain golleri, Rigolets), kuzeyde 49. paralel (1818 antlasmasi; Kizil Nehir havzasi
#             sadelestirme geregi dahil), batida Kayalik Daglar kita bolunme hatti (elle, ~0.5 derece), guneybatida 1819
#             Adams-Onis hatti (Sabine, 32. paralel, Kizil Nehir, 100. meridyen, Arkansas Nehri kaynagina). Sinir 1803'te
#             belirsizdi; ekranda "approx." yazilir.
# Kaynaklar: Natural Earth 10m (kamu mali); elle yaklasik hatlar yukarida aciklandi.
# Kullanim: python3 KartTanimi.py, sonra:
#   <python> -I Araclar/TarihiSinirlar.py --tanim Videolar/Shorts/GronlandPazarligi/Veri/Kartlar.json \
#     --ohm Videolar/Shorts/GronlandPazarligi/Veri/Ham --hb Videolar/Shorts/GronlandPazarligi/Veri/Ham \
#     --ne Videolar/Shorts/TurkiyeTarihi/Veri/Ham/NaturalEarth --cikti Remotion/Public/Videolar/GronlandPazarligi/Sinirlar.json
import json
from pathlib import Path

NEHIR = json.loads(Path(__file__).with_name('MississippiHatti.json').read_text(encoding='utf-8'))['nokta']

ORTAK = {'tolerans': 0.01, 'minAlan': 0.002, 'minDelik': 0.5}
KUTU = (-170.0, 5.0, 20.0, 84.0)  # bati guney dogu kuzey

KITASAL = 'kutu:-125,24,-66,50'


def poligon(noktalar):
	return 'poligon:' + ';'.join(f'{x},{y}' for x, y in noktalar)


def nehirKesit(enlemAlt):
	# Mississippi kaynaktan (kuzey) guneye, verilen enleme kadar; son nokta tam o enleme enterpole edilir
	cikti = []
	for a, c in zip(NEHIR, NEHIR[1:]):
		cikti.append(tuple(a))
		if (a[1] - enlemAlt) * (c[1] - enlemAlt) <= 0:
			t = (enlemAlt - a[1]) / (c[1] - a[1])
			cikti.append((round(a[0] + t * (c[0] - a[0]), 3), enlemAlt))
			return cikti
	return cikti


KAYNAK = tuple(NEHIR[0])  # Itasca, (-95.18, 47.216)
# 1800 ABD: nehir kaynaktan 31. paralele, 31. paralel doguya, Chattahoochee-Flint, St. Marys; dogu ve kuzey genis kutu
ABD1800 = [(KAYNAK[0] - 0.15, 50.0), (KAYNAK[0] - 0.15, KAYNAK[1])] + nehirKesit(31.0) + [
	(-85.0, 31.0), (-84.86, 30.71), (-82.2, 30.57), (-82.05, 30.4), (-81.95, 30.6), (-81.45, 30.71), (-80.5, 30.71),
	(-60.0, 30.71), (-60.0, 50.0),
]
# Louisiana: nehrin bati yakasi Manchac'a kadar, Isle of Orleans, kiyi (kara kirpmasi kesecek), Sabine, 1819 hatti, kita bolunmesi
KITA_BOLUNMESI = [  # Arkansas Nehri kaynagindan kuzeye Kanada sinirina (elle, yaklasik)
	(-106.3, 39.25), (-106.05, 39.55), (-105.8, 40.0), (-105.85, 40.5), (-106.55, 41.0), (-107.3, 41.6), (-108.4, 42.25),
	(-109.6, 42.9), (-110.4, 43.6), (-110.7, 44.2), (-111.35, 44.6), (-112.8, 44.42), (-113.45, 45.0), (-113.75, 45.6),
	(-112.95, 46.0), (-112.35, 46.6), (-112.65, 47.45), (-113.2, 48.15), (-113.95, 49.0),
]
ADAMS_ONIS = [  # Kizil Nehir 100. meridyenden doguya, 32. paralel, Sabine agzi (1819)
	(-100.0, 34.56), (-99.2, 34.2), (-98.0, 34.1), (-97.0, 33.8), (-95.5, 33.88), (-94.04, 33.55), (-94.04, 32.0),
	(-93.82, 31.6), (-93.55, 31.0), (-93.7, 30.3), (-93.84, 29.7),
]
ARKANSAS = [(-106.3, 39.25), (-106.0, 38.53), (-105.4, 38.45), (-104.6, 38.27), (-103.7, 38.05), (-102.5, 38.08), (-101.5, 37.95), (-100.0, 37.75)]
ISLE_OF_ORLEANS = [(-91.07, 30.37), (-90.75, 30.33), (-90.45, 30.3), (-90.1, 30.37), (-89.75, 30.2), (-89.62, 30.15), (-89.45, 29.9), (-88.9, 29.6)]
nehirGuney = nehirKesit(30.38)  # Baton Rouge'un hemen alti (Bayou Manchac'in Mississippi'den ayrildigi yer)
LUISIANA = [(KAYNAK[0] - 0.15, 49.0), (KAYNAK[0] - 0.15, KAYNAK[1])] + nehirGuney + ISLE_OF_ORLEANS + [(-88.9, 28.0), (-93.84, 28.0)] + ADAMS_ONIS[::-1] + [(-100.0, 37.75)] + ARKANSAS[::-1] + KITA_BOLUNMESI + [(-113.95, 49.0)]

kartlar = [
	{'id': 'K1803', 'bolgeler': [
		{'id': 'abd1800', 'ifade': ['ne0:USA', '&' + poligon(ABD1800), '&kutu:-100,24,-60,50'], **ORTAK},
		{'id': 'luisiana', 'ifade': ['ne0:USA', '&' + poligon(LUISIANA)], **ORTAK},
	]},
	{'id': 'KBugun', 'bolgeler': [
		{'id': 'abd48', 'ifade': ['ne0:USA', '&' + KITASAL], 'karaKirp': False, 'tolerans': 0.02, 'minAlan': 0.05, 'minDelik': 2.0},
		{'id': 'alaska', 'ifade': ['ne1:Alaska@USA', '&kutu:-180,50,-129,72'], 'karaKirp': False, 'tolerans': 0.02, 'minAlan': 0.02, 'minDelik': 2.0},
		{'id': 'vir', 'ifade': ['ne0:VIR'], 'karaKirp': False, 'tolerans': 0.0005, 'minAlan': 0.0, 'acma': 0, 'basamak': 5},
		{'id': 'gronland', 'ifade': ['ne0:GRL'], 'karaKirp': False, 'tolerans': 0.03, 'minAlan': 0.05, 'minDelik': 2.0},
		{'id': 'danimarka', 'ifade': ['ne0:DNK', '&kutu:7,54,16,58'], 'karaKirp': False, 'tolerans': 0.005, 'minAlan': 0.01, 'minDelik': 0.5},
	]},
]
tanim = {
	'aciklama': 'Gronland Pazarligi sinir bolgeleri (KartTanimi.py ile uretilir; elle duzenlemeyin)',
	'kutu': list(KUTU),
	**ORTAK,
	'kaynaklar': ['Elle yaklasik 1800 ABD ve Louisiana Satin Alimi hatlari (KartTanimi.py; Mississippi: Natural Earth nehirleri)', 'Natural Earth 10m ulkeler, eyaletler, kara ve goller (kamu mali)'],
	'kartlar': kartlar,
}
Path(__file__).with_name('Kartlar.json').write_text(json.dumps(tanim, ensure_ascii=False, indent=1), encoding='utf-8')
print('Kartlar.json yazildi')
