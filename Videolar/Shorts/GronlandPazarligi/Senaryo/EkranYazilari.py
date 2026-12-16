# Gronland Pazarligi: ekran yazilari ve Turkceleri (Kural 11). Video anlatimsizdir; PDF ekran yazilarinin, konusma
# balonlarinin ve fiyat cikartmalarinin zaman damgali cevirisidir (2026-11-29 sadelestirmesinden sonra 27 yazi). Zamanlar Remotion
# Plan.ts'deki muzik izgarasindan gelir (b(n) = 0.871 + n x 0.49667; video 0. saniye = sarki 0:45).
# Ingilizce metinler Remotion/Kaynak/Videolar/GronlandPazarligi/Metin.ts ile aynidir; olgular ../Arastirma/Kaynaklar.md.
# Kullanim (video klasorunden): python3 Senaryo/EkranYazilari.py  (EkranYazilari.json ve EkranZamanlama.json yazar)
# Sonra: python3 Yayin/YayinMetni.py (TurkceEkler.json) ve
#        python3 -I ../../../Araclar/TurkceMetin.py --senaryo Senaryo/EkranYazilari.json --zamanlama Senaryo/EkranZamanlama.json
#        --ekler Senaryo/TurkceEkler.json --cikti Cikti/GronlandPazarligiTurkceMetin.pdf
import json
from pathlib import Path

b = lambda n: round(0.871 + n * 0.49667, 3)
SURE = b(72)

BOLUMLER = {
	'Giris': 'Açılış: Grönland’ın gerçek fotoğrafları',
	'Louisiana': 'Louisiana, 1803',
	'Alaska': 'Alaska, 1867',
	'Adalar': 'Danimarka Batı Hint Adaları, 1917',
	'Teklif': 'Grönland teklifi, 1946-47',
	'Bugun': 'Grönland, 2019 ve 2024-26',
	'Kapanis': 'Kapanış: Louisiana ile aynı büyüklükte',
}

# (id, bolum, zaman, Ingilizce, Turkce)
SAHNELER = [
	('E01', 'Giris', 0.0, 'America has tried to buy this. / GREENLAND / PRICE?', 'Amerika bunu satın almayı denedi. / GRÖNLAND / FİYAT? (kanca; arkada Ilulissat buz fiyordunun fotoğrafı, üstüne markette olduğu gibi sarı bir fiyat çıkartması yapışır; şarkının ilk “Money, money, money” vuruşlarında Nuuk’un renkli evlerine ve dalgalanan Grönland bayraklarına kesilir; altın paralar yağarken ABD topu umutla bakar, Danimarka ve Grönland topları kısık gözle gelir)'),
	('E02', 'Giris', b(3), 'NOT FOR SALE', 'SATILIK DEĞİL (çıkartmanın üstüne vurulan kırmızı damga)'),
	('E03', 'Louisiana', b(4), '1803 · LOUISIANA', '1803 · LOUISIANA (harita: 1803 öncesi ABD, 15 yıldızlı dönem bayrağıyla Mississippi’nin doğusunda; Mississippi’nin batısında Fransa bayrağıyla Louisiana; sınırlar yaklaşıktır)'),
	('E04', 'Louisiana', b(5.5), '$15,000,000 / paid to France', '15.000.000 dolar / Fransa’ya ödendi (fiyat çıkartması)'),
	('E05', 'Louisiana', b(6), 'FRANCE: “Take it.”', 'FRANSA: “Al.” (Napolyon şapkalı Fransa topu; konuşmalar kurgusaldır, olayın kendisi gerçektir)'),
	('E06', 'Louisiana', b(8), 'SOLD', 'SATILDI (Louisiana New Orleans’tan başlayarak ABD bayrağıyla dolar; ABD’nin yüzölçümü yaklaşık iki katına çıkar)'),
	('E07', 'Alaska', b(12), '1867 · ALASKA', '1867 · ALASKA (kıtadaki ABD 37 yıldızlı dönem bayrağıyla; Alaska Rusya bayrağıyla)'),
	('E08', 'Alaska', b(13), '$7,200,000 / paid to Russia', '7.200.000 dolar / Rusya’ya ödendi'),
	('E09', 'Alaska', b(14), 'RUSSIA: “Fine.”', 'RUSYA: “Peki.”'),
	('E10', 'Alaska', b(16), 'SOLD', 'SATILDI (antlaşma 30 Mart 1867’de imzalandı; ödeme emri 1 Ağustos 1868 tarihlidir)'),
	('E11', 'Adalar', b(20), '1917 · DANISH WEST INDIES', '1917 · DANİMARKA BATI HİNT ADALARI (bugünkü ABD Virjin Adaları: St. Thomas, St. John ve St. Croix, Danimarka bayrağıyla; ABD topu Porto Riko’da)'),
	('E12', 'Adalar', b(21), '$25,000,000 / in gold, to Denmark', '25.000.000 dolar / altın olarak, Danimarka’ya'),
	('E13', 'Adalar', b(22), 'DENMARK: “Deal.”', 'DANİMARKA: “Anlaştık.”'),
	('E14', 'Adalar', b(24), 'SOLD', 'SATILDI (ödeme 31 Mart 1917’de altın olarak yapıldı)'),
	('E15', 'Teklif', b(30.5), '1946 · GREENLAND', '1946 · GRÖNLAND (Grönland o dönem Danimarka sömürgesiydi, bu yüzden Danimarka bayrağıyla dolar; Grönland’ın kendi bayrağı 1985’te kabul edildi)'),
	('E16', 'Teklif', b(34), 'USA: “Can I buy it?”', 'ABD: “Satın alabilir miyim?” (altın külçeleri vuruş vuruş yığılır; 14 Aralık 1946’da Dışişleri Bakanı James Byrnes, Danimarka Dışişleri Bakanı Gustav Rasmussen’e Grönland’ı satın almayı önerdi; Byrnes’ın telgrafına göre teklif Rasmussen’de “şok” etkisi yaptı, Danimarka topu bu anda şaşırır)'),
	('E17', 'Teklif', b(40), '$100,000,000 / in gold, secret US plan', '100.000.000 dolar / altın olarak, gizli ABD planı (100 milyon dolar altın rakamı ABD’nin iç belgelerinde geçer, Danimarka’ya söylendiği belgelenmemiştir)'),
	('E18', 'Teklif', b(48), '1947 · DENMARK DECLINED', '1947 · DANİMARKA REDDETTİ (Danimarka teklifi hemen reddetmedi; ret 1947’de geldi)'),
	('E19', 'Teklif', b(48.5), 'NOT FOR SALE', 'SATILIK DEĞİL (çıkartmaya damga vurulur; altın yığını dağılır)'),
	('E20', 'Bugun', b(52), '2019 · GREENLAND', '2019 · GRÖNLAND (ABD topu artık bugünkü 50 yıldızlı bayrakla)'),
	('E21', 'Bugun', b(52.5), 'USA: “What about now?”', 'ABD: “Peki ya şimdi?”'),
	('E22', 'Bugun', b(54), 'DENMARK: “Absurd.”', 'DANİMARKA: “Saçma.” (Danimarka Başbakanı Mette Frederiksen, Ağustos 2019: “absurd discussion”, yani saçma bir tartışma; ardından Grönland kendi bayrağı ve kendi topuyla görünür)'),
	('E23', 'Bugun', b(58), '2024 · GREENLAND', '2024 · GRÖNLAND'),
	('E24', 'Bugun', b(58.5), 'USA: “And now?”', 'ABD: “Ya şimdi?”'),
	('E25', 'Bugun', b(60), 'GREENLAND: “We are not for sale.”', 'GRÖNLAND: “Satılık değiliz.” (Grönland Başbakanı Múte B. Egede, 23 Aralık 2024)'),
	('E26', 'Kapanis', b(64.75), 'Same size as Louisiana. / LOUISIANA', 'Louisiana ile aynı büyüklükte. / LOUISIANA (Louisiana yaklaşık 2,14, Grönland 2,17 milyon km²; Louisiana’nın şekli ABD’den kopar, küre üzerinde kuzeye taşınır ve Mercator haritasının bozulmasıyla büyüyerek Grönland’ın üstüne oturur)'),
	('E27', 'Kapanis', b(67.5), 'Very different answer. / NOT FOR SALE', 'Bambaşka bir cevap. / SATILIK DEĞİL'),
]

sahneler = [{'id': i, 'bolum': bo, 'cumleler': [en], 'tr': [tr]} for i, bo, _z, en, tr in SAHNELER]
Path(__file__).with_name('EkranYazilari.json').write_text(
	json.dumps({'baslik': 'America Once Bought a Land the Size of Greenland', 'bolumAdlari': BOLUMLER, 'sahneler': sahneler}, ensure_ascii=False, indent=1),
	encoding='utf-8',
)
zaman = []
for k, (i, _bo, z, en, _tr) in enumerate(SAHNELER):
	son = min(SAHNELER[k + 1][2] if k + 1 < len(SAHNELER) else SURE, z + 1.0)
	zaman.append({'id': i, 'bas': z, 'cumleler': [{'metin': en, 'bas': z, 'son': round(son, 3)}], 'son': round(son, 3)})
Path(__file__).with_name('EkranZamanlama.json').write_text(json.dumps({'toplam': SURE, 'sahneler': zaman}, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'{len(SAHNELER)} ekran yazisi, sure {SURE} sn')
