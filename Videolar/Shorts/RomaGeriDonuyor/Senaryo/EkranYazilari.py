# Roma Geri Donuyor (ucuncu kurgu, komedi; dorduncu surumde acilis haritaya alindi): ekran yazilarinin Turkce karsiliklari ve zamanlari (Kural 11). Zamanlar Remotion Plan.ts ile aynidir:
# b(k) = 0.0174 + k * 60/92 (Vandalism "bleach (Slowed + Reverb)", 92 BPM; kutuphanede 0:05.2'den, melodinin girisi videonun ilk
# karesi). Cikti: EkranYazilari.json, EkranZamanlama.json
# Kullanim: python3 EkranYazilari.py
import json
from pathlib import Path

b = lambda k: round(0.0174 + k * 60 / 92, 3)
SURE = 19.5

S = [
	('Giris', 0.0, 'WHAT IF / ROME / CAME BACK?', 'YA ROMA GERİ DÖNSEYDİ? (kanca; şarkı ilk karede melodiyle başlar; ilk kareden itibaren bugünkü bayraklarla dolu Batı Avrupa haritası görünür; Roma topu İtalya’nın içinden, Roma şehrinin üzerindeki altın çatlaktan yükselir; 0,7. saniyede tamamen çıkar ve şok dalgası ülkelere çarpar; 1,3. saniyede kamera İtalya’ya yaklaşır, Roma gözlerini kısar; 2. saniyede havaya zıplar)'),
	('Italya', b(4) + 0.1, 'ITALY', 'İTALYA (2,6. saniyede melodinin ilk kabarmasıyla Roma topu Roma şehrine iner ve kamera İtalya’ya dalar; yanında İtalya topu durur)'),
	('Italya', b(4.25), 'GRANDPA?!', 'DEDE?! (İtalya topu Roma’yı dedesi sanır; şaka: bugünkü İtalya, Roma’nın torunu sayılır)'),
	('Italya', b(5), 'ROMAN', 'ROMALI (her ülke alındığında ülke adının altına kırmızı “ROMAN” damgası vurulur; İtalya Roma kırmızısına döner, İtalya topuna Roma miğferi düşer)'),
	('Fransa', b(6.5), 'FRANCE', 'FRANSA (Roma daha havadayken Fransa topu beyaz bayrak kaldırır, yani hemen teslim olur: bilinen bir countryball şakası; 4,6. saniyede Roma iner, Fransa ve Belçika Roma’ya geçer)'),
	('Ispanya', b(10.5), 'SPAIN', 'İSPANYA (İspanya topu uyuyor; Roma iner, ülke alınır, miğfer başına düşer ama İspanya uyanmaz bile)'),
	('Ispanya', b(12), 'PORTUGAL / ?', 'PORTEKİZ / ? (komşusu alınınca Portekiz de kendiliğinden Roma’ya geçer, şaşkınlıkla soru işareti)'),
	('Britanya', b(14), 'BRITAIN', 'BRİTANYA (Britanya topu çay içiyor; Roma denizi aşarak iner, çay fincanı uçar; yalnızca İngiltere ve Galler alınır, İskoçya dışarıda kalır)'),
	('Britanya', b(15) + 0.04, 'OI!', 'HEY! (İngilizlerin kızgın seslenişi)'),
	('Isvicre', b(17.5), 'NEUTRAL', 'TARAFSIZ (İsviçre topu “tarafsızım” tabelası tutar; Roma iner, tabela ikiye kırılır)'),
	('Isvicre', b(18), 'SWITZERLAND', 'İSVİÇRE'),
	('Almanya', b(20.75), 'GERMANY', 'ALMANYA (fethedilen ülkelerin miğferli topları Roma’nın arkasında ordu olur; Fransa beyaz bayrağıyla, İspanya hâlâ uyuyarak; 15. saniyede Roma Almanya’ya atılır, kırmızı her vuruşta Almanya’ya yayılır ama geri itilir)'),
	('Almanya', b(27), 'NEIN.', 'HAYIR. (şarkının en güçlü kabarmasında Almanya topu “NEIN.” der; Roma uçar ve ordusunun ortasına baş aşağı düşer)'),
	('Almanya', b(28.25), '...not again.', '...yine mi? (Roma’nın başında yıldızlar döner, Almanya güler; MS 9 Teutoburg yenilgisine gönderme: Roma Ren’in doğusunu hiçbir zaman kalıcı olarak alamadı)'),
]

bolumAdlari = {
	'Giris': 'Açılış: Avrupa haritası',
	'Italya': 'İtalya',
	'Fransa': 'Fransa ve Belçika',
	'Ispanya': 'İspanya ve Portekiz',
	'Britanya': 'Britanya',
	'Isvicre': 'İsviçre',
	'Almanya': 'Almanya: tek istisna',
}

yazilar = {'baslik': 'What If the Roman Empire Came Back Today?', 'bolumAdlari': bolumAdlari, 'sahneler': []}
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
