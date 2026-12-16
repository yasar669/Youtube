# Ikinci Dunya Savasi (Almanya-Italya) Shorts'unun sinir bolgelerini tanimlar ve Araclar/TarihiSinirlar.py'nin okudugu
# Kartlar.json'u uretir. Kurgu: Celik Pakt (1939) -> Polonya -> Fransa -> Italya Yunanistan ve Libya'da -> Almanya yardima
# gelir -> Barbarossa ve 1942 zirvesi -> donum noktasi -> Sicilya -> Italya teslim olur, Almanya kuzeyi isgal eder ->
# Italya Almanya'ya savas ilan eder -> 1945. Olgular ve kaynaklar: ../Arastirma/Kaynaklar.md
#
# Kaynaklar ve yaklasiklik (aciklamada "borders approximate" notuyla verilir):
#   OpenHistoricalMap (CC0) tarihli iliskileri: Alman Reich'i (1939-03, 1939-10, 1940-08, 1941-08 surumleri), Bohemya-Moravya
#     Protektorasi, Generalgouvernement, Reichskommissariat Ostland/Ukraine, Bialystok, Sirbistan askeri idaresi, Belcika ve
#     Kuzey Fransa askeri idaresi, Italya (1929, 1940, 1941 surumleri), Arnavutluk, Karadag, Italyan Libyasi, Polonya
#     1938-39, Sovyetler Birligi (1926, 1939-10, 1941 surumleri), Fransa 1918-40, Yunanistan 1936-41, Birlesik Krallik,
#     Hollanda, Danimarka, Norvec, Italyan Sosyal Cumhuriyeti, Italya'nin Alman isgali (harekat bolgeleri), Italya Krallik
#     (guney, 1943), Muttefik Askeri Hukumeti (Sicilya).
#   Elle verilen iki yaklasik cizgi (OHM'de karsiligi yok):
#     ISGAL_FRANSA: 1940 ateskes terhis hatti (ligne de demarcation): Isvicre siniri (Cenevre guneyi) - Dole - Chalon-sur-
#       Saone - Paray-le-Monial - Moulins - Vierzon - Loches - Angouleme - Libourne - Mont-de-Marsan - Orthez - Saint-Jean-
#       Pied-de-Port. Kuzey ve bati isgal bolgesi.
#     CEPHE_1942: Dogu Cephesi, Kasim 1942 (Uranus harekatindan once): Leningrad'in guneyi - Volhov - Ilmen - Demyansk -
#       Rjev cikintisi - Jizdra - Mtsensk - Voronej - Don nehri - Stalingrad - Kalmuk bozkiri - Mozdok - Nalcik - Elbruz -
#       Tuapse yaklasimi - Novorossiysk. Kaynak: ABD Askeri Akademisi (West Point) Tarih Bolumu atlasi, "Eastern Front
#       1942" haritalari (ABD devlet eseri, kamu mali); cizgi sehir koordinatlarindan kaba olarak cizilir.
#     TRANSNISTRIA: Dinyester ile Guney Bug arasi Romen idaresindeki bolge; Alman isgal alanindan cikarilir.
#     MAKEDONYA_ALMAN: Yunanistan'daki Alman isgal bolgesi, Orta Makedonya (Selanik, Kilkis, Halkidiki, Pella, Imathia,
#       Pieria) ve Florina: bati sinir Kastoria'nin kuzeyi, guney Olimpos, dogu Struma (Strymon) nehri. Girit (Lasithi
#       haric), Limni, Ayastrati, Midilli, Sakiz, Milos, Kitira ve Turkiye sinirindaki Meric (Evros) seridi de Alman
#       bolgesidir (USHMM "Greece"; ABD Ordusu CMH DA Pam 20-243 s. 15). Dogu Makedonya, Bati Trakya, Tasoz ve Semadirek
#       Bulgar bolgesidir (OHM Bulgaristan 1941-43 iliskisi + Tasoz); kalan Yunanistan Italyan bolgesidir (Atina Alman-Italyan
#       ortak isgalindeydi, Italyan rengiyle gosterilir).
#     ITALYAN_FRANSA: Kasim 1942 - Eylul 1943 Italyan isgal bolgesi, Ron (Rhone) nehrinin dogusu (Savoie, Haute-Savoie,
#       Isere, Drome, Hautes-Alpes, Basses-Alpes, Alpes-Maritimes, Var) ve Korsika (OHM iliskisi).
#   K1945 (Japonya ve Kore): Natural Earth 10m ulke sinirlari (kamu mali).
# Kullanim: python3 KartTanimi.py  (Kartlar.json ve KartlarJaponya.json'u ayni klasore yazar)
import json
from pathlib import Path

ORTAK = {'tolerans': 0.008, 'minAlan': 0.004, 'minDelik': 0.3}


def poligon(noktalar):
	return 'poligon:' + ';'.join(f'{x},{y}' for x, y in noktalar)


ISGAL_FRANSA = poligon([
	(-1.24, 43.16), (-0.77, 43.49), (-0.5, 43.89), (-0.24, 44.92), (0.15, 45.65), (0.87, 46.43), (1.0, 47.13),
	(2.07, 47.22), (3.33, 46.57), (4.12, 46.45), (4.85, 46.78), (5.49, 47.09), (5.9, 46.14), (6.3, 46.3),
	(9.0, 47.8), (9.0, 52.5), (-7.0, 52.5), (-7.0, 43.0), (-1.24, 43.0),
])

CEPHE_1942 = poligon([
	(20.0, 59.6), (28.0, 59.6), (28.6, 59.75), (29.4, 59.8), (30.0, 59.82), (30.33, 59.76), (31.0, 59.9), (31.15, 59.95),
	(31.6, 59.55), (32.05, 59.45), (31.75, 59.1), (31.55, 58.55), (31.7, 58.3), (31.6, 58.0), (32.4, 57.95), (33.2, 57.6),
	(32.6, 57.2), (31.7, 57.1), (30.9, 56.5), (30.8, 56.0), (31.3, 55.6), (32.9, 55.8), (33.6, 56.3), (34.3, 56.45),
	(35.0, 56.1), (35.1, 55.55), (35.25, 54.8), (34.6, 54.3), (34.7, 53.75), (36.0, 53.45), (36.6, 53.28), (37.05, 52.97),
	(37.3, 52.3), (37.8, 52.05), (38.6, 51.9), (39.2, 51.67), (39.3, 51.0), (39.6, 50.9), (40.1, 50.45), (40.45, 50.15),
	(41.05, 49.94), (41.7, 49.63), (42.73, 49.58), (43.06, 49.32), (44.0, 48.95), (44.55, 48.8), (44.45, 48.55),
	(44.2, 47.6), (44.9, 46.9), (45.3, 46.4), (45.0, 45.0), (44.75, 43.75), (44.6, 43.4), (44.55, 43.05), (43.9, 43.2),
	(43.6, 43.45), (42.45, 43.35), (41.85, 43.25), (40.6, 43.65), (39.7, 44.15), (39.35, 44.3), (38.3, 44.6),
	(37.78, 44.72), (37.4, 44.3), (30.0, 43.0), (20.0, 43.0),
])

# Almanlarin Dogu Cephesi'nde ulastigi en ileri hat (kanal sahibinin istegi, iki tepe noktasinin birlesimi):
# kuzey ve merkezde Kasim-Aralik 1941 (Tihvin cikintisi, Kalinin, Klin, Yahroma, Krasnaya Polyana ~ Kremlin'e 30 km, Istra,
# Naro-Fominsk, Aleksin, Tula'nin cevresi, Venev ve Kasira yaklasimi, Mihaylov, Yefremov, Yelets); Voronej'den guneyde Kasim
# 1942 hatti (Don, Stalingrad, Kalmuk bozkiri, Kafkasya). Kaynak: ABD Ordusu CMH, Ziemke ve Bauer, "Moscow to Stalingrad:
# Decision in the East", Bolum IV; West Point atlasi "Eastern Front" haritalari. Ekranda "1941-42" diye verilir.
CEPHE_EN_GENIS = poligon([
	(20.0, 59.6), (28.0, 59.6), (28.6, 59.75), (29.4, 59.8), (30.0, 59.82), (30.33, 59.76), (31.0, 59.9), (31.15, 59.95),
	(31.6, 59.75), (32.3, 59.55), (33.0, 59.72), (33.6, 59.72), (33.8, 59.45), (33.2, 59.12), (32.4, 58.95), (32.0, 58.75),
	(31.55, 58.55), (31.7, 58.3), (31.6, 58.0), (32.4, 57.95), (33.0, 57.45), (33.6, 57.0), (34.4, 56.95), (35.3, 56.95),
	(35.95, 56.95), (36.4, 56.65), (36.8, 56.45), (37.25, 56.45), (37.55, 56.3), (37.42, 56.05), (37.35, 55.97),
	(37.1, 55.9), (36.95, 55.75), (36.85, 55.55), (36.85, 55.35), (36.6, 55.05), (36.9, 54.65), (37.2, 54.45),
	(37.5, 54.25), (37.9, 54.45), (38.2, 54.75), (38.45, 54.4), (38.6, 54.05), (39.05, 54.2), (38.8, 53.6), (38.3, 53.15),
	(38.6, 52.6), (38.6, 51.9), (39.2, 51.67), (39.3, 51.0), (39.6, 50.9), (40.1, 50.45), (40.45, 50.15), (41.05, 49.94),
	(41.7, 49.63), (42.73, 49.58), (43.06, 49.32), (44.0, 48.95), (44.55, 48.8), (44.45, 48.55), (44.2, 47.6), (44.9, 46.9),
	(45.3, 46.4), (45.0, 45.0), (44.75, 43.75), (44.6, 43.4), (44.55, 43.05), (43.9, 43.2), (43.6, 43.45), (42.45, 43.35),
	(41.85, 43.25), (40.6, 43.65), (39.7, 44.15), (39.35, 44.3), (38.3, 44.6), (37.78, 44.72), (37.4, 44.3), (30.0, 43.0),
	(20.0, 43.0),
])

TRANSNISTRIA = poligon([
	(27.8, 48.45), (28.6, 48.75), (29.4, 48.8), (30.85, 48.05), (31.33, 47.57), (31.95, 46.97), (31.6, 46.55),
	(30.9, 46.3), (30.2, 46.1), (29.6, 46.8), (28.95, 47.7),
])

MAKEDONYA_ALMAN = poligon([
	(21.05, 41.05), (21.75, 41.45), (23.25, 41.5), (23.35, 41.2), (23.6, 41.0), (23.85, 40.8), (24.45, 40.15), (23.9, 39.85),
	(23.3, 39.85), (22.7, 40.05), (22.3, 40.1), (21.75, 40.35), (21.55, 40.62), (21.05, 40.68),
])  # Florina dahil (Alman bolgesi), Kastoria haric (Italyan bolgesi)
GIRIT_ALMAN = 'kutu:23.4,34.75,25.55,35.75'  # Girit, Lasithi (dogu uc) haric
LIMNI = 'kutu:24.95,39.7,25.5,40.1'
MIDILLI = 'kutu:25.75,38.9,26.7,39.45'
SAKIZ = 'kutu:25.8,38.1,26.2,38.65'
EVROS = 'kutu:25.85,40.6,26.8,41.8'
MILOS = 'kutu:24.3,36.6,24.6,36.82'
KITIRA = 'kutu:22.85,36.1,23.15,36.42'
AYASTRATI = 'kutu:24.9,39.45,25.08,39.6'
TASOZ = 'kutu:24.5,40.5,24.85,40.85'  # Bulgar bolgesi

ITALYAN_FRANSA = poligon([
	(6.3, 46.45), (5.95, 46.22), (5.82, 46.1), (5.82, 45.9), (5.6, 45.72), (5.1, 45.72), (4.86, 45.5), (4.84, 45.0),
	(4.74, 44.55), (4.65, 44.28), (5.0, 44.05), (5.35, 43.78), (5.75, 43.55), (5.68, 43.15), (6.5, 42.8), (7.9, 43.6),
	(7.75, 44.3), (7.1, 45.25), (7.0, 46.0), (6.85, 46.45),
])

# Avrupa disi parcalari kesen kutular (somurgeler, Gronland, Svalbard)
AVRUPA_FR = '&kutu:-6,41,10,51.5'
AVRUPA_NL = '&kutu:3,50.5,7.5,54'
AVRUPA_DK = '&kutu:7.5,54.4,15.5,58'
AVRUPA_NO = '&kutu:4,57,32,71.5'

def bolge(id, ifade, **ek):
	return {'id': id, 'ifade': ifade, **ORTAK, **ek}


KARTLAR = [
	# Mayis 1939: Celik Pakt. Almanya (Mart 1939 sonrasi; Bohemya-Moravya dahil), Italya (Arnavutluk dahil), Libya ayri
	{'id': 'K1939', 'bolgeler': [
		bolge('almanya', ['ohm:2704709', '+ohm:2704750']),
		bolge('italya', ['ohm:2851104']),
		# Arnavutluk (Nisan 1939'dan Italyan tacina bagli) ayri bolge: kendi kutusunda uc renk alir, Italya'nin kirmizi
		# seridine dusup Alman kirmizisiyla karismaz
		bolge('arnavutluk', ['ohm:2855615']),
		bolge('libya', ['ohm:2803189']),
		bolge('polonya', ['ohm:2741574']),
		bolge('sovyet', ['ohm:2851157']),
		bolge('fransa', ['ohm:2696299', AVRUPA_FR]),
		bolge('yunanistan', ['ohm:2873762']),
		bolge('britanya', ['ohm:2693292']),
	]},
	# Ekim 1939: Polonya bolundu (Alman ilhaki + Generalgouvernement; dogu Sovyetler'de)
	{'id': 'K1939B', 'bolgeler': [
		bolge('almanya', ['ohm:2704716', '+ohm:2704750', '+ohm:2693083']),
		bolge('sovyet', ['ohm:2848241']),
	]},
	# Agustos 1940: Danimarka, Norvec, Benelux ve Fransa'nin isgal bolgesi; Italya (Menton dahil)
	{'id': 'K1940', 'bolgeler': [
		bolge('almanya', ['ohm:2704713', '+ohm:2704750', '+ohm:2693083']),
		# Belcika ve Kuzey Fransa askeri idaresi ayri: D-Day'de Fransa'yla birlikte geri cekilir (Eylul 1944'te kurtuldu)
		bolge('belcika', ['ohm:2748553']),
		# ifadeler sirayla uygulanir: her ulke kendi kutusuyla ayri kesilir, sonra birlestirilir
		bolge('nl', ['ohm:2883430', AVRUPA_NL], gizli=True),
		bolge('dk', ['ohm:2869937', AVRUPA_DK], gizli=True),
		bolge('no', ['ohm:2851798', AVRUPA_NO], gizli=True),
		bolge('isgal', ['kart:K1940/nl', '+kart:K1940/dk', '+kart:K1940/no']),
		bolge('isgalFransa', ['ohm:2696299', AVRUPA_FR, '&' + ISGAL_FRANSA, '-ohm:2704713', '-ohm:2748553', '-ohm:2696324']),
		bolge('italya', ['ohm:2696324']),
		bolge('sovyet', ['ohm:2848812']),
		# Vichy Fransasi'nin serbest bolgesi (Haziran 1940): resmen tarafsiz, Almanya ile is birligi yapti; kanal sahibinin
		# karariyla Mihver renginde gosterilir. Korsika ayri (Ekim 1943'te kurtuldu)
		bolge('vichy', ['ohm:2747868', AVRUPA_FR, '-' + ISGAL_FRANSA, '-ohm:2956709']),
		bolge('korsika', ['ohm:2956709']),
	]},
	# Nisan-Haziran 1941: Yugoslavya (isgal oncesi) ve bolusulmesi; Yunanistan'in uclu isgali; Mihver muttefikleri
	{'id': 'K1941', 'bolgeler': [
		bolge('yugoslavya', ['ohm:2747831']),
		# Alman: Sirbistan askeri idaresi + ilhak edilen kuzey Slovenya (1941-08 Reich surumunun Yugoslavya ile kesisimi)
		bolge('slovenyaAlman', ['ohm:2692712', '&ohm:2747831'], gizli=True),
		bolge('yugoAlman', ['ohm:2692357', '+kart:K1941/slovenyaAlman']),
		bolge('ndh', ['ohm:2692713']),
		# Italya: Ljubljana ili, Dalmacya ve Kotor (1941 Italya surumu eksi 1940 surumu); Arnavutluk (Kosova dahil) ve Karadag
		bolge('italyaYugo', ['ohm:2747829', '-ohm:2696324']),
		bolge('arnavutluk', ['ohm:2695459', '+ohm:2695479']),
		bolge('macaristan', ['ohm:2692359']),
		# Bulgaristan: OHM 1941-43 iliskisi Orta Makedonya'ya tasar; Yunanistan'daki payi 1936 Yunanistan'i eksi 1941 Yunan
		# devleti olarak ayri alinir (Dogu Makedonya ve Bati Trakya)
		bolge('bulgaristan', ['ohm:2695478', '-ohm:2873762']),
		bolge('tasoz', ['ohm:2873762', '&' + TASOZ], gizli=True),
		bolge('bulgarYunan', ['ohm:2695478', '&ohm:2873762', '-ohm:2920398', '+kart:K1941/tasoz']),
		bolge('ya1', ['ohm:2873762', '&' + MAKEDONYA_ALMAN], gizli=True),
		bolge('ya2', ['ohm:2873762', '&' + GIRIT_ALMAN], gizli=True),
		bolge('ya3', ['ohm:2873762', '&' + LIMNI], gizli=True),
		bolge('ya4', ['ohm:2873762', '&' + MIDILLI], gizli=True),
		bolge('ya5', ['ohm:2873762', '&' + SAKIZ], gizli=True),
		bolge('ya6', ['ohm:2873762', '-ohm:2920398', '-ohm:2695478', '&' + EVROS], gizli=True),
		bolge('ya7', ['ohm:2873762', '&' + MILOS], gizli=True, bosOlabilir=True),
		bolge('ya8', ['ohm:2873762', '&' + KITIRA], gizli=True, bosOlabilir=True),
		bolge('ya9', ['ohm:2873762', '&' + AYASTRATI], gizli=True, bosOlabilir=True),
		bolge('yunanAlman', ['kart:K1941/ya1', '+kart:K1941/ya2', '+kart:K1941/ya3', '+kart:K1941/ya4', '+kart:K1941/ya5', '+kart:K1941/ya6',
			'+kart:K1941/ya7', '+kart:K1941/ya8', '+kart:K1941/ya9']),
		bolge('yunanItalyan', ['ohm:2920398', '-kart:K1941/yunanAlman', '-' + TASOZ]),
		# Romanya Barbarossa oncesi (Besarabya ve Kuzey Bukovina Sovyetler'de, Kuzey Transilvanya Macaristan'da)
		bolge('romanya40', ['ohm:2693256']),
		bolge('slovakya', ['ohm:2747847']),
	]},
	# 1942 zirvesi (Kasim 1942, Uranus oncesi): Reich + isgal idareleri + cepheye kadar askeri bolge
	{'id': 'K1942', 'bolgeler': [
		bolge('almanya', ['ohm:2692712', '+ohm:2704750', '+ohm:2693084']),
		bolge('dogu', ['ohm:2692529', '+ohm:2693267', '+ohm:2693091', '+ohm:2851156', '&' + CEPHE_EN_GENIS, '-' + TRANSNISTRIA,
			'-ohm:2693255', '-ohm:2692712', '-ohm:2693084', '-ohm:2692833'], genislet=0.0),
		bolge('sovyet', ['ohm:2851156', '-' + CEPHE_EN_GENIS]),
		# Romanya Besarabya ve Kuzey Bukovina ile; Transnistria Romen idaresinde
		bolge('romanya', ['ohm:2693255', '+' + TRANSNISTRIA]),
		# 11 Kasim 1942 (Anton harekati): Vichy'nin serbest bolgesi Alman isgalinde; Ron'un dogusu ve Korsika Italyan isgalinde
		bolge('vichy', ['ohm:2747868', AVRUPA_FR, '-' + ISGAL_FRANSA, '-' + ITALYAN_FRANSA, '-ohm:2956709']),
		bolge('fransaItalyan', ['ohm:2696299', AVRUPA_FR, '&' + ITALYAN_FRANSA, '-ohm:2747832', '+ohm:2956709']),
	]},
	# Eylul-Ekim 1943: Italya ikiye bolunur. Kuzey: Alman isgali (Italyan Sosyal Cumhuriyeti + harekat bolgeleri);
	# guney: Italya Krallik (Brindisi) ve Muttefik Askeri Hukumeti (Sicilya)
	{'id': 'K1943', 'bolgeler': [
		bolge('kuzey', ['ohm:2794958', '+ohm:2961564']),
		bolge('guney', ['ohm:2794960', '+ohm:2800536']),
		# Italya'nin ateskesinden sonra Almanya Italyan isgal bolgelerini devralir (Arnavutluk, Karadag, Dalmacya ve Ljubljana,
		# Yunanistan'in Italyan bolgesi, Ron'un dogusu); Korsika Ekim 1943'te Ozgur Fransiz kuvvetlerince kurtarilir
		bolge('almanItalyan', ['kart:K1941/arnavutluk', '+kart:K1941/italyaYugo', '+kart:K1941/yunanItalyan', '+kart:K1942/fransaItalyan', '-ohm:2956709']),
	]},
]

# Agustos 1945: Mihver'in son uyesi Japonya (Hiroshima ve Nagasaki sahnesi). Ana adalar ve 1910-1945 arasinda Japonya'ya
# ilhak edilmis Kore; Natural Earth'un gunumuz sinirlari bu iki parca icin 1945'le ortusur (Kore'nin kuzey siniri Yalu ve
# Tumen). Kadrajda yalnizca bati Japonya ile Kore'nin guneydogusu gorunur; Ryukyu, Kuril ve Sahalin kadraj disindadir.
# Avrupa kartlarinin kara maskesi degismesin diye ayri bir tanim dosyasinda (KartlarJaponya.json) kendi kutusuyla uretilir.
KARTLAR_JAPONYA = [
	{'id': 'K1945', 'bolgeler': [
		# ana adalar: Japon ordusunun savas bayragiyla (kanal sahibinin istegi); Kore Almanya'nin isgal bolgeleri gibi duz
		# Mihver kirmizisi
		bolge('japonya', ['ne0:JPN', '&kutu:127,29,146,46']),
		bolge('kore', ['ne0:KOR', '+ne0:PRK']),
	]},
]

if __name__ == '__main__':
	cikti = {
		'aciklama': 'Ikinci Dunya Savasi (Almanya-Italya) sinir bolgeleri (KartTanimi.py ile uretilir; elle duzenlemeyin)',
		'kutu': [-15, 25, 60, 72],
		**ORTAK,
		'kaynaklar': [
			'OpenHistoricalMap (CC0): tarihli devlet ve isgal idaresi iliskileri (KartTanimi.py basligi)',
			'Natural Earth 10m (kamu mali): kara ve gol katmanlari (kiyi kirpma)',
			'Elle yaklasik cizgiler: 1940 Fransa terhis hatti, Kasim 1942 Dogu Cephesi (West Point atlasi), Transnistria',
		],
		'kartlar': KARTLAR,
	}
	Path(__file__).with_name('Kartlar.json').write_text(json.dumps(cikti, ensure_ascii=False, indent=1), encoding='utf-8')
	print('Kartlar.json yazildi:', len(KARTLAR), 'kart')
	japonya = {
		'aciklama': 'Ikinci Dunya Savasi Shorts, 1945 Japonya sahnesi (KartTanimi.py ile uretilir; elle duzenlemeyin)',
		'kutu': [124, 28, 146, 46],
		**ORTAK,
		'kaynaklar': ['Natural Earth 10m (kamu mali): ulke sinirlari, kara ve gol katmanlari'],
		'kartlar': KARTLAR_JAPONYA,
	}
	Path(__file__).with_name('KartlarJaponya.json').write_text(json.dumps(japonya, ensure_ascii=False, indent=1), encoding='utf-8')
	print('KartlarJaponya.json yazildi:', len(KARTLAR_JAPONYA), 'kart')
