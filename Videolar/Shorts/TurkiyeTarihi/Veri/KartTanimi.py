# Turkiye Shorts'unun sinir kartlarini tanimlar ve Araclar/TarihiSinirlar.py'nin okudugu Kartlar.json'u uretir.
# Kurgu: 1918 Mondros -> 1919 isgaller -> 1920 Sevr -> 1920-1922 Kurtulus -> 1923 Cumhuriyet -> 1939 Hatay -> 2026,
# kapanista Misak-i Milli hatti. Kaynaklar ve dogrulama: ../Arastirma/Kaynaklar.md
#
# Kaynak turleri:
#   Kesin sinirlar OpenHistoricalMap'ten (CC0): 1918 Osmanli (2920989), Sevr sonrasi Osmanli (2863740), Sevr Yunanistan
#   (2863750) ve 1919 Yunanistan (2863749), Wilson hakem karariyla Ermenistan (2863796), 1921-1922 Osmanli/TBMM
#   (2958040), 1924-1939 Turkiye (2801012), Hatay Devleti (2864001), 1939-1964 Turkiye (2864004), 2022 sonrasi Turkiye
#   (2864003).
#   Isgal bolgeleri bugunku illerden (Natural Earth) YAKLASIK kurulur; ekranda "approx." notu ile verilir.
#   Mondros / Misak-i Milli guney hatti elle cizilmis YAKLASIK hattir: Mustafa Kemal'in 28.12.1919 Ankara tarifi
#   (AAM 1225): Iskenderun Korfezi guneyi, Antakya, Halep ile Katma istasyonu arasi, Cerablus koprusu guneyinde Firat,
#   Firat boyunca Deyrizor, oradan doguya Musul-Kerkuk-Suleymaniye'yi icerecek sekilde Musul vilayetinin guney siniri.
#   Elviye-i Selase (Kars, Ardahan, Batum) 1918'de Brest-Litovsk ile Osmanli'ya gecmisti; Mondros md. 11 ile cekilindi.
# Kullanim: python3 KartTanimi.py  (Kartlar.json'u ayni klasore yazar)
import json
from pathlib import Path

GUNEY_HAT = (
	'poligon:20,46;50,46;50,34.75;45.8,34.75;45.1,34.6;44.3,34.8;43.4,35.05;42.4,35.1;41.5,35.15;40.6,35.25;40.14,35.32;'
	'39.6,35.7;39.01,35.92;38.57,35.85;38.3,35.86;38.1,35.98;38.25,36.08;38.2,36.3;38.2,36.45;38.15,36.66;38.02,36.8;'
	'37.6,36.55;37.05,36.36;36.66,36.22;36.3,35.95;35.95,35.88;34,35.88;20,35.88'
)


def il(*adlar):
	return [f'ne1:{a}@TUR' for a in adlar]


def birlesim(terimler):
	return [terimler[0]] + ['+' + t for t in terimler[1:]]


# Fiili isgal bolgeleri (YAKLASIK, il bazli). Tarihler Kaynaklar.md madde 2a.
INGILIZ_1919 = birlesim(il('Istanbul') + ['kutu:26.0,39.9,26.75,40.65']) + ['&kart:K1918/mondros']  # Istanbul, Bogaz istihkamlari
INGILIZ_MUSUL = ['kart:K1918/mondros', '&ne0:IRQ']  # Musul, Kasim 1918
INGILIZ_BATUM = ['ne1:Ajaria@GEO']  # Batum, Aralik 1918 - Temmuz 1920
FRANSIZ_1919 = birlesim(il('Adana', 'Mersin', 'Osmaniye', 'Hatay', 'Gaziantep', 'Kilis', 'K. Maras', 'Sanliurfa'))
FRANSIZ_SURIYE = ['kart:K1918/mondros', '&ne0:SYR']
FRANSIZ_1920 = birlesim(il('Adana', 'Mersin', 'Osmaniye', 'Hatay', 'Gaziantep', 'Kilis'))  # Maras 02.1920, Urfa 04.1920 kurtuldu
ITALYAN = birlesim(il('Antalya', 'Mugla', 'Burdur'))
# 1921-1922 Yunan fiili kontrolu (Eskisehir - Afyon hattinin batisi; YAKLASIK)
YUNAN_1921 = birlesim(il('Izmir', 'Manisa', 'Aydin', 'Balikesir', 'Bursa', 'Usak', 'Kütahya', 'Eskisehir', 'Bilecik') + ['kutu:29.6,38.2,30.75,39.2'])

KARTLAR = [
	{'id': 'ZEMIN', 'bolgeler': [
		{'id': 'kara', 'ifade': ['kutu:18,28,52,47'], 'tolerans': 0.01, 'minAlan': 0.02, 'minDelik': 0.05},
		{'id': 'bugun', 'ifade': ['ohm:2864003']},
	]},
	{'id': 'K1918', 'bolgeler': [
		{'id': 'elviye', 'ifade': ['ohm:2801012', '&kutu:41.0,39.95,44.0,41.6', '-ne1:Iğdir@TUR', '+ne1:Ajaria@GEO'], 'gizli': True},
		# 30.10.1918 Mondros: Osmanli ordusunun elinde kalan topraklar (YAKLASIK)
		{'id': 'mondros', 'ifade': ['ohm:2920989', '&' + GUNEY_HAT, '+kart:K1918/elviye']},
	]},
	{'id': 'K1919', 'bolgeler': [
		{'id': 'ingiliz', 'ifade': INGILIZ_1919},
		{'id': 'ingilizMusul', 'ifade': INGILIZ_MUSUL},
		{'id': 'ingilizBatum', 'ifade': INGILIZ_BATUM},
		{'id': 'fransiz', 'ifade': FRANSIZ_1919 + ['&kart:K1918/mondros']},
		{'id': 'fransizSuriye', 'ifade': FRANSIZ_SURIYE},
		{'id': 'italyan', 'ifade': ITALYAN},
		# 15.05.1919 Izmir; bolge Sevr md. 66 bolgesiyle YAKLASIK
		{'id': 'yunan', 'ifade': ['ohm:2863750', '&kutu:26.0,37.3,29.5,39.5']},
		{'id': 'ermeni', 'ifade': il('Kars') + ['+ne1:Iğdir@TUR']},
		{'id': 'gurcu', 'ifade': il('Ardahan') + ['+ne1:Artvin@TUR']},
	]},
	{'id': 'K1920', 'bolgeler': [
		{'id': 'sevrOsmanli', 'ifade': ['ohm:2863740']},
		# Sevr: Yunanistan'a birakilan Dogu Trakya, Izmir bolgesi, Imroz-Bozcaada (1919 Yunanistan'i cikarilir)
		{'id': 'sevrYunan', 'ifade': ['ohm:2863750', '-ohm:2863749', '&kutu:24.5,36.5,30.5,42.5']},
		# Wilson hakem karari (22.11.1920) ile Ermenistan
		{'id': 'sevrErmeni', 'ifade': ['ohm:2863796']},
		{'id': 'fransiz', 'ifade': FRANSIZ_1920 + ['&kart:K1918/mondros']},
		{'id': 'marasUrfa', 'ifade': il('K. Maras', 'Sanliurfa'), 'gizli': True},
	]},
	{'id': 'K1921', 'bolgeler': [
		{'id': 'isgalBirlesik', 'ifade': ['kart:K1919/ingiliz', '+kart:K1920/fransiz', '+kart:K1919/italyan',
										'+kart:K1919/ermeni', '+kart:K1919/gurcu', '+kart:K1920/sevrYunan'], 'gizli': True},
		# 11.0 sn dalgasi: TBMM'nin fiilen elindeki Anadolu (1920)
		{'id': 'ankara1920', 'ifade': ['ohm:2958040', '-kart:K1921/isgalBirlesik', '-kart:K1919/yunan'], 'acma': 0.01},
		# Dogu 1920-21: Kars, Igdir (Gumru, Ara 1920), Ardahan-Artvin (Moskova/Kars 1921)
		{'id': 'dogu', 'ifade': ['kart:K1919/ermeni', '+kart:K1919/gurcu', '&ohm:2958040']},
		# Guney 1921: Fransiz (Ankara Antlasmasi 20.10.1921) ve Italyan cekilmesi
		{'id': 'guney', 'ifade': ['kart:K1920/fransiz', '+kart:K1919/italyan', '&ohm:2958040']},
		# 1921-1922 Yunan fiili kontrolu (YAKLASIK)
		{'id': 'yunan1921', 'ifade': YUNAN_1921 + ['-kart:K1919/ingiliz']},
	]},
	{'id': 'K1923', 'bolgeler': [
		{'id': 'lozan', 'ifade': ['ohm:2801012']},
		# Buyuk Taarruz 26.08.1922 -> Izmir 09.09.1922
		{'id': 'bati', 'ifade': ['kart:K1921/yunan1921', '+kart:K1919/yunan', '&ohm:2801012']},
		# Mudanya 11.10.1922: Dogu Trakya; Lozan: Imroz, Bozcaada, Karaagac
		{'id': 'trakya', 'ifade': ['ohm:2801012', '&kutu:25.5,39.9,29.1,42.2', '-ne1:Istanbul@TUR', '-kart:K1921/ankara1920',
								   '-kart:K1923/bati']},
		{'id': 'istanbul', 'ifade': ['kart:K1919/ingiliz', '&ohm:2801012']},
	]},
	{'id': 'K1938', 'bolgeler': [
		{'id': 'hatayDevleti', 'ifade': ['ohm:2864001'], 'tolerans': 0.0015},
	]},
	{'id': 'K1939', 'bolgeler': [
		{'id': 'tr1939', 'ifade': ['ohm:2864004']},
	]},
	# 1974 Kibris harekati ve 1983'te ilan edilen KKTC (yalnizca Turkiye tanir). Natural Earth "N. Cyprus" (CYN) fiili
	# kontrol hattidir; BM ara bolgesi (CNM) ve Ingiliz us bolgeleri disarida kalir. Kaynak: Kaynaklar.md madde 15.
	{'id': 'K1974', 'bolgeler': [
		{'id': 'kuzeyKibris', 'ifade': ['ne0:CYN'], 'tolerans': 0.0015},
		{'id': 'kibris', 'ifade': ['ne0:CYP', '+ne0:CYN', '+ne0:CNM', '+ne0:ESB', '+ne0:WSB'], 'tolerans': 0.0015},
	]},
	{'id': 'K2026', 'bolgeler': [
		{'id': 'tr2026', 'ifade': ['ohm:2864003']},
	]},
	{'id': 'KMISAK', 'bolgeler': [
		{'id': 'batiTrakya', 'ifade': ['ne1:Anatoliki Makedonia kai Thraki@GRC', '&kutu:24.7,40.6,26.7,41.8'], 'gizli': True},
		{'id': 'misak', 'ifade': ['kart:K1918/mondros', '+kart:KMISAK/batiTrakya']},
		# Halk oylamasi sartli yerler (Misak md. 2-3): Batum ve Bati Trakya
		{'id': 'sartli', 'ifade': ['kart:KMISAK/batiTrakya', '+ne1:Ajaria@GEO']},
		# Bugunku Turkiye disinda kalan, sartsiz iddia edilen kisimlar (Musul, Kerkuk, Suleymaniye, Firat'a kadar)
		{'id': 'hayalet', 'ifade': ['kart:KMISAK/misak', '-ohm:2864003', '-kart:KMISAK/sartli'], 'acma': 0.012},
	]},
]

tanim = {
	'aciklama': 'Turkiye Shorts sinir kartlari (KartTanimi.py ile uretilir; elle duzenlemeyin)',
	'kutu': [18, 28, 52, 47],
	'tolerans': 0.004,
	'minAlan': 0.004,
	'minDelik': 0.6,
	'kaynaklar': [
		'OpenHistoricalMap (CC0): Osmanli 1918, Sevr sonrasi Osmanli, Yunanistan 1919 ve 1920, Ermenistan 1920 (Wilson karari), '
		'Osmanli/TBMM 1921-1922, Turkiye 1924-1939, Hatay Devleti 1938-1939, Turkiye 1939-1964 ve 2022 sonrasi',
		'Natural Earth 10m (kamu mali): kara, gol, ulke ve il sinirlari (isgal bolgelerinin yaklasik kurulumu)',
		'Elle cizilmis yaklasik hat: Mondros / Misak-i Milli guney hatti (Mustafa Kemal, 28.12.1919 tarifi; AAM 1225)',
	],
	'kartlar': KARTLAR,
}
Path(__file__).with_name('Kartlar.json').write_text(json.dumps(tanim, ensure_ascii=False, indent=1), encoding='utf-8')
print('Kartlar.json yazildi:', len(KARTLAR), 'kart')
