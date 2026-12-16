# Birinci Dunya Savasi (Temmuz Krizi, 37 gun) Shorts'unun 1914 sinir bolgelerini tanimlar ve Araclar/TarihiSinirlar.py'nin
# okudugu iki tanim dosyasini uretir:
#   Kartlar.json      : Avrupa ve Yakin Dogu (ince cozunurluk; kurgunun buyuk bolumu bu kadrajlarda gecer)
#   KartlarDunya.json : dunya (kaba cozunurluk; drop'ta Britanya savasa girdiginde imparatorluklarin dunya geneline yayilmasi)
# Kaynak: aourednik/historical-basemaps world_1914.geojson (GPL-3.0; ham dosya Videolar/Uzun/AfrikaBagimsizligi/Veri/Ham/
# HistoricalBasemaps altinda, ayni kaynak Afrika videosunda da kullanildi) ve kiyi kirpmasi icin Natural Earth 10m kara ve gol
# katmanlari (kamu mali; Videolar/Shorts/TurkiyeTarihi/Veri/Ham/NaturalEarth). Sinirlar yaklasiktir; aciklamaya
# "borders approximate" notu yazilir.
# Veri duzeltmesi: historical-basemaps 1914 dosyasi Gurcistan, Ermenistan ve Azerbaycan'i ayri devlet olarak ciziyor; bu
# bolgeler 1914'te Rus Imparatorlugu'nun parcasiydi (bagimsizlik 1918), bu yuzden Rusya bolgesine katilir. Finlandiya Buyuk
# Dukaligi da Rus Imparatorlugu'na bagliydi.
# Misir 1914 Agustos'unda resmen Osmanli'ya bagli, fiilen Ingiliz isgali altindaydi (Ingiliz himayesi 18 Aralik 1914); 4 Agustos
# aninda gosterilmemesi icin Ingiliz dunyasina katilmaz.
# Kullanim: python3 KartTanimi.py  (Kartlar.json ve KartlarDunya.json'u ayni klasore yazar)
import json
from pathlib import Path

AVRUPA = {'tolerans': 0.01, 'minAlan': 0.01, 'minDelik': 0.3}
DUNYA = {'tolerans': 0.06, 'minAlan': 0.2, 'minDelik': 2.0, 'acma': 0}


def hb(*adlar):
	# ilk ad temel geometri, digerleri birlesim
	return [f'hb:1914:{adlar[0]}'] + [f'+hb:1914:{a}' for a in adlar[1:]]


RUSYA = ('Russian Empire', 'Grand Duchy of Finland', 'Georgia', 'Armenia', 'Azerbaijan')

# Cephe hatlari (lon, lat; kuzeyden guneye). Sehir koordinatlarindan kaba cizilmistir, yaklasiktir (Arastirma/Kaynaklar.md).
# Bati Cephesi 1915-1917 (Nieuport - Ypres - Arras - Noyon - Soissons - Reims - Verdun - St-Mihiel - Vosges - Isvicre)
BATI_HAT = [(2.75, 51.13), (2.86, 51.03), (2.88, 50.85), (2.88, 50.69), (2.81, 50.53), (2.78, 50.29), (2.65, 50.0), (2.79, 49.7),
	(3.0, 49.58), (3.32, 49.38), (3.79, 49.44), (4.03, 49.25), (4.55, 49.18), (5.03, 49.23), (5.38, 49.16), (5.6, 49.07), (5.54, 48.89),
	(6.06, 48.9), (6.8, 48.6), (6.9, 48.5), (7.1, 48.2), (7.1, 47.8), (7.15, 47.48)]
# Dogu Cephesi, 1915 Buyuk Geri Cekilme sonrasi (Riga onu - Dvina - Dvinsk - Naroch - Baranovici - Pinsk - Styr - Lutsk onu - Strypa
# - Dinyester - Bukovina)
DOGU_HAT = [(23.4, 57.0), (23.75, 56.75), (24.35, 56.72), (25.1, 56.6), (25.85, 56.45), (26.2, 56.1), (26.35, 55.9), (26.55, 55.75),
	(26.7, 55.5), (26.8, 55.0), (26.5, 54.6), (26.35, 54.45), (26.0, 54.0), (25.9, 53.5), (25.85, 53.1), (25.9, 52.6), (26.15, 52.15),
	(25.85, 51.7), (25.7, 51.2), (25.75, 50.8), (25.5, 50.45), (25.4, 50.05), (25.3, 49.7), (25.35, 49.3), (25.4, 49.05),
	(25.5, 48.75), (25.85, 48.45), (26.3, 48.2)]
# Isgal edilmis Rus Polonyasi'nda Alman (Varsova Genel Valiligi, Ober Ost) ve Avusturya-Macaristan (Lublin Askeri Genel Valiligi)
# bolgeleri arasindaki kaba ayrim (bati -> dogu)
AYRIM = [(17.5, 50.7), (19.0, 50.75), (19.6, 51.55), (20.9, 51.6), (21.8, 51.65), (22.6, 51.8), (23.6, 51.75), (24.4, 51.85), (25.5, 51.9),
	(27.0, 51.9)]
# Kafkas Cephesi, 1916 sonu Rus ileri hatti (Tirebolu bati - Erzincan bati - Mus - Van Golu bati - Iran siniri)
KAFKAS_HAT = [(38.95, 41.1), (39.05, 40.6), (39.15, 40.15), (39.05, 39.75), (39.6, 39.35), (40.3, 39.15), (41.0, 38.95), (41.45, 38.65),
	(42.2, 38.65), (42.6, 38.25), (43.2, 37.9), (44.4, 37.4)]
# Ingiliz isgali, 1917 sonu: Mezopotamya (Basra - Bagdat - Ramadi - Tikrit) ve Filistin (Yafa ve Kudus'un kuzeyi)
MEZOPOTAMYA = [(41.6, 33.2), (43.0, 33.5), (43.45, 33.6), (43.7, 34.65), (44.6, 34.7), (45.6, 34.45), (48.8, 30.5), (48.8, 28.8),
	(45.0, 28.8), (41.6, 30.5)]
FILISTIN = [(33.9, 32.08), (34.85, 32.1), (35.25, 31.88), (35.42, 31.82), (35.42, 31.0), (35.15, 30.0), (35.02, 29.45), (33.9, 29.45)]


def pol(noktalar):
	return 'poligon:' + ';'.join(f'{x},{y}' for x, y in noktalar)


# hattin dogusu / batisi (kutuyla kapatilmis cokgenler)
BATI_HAT_DOGU = pol(BATI_HAT + [(7.15, 46.0), (30.0, 46.0), (30.0, 58.0), (2.6, 58.0), (2.6, 51.3)])
DOGU_HAT_BATI = pol(DOGU_HAT + [(26.3, 47.5), (14.0, 47.5), (14.0, 57.85), (23.4, 57.85)])
# Avusturya topraginda Rusya'nin elinde kalan Dogu Galicya seridi (Strypa'nin dogusu): hattin Styr'dan gunyeye kalan kismi
GALICYA_DOGU = pol(DOGU_HAT[17:] + [(30.0, 48.2), (30.0, 51.7)])
AYRIM_KUZEY = pol(AYRIM + [(27.0, 60.0), (17.5, 60.0)])
KAFKAS_DOGU = pol(KAFKAS_HAT + [(46.5, 37.4), (46.5, 42.5), (38.95, 42.5)])

# Osmanli 1914: historical-basemaps 1914 Dogu Trakya'yi (Edirne, Istanbul) 1912-1913 Bulgar isgaliyle ciziyor ve Bogazlar cevresinde
# bosluk birakiyor; Edirne 22 Temmuz 1913'te geri alinmisti (Istanbul Antlasmasi, 29 Eylul 1913). Bu yuzden bugunku Turkiye'nin
# Avrupa yakasi ve Anadolu (Natural Earth) eklenir; 1878-1918 Rus Imparatorlugu'na bagli Kars, Ardahan, Artvin (Kars ve Batum
# oblastlari) ve Igdir (Erivan guberniyasi) cikarilir. Hatay 1914'te Osmanli'ydi (Halep vilayeti).
OSMANLI = hb('Ottoman Empire') + ['+ne0:TUR', '-ne1:Kars@TUR', '-ne1:Ardahan@TUR', '-ne1:Artvin@TUR', '-ne1:Iğdir@TUR']

KARTLAR_AVRUPA = [
	{'id': 'K1914', 'bolgeler': [
		{'id': 'avusturya', 'ifade': hb('Austro-Hungarian Empire'), **AVRUPA},
		{'id': 'almanya', 'ifade': hb('German Empire'), **AVRUPA},
		{'id': 'rusya', 'ifade': hb(*RUSYA) + ['+ne1:Kars@TUR', '+ne1:Ardahan@TUR', '+ne1:Artvin@TUR', '+ne1:Iğdir@TUR'], **AVRUPA},
		{'id': 'fransa', 'ifade': hb('France'), **AVRUPA},
		{'id': 'britanya', 'ifade': hb('United Kingdom of Great Britain and Ireland'), **AVRUPA},
		{'id': 'belcika', 'ifade': hb('Belgium'), **AVRUPA},
		{'id': 'sirbistan', 'ifade': hb('Serbia'), **AVRUPA},
		{'id': 'osmanli', 'ifade': OSMANLI, **AVRUPA},
		{'id': 'italya', 'ifade': hb('Kingdom of Italy'), **AVRUPA},
		# Misir: Ingiliz isgali (1882), Ingiliz himayesi 18 Aralik 1914; Osmanli-Britanya sahnesinde Ingiliz bayragiyla
		{'id': 'misir', 'ifade': hb('Egypt'), **AVRUPA},
		# ISGALLER (Kural 24: isgal edilen yer isgalcinin bayragiyla)
		{'id': 'isgalBelcika', 'ifade': ['kart:K1914/belcika', '&' + BATI_HAT_DOGU], **AVRUPA},
		{'id': 'isgalFransa', 'ifade': ['kart:K1914/fransa', '&' + BATI_HAT_DOGU], **AVRUPA},
		{'id': 'isgalDoguAlman', 'ifade': ['kart:K1914/rusya', '&' + DOGU_HAT_BATI, '&' + AYRIM_KUZEY], **AVRUPA},
		{'id': 'isgalDoguAvusturya', 'ifade': ['kart:K1914/rusya', '&' + DOGU_HAT_BATI, '-' + AYRIM_KUZEY], **AVRUPA},
		{'id': 'isgalGalicyaRus', 'ifade': ['kart:K1914/avusturya', '&' + GALICYA_DOGU], **AVRUPA},
		{'id': 'isgalKafkasya', 'ifade': ['kart:K1914/osmanli', '&' + KAFKAS_DOGU], **AVRUPA},
		{'id': 'isgalMezopotamya', 'ifade': ['kart:K1914/osmanli', '&' + pol(MEZOPOTAMYA)], **AVRUPA},
		{'id': 'isgalFilistin', 'ifade': ['kart:K1914/osmanli', '&' + pol(FILISTIN)], **AVRUPA},
	]},
]

KARTLAR_DUNYA = [
	{'id': 'D1914', 'bolgeler': [
		{'id': 'britanyaDunya', 'ifade': hb(
			'United Kingdom of Great Britain and Ireland', 'Canada', 'Australia', 'New Zealand', 'South Africa', 'British Raj',
			'Ceylon', 'Malaya', 'Brunei', 'Anglo-Egyptian Sudan', 'British East Africa', 'Uganda', 'British Somaliland', 'Nigeria',
			'Gold Coast', 'Sierra Leone', 'Gambia, The', 'Rhodesia', 'Malawi', 'Botswana', 'Lesotho', 'Swaziland', 'Guyana', 'Belize'), **DUNYA},
		{'id': 'fransaDunya', 'ifade': hb(
			'France', 'Algeria', 'Tunisia', 'Morocco', 'French West Africa', 'French Equatorial Africa', 'Madagascar (France)',
			'Djibouti', 'French Indochina', 'French Guiana'), **DUNYA},
		{'id': 'rusyaDunya', 'ifade': hb(*RUSYA, 'Sakhalin (RU)'), **DUNYA},
		{'id': 'belcikaDunya', 'ifade': hb('Belgium', 'Belgian Congo'), **DUNYA},
		{'id': 'sirbistanDunya', 'ifade': hb('Serbia'), **DUNYA},
		{'id': 'almanyaDunya', 'ifade': hb('German Empire', 'Kamerun', 'Togoland', 'German South-West Africa', 'German E. Africa (Tanganyika)'), **DUNYA},
		{'id': 'avusturyaDunya', 'ifade': hb('Austro-Hungarian Empire'), **DUNYA},
	]},
]

ORTAK = {
	'kaynaklar': [
		'aourednik/historical-basemaps world_1914.geojson (GPL-3.0)',
		'Natural Earth 10m (kamu mali): kara ve gol katmanlari',
	],
}

if __name__ == '__main__':
	burasi = Path(__file__).parent
	avrupa = {
		'aciklama': 'Birinci Dunya Savasi Shorts, 1914 Avrupa ve Yakin Dogu (KartTanimi.py ile uretilir; elle duzenlemeyin)',
		'kutu': [-12, 10, 64, 67],
		**AVRUPA,
		**ORTAK,
		'kartlar': KARTLAR_AVRUPA,
	}
	dunya = {
		'aciklama': 'Birinci Dunya Savasi Shorts, 1914 dunya (KartTanimi.py ile uretilir; elle duzenlemeyin)',
		'kutu': [-180, -56, 180, 82],
		**DUNYA,
		**ORTAK,
		'kartlar': KARTLAR_DUNYA,
	}
	(burasi / 'Kartlar.json').write_text(json.dumps(avrupa, ensure_ascii=False, indent=1), encoding='utf-8')
	(burasi / 'KartlarDunya.json').write_text(json.dumps(dunya, ensure_ascii=False, indent=1), encoding='utf-8')
	print('Kartlar.json ve KartlarDunya.json yazildi')
