# Roma Geri Donuyor Shorts'unun ulke bolgelerini tanimlar; Araclar/TarihiSinirlar.py'nin okudugu Kartlar.json'u uretir.
# Kurgu hayalidir ("What if"): Roma 2026'da geri doner, eski bati eyaletlerinin bugunku ulkelerini sirayla alir, Ren'de durur.
# Bolgeler bugunku ulke sinirlaridir (Natural Earth 10m, kamu mali); denizasiri parcalar kutu ile kesilir.
#   Britanya: Roma'nin Britannia eyaleti bugunku Ingiltere ve Galler'e karsilik gelir (Iskocya kalici olarak alinamadi;
#   Hadrian Duvari, MS 122). Bu yuzden Birlesik Krallik ikiye ayrilir: 'britanya' (Ingiltere + Galler, yaklasik cokgenle
#   kesilir: Solway Firth - Berwick hatti ve Kuzey Irlanda'nin dogusu) ve 'iskocya' (Iskocya + Kuzey Irlanda).
# Kullanim: python3 KartTanimi.py  (Kartlar.json'u ayni klasore yazar)
import json
from pathlib import Path

# Ingiltere + Galler kesme cokgeni (yaklasik): guneybatida Scilly'yi, kuzeyde Solway Firth (-3.05, 54.98) ile Berwick
# (-2.03, 55.80) arasindaki sinir hattini izler; batida Kuzey Irlanda'yi (lon < -5.4) disarida birakir.
EW = 'poligon:-6.6,49.7;2.2,49.7;2.2,55.95;-2.03,55.81;-2.2,55.62;-2.68,55.52;-3.05,55.05;-3.6,54.9;-5.0,54.6;-5.3,53.6;-6.6,51.4'

GENIS = {'tolerans': 0.01, 'minAlan': 0.02, 'minDelik': 0.5}

KARTLAR = [
	{'id': 'ULKELER', 'bolgeler': [
		{'id': 'italya', 'ifade': ['ne0:ITA'], **GENIS},
		{'id': 'ispanya', 'ifade': ['ne0:ESP', '&kutu:-10,35.95,5,44.5'], **GENIS},
		{'id': 'portekiz', 'ifade': ['ne0:PRT', '&kutu:-10,36.8,-6,42.3'], **GENIS},
		{'id': 'fransa', 'ifade': ['ne0:FRA', '&kutu:-5.5,41.2,10,51.2'], **GENIS},
		{'id': 'isvicre', 'ifade': ['ne0:CHE'], **GENIS},
		{'id': 'belcika', 'ifade': ['ne0:BEL'], **GENIS},
		{'id': 'britanya', 'ifade': ['ne0:GBR', '&' + EW], **GENIS},
		{'id': 'iskocya', 'ifade': ['ne0:GBR', '-' + EW], **GENIS},
		{'id': 'almanya', 'ifade': ['ne0:DEU'], **GENIS},
	]},
]

if __name__ == '__main__':
	cikti = {
		'aciklama': 'Roma Geri Donuyor ulke bolgeleri (KartTanimi.py ile uretilir; elle duzenlemeyin)',
		'kutu': [-12, 34, 22, 61],
		'tolerans': 0.01,
		'minAlan': 0.02,
		'minDelik': 0.5,
		'kaynaklar': ['Natural Earth 10m (kamu mali): ulke, kara ve gol katmanlari'],
		'kartlar': KARTLAR,
	}
	Path(__file__).with_name('Kartlar.json').write_text(json.dumps(cikti, ensure_ascii=False, indent=1), encoding='utf-8')
	print('Kartlar.json yazildi:', len(KARTLAR), 'kart')
