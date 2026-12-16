# En Zengin Imparatorluk: ekran yazilari ve Turkceleri (Kural 11). Video anlatimsizdir; PDF ekran yazilarinin zaman damgali
# cevirisidir. Zamanlar Remotion Plan.ts'deki muzik izgarasindan gelir (b(n) = 0.063 + n x 0.53996).
# Kullanim: python3 Senaryo/EkranYazilari.py  (EkranYazilari.json ve EkranZamanlama.json'u ayni klasore yazar)
# Sonra: python3 -I ../../../Araclar/TurkceMetin.py --senaryo Senaryo/EkranYazilari.json --zamanlama Senaryo/EkranZamanlama.json
#        --ekler Senaryo/TurkceEkler.json --cikti Cikti/EnZenginImparatorlukTurkceMetin.pdf
import json
from pathlib import Path

b = lambda n: round(0.063 + n * 0.53996, 3)
SURE = b(72)

BOLUMLER = {
	'Giris': 'Açılış: dünya ekonomisindeki pay yarışı',
	'Roma': 'Roma İmparatorluğu',
	'Babur': 'Babür dönemi Hindistan',
	'Qing': 'Qing Çin',
	'Mali': 'Mali İmparatorluğu, 1324',
	'Kahire': 'Kahire',
	'Son': 'Kapanış',
}

# (id, bolum, zaman, Ingilizce, Turkce)
SAHNELER = [
	('E01', 'Giris', b(0), 'RICHEST EMPIRE EVER? / SHARE OF THE WORLD ECONOMY · ESTIMATES', 'Tarihin en zengin imparatorluğu? / Dünya ekonomisindeki pay · tahminler'),
	('E02', 'Roma', b(0), '~24% of the world economy — ROMAN EMPIRE · AD 14 (gold tower)', 'Dünya ekonomisinin yaklaşık %24’ü — Roma İmparatorluğu · MS 14 (altın para kulesi; o yıl dünyada üretilen her 100 birimin yaklaşık 24’ü Roma’da üretildi)'),
	('E03', 'Roma', b(4), 'ROME: “Richest ever? Obviously me.”', 'ROMA: “En zengin mi? Tabii ki ben.”'),
	('E04', 'Babur', b(8), '24% of the world economy — MUGHAL INDIA · 1700', 'Dünya ekonomisinin %24’ü — Babür dönemi Hindistan · 1700'),
	('E05', 'Babur', b(12), 'ROME: “SAME?!”', 'ROMA: “AYNI MI?!” (iki pay da yaklaşık dörtte bir)'),
	('E06', 'Qing', b(16), '33% of the world economy — QING CHINA · 1820 (the tower climbs past the others)', 'Dünya ekonomisinin %33’ü — Qing Çin · 1820 (kule ötekileri geçerek yükselir)'),
	('E07', 'Qing', b(28), 'QING: “Anyone richer?”', 'QING: “Daha zengini var mı?”'),
	('E08', 'Mali', b(36), 'AND THEN… 1324', 'VE SONRA… 1324 (eski imparatorlukların toprakları haritadan kalkar)'),
	('E09', 'Mali', b(40), 'MALI EMPIRE · 1324 — the counter overflows (100% … 999%)', 'Mali İmparatorluğu · 1324 — sayaç taşar (%100 … %999; imkânsız değerler, şaka)'),
	('E10', 'Mali', b(42), '??? — Historians can’t even estimate it', '??? — Tarihçiler tahmin bile edemiyor'),
	('E11', 'Mali', b(44), 'Map labels: CAIRO, MECCA (caravan route across the Sahara)', 'Harita etiketleri: KAHİRE, MEKKE (Sahra’yı geçen kervan yolu)'),
	('E12', 'Kahire', b(48) + 0.1, 'Gold for every official in Cairo', 'Kahire’deki her görevliye altın'),
	('E13', 'Kahire', b(49), 'GOLD PRICE IN CAIRO — one mithqal of gold, in silver dirhams: 25+ → 22 (1324 … +12 YEARS)', 'KAHİRE’DE ALTIN FİYATI — bir miskal altının gümüş dirhem karşılığı: 25+ → 22 (1324 … +12 yıl)'),
	('E14', 'Kahire', b(52), 'STILL CHEAP 12 YEARS LATER — according to al-Umari, c. 1337', '12 YIL SONRA HÂLÂ UCUZ — el-Ömerî’ye göre, yaklaşık 1337'),
	('E15', 'Kahire', b(56), 'Then he ran out of money…', 'Sonra parası bitti…'),
	('E16', 'Kahire', b(60), 'MALI: “…can I borrow some?”', 'MALİ: “…biraz borç verir misiniz?” (devler altınlarını saklayıp geri çekilir)'),
	('E17', 'Kahire', b(64), 'True story: he borrowed from Cairo’s merchants, at a very high rate — al-Umari · Ibn Khaldun', 'Gerçek: Kahireli tüccarlardan çok yüksek faizle borç aldı — el-Ömerî · İbn Haldun'),
	('E18', 'Son', b(68), 'TOO RICH TO COUNT …until the trip home', 'SAYILAMAYACAK KADAR ZENGİN …dönüş yolculuğuna kadar'),
]

klasor = Path(__file__).resolve().parent
yazilar = {
	'baslik': 'Mansa Musa Spent So Much Gold It Got Cheaper',
	'bolumAdlari': BOLUMLER,
	'sahneler': [{'id': i, 'bolum': bo, 'cumleler': [en], 'tr': [tr]} for i, bo, _, en, tr in SAHNELER],
}
zamanlama = {
	'toplam': SURE,
	'sahneler': [{'id': i, 'bas': z, 'cumleler': [{'metin': en, 'bas': z, 'son': round(z + 1.0, 3)}], 'son': round(z + 1.0, 3)} for i, _, z, en, _ in SAHNELER],
}
(klasor / 'EkranYazilari.json').write_text(json.dumps(yazilar, ensure_ascii=False, indent=1), encoding='utf-8')
(klasor / 'EkranZamanlama.json').write_text(json.dumps(zamanlama, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(SAHNELER), 'ekran yazisi;', SURE, 'sn')
