# Osmanli Geri Donuyor Shorts'u: ekran yazilarinin Turkce karsiliklari ve zamanlari (Kural 11). Asagidaki zamanlar Remotion
# Plan.ts'deki T ile aynidir ve kurgu ekseninde (kouyou surumu, SlowedA) yazilidir. 2026-12-16'da kurgu kutuphanedeki aria
# surumune yeniden zamanlandi (Plan.ts: OLCEK, KAYMA); ciktidaki zamanlar videonun gercek saniyesidir (15.75 sn, sarki 3:01.4'ten).
# Cikti: EkranYazilari.json, EkranZamanlama.json (Araclar/TurkceMetin.py bu iki dosyayi okur)
# Kullanim: python3 EkranYazilari.py
import json
from pathlib import Path

OLCEK = 0.9752
KAYMA = OLCEK * 186.0 - 0.03 - 181.4
SURE = 15.75


def video(t):
	return max(0.0, OLCEK * t + KAYMA)


S = [
	('Kanca', 0.0, 'WHAT IF, IN 2026... / THE OTTOMANS WAKE UP / 1922 / SULTANATE ABOLISHED / ISTANBUL',
		'YA 2026’DA... / OSMANLILAR UYANIRSA / 1922 / SALTANAT KALDIRILDI / İSTANBUL (ilk kareden bugünkü harita: Türkiye kendi bayrağıyla dolu, Osmanlı’nın 1683 civarındaki sınırları altın kesikli bir “hayalet” çizgi; İstanbul’da kavuklu Osmanlı topu uyuyor; şarkı ilk karede başlar)'),
	('Kanca', 0.49, '2026 / TODAY', '2026 / BUGÜN (yıl sayacı hızla 1922’den 2026’ya döner; Osmanlı topu uyanır, hayalet sınır parlar)'),
	('Kanca', 1.6, 'GRANDPA?!', 'DEDE?! (Türkiye topu, terleyerek)'),
	('Kanca', 2.79, 'MY LANDS.', 'TOPRAKLARIM. (Osmanlı topu hayalet sınıra bakar; kamera bütün eski imparatorluğu gösterecek kadar geri çekilir)'),
	('Yayilma', 3.56, 'OXI! / ATHENS', 'HAYIR! / ATİNA (Yunanca “ohi”; Balkanlar Osmanlı bayrağıyla dolar)'),
	('Yayilma', 4.33, 'NEM! / BUDA', 'HAYIR! / BUDİN (Macarca “nem”; Macaristan’ın Osmanlı yönetimindeki kısmı dolar)'),
	('Yayilma', 5.1, 'LA! / BAGHDAD', 'HAYIR! / BAĞDAT (Arapça “lâ”; Ürdün topu; Orta Doğu dolar)'),
	('Yayilma', 5.87, 'CAIRO / ALGIERS', 'KAHİRE / CEZAYİR (Kuzey Afrika dolar)'),
	('Yayilma', 6.64, 'OTTOMAN EMPIRE / BORDERS c. 1683 (APPROX.)', 'OSMANLI İMPARATORLUĞU / SINIRLAR YAKLAŞIK 1683 (YAKLAŞIK ÇİZİM) (bütün imparatorluk parlar)'),
	('Viyana', 7.16, 'VIENNA', 'VİYANA (Osmanlı topu Viyana’ya döner, kamera Viyana’ya uçar; Avusturya kendi bayrağıyla belirir)'),
	('Viyana', 8.37, '1529 / SIEGE FAILED', '1529 / KUŞATMA BAŞARISIZ (yılın üstü kırmızıyla çizilir)'),
	('Viyana', 8.75, '1683 / SIEGE FAILED', '1683 / KUŞATMA BAŞARISIZ (yılın üstü kırmızıyla çizilir)'),
	('Viyana', 9.52, '2026? / ATTEMPT #3', '2026? / 3. DENEME (Osmanlı atlıları ve topları Viyana’ya yürür)'),
	('Viyana', 9.7, 'AGAIN?!', 'YİNE Mİ?! (Avusturya topu)'),
	('Sinir', 10.29, 'SCHENGEN AREA / BORDER CONTROL', 'SCHENGEN BÖLGESİ / SINIR KONTROLÜ (Avusturya sınırına AB tabelası ve bariyer iner; ordu bariyerde durur)'),
	('Sinir', 10.67, 'PASSPORT?', 'PASAPORT? (kasketli Avusturya topu)'),
	('Sinir', 11.25, 'OTTOMAN EMPIRE / PASSPORT', 'OSMANLI İMPARATORLUĞU / PASAPORT (Osmanlı topu kırmızı pasaportunu uzatır; şarkıda bas çekilirken damga kalkar)'),
	('Sinir', 13.15, 'VISA REJECTED', 'VİZE REDDEDİLDİ (son nakaratın girişi, şarkının en güçlü anı: damga pasaportun üzerine iner, ekran sarsılır)'),
	('Son', 13.56, '', '(Osmanlı bayrağıyla dolan yerler vuruş vuruş söner, kamera Anadolu’ya geri döner)'),
	('Son', 14.52, 'WELCOME TO MY LIFE.', 'HAYATIMA HOŞ GELDİN. (Türkiye topu; Türkiye vatandaşları bugün de Schengen bölgesine vizeyle girer)'),
]

bolumAdlari = {
	'Kanca': 'Açılış: Osmanlı 2026’da uyanır',
	'Yayilma': 'Eski sınırlar geri dolar',
	'Viyana': 'Viyana’ya üçüncü deneme',
	'Sinir': 'Schengen sınırı ve drop',
	'Son': 'Kapanış',
}

yazilar = {'baslik': 'The Ottomans Woke Up and Tried One More Time', 'bolumAdlari': bolumAdlari, 'sahneler': []}
zaman = {'toplam': SURE, 'sahneler': []}
for i, (bolum, bas, en, tr) in enumerate(S):
	sid = f'E{i + 1:02d}'
	bas = video(bas)
	son = video(S[i + 1][1]) if i + 1 < len(S) else SURE
	yazilar['sahneler'].append({'id': sid, 'bolum': bolum, 'cumleler': [en or '(ekran yazısı yok)'], 'tr': [tr]})
	zaman['sahneler'].append({'id': sid, 'bas': round(bas, 3), 'cumleler': [{'metin': en, 'bas': round(bas, 3), 'son': round(son, 3)}], 'son': round(son, 3)})

k = Path(__file__).parent
(k / 'EkranYazilari.json').write_text(json.dumps(yazilar, ensure_ascii=False, indent=1), encoding='utf-8')
(k / 'EkranZamanlama.json').write_text(json.dumps(zaman, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(S), 'ekran yazisi, sure', SURE)
