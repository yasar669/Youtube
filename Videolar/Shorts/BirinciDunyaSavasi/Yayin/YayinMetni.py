# Birinci Dunya Savasi (37 gun): YouTube baslik, aciklama ve etiketleri (Ingilizce) + Turkce karsiliklari (Kural 11, 15, 21).
# Cikti: YouTube.md (yukleme adimlari dahil) ve ../Senaryo/TurkceEkler.json. Sinirlar: baslik 100, aciklama 5000, etiket 500.
# Kullanim: python3 YayinMetni.py
import json
from pathlib import Path

BASLIK = 'Why Did One Shot Start a World War?'
HASHTAG = ' #history #countryballs #ww1'

ACIKLAMA = '''One bullet in Sarajevo. 37 days later, the great empires and their colonies around the world were at war. This is how the alliance chain turned one shot into a world war.

- 28 June 1914: Archduke Franz Ferdinand, heir to the throne of Austria-Hungary, is shot in Sarajevo.
- 5-6 July: Germany promises Austria-Hungary unconditional support against Serbia (the "blank cheque").
- 28 July: Austria-Hungary declares war on Serbia.
- 30 July: Russia, Serbia's protector, orders general mobilisation.
- 1 August: Germany declares war on Russia.
- 3 August: Germany declares war on France. Its war plan (the Schlieffen Plan) was to defeat France first, through neutral Belgium.
- 4 August: Germany invades Belgium, whose neutrality Britain had guaranteed in 1839. Britain's ultimatum runs out at 11 pm London time and Britain is at war. Its dominions and colonies are at war with it.
- 28 June to 4 August 1914 is 37 days.
- East: in 1915 Germany and Austria-Hungary drive Russia out of Poland (Warsaw falls on 5 August 1915).
- West: Germany is stopped at the Marne in September 1914 and holds north-eastern France and almost all of Belgium. The Western Front then barely moves for four years.
- May 1915: Italy, a Triple Alliance member that had stayed neutral, joins the Allies and fights Austria-Hungary in the Alps and on the Isonzo.
- November 1914: the Ottoman Empire enters the war on Germany's side. It defeats the Allied campaign at Gallipoli (1915), loses Erzurum to Russia (February 1916), and loses Baghdad (March 1917) and Jerusalem (December 1917) to Britain.
- Four empires did not survive the war: the Russian Empire (1917), the German Empire (1918), Austria-Hungary (1918) and the Ottoman Empire (sultanate abolished in 1922).

Occupied land is shown in the occupier's flag. The speech bubbles ("MY HEIR!", "ANYTHING.", "BROTHER!", "???", "AGAIN?!", "EXCUSE ME?!", "TIME'S UP.", "NYET!", "NON!", "BYE.", "HAYIR!") are countryball jokes, not historical quotes. The dates and events are real.

Which country could have stopped the chain? Tell us in the comments.

Music: "SPOOKY (Slowed)" by fennecxx and DJ ALEX.

Sources: Encyclopaedia Britannica; International Encyclopedia of the First World War (1914-1918-online); The National Archives (UK); Hansard, House of Commons, 4 August 1914; National Army Museum; Imperial War Museums; The Open University, "The July Crisis: chronology".

Map data and imagery
Satellite: NASA Blue Marble Next Generation via NASA GIBS (public domain).
1914 borders: historical-basemaps by André Ourednik (GPL-3.0) and Natural Earth (public domain); borders, front lines and occupation zones are approximate.
Flags of the period: Austria-Hungary civil ensign (1869-1918) and Russian Empire flag (1914-1917), Wikimedia Commons (public domain); Kingdom of Serbia state flag (1882-1918) by Guilherme Paula, Wikimedia Commons, CC BY-SA 3.0; other flags drawn by the channel from public-domain designs.'''

ETIKETLER = ['world war 1', 'ww1', 'first world war', 'july crisis', '1914', 'franz ferdinand', 'sarajevo', 'blank cheque',
	'schlieffen plan', 'western front', 'countryballs', 'countryball', 'polandball', 'history', 'maps', 'austria-hungary',
	'serbia', 'bosnia', 'germany', 'russia', 'france', 'belgium', 'united kingdom', 'ottoman empire', 'turkey', 'italy',
	'canada', 'australia', 'india', 'new zealand', 'south africa', 'poland', 'egypt', 'iraq', 'palestine', 'gallipoli',
	'eastern front', 'spooky slowed', 'fennecxx']

BASLIK_TR = 'Tek bir kurşun neden bir dünya savaşı başlattı?'
ACIKLAMA_TR = '''Saraybosna’da tek bir kurşun. 37 gün sonra büyük imparatorluklar ve dünyanın dört bir yanındaki sömürgeleri savaştaydı. İttifak zinciri tek bir kurşunu böyle bir dünya savaşına çevirdi.

- 28 Haziran 1914: Avusturya-Macaristan tahtının varisi Arşidük Franz Ferdinand Saraybosna’da vurulur.
- 5-6 Temmuz: Almanya, Avusturya-Macaristan’a Sırbistan’a karşı koşulsuz destek sözü verir (“açığa imzalı çek”).
- 28 Temmuz: Avusturya-Macaristan Sırbistan’a savaş ilan eder.
- 30 Temmuz: Sırbistan’ın koruyucusu Rusya genel seferberlik ilan eder.
- 1 Ağustos: Almanya Rusya’ya savaş ilan eder.
- 3 Ağustos: Almanya Fransa’ya savaş ilan eder. Savaş planı (Schlieffen planı) önce tarafsız Belçika üzerinden Fransa’yı yenmekti.
- 4 Ağustos: Almanya, tarafsızlığını 1839’da Britanya’nın güvence altına aldığı Belçika’yı işgal eder. Britanya’nın ültimatomu Londra saatiyle 23.00’te dolar ve Britanya savaşa girer. Dominyonları ve sömürgeleri de onunla birlikte savaştadır.
- 28 Haziran ile 4 Ağustos 1914 arası 37 gündür.
- Doğu: 1915’te Almanya ve Avusturya-Macaristan Rusya’yı Polonya’dan çıkarır (Varşova 5 Ağustos 1915’te düşer).
- Batı: Almanya Eylül 1914’te Marne’da durdurulur; kuzeydoğu Fransa’yı ve Belçika’nın neredeyse tamamını elinde tutar. Batı Cephesi dört yıl boyunca neredeyse hiç kıpırdamaz.
- Mayıs 1915: Üçlü İttifak üyesi olup tarafsız kalan İtalya, İtilaf tarafına geçer ve Alplerde ve Isonzo’da Avusturya-Macaristan’la savaşır.
- Kasım 1914: Osmanlı İmparatorluğu Almanya’nın yanında savaşa girer. Gelibolu’da İtilaf harekâtını yener (1915), Erzurum’u Rusya’ya (Şubat 1916), Bağdat’ı (Mart 1917) ve Kudüs’ü (Aralık 1917) Britanya’ya kaybeder.
- Dört imparatorluk savaştan sağ çıkamadı: Rus İmparatorluğu (1917), Alman İmparatorluğu (1918), Avusturya-Macaristan (1918) ve Osmanlı İmparatorluğu (saltanat 1922’de kaldırıldı).

İşgal edilen topraklar işgalcinin bayrağıyla gösterilir. Konuşma balonları (“VARİSİM!”, “NE OLURSA.”, “KARDEŞİM!”, “???”, “YİNE Mİ?!”, “PARDON?!”, “SÜRE DOLDU.”, “HAYIR!” (Rusça), “HAYIR!” (Fransızca), “HOŞÇA KALIN.”, “HAYIR!”) countryball şakasıdır, tarihî alıntı değildir. Tarihler ve olaylar gerçektir.

Zinciri hangi ülke durdurabilirdi? Yorumlarda yazın.

Müzik: fennecxx ve DJ ALEX, “SPOOKY (Slowed)”.

Kaynaklar: Encyclopaedia Britannica; Birinci Dünya Savaşı Uluslararası Ansiklopedisi (1914-1918-online); Birleşik Krallık Ulusal Arşivleri; Hansard, Avam Kamarası, 4 Ağustos 1914; Ulusal Ordu Müzesi; İmparatorluk Savaş Müzeleri; Açık Üniversite, “Temmuz Krizi: kronoloji”.

Harita verisi ve görseller: uydu NASA Blue Marble Next Generation, NASA GIBS üzerinden (kamu malı). 1914 sınırları: André Ourednik’in historical-basemaps verisi (GPL-3.0) ve Natural Earth (kamu malı); sınırlar, cephe hatları ve işgal bölgeleri yaklaşıktır. Dönem bayrakları: Avusturya-Macaristan sivil sancağı (1869-1918) ve Rus İmparatorluğu bayrağı (1914-1917), Wikimedia Commons (kamu malı); Sırbistan Krallığı devlet bayrağı (1882-1918), Guilherme Paula, Wikimedia Commons, CC BY-SA 3.0; diğer bayraklar kamu malı tasarımlardan kanal tarafından çizildi.'''

etiket = ', '.join(ETIKETLER)
# YouTube etiket sinirinda bosluk iceren etiketler tirnakla sayilir
etiketBoy = sum(len(e) + (2 if ' ' in e else 0) for e in ETIKETLER) + 2 * (len(ETIKETLER) - 1)
assert 35 <= len(BASLIK) <= 50 and ':' not in BASLIK, len(BASLIK)
assert len(BASLIK + HASHTAG) <= 100
assert len(ACIKLAMA) <= 5000, len(ACIKLAMA)
assert etiketBoy <= 500, etiketBoy

k = Path(__file__).parent
md = f'''# Birinci Dunya Savasi (37 gun): YouTube yayin metni

**YAYIN DURUMU (2026-12-02 17:37, Turkiye saati):** Kanal sahibinin "hemen paylas herkese acik olsun" talimatiyla Android emulatorundeki YouTube uygulamasindan yuklendi ve HEMEN HERKESE ACIK yayinlandi (17:00 zamanlamasi kullanilmadi). Video kimligi `CtqePwA9DoM` (youtube.com/shorts/CtqePwA9DoM).
- Sarki: kutuphaneden "SPOOKY (Slowed)", fennecxx, DJ ALEX (939 Shorts). Uygulamanin varsayilan baslangici zaten 1:22 idi; kaydirilmadi. Olcum: scrcpy kaydinda onizleme dongusu sarkinin 81.99-101.99. saniyelerini caliyor; yayindaki ses (yt-dlp) sarkinin 81.98. saniyesinden basliyor (hedef 82.0).
- Uygulamada girildi: baslik, Public, cocuklara yonelik degil, AI use "No", 39 etiket (uygulamadaki listeyle birebir), kapak karesi 9.8. saniye ("37 DAYS"). Aciklama emulatore yazilamadigi icin (pano aktarimi yok, "Andre" adindaki aksanli e harfi adb ile yazilamiyor) yuklemeden hemen sonra masaustu Studio'dan girildi.
- Studio'da dogrulandi (sayfa yenilenerek): baslik birebir, aciklama 2938 karakter birebir (SHA-256 esit), 39 etiket birebir, Herkese acik, cocuklara ozel degil, yas siniri yok, degistirilmis/yapay icerik "Hayir".

- Video: `../Cikti/BirinciDunyaSavasi.mp4` (1080x1920, 60 fps, 20.0 sn). Anlatim yok; video SESSIZDIR (Kural 7: sarki gomulmez).
- Muzikli onizleme (yalnizca izleme icin, YUKLENMEZ): `../Cikti/BirinciDunyaSavasiMuzikli.mp4`.
- Kapak: `../Cikti/Kapak.png` (Kural 17, "SUMMER 1914 / 37 DAYS"). Uygulamada kapak karesi olarak 9.8. saniye ("37 DAYS", dunya haritasi) secilir.
- Muzik: fennecxx, DJ ALEX "SPOOKY (Slowed)" (kanal sahibinin ornek Shorts'undaki surum, youtu.be/36MGDbO2sc8; olcumle dogrulandi, Arastirma/MuzikAnalizi.md). Normal, "Super Slowed" ya da "Ultra Slowed" surumu DEGIL. Baslangic 1:22.0.
- UYARI (Kural 22): sarkinin 0:00-1:22 arasi acik cinsel icerikli Portekizce sozler iceriyor; videoda kullanilan 1:22.0-1:42.0 araligi sozsuz. Baslangic 1:22.0'den once secilmemeli.

## Android emulatorunden yukleme ve muzik ekleme (Kural 7, kanal sahibi "yukle" dedikten sonra)
1. `BirinciDunyaSavasi.mp4` emulatore `adb push` ile `/sdcard/Movies/` klasorune konur.
2. YouTube uygulamasinda + > Short > Add from Gallery, videoyu sec, Next.
3. Add sound > ara: "spooky slowed fennecxx" > "SPOOKY (Slowed)", fennecxx, DJ ALEX > Add.
4. Sarki adina dokun > Adjust: baslangici 1:22.0'ye getir. Nedeni: video 0. saniye = sarkinin 82.0. saniyesi (159. vurus); ilk bas vurusu videonun 0.52. saniyesinde (kursun), drop 8.77. saniyede ("TIME'S UP.").
5. Baslangic scrcpy kaydiyla olculerek dogrulanir (Kural 21): kayittaki ses Ses/Ham/SpookySlowed.wav ile eslenir.
6. Next, basligi yaz (asagidaki Baslik), yukle; zamanlama baska saat soylenmedikce Turkiye saatiyle 17:00 (Kural 21). Aciklama ve etiketler yuklemeden sonra masaustu Studio'dan girilir ve Studio'daki degerle birebir dogrulanir.
- Yapay zeka sorusu (Kural 21): seslendirme yok; gorseller kanal cizimi ve degistirilmemis uydu goruntusu oldugu icin "Hayir".
- Turkce ceviri (Kural 11): `../Cikti/BirinciDunyaSavasiTurkceMetin.pdf`.
- Baslik (Kural 15): hashtag'ler haric {len(BASLIK)} karakter, iki nokta yok. Aciklama {len(ACIKLAMA)} / 5000 karakter; etiketler {etiketBoy} / 500 karakter.

## Baslik
{BASLIK}{HASHTAG}

## Aciklama
{ACIKLAMA}

## Etiketler
{etiket}
'''
(k / 'YouTube.md').write_text(md, encoding='utf-8')
ekler = {
	'baslikEn': BASLIK + HASHTAG,
	'baslikTr': BASLIK_TR,
	'aciklamaEn': ACIKLAMA,
	'aciklamaTr': ACIKLAMA_TR,
	'okumaNotu': 'Videoda anlatım yoktur; hikâyeyi ekran yazıları ve konuşma balonları taşır. Zaman damgaları yazının ekranda belirdiği saniyedir. Müzik yüklemede YouTube kütüphanesinden eklenir (fennecxx, DJ ALEX, “SPOOKY (Slowed)”, 1:22.0’den).',
}
(k.parent / 'Senaryo' / 'TurkceEkler.json').write_text(json.dumps(ekler, ensure_ascii=False, indent=1), encoding='utf-8')
print('baslik', len(BASLIK), '| aciklama', len(ACIKLAMA), '| etiket', etiketBoy)
