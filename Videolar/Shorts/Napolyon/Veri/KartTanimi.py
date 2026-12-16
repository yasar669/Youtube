# Napolyon Shorts'unun sinir bolgelerini tanimlar ve Araclar/TarihiSinirlar.py'nin okudugu iki tanim dosyasini uretir:
#   Kartlar.json        : Avrupa (1812 Napolyon Avrupasi, 1814 Fransa, Elba, Britanya)
#   KartlarHelena.json  : Guney Atlantik (St. Helena adasi)
# Kaynak: Natural Earth 10m ulke ve eyalet katmanlari (kamu mali; ham dosyalar Videolar/Shorts/TurkiyeTarihi/Veri/Ham/
# NaturalEarth). historical-basemaps'te 1812 yili olmadigi icin 1812 sinirlari bugunku idari sinirlardan ve elle cizilmis
# kaba cokgenlerden kurulur; referans: Fondation Napoleon, "Carte de l'Europe en 1812" (napoleon.org) ve Fransiz
# Imparatorlugu'nun 130 departmani (Arastirma/Kaynaklar.md). Sinirlar yaklasiktir; aciklamaya "borders approximate" yazilir.
# 1812 ayrimi:
#   fransiz1812 : Fransiz Imparatorlugu'na dogrudan baglanan topraklar (Fransa, Belcika, Luksemburg, Hollanda 1810, Ren'in sol
#                 yakasi, Kuzey Denizi ve Hansa departmanlari 1810-1811, Piemonte, Liguria, Parma-Piacenza, Toskana, Papalik'in
#                 Umbria ve Lazio kismi 1809, Cenevre ve Valais, Iliria Eyaletleri, Katalonya Ocak 1812)
#   bagimli1812 : Napolyon'a bagli devletler (Ispanya, Italya ve Napoli kralliklari, Lucca ve Piombino, Ren Konfederasyonu,
#                 Varsova Dukaligi, Isvicre); Sicilya ve Sardinya disarida (Bourbon ve Savoy kralliklari, Ingiliz korumasi)
# Kullanim (repo kokunden):
#   python3 Videolar/Shorts/Napolyon/Veri/KartTanimi.py
#   <uv python> -I Araclar/TarihiSinirlar.py --tanim Videolar/Shorts/Napolyon/Veri/Kartlar.json --ohm Videolar/Shorts/Napolyon/Veri/Ham \
#     --hb Videolar/Shorts/Napolyon/Veri/Ham --ne Videolar/Shorts/TurkiyeTarihi/Veri/Ham/NaturalEarth \
#     --cikti Remotion/Public/Videolar/Napolyon/Sinirlar.json --kontrol Videolar/Shorts/Napolyon/Veri/Kontrol.png --uydu AvrupaZ7
import json
from pathlib import Path

AVRUPA = {'tolerans': 0.01, 'minAlan': 0.004, 'minDelik': 0.3}
ADA = {'tolerans': 0.001, 'minAlan': 0.0, 'minDelik': 0.0, 'acma': 0, 'basamak': 5}


def pol(noktalar):
	return 'poligon:' + ';'.join(f'{x},{y}' for x, y in noktalar)


def ne1(ulke, *adlar):
	return [f'ne1:{adlar[0]}@{ulke}'] + [f'+ne1:{a}@{ulke}' for a in adlar[1:]]


# Ren'in sol yakasi (Basel'den Wesel'e Ren boyunca) ve Lippe-Weser-Elbe kuzeyi (1810-1811 Hansa departmanlari: Ems, Weser ve
# Elbe agizlari, Hamburg ve Lubeck). Kaba cizimdir: sehir koordinatlarindan (Basel, Strasbourg, Mannheim, Mainz, Koblenz,
# Bonn, Koln, Dusseldorf, Wesel, Munster kuzeyi, Minden, Uelzen kuzeyi, Lubeck); Holstein Danimarka'da kalir.
FR_ALMANYA = [(7.6, 47.55), (7.8, 48.6), (8.2, 48.98), (8.45, 49.5), (8.27, 50.0), (7.6, 50.36), (7.1, 50.73), (6.96, 50.94),
	(6.77, 51.23), (6.76, 51.43), (6.62, 51.66), (7.4, 51.8), (8.3, 52.0), (8.95, 52.3), (9.8, 52.75), (10.4, 53.25), (10.62, 53.55),
	(10.75, 53.95), (11.0, 54.3), (8.6, 55.2), (5.5, 54.0), (5.5, 47.0)]
# Varsova Dukaligi (1809-1813): bati Prusya ve Silezya siniri, guneyde Krakow ve Zamosc dahil, doguda Bug, kuzeyde Dogu Prusya
VARSOVA = [(15.7, 52.4), (16.6, 51.75), (17.8, 51.4), (18.9, 50.35), (19.6, 49.95), (21.0, 50.25), (22.6, 50.05), (23.9, 50.45),
	(24.1, 51.0), (23.6, 52.1), (23.7, 52.75), (23.55, 53.6), (22.4, 53.95), (21.0, 53.55), (19.7, 53.35), (18.6, 53.05),
	(17.5, 53.25), (16.3, 53.05)]
# Prusya'nin 1807 sonrasi Almanya topraginda kalan cekirdegi: Brandenburg, Berlin ve Pomeranya (Vorpommern'in dogusu)
PRUSYA_POMERANYA = 'kutu:12.9,53.3,14.6,54.8'

ITALYA_FR = ne1('ITA', 'Aoste', 'Turin', 'Cuneo', 'Asti', 'Alessandria', 'Vercelli', 'Biella', 'Imperia', 'Savona', 'Genova',
	'La Spezia', 'Parma', 'Piacenza', 'Pisa', 'Livorno', 'Firenze', 'Prato', 'Pistoia', 'Siena', 'Arezzo', 'Grosseto', 'Perugia',
	'Terni', 'Viterbo', 'Rieti', 'Roma', 'Latina', 'Frosinone')
SICILYA_SARDINYA = ['Trapani', 'Messina', 'Palermo', 'Agrigento', 'Caltanissetta', 'Ragusa', 'Siracusa', 'Catania', 'Enna',
	'Carbonia-Iglesias', 'Sassari', 'Nuoro', 'Olbia-Tempio', 'Oristrano', 'Medio Campidano', 'Cagliari', 'Ogliastra']
ILIRIA = ['ne0:SVN'] + [f'+ne1:{a}@HRV' for a in ('Istarska', 'Primorsko-Goranska', 'Karlovacka', 'Licko-Senjska', 'Zadarska',
	'Šibensko-Kninska', 'Splitsko-Dalmatinska', 'Dubrovacko-Neretvanska')] + ['+ne1:Trieste@ITA', '+ne1:Gorizia@ITA']

KARTLAR_AVRUPA = [
	{'id': 'K1812', 'bolgeler': [
		# ara bloklar
		{'id': 'fransaMetro', 'ifade': ['ne0:FRA', '&kutu:-6,41,10,52'], **AVRUPA, 'gizli': True},
		{'id': 'almanyaFr', 'ifade': ['ne0:DEU', '&' + pol(FR_ALMANYA)], **AVRUPA, 'gizli': True},
		{'id': 'italyaFr', 'ifade': ITALYA_FR, **AVRUPA, 'gizli': True},
		{'id': 'iliria', 'ifade': ILIRIA, **AVRUPA, 'gizli': True},
		{'id': 'katalonya', 'ifade': ne1('ESP', 'Barcelona', 'Gerona', 'Lérida', 'Tarragona'), **AVRUPA, 'gizli': True},
		{'id': 'isvicreFr', 'ifade': ne1('CHE', 'Genève', 'Valais'), **AVRUPA, 'gizli': True},
		{'id': 'varsova', 'ifade': ['ne0:POL', '&' + pol(VARSOVA)], **AVRUPA, 'gizli': True},
		{'id': 'sicilyaSardinya', 'ifade': ne1('ITA', *SICILYA_SARDINYA), **AVRUPA, 'gizli': True},
		# 1812 Fransiz Imparatorlugu (dogrudan baglanan topraklar)
		{'id': 'fransiz1812', 'ifade': ['kart:K1812/fransaMetro', '+ne0:BEL', '+ne0:LUX', '+ne0:NLD', '&kutu:-6,41,16,54',
			'+kart:K1812/almanyaFr', '+kart:K1812/italyaFr', '+kart:K1812/iliria', '+kart:K1812/katalonya', '+kart:K1812/isvicreFr'],
			**AVRUPA},
		# 1812 bagimli devletler
		{'id': 'bagimli1812', 'ifade': ['ne0:ESP', '&kutu:-10,35.5,4.5,44', '-kart:K1812/katalonya',
			'+ne0:ITA', '-kart:K1812/italyaFr', '-kart:K1812/sicilyaSardinya', '-ne1:Trieste@ITA', '-ne1:Gorizia@ITA',
			'+ne0:DEU', '-kart:K1812/almanyaFr', '-ne1:Brandenburg@DEU', '-ne1:Berlin@DEU', '-' + PRUSYA_POMERANYA,
			'+kart:K1812/varsova',
			'+ne0:CHE', '-kart:K1812/isvicreFr'], **AVRUPA},
		# 1814 Fransa (Paris Antlasmasi, 30 Mayis 1814: kabaca 1792 sinirlari; bugunku metropol Fransa ile yaklasik)
		{'id': 'fransa1814', 'ifade': ['kart:K1812/fransaMetro'], **AVRUPA},
		# Elba adasi (Elba Prensligi, 4 Mayis 1814 - 26 Subat 1815)
		{'id': 'elba', 'ifade': ['ne1:Livorno@ITA', '&kutu:9.95,42.6,10.6,42.95'], **ADA},
		# Birlesik Krallik (1801-1922: Buyuk Britanya ve Irlanda)
		{'id': 'britanya', 'ifade': ['ne0:GBR', '+ne0:IRL', '&kutu:-11,49.5,2.5,61'], **AVRUPA},
	]},
]

KARTLAR_HELENA = [
	{'id': 'KHelena', 'bolgeler': [
		{'id': 'stHelena', 'ifade': ['ne1:Saint Helena@SHN', '&kutu:-6,-16.2,-5.5,-15.8'], **ADA},
	]},
]

ORTAK = {'kaynaklar': ['Natural Earth 10m (kamu mali): ulke, eyalet, kara ve gol katmanlari']}

if __name__ == '__main__':
	burasi = Path(__file__).parent
	avrupa = {
		'aciklama': 'Napolyon Shorts, 1812-1815 Avrupa (KartTanimi.py ile uretilir; elle duzenlemeyin)',
		'kutu': [-12, 34, 30, 61],
		**AVRUPA,
		**ORTAK,
		'kartlar': KARTLAR_AVRUPA,
	}
	helena = {
		'aciklama': 'Napolyon Shorts, St. Helena (KartTanimi.py ile uretilir; elle duzenlemeyin)',
		'kutu': [-7, -17, -4.5, -15],
		**ADA,
		**ORTAK,
		'kartlar': KARTLAR_HELENA,
	}
	(burasi / 'Kartlar.json').write_text(json.dumps(avrupa, ensure_ascii=False, indent=1), encoding='utf-8')
	(burasi / 'KartlarHelena.json').write_text(json.dumps(helena, ensure_ascii=False, indent=1), encoding='utf-8')
	print('Kartlar.json ve KartlarHelena.json yazildi')
