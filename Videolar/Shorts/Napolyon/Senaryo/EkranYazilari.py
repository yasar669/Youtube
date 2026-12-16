# Napolyon (iki ada) Shorts'u: ekran yazilarinin Turkce karsiliklari ve zamanlari (Kural 11). Zamanlar Remotion Plan.ts ile
# aynidir: b(k) = 0.068 + (452 + k) * 0.53144 - 240.2789 (ABBA "Lay All Your Love On Me" slowed + reverb, kutuphanede 4:00.28'den).
# Cikti: EkranYazilari.json, EkranZamanlama.json (Araclar/TurkceMetin.py bu iki dosyayi okur)
# Kullanim: python3 EkranYazilari.py
import json
from pathlib import Path

VURUS = 0.53144
b = lambda k: max(0.0, round(0.068 + (452 + k) * VURUS - 240.2789, 3))
SURE = 20.0

S = [
	('Kanca', 0.0, "HOW DO YOU STOP NAPOLEON? / 1812 / NAPOLEON'S EUROPE / FRENCH EMPIRE / BRITAIN",
		'NAPOLYON’U NASIL DURDURURSUN? / 1812 / NAPOLYON’UN AVRUPASI / FRANSIZ İMPARATORLUĞU / BRİTANYA (ilk kareden 1812 Avrupa haritası: Fransız İmparatorluğu ve bağladığı topraklar üç renkli bayrakla, Napolyon’a bağlı devletler açık üç renk desenle dolu; iki köşeli şapkalı Napolyon topu Paris’te; şarkı ilk karede, son nakaratın girişinden iki vuruş önce başlar)'),
	('Kanca', b(1), 'PRUSSIA / RUSSIA / AUSTRIA', 'PRUSYA / RUSYA / AVUSTURYA (koalisyon topları haritanın kenarlarından belirir)'),
	('Kanca', b(3), '(no text)', '(şarkının ilk kabarmasında dört koalisyon topu Paris’e çarpar; Napolyon’a bağlı devletler söner ve imparatorluk 1814 Fransası’na çekilir, 1813-1814)'),
	('Elba', b(4.5), '(no text)', '(Fransa Bourbon kralının beyaz bayrağına döner; taçlı ve zambaklı kral topu Louis XVIII belirir, 1814)'),
	('Elba', b(6.6), '1814 / EXILED TO ELBA / ELBA', '1814 / ELBA’YA SÜRGÜN / ELBA (Britanya Napolyon’u fırlatır; Napolyon İtalya kıyısındaki küçük Elba adasına düşer, ada Napolyon’un Elba’da kabul ettiği bayrakla dolar)'),
	('Elba', b(7), 'STAY.', 'ORADA KAL. (nöbetçi gemideki Britanya topu)'),
	('Elba', b(7.5), '223 KM² / HIS NEW EMPIRE', '223 KM² / YENİ İMPARATORLUĞU (Elba’nın yüzölçümü)'),
	('Kacis', b(10), '(no text)', '(nöbetçi Britanya uyurken Napolyon gemiye atlar, 26 Şubat 1815)'),
	('Kacis', b(11), "I'M BACK. / 1 MARCH 1815 / BACK IN FRANCE", 'GERİ DÖNDÜM. / 1 MART 1815 / YENİDEN FRANSA’DA (Napolyon Golfe-Juan’da karaya çıkar ve altın arılı bir izle Alpler üzerinden kuzeye yürür: bugün Route Napoléon denen yol)'),
	('Laffrey', b(13), 'HALT!', 'DUR! (Laffrey, 7 Mart 1815: onu durdurmak için gönderilen kraliyet askeri; Bourbon beyazı top)'),
	('Laffrey', b(15.4), '(no text)', '(şarkıda “lay all your love on me” sözü geçerken asker kalpler içinde Napolyon’a katılır ve üç renge döner; 5. Hat Alayı ona katılmıştı. Fransa beyazdan yeniden üç renkli bayrağa döner)'),
	('Paris', b(16.35), '20 MARCH 1815 / EMPEROR AGAIN / PARIS', '20 MART 1815 / YENİDEN İMPARATOR / PARİS (Napolyon Paris’e girer; Yüz Gün başlar)'),
	('Paris', b(17), 'NOPE.', 'OLMAZ. (Louis XVIII topu kuzeye, Gent’e kaçar)'),
	('Waterloo', b(18.5), 'AGAIN?! / BRITAIN', 'YİNE Mİ?! / BRİTANYA (Britanya topu kuzeyde, bugünkü Belçika’da)'),
	('Waterloo', b(20), '(no text)', '(davul geri girer; Napolyon her vuruşta Paris’ten Charleroi üzerinden Waterloo’ya ilerler)'),
	('Waterloo', b(21.7), 'PRUSSIA', 'PRUSYA (Prusya topu doğudan gelir)'),
	('Waterloo', b(22), 'SURPRISE.', 'SÜRPRİZ. (Prusya topu; Blücher’in Prusyalıları savaşın ortasında Napolyon’un yanına saldırdı)'),
	('Waterloo', b(24), '18 JUNE 1815 / FINAL DEFEAT / WATERLOO', '18 HAZİRAN 1815 / SON YENİLGİ / WATERLOO (üç top çarpışır, patlama ve toz; Napolyon ezilir)'),
	('Helena', b(26), '(no text)', '(Britanya Napolyon’u gemiye koyar; Fransa yeniden Bourbon beyazına döner)'),
	('Helena', b(29.25), 'OCTOBER 1815 / EXILED AGAIN', 'EKİM 1815 / YİNE SÜRGÜN (kamera Avrupa’dan Güney Atlantik’e geri çekilir; gemi Plymouth ve Madeira üzerinden güneye iner)'),
	('Helena', b(34.3), 'ST HELENA', 'ST. HELENA (şarkının ikinci kabarmasında okyanusun ortasında minicik ada; Napolyon gemiden adaya atlar)'),
	('Helena', b(34.95), '1,950 KM / FROM AFRICA', '1.950 KM / AFRİKA’YA UZAKLIK (adadan Afrika kıyısına çizgi)'),
	('Helena', b(35), 'TRY NOW.', 'ŞİMDİ DENE. (uzaklaşan gemideki Britanya topu)'),
	('Helena', b(36.4), '...', '... (adadaki Napolyon topu)'),
]

bolumAdlari = {
	'Kanca': 'Açılış: Napolyon’un Avrupası, 1812, ve koalisyon',
	'Elba': 'Birinci ada: Elba, 1814',
	'Kacis': 'Kaçış ve dönüş, Şubat-Mart 1815',
	'Laffrey': 'Laffrey: kralın askeri',
	'Paris': 'Paris: Yüz Gün',
	'Waterloo': 'Waterloo, 18 Haziran 1815',
	'Helena': 'İkinci ada: St. Helena',
}

yazilar = {'baslik': 'How Europe Finally Stopped Napoleon for Good', 'bolumAdlari': bolumAdlari, 'sahneler': []}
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
