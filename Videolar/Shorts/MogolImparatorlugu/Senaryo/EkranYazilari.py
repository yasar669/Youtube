# Mogol Imparatorlugu Shorts'u: ekran yazilarinin Turkce karsiliklari ve zamanlari (Kural 11). Zamanlar Remotion Plan.ts ile
# aynidir: b(k) = 0.03 + k * 60/110 - 7.6 (RAIZHELL & KUTE "OSIRIS", kutuphanede 0:07.6'dan); drop 9.80 sn.
# Cikti: EkranYazilari.json, EkranZamanlama.json (Araclar/TurkceMetin.py bu iki dosyayi okur)
# Kullanim: python3 EkranYazilari.py
import json
from pathlib import Path

VURUS = 60 / 110
b = lambda k: max(0.0, round(0.03 + k * VURUS - 7.6, 3))
DROP = 9.8
SURE = 18.0

S = [
	('Kanca', 0.0, 'THEY ONLY WANTED TO TRADE. / MONGOL EMPIRE',
		'SADECE TİCARET İSTİYORLARDI. / MOĞOL İMPARATORLUĞU (ilk kareden 1279’daki Moğol İmparatorluğu haritası: Kore’den Karadeniz’e gök mavisiyle dolu; altta dev Moğol topu; bayrağı olmayan Moğol İmparatorluğu hem haritada hem topta kanalın çizdiği alev, güneş ve hilal amblemlerinin tekrar eden deseniyle dolu; şarkı ilk vuruşuyla başlar)'),
	('Kanca', b(15), '1279 → 1206', '1279 → 1206 (imparatorluk Karakurum’a doğru geri sarılır, yıl sayacı geriye döner)'),
	('Yukselis', b(16), '1206 / GENGHIS KHAN UNITES THE MONGOLS', '1206 / CENGİZ HAN MOĞOLLARI BİRLEŞTİRİR (Moğol platosu parlar)'),
	('Yukselis', b(17), '1209 / XI XIA SUBMITS / XI XIA', '1209 / XI XIA BOYUN EĞER / XI XIA (Karakurum’dan atılan altın bir ok Tangut devletine saplanır; bölge Moğol mavisine döner)'),
	('Yukselis', b(18), '1215 / BEIJING TAKEN / JIN', '1215 / PEKİN ALINDI / JIN (ok Jin başkenti Zhongdu’ya, bugünkü Pekin’e saplanır; Jin’in kuzeyi Moğol olur)'),
	('Yukselis', b(19), '1218 / KARA KHITAI FALLS / KARA KHITAI', '1218 / KARA HITAY DÜŞER / KARA HITAY (ok batıya; Moğollar artık Harezm’e komşudur, kamera batıya uçar)'),
	('Harezm', b(20), 'KHWAREZM', 'HAREZM (koyu kızıl Harezm topu yükselir; deseni kanalın çizdiği sekiz köşeli yıldız)'),
	('Harezm', b(22), 'TRADE? / OTRAR', 'TİCARET? (Moğol topu; bir deve kervanı sınırdaki Otrar şehrine yürür)'),
	('Harezm', b(24), 'NO. / 1218 / OTRAR: THE CARAVAN IS SEIZED', 'HAYIR. / 1218 / OTRAR: KERVANA EL KONULUR (Harezm topu gözlerini kibirle kapatır; kervan Otrar’da toz bulutu içinde kaybolur)'),
	('Harezm', b(25), 'SURE?', 'EMİN MİSİN? (Moğol topu; gerçekte Cengiz Han valinin cezalandırılmasını isteyen elçiler gönderdi)'),
	('Harezm', b(26), 'VERY.', 'ÇOK. (Harezm topu; Harezmşah II. Muhammed isteği reddetti)'),
	('Harezm', b(28), '', '(Moğol topunun gözleri kısılır; doğu ufkunda atlı okçular birikir)'),
	('Harezm', b(30), '', '(müzikte bas kesilir; Harezm topu gözlerini açar ve terler)'),
	('Drop', DROP, 'WRONG ANSWER. / 1219-1221 / KHWAREZM DESTROYED', 'YANLIŞ CEVAP. / 1219-1221 / HAREZM YIKILDI (drop: atlı okçular ve ok yağmuru doğudan batıya Harezm’i süpürür; Harezm Moğol mavisine döner, Harezm topu bir ışık patlamasıyla kaybolur)'),
	('Yayilma', b(34), "1240 / KYIV FALLS / RUS'", '1240 / KİEV DÜŞER / RUS PRENSLİKLERİ (kamera kuzeybatıya; Rus prenslikleri ve Kıpçak bozkırı Moğol olur)'),
	('Yayilma', b(36), '1258 / BAGHDAD FALLS / BAGHDAD', '1258 / BAĞDAT DÜŞER / BAĞDAT (kamera güneybatıya; Abbasi halifeliğinin merkezi ve İran’ın batısı Moğol olur)'),
	('Yayilma', b(38), '1279 / SONG CHINA FALLS / SONG', '1279 / SONG ÇİNİ DÜŞER / SONG (kamera doğuya uçar; Çin’in tamamı Moğol olur)'),
	('Yayilma', b(40), '~24 / MILLION KM² / LARGEST CONTIGUOUS LAND EMPIRE EVER (EST.)', 'YAKLAŞIK 24 / MİLYON KM² / TARİHİN EN BÜYÜK BİTİŞİK KARA İMPARATORLUĞU (TAHMİN) (kamera geri çekilir; imparatorluk ilk karedeki tam haline döner)'),
	('Son', b(42), 'ENGLAND / FRANCE / HOLY ROMAN EMP.', 'İNGİLTERE / FRANSA / KUTSAL ROMA İMPARATORLUĞU (kamera Avrupa’yı da kadraja alır; dönem sancaklarıyla üç Avrupa topu terli ve gözleri faltaşı gibi)'),
	('Son', b(43), 'TRADE?', 'TİCARET? (Moğol topu Avrupa’ya yeni bir kervan gönderir)'),
	('Son', b(44), 'OUI!', 'EVET! (Fransa topu, Fransızca)'),
	('Son', b(44.5), 'YES!', 'EVET! (İngiltere topu)'),
	('Son', b(45), 'JA!', 'EVET! (Kutsal Roma topu, Almanca)'),
]

bolumAdlari = {
	'Kanca': 'Açılış: 1279’dan 1206’ya',
	'Yukselis': 'Yükseliş: 1206-1218',
	'Harezm': 'Harezm ve Otrar kervanı (1218)',
	'Drop': 'Drop: Harezm’in yıkılışı (1219-1221)',
	'Yayilma': 'Yayılma: Kiev, Bağdat, Song (1240-1279)',
	'Son': 'Son şaka: Avrupa',
}

yazilar = {'baslik': 'What Happened When One Empire Told the Mongols No?', 'bolumAdlari': bolumAdlari, 'sahneler': []}
zaman = {'toplam': SURE, 'sahneler': []}
for i, (bolum, bas, en, tr) in enumerate(S):
	sid = f'E{i + 1:02d}'
	son = S[i + 1][1] if i + 1 < len(S) else SURE
	yazilar['sahneler'].append({'id': sid, 'bolum': bolum, 'cumleler': [en or '(no text)'], 'tr': [tr]})
	zaman['sahneler'].append({'id': sid, 'bas': round(bas, 3), 'cumleler': [{'metin': en or '(no text)', 'bas': round(bas, 3), 'son': round(son, 3)}], 'son': round(son, 3)})

k = Path(__file__).parent
(k / 'EkranYazilari.json').write_text(json.dumps(yazilar, ensure_ascii=False, indent=1), encoding='utf-8')
(k / 'EkranZamanlama.json').write_text(json.dumps(zaman, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(S), 'ekran yazisi, sure', SURE)
