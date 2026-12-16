# Birinci Dunya Savasi (37 gun) Shorts'u: ekran yazilarinin Turkce karsiliklari ve zamanlari (Kural 11). Zamanlar Remotion
# Plan.ts ile aynidir: b(k) = 0.0044 + (159 + k) * 60/116.35 - 82.0 (fennecxx, DJ ALEX "SPOOKY (Slowed)", kutuphanede 1:22.0'den).
# Cikti: EkranYazilari.json, EkranZamanlama.json (Araclar/TurkceMetin.py bu iki dosyayi okur)
# Kullanim: python3 EkranYazilari.py
import json
from pathlib import Path

VURUS = 60 / 116.35
b = lambda k: max(0.0, round(0.0044 + (159 + k) * VURUS - 82.0, 3))
SURE = 20.0

S = [
	('Kanca', 0.0, 'ONE SHOT. / 28 JUNE 1914 / SARAJEVO / AUSTRIA-HUNGARY',
		'TEK KURŞUN. / 28 HAZİRAN 1914 / SARAYBOSNA / AVUSTURYA-MACARİSTAN (ilk kareden 1914 haritası: Avusturya-Macaristan iki armalı dönem bayrağıyla dolu, Saraybosna’da yanan bir fitil; kamera kurşuna doğru hızlanarak yaklaşır; şarkı ilk karede başlar)'),
	('Kanca', b(1), 'BANG! / ARCHDUKE SHOT', 'PAT! / ARŞİDÜK VURULDU (şarkının ilk bas vuruşunda Saraybosna’da kurşun; Avusturya-Macaristan veliahdı Franz Ferdinand vurulur)'),
	('Kanca', b(1.75), 'MY HEIR!', 'VARİSİM! (Avusturya-Macaristan topu; Franz Ferdinand tahtın varisiydi)'),
	('Cek', b(4), 'GERMANY', 'ALMANYA (fitil Viyana’dan Berlin’e atlar; Almanya topu sivri tepeli miğferiyle çıkar)'),
	('Cek', b(4.6), '5 JULY / BLANK CHEQUE / PAY ... GERMANY', '5 TEMMUZ / AÇIĞA İMZALI ÇEK / ÖDEYİN ... ALMANYA (Almanya, Avusturya-Macaristan’a boş bırakılmış bir çek uzatır: Sırbistan’a karşı ne yaparsa yapsın koşulsuz destek)'),
	('Cek', b(5.25), 'ANYTHING.', 'NE OLURSA. (Almanya topu)'),
	('Sirbistan', b(6.75), '28 JULY / WAR ON SERBIA / SERBIA', '28 TEMMUZ / SIRBİSTAN’A SAVAŞ / SIRBİSTAN (Avusturya-Macaristan topları Zemun’dan Belgrad’ı döver)'),
	('Rusya', b(9), '30 JULY / RUSSIA MOBILISES / RUSSIA', '30 TEMMUZ / RUSYA SEFERBER / RUSYA (şarkının ikinci bas vuruşunda Rusya topu büyük yükselir)'),
	('Rusya', b(9.2), 'BROTHER!', 'KARDEŞİM! (Rusya, Sırbistan’ın koruyucusu; countryball’daki “ağabey” şakası)'),
	('Almanya', b(10.25), '1 AUGUST / WAR ON RUSSIA', '1 AĞUSTOS / RUSYA’YA SAVAŞ (Almanya topu Rusya’ya döner)'),
	('Almanya', b(11.1), 'FRANCE', 'FRANSA'),
	('Almanya', b(12), '3 AUGUST / WAR ON FRANCE', '3 AĞUSTOS / FRANSA’YA SAVAŞ (Rusya’ya savaş ilan eden Almanya batıya döner: Schlieffen planı önce Fransa’yı vurmayı öngörüyordu)'),
	('Almanya', b(12.05), '???', '??? (Rusya şaşırır: savaş ilan eden Almanya ona sırtını döner)'),
	('Almanya', b(12.2), 'AGAIN?!', 'YİNE Mİ?! (Fransa topu; 1870-71 savaşına gönderme)'),
	('Belcika', b(12.9), 'BELGIUM', 'BELÇİKA'),
	('Belcika', b(13.25), '4 AUGUST / BELGIUM INVADED', '4 AĞUSTOS / BELÇİKA İŞGAL EDİLDİ (Almanya topu tarafsız Belçika’nın üzerinden yuvarlanıp geçer, Belçika ezilir; Belçika Alman bayrağı rengine boyanır)'),
	('Belcika', b(13.35), 'EXCUSE ME?!', 'PARDON?! (Belçika topu)'),
	('Britanya', b(14.3), 'BRITAIN', 'BRİTANYA (silindir şapkalı ve monokllu Britanya topu)'),
	('Britanya', b(15), "BRITAIN'S DEADLINE / 11 PM / ULTIMATUM ENDS", 'BRİTANYA’NIN SÜRESİ / SAAT 23.00 / ÜLTİMATOM DOLAR (cep saatinin yelkovanı drop’tan önceki iki vuruşta ilerler)'),
	('Britanya', b(17), "TIME'S UP. / BRITAIN AT WAR", 'SÜRE DOLDU. / BRİTANYA SAVAŞTA (drop: Londra’dan ışık patlaması; kamera dünyaya geri çekilir)'),
	('Dunya', b(18.25), '37 DAYS / FROM ONE SHOT TO A WORLD WAR', '37 GÜN / TEK KURŞUNDAN DÜNYA SAVAŞINA (Britanya, Fransa, Rusya, Belçika ve Almanya’nın sömürgeleri dönem bayraklarıyla dolar)'),
	('Dogu', b(20.5), '1915 / RUSSIA LOSES POLAND / WARSAW', '1915 / RUSYA POLONYA’YI KAYBEDER / VARŞOVA (kamera dünyadan Polonya’ya dalar; Almanya topu doğuya yuvarlanır, Avusturya-Macaristan topları Galiçya’da Rus hatlarını döver; işgal edilen yerler işgalcinin bayrağıyla dolar: kuzey Polonya, Litvanya ve Kurland Alman, güney Polonya Avusturya-Macaristan bayrağıyla; Varşova 5 Ağustos 1915’te düştü)'),
	('Dogu', b(21.3), 'NYET!', 'HAYIR! (Rusça “nyet”; Rusya topu doğuya itilir)'),
	('Bati', b(23.25), '1914 / GERMANY INVADES FRANCE', '1914 / ALMANYA FRANSA’YA GİRER (kamera batıya uçar; kuzeydoğu Fransa ve Belçika Alman bayrağıyla dolar)'),
	('Bati', b(23.75), 'NON!', 'HAYIR! (Fransızca “non”; Fransa Almanya’yı Marne’da durdurur, Eylül 1914)'),
	('Bati', b(24.25), 'WESTERN FRONT / 1915 / THE FRONT BARELY MOVES', 'BATI CEPHESİ / 1915 / CEPHE NEREDEYSE HİÇ KIPIRDAMAZ (Kuzey Denizi’nden İsviçre’ye siper hattı; yıllar 1915-1918 hızlanarak akar, hat yerinde sayar; kamera Alplere kadar geri çekilir)'),
	('Italya', b(25.1), 'ITALY', 'İTALYA'),
	('Italya', b(25.5), 'BYE.', 'HOŞÇA KALIN. (İtalya, Mayıs 1915’te Avusturya-Macaristan’ın yanından ayrılır; Alplerde ve Isonzo’da ona karşı savaşır)'),
	('Osmanli', b(26.75), 'NOV 1914 / OTTOMANS JOIN / OTTOMAN EMPIRE', 'KASIM 1914 / OSMANLI KATILIR / OSMANLI İMPARATORLUĞU (kamera İstanbul’a uçar; Osmanlı, Doğu Trakya ve İstanbul dahil, bayrağıyla dolar)'),
	('Osmanli', b(27.5), '1915 / GALLIPOLI: OTTOMAN VICTORY / GALLIPOLI', '1915 / GELİBOLU: OSMANLI ZAFERİ / GELİBOLU (İtilaf donanması Çanakkale Boğazı’na girer, vurulup geri çekilir)'),
	('Osmanli', b(27.65), 'HAYIR!', 'HAYIR! (Osmanlı topu; Türkçe, “NYET!” ve “NON!” ile aynı şaka)'),
	('Osmanli', b(28.55), '1916 / RUSSIA TAKES ERZURUM / ERZURUM', '1916 / RUSYA ERZURUM’U ALIR / ERZURUM (kamera doğuya, Kafkasya’ya döner; Kuzeydoğu Anadolu Rus bayrağıyla dolar)'),
	('Osmanli', b(29.9), '1917 / BAGHDAD AND JERUSALEM FALL / BAGHDAD / JERUSALEM', '1917 / BAĞDAT VE KUDÜS DÜŞER / BAĞDAT / KUDÜS (kamera güneye iner; Mısır, Mezopotamya ve Filistin İngiliz bayrağıyla dolar)'),
	('Cokus', b(32), '1917 / RUSSIA / EMPIRE ENDS', '1917 / RUSYA / İMPARATORLUK SONA ERER (şarkının en güçlü vuruşunda Rusya topu ikiye çatlar; Rusya’nın işgal ettiği yerler söner)'),
	('Cokus', b(33), '1918 / GERMANY / EMPIRE ENDS', '1918 / ALMANYA / İMPARATORLUK SONA ERER (Almanya’nın işgal ettiği Belçika, Fransa ve Polonya eski bayraklarına döner)'),
	('Cokus', b(34), '1918 / AUSTRIA-HUNGARY / EMPIRE ENDS', '1918 / AVUSTURYA-MACARİSTAN / İMPARATORLUK SONA ERER'),
	('Cokus', b(35), '1922 / OTTOMAN EMPIRE / EMPIRE ENDS', '1922 / OSMANLI İMPARATORLUĞU / İMPARATORLUK SONA ERER'),
	('Cokus', b(35.75), '4 / EMPIRES GONE', '4 / İMPARATORLUK YOK OLDU'),
]

bolumAdlari = {
	'Kanca': 'Açılış: Saraybosna, 28 Haziran 1914',
	'Cek': 'Açığa imzalı çek',
	'Sirbistan': 'Sırbistan’a savaş',
	'Rusya': 'Rusya seferber',
	'Almanya': 'Almanya iki yöne',
	'Belcika': 'Belçika',
	'Britanya': 'Britanya ve drop',
	'Dunya': 'Dünya savaşı',
	'Dogu': 'Doğu Cephesi: Almanya ve Avusturya-Macaristan Rusya’ya karşı',
	'Bati': 'Batı Cephesi: Almanya Fransa’ya karşı',
	'Italya': 'İtalya taraf değiştirir ve Avusturya-Macaristan’la savaşır',
	'Osmanli': 'Osmanlı cepheleri: Gelibolu, Kafkasya, Mezopotamya ve Filistin',
	'Cokus': 'Dört imparatorluğun çöküşü',
}

yazilar = {'baslik': 'Why Did One Shot Start a World War?', 'bolumAdlari': bolumAdlari, 'sahneler': []}
zaman = {'toplam': SURE, 'sahneler': []}
for i, (bolum, bas, en, tr) in enumerate(S):
	sid = f'E{i + 1:02d}'
	son = S[i + 1][1] if i + 1 < len(S) else SURE
	yazilar['sahneler'].append({'id': sid, 'bolum': bolum, 'cumleler': [en], 'tr': [tr]})
	zaman['sahneler'].append({'id': sid, 'bas': round(bas, 3), 'cumleler': [{'metin': en, 'bas': round(bas, 3), 'son': round(son, 3)}], 'son': round(son, 3)})

k = Path(__file__).parent
(k / 'EkranYazilari.json').write_text(json.dumps(yazilar, ensure_ascii=False, indent=1), encoding='utf-8')
(k / 'EkranZamanlama.json').write_text(json.dumps(zaman, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(S), 'ekran yazisi, sure', SURE)
