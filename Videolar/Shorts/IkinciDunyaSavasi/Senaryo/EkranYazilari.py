# Ikinci Dunya Savasi (Almanya ve Italya): ekran yazilari ve Turkceleri (Kural 11). Video anlatimsizdir; PDF ekran
# yazilarinin, konusma balonlarinin ve harita etiketlerinin zaman damgali cevirisidir. Zamanlar Remotion Plan.ts'deki muzik
# izgarasindan gelir (b(n) = 0.0949 + n x 0.63247).
# Kullanim: python3 Senaryo/EkranYazilari.py  (EkranYazilari.json ve EkranZamanlama.json'u ayni klasore yazar)
# Sonra: python3 -I ../../../Araclar/TurkceMetin.py --senaryo Senaryo/EkranYazilari.json --zamanlama Senaryo/EkranZamanlama.json
#        --ekler Senaryo/TurkceEkler.json --cikti Cikti/IkinciDunyaSavasiTurkceMetin.pdf
import json
from pathlib import Path

b = lambda n: round(0.0949 + n * 0.63247, 3)
SURE = b(62)

BOLUMLER = {
	'Giris': 'Açılış: Çelik Pakt, 1939',
	'Bati': 'Polonya ve Fransa, 1939-1940',
	'Akdeniz': 'İtalya Yunanistan ve Libya’da, 1940-1941',
	'Balkan': 'Yugoslavya ve Yunanistan’ın bölüşülmesi, Nisan-Mayıs 1941',
	'Dogu': 'Doğu Cephesi, Mihver’in zirvesi ve dönüm noktası, 1941-1943',
	'Italya': 'İtalya’nın teslimi ve savaş ilanı, 1943',
	'Son': 'D-Day ve Almanya’nın teslimi, 1944-1945',
	'Atom': 'Hiroşima ve Nagasaki, Ağustos 1945',
	'Kapanis': 'Kapanış',
}

# (id, bolum, zaman, Ingilizce, Turkce)
SAHNELER = [
	('E01', 'Giris', b(0), 'WW2 · GERMANY & ITALY / BEST FRIENDS… / Pact of Steel · May 1939', '2. Dünya Savaşı · Almanya ve İtalya / EN İYİ ARKADAŞLAR… / Çelik Pakt · Mayıs 1939 (iki topu birbirine bağlayan çelik zincir paktı temsil eder; Almanya topu ve haritası 1935-1945 resmî ulusal bayrağıyla çizilmiştir; aradaki uyuyan İsviçre topu tarafsızlığı gösterir)'),
	('E02', 'Bati', b(3), 'Map label: POLAND', 'Harita etiketi: POLONYA'),
	('E03', 'Bati', b(4), 'SEPT 1939 · Germany invades Poland', 'EYLÜL 1939 · Almanya Polonya’yı işgal eder'),
	('E04', 'Bati', b(5.5), 'ITALY: “Not ready yet…”', 'İTALYA: “Henüz hazır değilim…” (İtalya savaşa girmedi; Mussolini hazırlığın 1942 sonrasına kadar süreceğini bildirmişti)'),
	('E05', 'Bati', b(8), '1940 · France falls in six weeks (map label: FRANCE)', '1940 · Fransa altı haftada düşer (harita etiketi: FRANSA; Almanya’nın kırmızısıyla boyanan Norveç, Danimarka, Benelüks ve Kuzey Fransa Alman işgalidir)'),
	('E06', 'Bati', b(8.6), 'Map label: VICHY FRANCE', 'Harita etiketi: VİCHY FRANSASI (resmen tarafsızdı ama Almanya ile iş birliği yaptı; rejim Fransız üç rengini bayrak olarak korudu, haritada bu bayrakla görünür; Kasım 1942’de Almanya ve İtalya tarafından işgal edildi)'),
	('E07', 'Bati', b(10), 'ITALY: “NOW I’m ready!”', 'İTALYA: “ŞİMDİ hazırım!” (İtalya 10 Haziran 1940’ta, Fransa çökerken savaşa girdi)'),
	('E08', 'Akdeniz', b(12), 'OCT 1940 · Italy invades Greece (map label: GREECE)', 'EKİM 1940 · İtalya Yunanistan’a saldırır (harita etiketi: YUNANİSTAN)'),
	('E09', 'Akdeniz', b(13), 'ITALY: “Easy.”', 'İTALYA: “Kolay.”'),
	('E10', 'Akdeniz', b(14.5), 'GREECE: “NO.”', 'YUNANİSTAN: “HAYIR.” (Yunanistan 28 Ekim 1940’ta İtalya’nın ültimatomunu reddetti; bu gün Yunanistan’da ve Kıbrıs’ta “OXI (Hayır) Günü” olarak kutlanır. Balon bir alıntı değil, bu redde göndermedir: Metaksas’ın tek kelimelik “Hayır” cevabı popüler anlatıdır, Fransızca “O hâlde bu savaştır” dediği aktarılır)'),
	('E11', 'Akdeniz', b(16), '1940–41 · Pushed back in Greece', '1940-41 · Yunanistan’da geri püskürtülür'),
	('E12', 'Akdeniz', b(18), 'Routed in Libya (map label: LIBYA)', 'Libya’da bozguna uğrar (harita etiketi: LİBYA; İngiliz taarruzu, Aralık 1940 - Şubat 1941)'),
	('E13', 'Akdeniz', b(19), 'ITALY: “HELP!!”', 'İTALYA: “İMDAT!!”'),
	('E14', 'Akdeniz', b(20), '1941 · Germany steps in (map label: ROMMEL)', '1941 · Almanya devreye girer (harita etiketi: ROMMEL; Erwin Rommel ve Afrika Korps Şubat 1941’de Libya’ya çıktı; kepli ve gözlüklü top Rommel’dir; sağda uyuyan Türkiye topu tarafsızlığı gösterir)'),
	('E15', 'Akdeniz', b(20.5), 'ROMMEL: “…again?”', 'ROMMEL: “…yine mi?”'),
	('E16', 'Balkan', b(20.75), 'Map label: YUGOSLAVIA', 'Harita etiketi: YUGOSLAVYA (ardından Bulgaristan topu belirir: 1 Mart 1941’de Mihver’e katıldı)'),
	('E17', 'Balkan', b(22), 'APRIL–MAY 1941 · Yugoslavia and Greece fall', 'NİSAN-MAYIS 1941 · Yugoslavya ve Yunanistan düşer (Almanya 6 Nisan 1941’de iki ülkeye birden saldırdı; Yugoslavya 17 Nisan’da, Yunanistan 23 Nisan’da teslim oldu, Girit Mayıs sonunda düştü)'),
	('E18', 'Balkan', b(22.75), 'Carved up by the Axis', 'Mihver arasında bölüşülür (haritada her bölge yöneten devletin bayrağıyla: Almanya, İtalya, Macaristan, Bulgaristan ve Hırvatistan Bağımsız Devleti; Yunanistan Alman, İtalyan ve Bulgar işgal bölgelerine ayrıldı; Bulgaristan topu Trakya’ya geçer)'),
	('E19', 'Dogu', b(24.5), '1941 · Germany turns east', '1941 · Almanya doğuya döner'),
	('E20', 'Dogu', b(26), 'with Romania and Hungary', 'Romanya ve Macaristan’la birlikte (iki ülke Kasım 1940’ta Mihver’e katıldı ve Sovyetler Birliği’nin işgalinde yer aldı; Mihver müttefikleri haritada savaş boyunca kendi bayraklarıyla durur; Bulgaristan da Mihver üyesiydi ama Sovyetler Birliği’ne savaş ilan etmedi, bu yüzden topu doğuya gitmez)'),
	('E21', 'Dogu', b(28), 'OPERATION BARBAROSSA · 22 JUNE 1941', 'BARBAROSSA HAREKÂTI · 22 HAZİRAN 1941'),
	('E22', 'Dogu', b(28.5), '3,000,000+ GERMAN SOLDIERS (counter)', '3.000.000+ ALMAN ASKERİ (sayaç; 22 Haziran 1941’de Sovyetler Birliği’ne saldıran Alman askeri 3 milyonu aştı, müttefiklerle birlikte 3,5 milyonun üzerindeydi; Macaristan ve Romanya topları sınıra yürür; kesik çizgili oklar saldırı planının üç kolunu gösterir: kuzeyde Leningrad, ortada Moskova, güneyde Ukrayna; Almanya topu sıçramadan önce geri çekilir)'),
	('E23', 'Dogu', b(32), '22 JUNE 1941 · Germany invades the USSR (map labels: LENINGRAD, MOSCOW)', '22 HAZİRAN 1941 · Almanya Sovyetler Birliği’ne saldırır (harita etiketleri: LENİNGRAD, MOSKOVA; Almanlar Kasım sonu 1941’de Kremlin’e yaklaşık 30 km mesafedeki Krasnaya Polyana’ya kadar geldi)'),
	('E24', 'Dogu', b(34), '1941–42 · The Axis at its peak', '1941-42 · Mihver en geniş hâlinde (Doğu Cephesi’ndeki en ileri hat iki zirveyi birleştirir: Aralık 1941’de Moskova kapısı, Kasım 1942’de Stalingrad ve Kafkasya; aynı ay Almanya ve İtalya Vichy Fransası’nı işgal etti: güney Fransa Alman kırmızısına, güneydoğusu ve Korsika İtalyan renklerine geçer)'),
	('E25', 'Dogu', b(34.5), 'Behind the front: occupation and genocide', 'Cephenin gerisinde: işgal ve soykırım'),
	('E26', 'Dogu', b(37), '1941–43 · The tide turns (map labels: STALINGRAD, EL ALAMEIN)', '1941-43 · Savaşın yönü döner (harita etiketleri: STALİNGRAD, EL ALAMEYN; Sovyet karşı taarruzları: Moskova, Aralık 1941 ve Stalingrad, Kasım 1942; Rommel El Alamein’de durdurulur, Mart 1943’te Afrika’dan ayrılır)'),
	('E27', 'Italya', b(40), 'JULY 1943 · Allies land in Sicily (map label: SICILY)', 'TEMMUZ 1943 · Müttefikler Sicilya’ya çıkar (harita etiketi: SİCİLYA)'),
	('E28', 'Italya', b(43), 'SEPT 1943 · Italy surrenders', 'EYLÜL 1943 · İtalya teslim olur (İtalya topu beyaz bayrak kaldırır; zincir kızarır; güney İtalya kendi renklerine döner)'),
	('E29', 'Italya', b(44.5), 'Germany occupies the north (map label: MUSSOLINI’S PUPPET STATE)', 'Almanya kuzeyi işgal eder (harita etiketi: MUSSOLİNİ’NİN KUKLA DEVLETİ; Almanya İtalya’nın Balkanlar, Yunanistan ve güney Fransa’daki işgal bölgelerini de devralır, bu bölgeler Alman kırmızısına geçer; Korsika Almanlara geçmedi, 4 Ekim 1943’te kurtuldu ve Fransız üç rengine döner)'),
	('E30', 'Italya', b(46), 'OCT 1943 · Italy declares war on GERMANY', 'EKİM 1943 · İtalya ALMANYA’ya savaş ilan eder (çelik zincir kopar)'),
	('E31', 'Italya', b(47), 'GERMANY: “ITALY?!”', 'ALMANYA: “İTALYA?!”'),
	('E32', 'Son', b(48.5), '6 JUNE 1944 · D-Day / Allies land in Normandy', '6 HAZİRAN 1944 · D-Day / Müttefikler Normandiya’ya çıkar (ABD ve Britanya topları iner; Fransa’daki Alman işgalinin kırmızısı doğuya çekilir)'),
	('E33', 'Son', b(51), 'MAY 1945 · Germany surrenders (map label: LIBERATED · APRIL 1945)', 'MAYIS 1945 · Almanya teslim olur (harita etiketi: KURTULDU · NİSAN 1945; Almanya topu beyaz bayrak kaldırır; Türkiye topu uyanır: 23 Şubat 1945’te Almanya’ya savaş ilan etti)'),
	('E34', 'Atom', b(53), '6 AUGUST 1945 · US drops atomic bomb on Hiroshima', '6 AĞUSTOS 1945 · ABD Hiroşima’ya atom bombası atar (tek ve güçlü bir patlama sesiyle Avrupa’daki toplar irkilir, ünlem işaretleriyle doğuya bakar; savaş boyunca uyuyan İsviçre uyanır; bomba Berlin’in düşüşünden (2 Mayıs 1945) üç ay sonra atıldı, kart bu yüzden tarihi Ağustos 1945’e atlatır)'),
	('E35', 'Atom', b(54.25), 'Map label: HIROSHIMA', 'Harita etiketi: HİROŞİMA (kamera beyaz bir parlamanın arkasında Japonya’ya geçer; Mihver’in son üyesi Japonya, kanal sahibinin isteğiyle Japon ordusunun savaş bayrağıyla (Yükselen Güneş, 1870-1945; dönemin ulusal bayrağı Hinomaru’ydu), 1910-1945 arasında Japonya’ya ilhak edilmiş Kore bu bayrağın kırmızısıyla; mantar bulutu stilize semboldür; uzaklaşan mavi siluet bombayı taşıyan B-29 uçağıdır)'),
	('E36', 'Atom', b(55.25), '9 AUGUST: Nagasaki (map label: NAGASAKI)', '9 AĞUSTOS: Nagasaki (harita etiketi: NAGASAKİ; ikinci bomba; patlama sesi tektir, Hiroşima’da duyulur)'),
	('E37', 'Atom', b(56), 'AUGUST 1945 · Japan surrenders / Over 100,000 killed in the two cities (est.) / photo: HIROSHIMA · 1945', 'AĞUSTOS 1945 · Japonya teslim olur / İki şehirde 100.000’den fazla kişi öldü (tahmin) / fotoğraf: HİROŞİMA · 1945 (bombadan sonra Kızılhaç Hastanesi’nin çatısından Hiroşima’nın harabeleri, ABD Stratejik Bombalama Araştırması fotoğrafı, kamu malı; Japonya topu gözlerini kapatır ve beyaz bayrak kaldırır; teslim 15 Ağustos’ta duyuruldu, 2 Eylül 1945’te USS Missouri’de imzalandı; kayıp sayısı tahmindir, en düşük resmî tahminle bile iki şehirde 100.000’i aşar)'),
	('E38', 'Kapanis', b(58), 'ITALY IN WW2 / Joined the war with Germany. / Ended it fighting Germany.', '2. DÜNYA SAVAŞI’NDA İTALYA / Savaşa Almanya’nın yanında girdi. / Almanya’ya karşı savaşarak bitirdi.'),
]

klasor = Path(__file__).resolve().parent
yazilar = {
	'baslik': 'How the Axis Rose and Fell in World War II',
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
