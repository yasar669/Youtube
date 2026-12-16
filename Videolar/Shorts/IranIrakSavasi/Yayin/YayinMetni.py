# Iran-Irak Savasi: YouTube yayin metni (baslik, aciklama, etiketler) ve Turkce ekleri (Kural 11, Kural 15).
# Olgular: ../Arastirma/Kaynaklar.md; muzik: ../Arastirma/MuzikAnalizi.md; bayrak lisanslari: Remotion/Public/Ortak/Bayrak/Lisanslar.json.
# Kullanim (video klasorunden): python3 Yayin/YayinMetni.py  -> Yayin/YouTube.md ve Senaryo/TurkceEkler.json
import json
from pathlib import Path

BASLIK = 'Iraq Tore Up a Border Deal, Then Accepted It Again #history #countryballs #iraq'

ACIKLAMA_EN = '''In 1980 Iraq tore up its 1975 border deal with Iran and went to war. Ten years later it accepted the same line again.

Did you know this part of the story? Tell us in the comments.

Notes:
- 1975: The Algiers Agreement (March 6, 1975; treaty signed in Baghdad on June 13, 1975) set the Iran-Iraq border in the Shatt al-Arab along the thalweg, the middle of the main navigable channel. In return Iran stopped supporting Iraqi Kurdish rebels. Only the lower half of the river forms the border.
- 1980: On September 17, 1980, Saddam Hussein declared the agreement void in a speech to Iraq's National Assembly and tore up a copy on Iraqi television. Iraq invaded Iran on September 22, 1980. The waterway was one cause of the war among several, alongside Khuzestan and fear of Iran's revolution.
- 1980-1988: Iraq took Khorramshahr in 1980; Iran retook it in 1982 and carried the war into Iraq, resisting a ceasefire until 1988. Iran accepted UN Security Council Resolution 598 in July 1988, and the ceasefire took effect on August 20, 1988. The border barely moved, although Iraq held some Iranian territory until August 1990. Hundreds of thousands were killed; estimates vary widely. The moving front in the video is schematic.
- 1990: Iraq invaded Kuwait on August 2, 1990. In a letter dated August 14, 1990, Saddam Hussein told Iranian President Akbar Hashemi Rafsanjani that Iraq accepted the 1975 agreement as the basis for peace, would begin withdrawing from Iranian territory on August 17 and would exchange all prisoners. On July 30, 1990, he had still claimed the whole waterway. A final peace treaty was never ratified.
- 1991: A US-led coalition of 34 countries (US Office of the Historian) began Operation Desert Storm on January 17, 1991. Kuwait was liberated on February 26-27, 1991, and offensive operations stopped on February 28.
- Flags: Iran appears with the Lion and Sun flag in 1975 and with its current flag (adopted July 29, 1980) from 1980. Iraq's 1963-1991 flag has three stars; "Allahu Akbar" was added in January 1991. The dialogue is stylised; the events are real.

Music: "7 Weeks & 3 Days" by Yungatita (2023). Bass layer: original, made by the channel.

Map data and imagery
Satellite: NASA Blue Marble Next Generation via NASA GIBS (public domain).
Borders: Natural Earth (public domain).
Flags: Wikimedia Commons (public domain); the 1963-1991 flag of Iraq is drawn by the channel.'''

ACIKLAMA_TR = '''1980'de Irak, İran'la 1975'te yaptığı sınır anlaşmasını yırtıp savaşa girdi. On yıl sonra aynı çizgiyi yeniden kabul etti.

Hikâyenin bu kısmını biliyor muydunuz? Yorumlarda yazın.

Notlar:
- 1975: Cezayir Anlaşması (6 Mart 1975; antlaşma 13 Haziran 1975'te Bağdat'ta imzalandı) Şattülarap'taki İran-Irak sınırını talveg, yani ana seyir kanalının orta çizgisi olarak belirledi. Karşılığında İran, Iraklı Kürt isyancılara desteği kesti. Nehrin yalnızca alt yarısı sınırdır.
- 1980: 17 Eylül 1980'de Saddam Hüseyin, Irak Ulusal Meclisi'ndeki konuşmasında anlaşmayı geçersiz ilan etti ve Irak televizyonunda bir kopyasını yırttı. Irak 22 Eylül 1980'de İran'a saldırdı. Su yolu savaşın nedenlerinden yalnızca biriydi; Huzistan ve İran devriminden duyulan korku da etkendi.
- 1980-1988: Irak 1980'de Hürremşehr'i aldı; İran 1982'de geri aldı, savaşı Irak topraklarına taşıdı ve 1988'e kadar ateşkese direndi. İran, BM Güvenlik Konseyi'nin 598 sayılı kararını Temmuz 1988'de kabul etti; ateşkes 20 Ağustos 1988'de yürürlüğe girdi. Sınır neredeyse hiç değişmedi, ancak Irak bazı İran topraklarını Ağustos 1990'a kadar elinde tuttu. Yüz binlerce kişi öldü; tahminler çok farklıdır. Videodaki hareketli cephe temsilidir.
- 1990: Irak 2 Ağustos 1990'da Kuveyt'i işgal etti. Saddam Hüseyin, 14 Ağustos 1990 tarihli mektubunda İran Cumhurbaşkanı Ekber Haşimi Rafsancani'ye Irak'ın 1975 anlaşmasını barışın temeli olarak kabul ettiğini, 17 Ağustos'ta İran topraklarından çekilmeye başlayacağını ve bütün esirleri değişeceğini bildirdi. 30 Temmuz 1990'da hâlâ su yolunun tamamını istiyordu. Nihai bir barış antlaşması hiç onaylanmadı.
- 1991: ABD liderliğinde 34 ülkeden oluşan koalisyon (ABD Dışişleri Tarih Ofisi) 17 Ocak 1991'de Çöl Fırtınası Harekâtı'nı başlattı. Kuveyt 26-27 Şubat 1991'de kurtarıldı; taarruz 28 Şubat'ta durdu.
- Bayraklar: İran 1975'te Aslan ve Güneş bayrağıyla, 1980'den itibaren bugünkü bayrağıyla (29 Temmuz 1980'de kabul edildi) görünür. Irak'ın 1963-1991 bayrağında üç yıldız vardır; "Allahu Ekber" Ocak 1991'de eklendi. Konuşmalar kurgusaldır; olaylar gerçektir.

Müzik: Yungatita, "7 Weeks & 3 Days" (2023). Bas katmanı: kanalın özgün yapımı.'''

ETIKETLER = ', '.join([
	'iran', 'iraq', 'kuwait', 'united states', 'usa', 'america', 'saudi arabia', 'iran iraq war', 'gulf war', 'desert storm',
	'shatt al-arab', 'algiers agreement', 'saddam hussein', 'middle east', 'history', 'countryballs', 'countryball', 'maps', 'map',
	'geography', '1980', '1990', '1991', '7 weeks and 3 days', 'yungatita',
])

md = f'''# Iran-Irak Savasi: YouTube yayin metni

- Video: `../Cikti/IranIrakSavasi.mp4` (1080x1920, 60 fps, 25.8 sn). Anlatim yok. Videonun kendi sesi yalnizca kanalin bas katmanidir (14.7 sn'ye kadar sessiz); sarki gomulmez (Kural 7).
- Kapak: `../Cikti/Kapak.png` (Kural 17, ilk tasarlanan): Sattularap yakin plan, Irak (1963 bayragi) ve Iran bayrak dolgulu, sinirin gectigi nehir kesimi camgobegi isikla; terleyen Irak topu, kisik gozlu Iran topu; buyuk yazi "8 YEARS. SAME LINE."
- Muzik: Yungatita "7 Weeks & 3 Days", YouTube ses kutuphanesinden (99K Shorts). Kurgu sarkinin 0:00'dan baslayan vuruslarina oturur (130 BPM; bas ve davul 14.72 sn'de girer: Amerika'nin indigi an).

## Android emulatorunden yukleme ve muzik ekleme (Kural 7)
1. `IranIrakSavasi.mp4` emulatore `adb push` ile `/sdcard/Movies/` klasorune konur; galeride sinirli erisimle secilir.
2. YouTube uygulamasinda + > Short > Add from Gallery, videoyu sec, Next.
3. Add sound > ara: "7 weeks 3 days" > "7 Weeks & 3 Days, yungatita" (99K Shorts; IcyBeast, liminal, Backrooms, Luigi surumleri DEGIL) > Add.
4. Baslangic 0:00'da kalir (uygulamanin varsayilani). Nedeni: video 0. saniye = sarkinin 0:00'i; videonun 14.7. saniyesi = sarkida basin girdigi an = Amerika iner.
5. Volume: "Your audio" (bas katmani) %100, sarki %100.
6. Senkron olcumu (scrcpy ile ic ses + goruntu): Amerika'nin indigi kare (14.72 sn) hem sarkinin bas girisine hem bas katmaninin darbesine denk gelir; olcum sarkiyi videonun kendi ses izine gore yapar (scrcpy goruntusu ~0.13 sn geride).
7. Next, basligi yaz, kapak karesi sec, zamanla (Turkiye 17:00), etiketleri Attributes > Add tags'e yaz, yukle. Aciklama yuklemeden sonra masaustu Studio'dan girilir.
- Turkce ceviri (Kural 11): `../Cikti/IranIrakSavasiTurkceMetin.pdf`.
- Baslik (Kural 15): hashtag'ler haric {len(BASLIK.split(' #')[0])} karakter, iki nokta yok. Aciklama {len(ACIKLAMA_EN)} / 5000 karakter; etiketler {len(ETIKETLER)} / 500 karakter.

## Baslik
{BASLIK}

## Aciklama
{ACIKLAMA_EN}

## Etiketler
{ETIKETLER}
'''
Path('Yayin/YouTube.md').write_text(md, encoding='utf-8')

ek = {
	'baslikEn': BASLIK,
	'baslikTr': 'Irak bir sınır anlaşmasını yırttı, sonra onu yeniden kabul etti',
	'altBaslikTr': 'Anlatımsız Shorts (29,5 sn): hikâyeyi kısa ekran yazıları, ülke topları (countryball) ve uydu haritası taşır. Müzik (Yungatita, “7 Weeks & 3 Days”) videoya gömülmez; yüklemede YouTube ses kütüphanesinden eklenir ve 0:00’dan başlar. Videonun kendi sesi, Amerika’nın girdiği andan itibaren çalan ve kanalın ürettiği bas katmanıdır.',
	'aciklamaEn': ACIKLAMA_EN,
	'aciklamaTr': ACIKLAMA_TR,
	'okumaNotu': 'Videoda seslendirme yoktur. Her satırın solundaki zaman, ekran yazısının videoda belirdiği andır (dakika:saniye). Büyük yazı Türkçe çeviri, altındaki küçük ve gri yazı ekrandaki İngilizce özgün metindir.',
	'ekran': [
		{'en': 'Thumbnail', 'tr': 'Kapak: üstte küçük etiket “İRAN-IRAK SAVAŞI, 1980-1988”, büyük yazı “8 YIL. AYNI ÇİZGİ.”; Şattülarap yakın planında Irak ve İran bayraklarıyla dolu, sınırın geçtiği nehir kesimi camgöbeği ışıkla parlıyor. Başlıkla birlikte tek mesaj: Irak anlaşmayı yırttı, 8 yıl savaştı, sonunda aynı çizgiyi kabul etti; video nedenini (Kuveyt) gösterir.'},
		{'en': 'Music', 'tr': 'Yungatita, “7 Weeks & 3 Days” (2023). Kural 7 gereği videoya gömülmez; yüklemede YouTube uygulamasının ses kütüphanesinden eklenir ve 0:00’dan başlar. Kurgu şarkının 130 BPM vuruşlarına kuruldu: ilk 8 ölçü bassız giriştir (toplar durur, sonra dalgalanır, bayraklar vuruş vuruş dolar, 1975, 1980 ve savaş yılları); bas 14,7. saniyede Irak’ın Kuveyt’e indiği anda girer. Amerika’nın indiği 22,1. saniyeden itibaren kanalın ürettiği özgün bas katmanı (808 bas, alt kick, darbe; şarkının bas notalarıyla aynı: Si, La diyez, Re, Mi) şarkıyla birlikte çalar.'},
		{'en': 'Flags', 'tr': 'İran 1975 sahnesinde Şah dönemi Aslan ve Güneş bayrağıyla, 1980’den itibaren 29 Temmuz 1980’de kabul edilen bugünkü bayrağıyla gösterilir. Irak 1991’e kadar 1963-1991 üç yıldızlı bayrağıyla, 1991 sahnesinde Ocak 1991’de “Allahu Ekber” yazısı eklenen bayrağıyla gösterilir. Kuveyt işgal sırasında işgalcinin bayrağıyla, kurtuluşta kendi bayrağıyla dolar.'},
		{'en': 'Balance', 'tr': 'Savaşı başlatan olay 22 Eylül 1980 Irak saldırısıdır (BM Genel Sekreteri raporu, 1991); İran da 1982’den sonra savaşı Irak topraklarına taşıdı ve 1988’e kadar ateşkese direndi, cephe iki yöne de bükülür. Kayıp sayısı ekranda verilmez (tahminler yaklaşık 370 bin ile 1,25 milyon arası). Kimyasal silahlar ve Halepçe countryball mizahına konu edilmedi. Savaşın tek nedeni su yolu değildi; kanca “bu nehir için savaştı” demez, belgeli olguyu (anlaşmanın yırtılması) söyler.'},
	],
}
Path('Senaryo/TurkceEkler.json').write_text(json.dumps(ek, ensure_ascii=False, indent=1), encoding='utf-8')
print('aciklama', len(ACIKLAMA_EN), 'etiket', len(ETIKETLER), 'baslik', len(BASLIK), '/', len(BASLIK.split(' #')[0]))
