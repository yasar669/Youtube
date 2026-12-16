# Moskova Kapisi: ekran yazilari ve Turkceleri (Kural 11). Video anlatimsizdir; PDF ekran yazilarinin, konusma balonlarinin
# ve harita etiketlerinin zaman damgali cevirisidir. Zamanlar Remotion Plan.ts'deki muzik izgarasindan gelir
# (b(n) = 0.239 + n x 0.45655). Ingilizce metinler Remotion/Kaynak/Videolar/MoskovaKapisi/Metin.ts ile aynidir.
# Kullanim: python3 Senaryo/EkranYazilari.py  (EkranYazilari.json ve EkranZamanlama.json'u ayni klasore yazar)
# Sonra: python3 Yayin/YayinMetni.py (TurkceEkler.json) ve
#        python3 -I ../../../Araclar/TurkceMetin.py --senaryo Senaryo/EkranYazilari.json --zamanlama Senaryo/EkranZamanlama.json
#        --ekler Senaryo/TurkceEkler.json --cikti Cikti/MoskovaKapisiTurkceMetin.pdf
import json
from pathlib import Path

b = lambda n: round(0.239 + n * 0.45655, 3)
SURE = b(76)

BOLUMLER = {
	'Giris': 'Açılış: karla kaplı Kremlin ve Rusya haritası',
	'Mogol': 'Moğollar, kış 1237-38',
	'Polonya': 'Polonya-Litvanya, 1610-1612',
	'Napolyon': 'Napolyon, 1812',
	'Hitler': 'Hitler’in ordusu, 1941',
	'Zafer': 'General Kış övünür',
	'Kapanis': 'Dönüm ve kapanış',
}

# (id, bolum, zaman, Ingilizce, Turkce)
SAHNELER = [
	('E01', 'Giris', 0.0, 'Has anyone ever taken Moscow? / GENERAL WINTER', 'Moskova’yı hiç alan oldu mu? / GENERAL KIŞ (kanca; arkada Şubat 2009’da çekilmiş karla kaplı Kremlin fotoğrafı ve donmuş Moskva nehri; önde kasketli “General Kış” topu, altında adı, yanında bugünkü Rusya topu; General Kış, Rusya’yı kışın koruduğu söylenen eski bir lakaptır, videoda bir karakterdir)'),
	('E02', 'Giris', b(0.5), 'GENERAL WINTER: “Nobody takes Moscow.”', 'GENERAL KIŞ: “Moskova’yı kimse alamaz.”'),
	('E03', 'Giris', b(4), 'RUSSIA / MOSCOW', 'RUSYA / MOSKOVA (geniş plan: Rusya’nın tamamı bayrağıyla dolu, Moskova işaretli; ardından kamera Moskova’ya iner; bugünkü, uluslararası alanda tanınan sınırlar yalnızca yön bulmak içindir, tarihî sınır değildir)'),
	('E04', 'Mogol', b(6), '1238 · MONGOLS · IN WINTER', '1238 · MOĞOLLAR · KIŞIN (harita karla kaplıdır, nehirler donmuş olarak parlar; Moğollar Aralık 1237’de Ryazan’ı, Ocak 1238’de Kolomna ve Moskova’yı yaktı; çağdaş bir mektup Moğolların toprak, nehir ve bataklıklar donana kadar beklediğini yazar; General Kış’ın yanında Rusya topu durur)'),
	('E05', 'Mogol', b(7.25), 'GENERAL WINTER: “HALT!”', 'GENERAL KIŞ: “DUR!”'),
	('E06', 'Mogol', b(8.25), 'MONGOLS: “Nice snow.”', 'MOĞOLLAR: “Güzel kar.” (Moğol topu General Kış’ın üstünden atlar)'),
	('E07', 'Mogol', b(9), '1238 · MOSCOW BURNS / Armies That Got In: 1238', '1238 · MOSKOVA YANIYOR / sağdaki rozet: Şehre Giren Ordular: 1238 (rozet bir toplam değildir, yalnızca bu videoda görülen ve Moskova’ya giren yabancı orduların yıllarını listeler; 1941 eklenmez, Almanlar şehre giremedi; Moskova o dönemde küçük, ahşap bir kasabaydı; Moğollar 7 Şubat 1238’de Vladimir’i de aldı)'),
	('E08', 'Polonya', b(13), '1610 · POLAND-LITHUANIA', '1610 · POLONYA-LİTVANYA (Polonya-Litvanya topu kanatlı süvari, “husarz” kanatlarıyla uçar; Birliğin resmî ulusal bayrağı yoktu, top dönem simgesiyle çizildi: kırmızı-beyaz-kırmızı ve kalkanda Beyaz Kartal)'),
	('E09', 'Polonya', b(15), '1610–12 · IN THE KREMLIN / badge: 1610', '1610-12 · KREMLİN’DE / rozet: 1610 (Polonya-Litvanya birlikleri 20/21 Eylül 1610’da boyarların rızasıyla şehre girdi; garnizon Kremlin’i Kasım 1612’deki teslimine kadar tuttu; General Kış Eylül’de uyur, yanındaki Rusya topu terler)'),
	('E10', 'Polonya', b(15.35), 'POLAND-LITHUANIA: “Comfy.”', 'POLONYA-LİTVANYA: “Rahat.”'),
	('E11', 'Napolyon', b(18), '1812 · NAPOLEON / NAPOLEON’S ARMY (EST.) 422,000 / NO SNOW YET', '1812 · NAPOLYON / NAPOLYON’UN ORDUSU (TAHMİNİ) 422.000 / HENÜZ KAR YOK (üç renkli şeridin kalınlığı ordunun büyüklüğünü gösterir ve yol boyunca incelir; Fransa topu da ordusuyla birlikte küçülür; sayılar Charles Joseph Minard’ın 1869 tarihli ünlü grafiğindeki tahminlerdir; Napolyon 24 Haziran’da Neman’ı geçti)'),
	('E12', 'Napolyon', b(25), '1812 · IN MOSCOW / army 100,000 (est.) / badge: 1812', '1812 · MOSKOVA’DA / ordu 100.000 (tahmini) / rozet: 1812 (Napolyon 14 Eylül’de Moskova’ya girdi; şehir 14-18 Eylül arasında yandı, yangını kimin çıkardığı tartışmalıdır; kayıpların çoğu ilk kardan önce verildi: hastalık, sıcak, firar, ikmal, savaşlar ve yolda bırakılan garnizonlar)'),
	('E13', 'Napolyon', b(27), 'FRANCE: “Hello?”', 'FRANSA: “Kimse yok mu?” (şehrin büyük kısmı boşaltılmıştı)'),
	('E14', 'Napolyon', b(28.5), '1812 · RETREAT', '1812 · GERİ ÇEKİLME (Napolyon 19 Ekim’de Moskova’dan ayrıldı; henüz kar yoktu)'),
	('E15', 'Napolyon', b(29.5), '1812 · FIRST SNOW / NOW IT SNOWS / army falls to about 10,000 (est.)', '1812 · İLK KAR / ŞİMDİ KAR YAĞIYOR / ordu yaklaşık 10.000’e düşer (tahmini; ilk kar 3-6 Kasım 1812 arasında düştü; geri dönüş şeridi incedir)'),
	('E16', 'Napolyon', b(30), 'GENERAL WINTER: “That was ME!”', 'GENERAL KIŞ: “O bendim!” (General Kış ve Rusya topu geri çekilen Fransa’nın peşinden koşar; sayaç ordunun büyük kısmının kardan önce gittiğini gösterir, General Kış yine de başarıyı üstlenir)'),
	('E17', 'Hitler', b(32), '1941 · HITLER / 3,000,000+ GERMAN SOLDIERS (EST.)', '1941 · HİTLER / 3.000.000+ ALMAN ASKERİ (TAHMİNİ) (22 Haziran 1941’de Sovyetler Birliği’ni işgal; Alman işgal alanı Almanya’nın 1935-1945 bayrağının kırmızısıyla batıdan doğuya yayılır; Almanya topu bu bayrakla ve sembolsüz çelik miğferle çizilir; Sovyet topu 1936 bayrağıyla)'),
	('E18', 'Hitler', b(38.5), '1941 · AT THE GATES', '1941 · KAPIDA (Kasım sonu 1941; kar başlar, Almanya topu donar; General Kış ve Rusya topu doğuda belirir)'),
	('E19', 'Hitler', b(40), 'Map label: ~30 km', 'Harita etiketi: ~30 km (Almanların ulaştığı en yakın nokta Krasnaya Polyana’dan Kremlin’e uzaklık; ABD Ordusu resmî tarihine göre Moskova’nın yaklaşık 12 mil kuzeyi)'),
	('E20', 'Hitler', b(43), '1941 · SOVIET COUNTERATTACK / Not only the cold', '1941 · SOVYET KARŞI TAARRUZU / Yalnızca soğuk değil (5-6 Aralık 1941; tarihçiler durmanın tek nedeninin kış olmadığını, sonbahar çamurunun, ikmalin çökmesinin, yorgunluğun ve taze Sovyet yedeklerinin de etkili olduğunu vurgular, ayrıntısı açıklamadadır; kırmızı alan geri çekilir)'),
	('E21', 'Hitler', b(46), 'GENERAL WINTER: “Me again!”', 'GENERAL KIŞ: “Yine ben!”'),
	('E22', 'Hitler', b(47), 'USSR: “...”', 'SOVYETLER BİRLİĞİ: “...” (Sovyet topu, başarıyı üstlenen General Kış’a yan gözle bakar)'),
	('E23', 'Zafer', b(48), 'GENERAL WINTER · TAKES ALL THE CREDIT', 'GENERAL KIŞ · TÜM BAŞARIYI ÜSTLENİR (General Kış’ın göğsüne Fransız ve Alman renklerinde iki madalya takılır; Rusya topu alkışlar; sağdaki rozette 1238, 1610 ve 1812 yılları vuruşlarla parlar)'),
	('E24', 'Zafer', b(52), 'GENERAL WINTER: “Nobody takes Moscow in winter.”', 'GENERAL KIŞ: “Moskova’yı kışın kimse alamaz.” (ardından kar fırtınası koyulaşır, doğuda Moğol ambleminin mavi ışığı belirir, General Kış’ın gözleri yana kayar ve terler)'),
	('E25', 'Kapanis', b(65.5), 'JANUARY 1238 / MONGOLS: “I came IN winter.”', 'OCAK 1238 / MOĞOLLAR: “Ben KIŞIN geldim.” (şarkının ilk “Moskau!” nidasıyla Moğol topu geri döner)'),
	('E26', 'Kapanis', b(68), 'MOSCOW, JANUARY 1238 · Batu Khan, Genghis Khan’s grandson', 'MOSKOVA, OCAK 1238 · Batu Han, Cengiz Han’ın torunu'),
	('E27', 'Kapanis', b(70.5), '(yes, like the band)', '(evet, grup gibi) (şarkıyı söyleyen Batı Alman pop grubunun adı da Dschinghis Khan, yani Cengiz Han’dır; Moskova’yı kışın alan tek ordu Batu’nunki değildir, Altın Orda 1293-94 kışında şehri yeniden aldı)'),
]

klasor = Path(__file__).resolve().parent
yazilar = {
	'baslik': 'Did Winter Really Save Moscow Every Time?',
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
