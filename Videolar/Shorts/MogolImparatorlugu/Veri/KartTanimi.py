# Mogol Imparatorlugu Shorts'unun sinir bolgelerini tanimlar ve Araclar/TarihiSinirlar.py'nin okudugu Kartlar.json'u uretir.
# Kaynak: aourednik/historical-basemaps world_1200 ve world_1279 (GPL-3.0; Ham/HistoricalBasemaps) ve kiyi kirpmasi icin
# Natural Earth 10m kara ve gol katmanlari (kamu mali; Videolar/Shorts/TurkiyeTarihi/Veri/Ham/NaturalEarth). Sinirlar yaklasiktir;
# aciklamaya "borders approximate" notu yazilir.
# Mantik: 1279 Mogol Imparatorlugu (historical-basemaps 1279'da PARTOF "Mongol Empire" olan butun parcalar: Buyuk Han (Yuan),
# Cagatay, Ilhanli, Altin Orda ve bagli Tibet, Novgorod, Ryazan, Anadolu Selcuklu) tek "mogolTam" bolgesidir. Fetih adimlari
# 1200 haritasindaki devletlerin bu bolgeyle kesisimidir; boylece her adim son haritanin bir parcasidir ve adimlar arasinda
# sinir sicramasi olmaz. Son adimda kalan fark (Sibirya kuzeyi, Tibet, Kore) dolar.
# Veri notlari (Arastirma/Kaynaklar.md):
#   - historical-basemaps 1200 Kuzey Cin'i "Liao" adiyla ciziyor; Liao 1125'te yikilmisti, 1200'de bu topraklar Jin hanedaninindi.
#     Bolge "jin" adiyla kullanilir. 1215'te Mogollar Jin'in kuzeyini (Zhongdu/Pekin dahil) almisti; Jin 1234'te sona erdi. Bu
#     yuzden Jin iki parcadir: kuzey (yaklasik 35. paralelin kuzeyi, kaba kesme) 1215 adiminda, guney 1279 adiminda dolar.
#   - 1200 Harezm sinirina Gurlu (1200 haritasinda "Ghaznavid Emirate") topraklari eklenir: Harezmsah bunlari 1215'e kadar almisti.
#   - 1200 haritasi Irak ve Bati Iran'i "Buwayhid Emirates" diye ciziyor (Buveyhiler 1062'de bitmisti); bu bolge 1258 adiminda
#     (Bagdat) kullanilir ve ekranda yalnizca "BAGHDAD" adi yazilir.
# Kullanim: python3 KartTanimi.py  (Kartlar.json'u ayni klasore yazar)
import json
from pathlib import Path

GENEL = {'tolerans': 0.03, 'minAlan': 0.05, 'minDelik': 1.0}
INCE = {'tolerans': 0.012, 'minAlan': 0.02, 'minDelik': 0.3}

MOGOL_1279 = ['Great Khanate', 'Chagatai Khanate', 'Ilkhanate', 'Khanate of the Golden Horde', 'Tibet', 'Novgorod', 'Ryazan', 'Seljuk Caliphate']
RUS_1200 = ['Other Rus Principalities', 'Principality of Kyiv', 'Principality of Vladimir-Suzdal', 'Principality of Novgorod',
			'Principality of Galicia-Volhynia', 'Volga Bulgars', 'Cuman Khanates']


def hb(yil, *adlar):
	return [f'hb:{yil}:{adlar[0]}'] + [f'+hb:{yil}:{a}' for a in adlar[1:]]


TAM = 'kart:M/mogolTam'


def pol(noktalar):
	return 'poligon:' + ';'.join(f'{x},{y}' for x, y in noktalar)


# Elle verilen yaklasik hatlar (lon, lat). historical-basemaps 1200 Asya'da kaba oldugu icin dort duzeltme yapilir
# (Arastirma/Kaynaklar.md, "Harita"): kaynak atlaslar Britannica "Mongol empire" haritasi ve Cambridge History of China cilt 6.
# 1) Mogol platosu 1206: 1200 "Mongol Empire" dikdortgeni Mancurya'yi ve Baykal'in cok kuzeyini de kapsiyor. 1206 birligi
#    (Mogol, Tatar, Kereyit, Nayman, Merkit yurtlari) Altay'dan Hingan'a, Baykal'in guneyinden Gobi'ye uzanir; kaba hat, guneyde
#    Kara Hitay ve Jin hatlarina bitisik.
# 2) Jin: 1200 haritasinda Kuzey Cin ovasi yok ("Liao" adli kiyi seridi Mancurya'dir). Jin-Song siniri Huai nehri ve Qinling
#    daglari hattidir (1142 antlasmasi); Jin = bu hattin kuzeyi + Mancurya (Yalu'nun kuzeyi, Amur'a kadar), Xixia ve Mogolistan disinda.
HUAI_KUZEYI = pol([(104.0, 34.2), (108.0, 33.8), (111.0, 33.3), (113.5, 32.7), (116.0, 32.6), (118.5, 33.2), (121.5, 33.5), (122.5, 37.5),
				   (121.2, 40.0), (124.3, 40.0), (126.5, 41.8), (128.5, 42.0), (130.7, 42.4), (133.0, 43.0), (135.2, 43.8), (139.0, 47.0),
				   (141.0, 52.0), (137.0, 53.6), (131.0, 52.6), (127.5, 53.3), (124.0, 53.6), (120.5, 53.0), (117.5, 49.8), (111.0, 44.5),
				   (104.0, 42.0)])
# 1215'te Mogollar Jin'in kuzeyini (Zhongdu/Pekin dahil) almisti; Jin guneye, Kaifeng'e cekildi. Kaba hat: Sari Nehir'in kuzeyi.
JIN_KUZEY = pol([(100.0, 38.6), (106.0, 38.4), (110.0, 37.8), (113.0, 37.2), (115.5, 37.6), (118.0, 38.0), (122.0, 38.6), (141.0, 38.6),
				 (141.0, 56.0), (100.0, 56.0)])
# 3) Harezm ile Kara Hitay (Kuchlug) arasindaki 1218 hatti: Harezm vahasi, Seyhun boyu (Otrar Harezm'in sinir kalesi), Taskent ve
#    Fergana Harezm'de; Yedisu ve Dogu Turkistan Kara Hitay'da. Hattin kuzeyi Kipcak bozkiridir (ikisine de ait degil).
HAREZM_HATTI = [(51.5, 45.0), (55.5, 45.6), (58.5, 46.1), (61.5, 46.2), (63.8, 45.3), (65.8, 44.4), (67.2, 43.4), (68.4, 42.9), (69.6, 42.6),
				(70.8, 42.4), (72.0, 41.7), (73.3, 40.9), (73.8, 39.8), (73.2, 38.8), (74.2, 37.4), (72.5, 36.2), (71.0, 34.8)]
HAREZM_YANI = pol(HAREZM_HATTI + [(71.0, 24.0), (44.0, 24.0), (44.0, 45.0)])
# Kara Hitay'in kuzey (Balkas'in kuzeyi, Tarbagatay ve Altay'in guneyi; Kipcak ve Nayman yurtlari disinda) ve guney (Kunlun) hatlari
KARA_HITAY_KUZEY = [(69.6, 42.6), (70.5, 44.0), (72.5, 45.2), (75.0, 46.4), (77.5, 47.0), (80.5, 47.4), (83.5, 47.8), (86.5, 48.3),
					(89.5, 48.0), (92.0, 47.2), (96.0, 46.0)]
KUNLUN = [(96.0, 37.8), (92.0, 37.2), (88.0, 36.6), (84.0, 36.2), (81.0, 35.8), (78.0, 35.6), (75.0, 36.5)]
KARA_HITAY_YANI = pol(KARA_HITAY_KUZEY + KUNLUN + list(reversed(HAREZM_HATTI[8:15])))
# 4) Harezm'in bati siniri (1218): Irak-i Acem (Hemedan, Isfahan) ve Fars Harezm'de; Bagdat (Abbasi) ve Azerbaycan (Ildenizliler)
#    disinda. Kaba hat: Zagros daglari.
ZAGROS_BATISI = pol([(48.6, 39.8), (47.9, 37.6), (47.2, 35.6), (47.6, 34.0), (48.6, 32.0), (50.2, 30.0), (51.2, 28.0), (52.0, 26.0),
					 (30.0, 26.0), (30.0, 39.8)])

MOGOL_1206 = pol([(80.5, 47.4), (83.5, 47.8), (86.5, 48.3), (89.5, 48.0), (92.0, 47.2), (96.0, 46.0), (97.5, 42.8), (104.0, 42.0),
				  (111.0, 44.5), (117.5, 49.8), (120.5, 53.0), (113.0, 54.8), (106.0, 53.8), (98.0, 52.8), (90.0, 51.8), (84.0, 50.8)])
# Uygurlar (Kocho/Turfan) ve Hami: 1209'da Mogollara baglandi; Xi Xia adiminda dolar (Kara Hitay, Xi Xia ve Mogol platosu
# arasindaki bosluk)
UYGUR = pol([(96.0, 46.0), (97.5, 42.8), (104.0, 42.0), (106.0, 41.6), (106.0, 38.6), (96.0, 37.8)])
# 5) Kipcak bozkiri (bugunku Kazakistan'in kuzeyi ve Volga'nin dogusu): Batu'nun 1236-1242 batı seferinde Rus prenslikleriyle
#    birlikte alindi; Rus adimina katilir.
#    Guneyde Harezm ve Kara Hitay hatlarina bitisir (aradaki Kazak bozkiri da Kipcak yurduydu).
KIPCAK = pol([(44.0, 56.0), (84.0, 56.0), (84.0, 50.8), (80.5, 47.4)] + list(reversed(KARA_HITAY_KUZEY[:6])) + list(reversed(HAREZM_HATTI[:8])) +
			 [(44.0, 43.0)])
# Kumulatif bolgeler (Remotion'da Mogol dolgusu tek parca cizilir; yeni parca ustune acilir, gecis bitince kumulatife gecilir)
ADIMLAR = ['mogol1206', 'fXixia', 'fJinKuzey', 'fKaraHitay', 'fHarezm', 'fRus', 'fBagdat', 'fCin', 'fKalan']

BOLGELER = [
	# son harita (1279)
	{'id': 'mogolTam', 'ifade': hb(1279, *MOGOL_1279), **GENEL, 'genislet': 0.1},
	# fetih oncesi devletler (kendi sinirlariyla; tasarim renginde dolar)
	{'id': 'mogol1206', 'ifade': [TAM, '&' + MOGOL_1206], **INCE},
	{'id': 'xixia', 'ifade': hb(1200, 'Xixia'), **INCE},
	{'id': 'jin', 'ifade': [TAM, '&' + HUAI_KUZEYI, '+hb:1200:Liao', '-kart:M/xixia', '-kart:M/mogol1206'], **INCE},
	{'id': 'karaHitay', 'ifade': [TAM, '&' + KARA_HITAY_YANI], **INCE},  # 1200 poligonunda buyuk ic bosluk var; hat dogrudan kullanilir
	{'id': 'harezm', 'ifade': hb(1200, 'Khwarazmian dynasty', 'Ghaznavid Emirate', 'Kara Khitai Khaganate', 'Buwayhid Emirates') + [
		'&' + HAREZM_YANI, '-' + ZAGROS_BATISI], **INCE},
	{'id': 'rus', 'ifade': hb(1200, *RUS_1200), **GENEL},
	{'id': 'bagdat', 'ifade': hb(1200, 'Buwayhid Emirates') + ['-kart:M/harezm'], **INCE},
	{'id': 'song', 'ifade': hb(1200, 'Song Empire'), **GENEL},
	# fetih parcalari (son haritayla kesisim)
	{'id': 'fXixia', 'ifade': ['kart:M/xixia', '+' + UYGUR, '&' + TAM, '-kart:M/karaHitay', '-kart:M/jin', '-kart:M/mogol1206'], **INCE},
	{'id': 'fJinKuzey', 'ifade': ['kart:M/jin', '&' + TAM, '&' + JIN_KUZEY], **INCE},
	{'id': 'fKaraHitay', 'ifade': ['kart:M/karaHitay', '&' + TAM], **INCE},
	{'id': 'fHarezm', 'ifade': ['kart:M/harezm', '&' + TAM], **INCE},
	{'id': 'fRus', 'ifade': ['kart:M/rus', '+' + KIPCAK, '&' + TAM, '-kart:M/harezm', '-kart:M/karaHitay', '-kart:M/mogol1206'], **GENEL},
	{'id': 'fBagdat', 'ifade': [TAM, '&hb:1279:Ilkhanate', '+hb:1279:Seljuk Caliphate', '-kart:M/harezm'], **GENEL},
	{'id': 'fCin', 'ifade': ['kart:M/song', '+kart:M/jin', '&' + TAM, '-' + JIN_KUZEY], **GENEL},
	# geri kalan: Sibirya, Tibet, Yunnan, Kore, Altin Orda'nin kuzeyi ve dogusu
	{'id': 'fKalan', 'ifade': [TAM, '-kart:M/mogol1206', '-kart:M/fXixia', '-kart:M/fJinKuzey', '-kart:M/fKaraHitay', '-kart:M/fHarezm',
							   '-kart:M/fRus', '-kart:M/fBagdat', '-kart:M/fCin'], **GENEL},
] + [{'id': f'k{i}', 'ifade': [f'kart:M/{a}' for a in ADIMLAR[:1]] + [f'+kart:M/{a}' for a in ADIMLAR[1:i + 1]], **GENEL, 'genislet': 0.1}
	for i in range(len(ADIMLAR) - 1)]
# parcalar arasindaki kil payi bosluklar (iki kaynagin sinirlari birebir cakismaz) kumulatif bolgelerde 0.1 derecelik tamponla kapanir

AVRUPA = [
	{'id': 'fransa', 'ifade': hb(1279, 'France'), **INCE},
	{'id': 'kutsalRoma', 'ifade': hb(1279, 'Holy Roman Empire'), **INCE},
	{'id': 'ingiltere', 'ifade': ['hbnokta:1279:-1.5,52.5'], **INCE},
]

if __name__ == '__main__':
	burasi = Path(__file__).parent
	tanim = {
		'aciklama': 'Mogol Imparatorlugu Shorts, 1200 ve 1279 sinirlari (KartTanimi.py ile uretilir; elle duzenlemeyin)',
		'kutu': [-12, 4, 150, 74],
		**GENEL,
		'kaynaklar': [
			'aourednik/historical-basemaps world_1200.geojson ve world_1279.geojson (GPL-3.0)',
			'Natural Earth 10m (kamu mali): kara ve gol katmanlari',
		],
		'kartlar': [{'id': 'M', 'bolgeler': BOLGELER}, {'id': 'A', 'bolgeler': AVRUPA}],
	}
	(burasi / 'Kartlar.json').write_text(json.dumps(tanim, ensure_ascii=False, indent=1), encoding='utf-8')
	print('Kartlar.json yazildi')
