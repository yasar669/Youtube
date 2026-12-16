# Imparatorluk Yarisi Shorts'unun sinir bolgelerini tanimlar ve Araclar/TarihiSinirlar.py'nin okudugu Kartlar.json'u uretir.
# Kurgu: imparatorluklar zirve buyukluklerini haritada gosterir (Roma 117, Mogollar 1279, Britanya 1920), Ispanya araya
# girer (c. 1600), sonunda Vatikan. Sayilar ve kaynaklar: ../Arastirma/Kaynaklar.md
#
# Kaynaklar ve yaklasiklik (videoda ve aciklamada "borders approximate" notuyla verilir):
#   Roma: aourednik/historical-basemaps (GPL-3.0) world_100 ve world_200 "Roman Empire" birlesimi; Trajan'in 117'deki
#     zirvesine (Dacia dahil) yakin, kisa sureli Mezopotamya ve Ermenistan eyaletleri yok.
#   Mogollar: world_1279 dort hanlik (Buyuk Han / Yuan, Altin Orda, Ilhanli, Cagatay) ve Tibet.
#   Britanya: world_1920'de sömürgeler kendi adlariyla kayitli; Britanya'ya bagli topraklar asagidaki listeyle secilir
#     (dominyonlar, Hindistan, somurgeler, koruma altindaki topraklar ve mandalar). Kucuk adalar minAlan ile duser.
#   Ispanya (c. 1600): world_1600'de Ispanya, Yeni Ispanya Genel Valiligi, Kuba, Hispaniola, Milano, Napoli, Sicilya,
#     Sardinya, Habsburg Hollandasi; dosyada bulunmayan Peru Genel Valiligi ve Filipinler bugunku ulke sinirlarindan
#     YAKLASIK kurulur (Natural Earth, kamu mali).
#   Vatikan: OpenStreetMap iliskisi 36989 (ODbL, (c) OpenStreetMap contributors; atif aciklamada), sadelestirilmeden.
#     Arac OSM Overpass 'out geom' JSON'unu OHM ile ayni bicimde okur (--ohm Ham/Osm).
# Kullanim: python3 KartTanimi.py  (Kartlar.json'u ayni klasore yazar)
import json
from pathlib import Path


def hb(yil, *adlar):
	terimler = [f'hb:{yil}:{a}' for a in adlar]
	return [terimler[0]] + ['+' + t for t in terimler[1:]]


def ne(*kodlar):
	return ['+ne0:' + k for k in kodlar]


BRITANYA_1920 = [
	'United Kingdom of Great Britain and Ireland', 'Canada', 'Dominion of Newfoundland', 'Australia', 'New Zealand',
	'Union of South Africa', 'British Raj', 'Ceylon', 'Malaysia', 'Brunei', 'Hong Kong', 'Egypt', 'Sudan', 'Kenya',
	'Uganda', 'Tanzania, United Republic of', 'Malawi', 'Zambia', 'Zimbabwe', 'Botswana', 'Lesotho', 'Swaziland',
	'Nigeria', 'Ghana', 'Sierra Leone', 'Gambia, The', 'British Somaliland', 'Mesopotamia (GB)', 'Mandatory Palestine (GB)',
	'Trucial Oman', 'Qatar', 'Guyana', 'Belize', 'Jamaica', 'Trinidad', 'Barbados', 'Fiji', 'Papua New Guinea', 'Samoa',
]

BRITANYA_PARCALAR = [
	('ada', ['United Kingdom of Great Britain and Ireland']),
	('kanada', ['Canada', 'Dominion of Newfoundland']),
	('hindistan', ['British Raj', 'Ceylon']),
	('avustralya', ['Australia', 'New Zealand', 'Papua New Guinea', 'Fiji', 'Samoa']),
	('dogu', ['Egypt', 'Sudan', 'Kenya', 'Uganda', 'Tanzania, United Republic of', 'British Somaliland']),
	('guney', ['Union of South Africa', 'Zimbabwe', 'Zambia', 'Malawi', 'Botswana', 'Lesotho', 'Swaziland']),
	('bati', ['Nigeria', 'Ghana', 'Sierra Leone', 'Gambia, The']),
	('ortadogu', ['Mesopotamia (GB)', 'Mandatory Palestine (GB)', 'Trucial Oman', 'Qatar']),
	('asya', ['Malaysia', 'Brunei', 'Hong Kong']),
	('amerika', ['Guyana', 'Belize', 'Jamaica', 'Trinidad', 'Barbados']),
]
assert sorted(sum((v for _, v in BRITANYA_PARCALAR), [])) == sorted(BRITANYA_1920)

ISPANYA_1600 = ['Spain', 'Viceroyalty of New Spain', 'Cuba (Spain)', 'Hispaniola (Spain)', 'Milan', 'Naples', 'Sicily', 'Sardinia', 'Habsburg Netherlands']

GENIS = {'tolerans': 0.02, 'minAlan': 0.08, 'minDelik': 1.0}

KARTLAR = [
	{'id': 'ROMA', 'bolgeler': [{'id': 'roma', 'ifade': hb(100, 'Roman Empire') + ['+hb:200:Roman Empire'], **GENIS}]},
	{'id': 'MOGOL', 'bolgeler': [{'id': 'mogol', 'ifade': hb(1279, 'Great Khanate', 'Khanate of the Golden Horde', 'Ilkhanate', 'Chagatai Khanate', 'Tibet'), **GENIS}]},
	# Britanya vuruslarda parca parca yanar; parcalar BRITANYA_1920 listesinin tamamini kapsar
	{'id': 'BRITANYA', 'bolgeler': [{'id': k, 'ifade': hb(1920, *v), **GENIS} for k, v in BRITANYA_PARCALAR]},
	{'id': 'ISPANYA', 'bolgeler': [{'id': 'ispanya', 'ifade': hb(1600, *ISPANYA_1600) + ne('PER', 'BOL', 'ECU', 'COL', 'PAN', 'PHL'), **GENIS}]},
	{'id': 'VATIKAN', 'bolgeler': [{'id': 'vatikan', 'ifade': ['ohm:36989'], 'karaKirp': False, 'acma': 0, 'tolerans': 0, 'minAlan': 0, 'minDelik': 0, 'basamak': 6}]},
]

if __name__ == '__main__':
	cikti = {
		'aciklama': 'Imparatorluk Yarisi sinir bolgeleri (KartTanimi.py ile uretilir; elle duzenlemeyin)',
		'kutu': [-180, -60, 180, 84],
		'tolerans': 0.02,
		'minAlan': 0.08,
		'minDelik': 1.0,
		'kaynaklar': [
			'aourednik/historical-basemaps (GPL-3.0): world_100, world_200, world_1279, world_1600, world_1920',
			'OpenStreetMap (ODbL, (c) OpenStreetMap contributors): Vatikan siniri (iliski 36989)',
			'Natural Earth 10m (kamu mali): kara, gol ve ulke sinirlari (Ispanya icin Peru, Bolivya, Ekvador, Kolombiya, Panama, Filipinler YAKLASIK)',
		],
		'kartlar': KARTLAR,
	}
	Path(__file__).with_name('Kartlar.json').write_text(json.dumps(cikti, ensure_ascii=False, indent=1), encoding='utf-8')
	print('Kartlar.json yazildi:', len(KARTLAR), 'kart')
