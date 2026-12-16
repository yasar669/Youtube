# Roma Geri Donuyor: YouTube baslik, aciklama ve etiketleri (Ingilizce) + Turkce karsiliklari (Kural 11).
# Cikti: YouTube.md (yukleme adimlari dahil) ve ../Senaryo/TurkceEkler.json. Sinirlar: baslik 100, aciklama 5000, etiket 500.
# Kullanim: python3 YayinMetni.py
import json
from pathlib import Path

BASLIK = 'What If the Roman Empire Came Back Today?'
HASHTAG = ' #history #countryballs #rome'

ACIKLAMA = '''Rome wakes up in 2026 and takes back its old lands, one beat at a time. Everyone gives up fast. Except one country.

This is a what-if countryball comedy: the story is imagined. The white flag, the nap, the tea and the NEUTRAL sign are classic countryball jokes, not history.

Which country should stop Rome next time? Tell us in the comments.

The real history behind it:
- Rome did rule the lands of today's Italy, France, Belgium, Spain, Portugal, Switzerland, and England and Wales. Ancient borders did not match today's countries.
- Scotland stays out: Rome never held it for long. Hadrian's Wall, begun in AD 122, marked the northern frontier for most of Roman rule.
- Germany: Rome held the Rhineland and the south of today's Germany, but never the land east of the Rhine for good. In AD 9, at the Teutoburg Forest, Germanic tribes led by Arminius destroyed three Roman legions under Publius Quinctilius Varus. That is why Rome says "...not again." (a line written for the animation, not a historical quote).

Music: "bleach (Slowed + Reverb)" by Vandalism.

Map data and imagery
Satellite: NASA Blue Marble Next Generation via NASA GIBS (public domain).
Borders: Natural Earth (public domain).
Flags: Wikimedia Commons (public domain). Rome's red-and-gold SPQR emblem is a channel design, not a historical flag.'''

ETIKETLER = ['rome', 'roman empire', 'ancient rome', 'spqr', 'what if', 'alternate history', 'countryballs', 'countryball',
	'countryballs funny', 'polandball', 'history memes', 'funny', 'comedy', 'nein', 'italy', 'france', 'spain', 'portugal',
	'belgium', 'switzerland', 'united kingdom', 'england', 'scotland', 'germany', 'teutoburg forest', 'hadrians wall',
	'europe', 'history', 'maps', 'map', 'vandalism bleach', 'bleach slowed reverb']

BASLIK_TR = 'Ya Roma İmparatorluğu bugün geri dönseydi?'
ACIKLAMA_TR = '''Roma 2026’da uyanır ve eski topraklarını vuruş vuruş geri alır. Herkes hemen pes eder. Bir ülke hariç.

Bu bir “ya olsaydı” countryball komedisidir: hikâye hayalidir. Beyaz bayrak, uyku, çay ve “NEUTRAL” (tarafsız) tabelası bilinen countryball şakalarıdır, tarih değildir.

Bir dahaki sefere Roma’yı hangi ülke durdurmalı? Yorumlarda yazın.

İşin gerçek tarihi:
- Roma bugünkü İtalya, Fransa, Belçika, İspanya, Portekiz, İsviçre ile İngiltere ve Galler topraklarını gerçekten yönetti. Antik sınırlar bugünkü ülkelerle örtüşmez.
- İskoçya dışarıda kalır: Roma orayı uzun süre elinde tutamadı. MS 122’de yapımına başlanan Hadrian Duvarı, Roma yönetiminin büyük bölümünde kuzey sınırını belirledi.
- Almanya: Roma Ren bölgesini ve bugünkü Almanya’nın güneyini yönetti, ama Ren’in doğusunu hiçbir zaman kalıcı olarak alamadı. MS 9’da Teutoburg Ormanı’nda Arminius önderliğindeki Germen kabileleri, Publius Quinctilius Varus komutasındaki üç Roma lejyonunu yok etti. Roma’nın “...yine mi?” (“...not again.”) demesi bu yüzdendir (animasyon için yazılmış bir repliktir, tarihi bir alıntı değildir).

Müzik: Vandalism, “bleach (Slowed + Reverb)”.

Harita verisi ve görseller: uydu NASA Blue Marble (kamu malı); sınırlar Natural Earth (kamu malı); bayraklar Wikimedia Commons (kamu malı); Roma’nın kırmızı-altın SPQR amblemi kanal tasarımıdır, tarihi bir bayrak değildir.'''

etiket = ', '.join(ETIKETLER)
etiketBoy = sum(len(e) + (2 if ' ' in e else 0) for e in ETIKETLER) + 2 * (len(ETIKETLER) - 1)
assert 35 <= len(BASLIK) <= 50 and ':' not in BASLIK, len(BASLIK)
assert len(BASLIK + HASHTAG) <= 100
assert len(ACIKLAMA) <= 5000, len(ACIKLAMA)
assert etiketBoy <= 500, etiketBoy

k = Path(__file__).parent
md = f'''# Roma Geri Donuyor: YouTube yayin metni

- Video: `../Cikti/RomaGeriDonuyor.mp4` (1080x1920, 60 fps, 19.5 sn). Anlatim yok; video SESSIZDIR (Kural 7: sarki gomulmez).
- Muzikli onizleme (yalnizca izleme icin, YUKLENMEZ): `../Cikti/RomaGeriDonuyorMuzikli.mp4`.
- Kapak: `../Cikti/Kapak.png` (Kural 17, \"EXCEPT ONE COUNTRY\"). Uygulama Shorts'ta ozel kapak almaz; kapak karesi olarak 17.8. saniye (Almanya: \"NEIN.\") ya da 10.3. saniye (Britanya: \"OI!\") secilir.
- Acilis (dorduncu surum, 2026-11-30 gece): kanal sahibi \"ilk acildiginda harita videosu oldugu bariz belli olsun\" dedi; Kolezyum fotograflari kaldirildi, video ilk kareden bayrak dolgulu Avrupa haritasiyla acilir.
- Muzik: Vandalism "bleach (Slowed + Reverb)" (kanal sahibinin ornek Shorts'undaki surum, youtu.be/vQ_LzthH0yY; olcumle dogrulandi). YouTube ses kutuphanesinde "bleach (Slowed + Reverb)" (Vandalism; normal hizli "bleach" DEGIL). Baslangic 0:05.2: sarkinin basindaki gurultulu giris atlanir, video ilk karede melodiyle acilir.

## Android emulatorunden yukleme ve muzik ekleme (Kural 7)
1. `RomaGeriDonuyor.mp4` emulatore `adb push` ile `/sdcard/Movies/` klasorune konur.
2. YouTube uygulamasinda + > Short > Add from Gallery, videoyu sec, Next.
3. Add sound > ara: "bleach slowed reverb vandalism" > "bleach (Slowed + Reverb)", Vandalism > Add.
4. Sarki adina dokun > Adjust: baslangici 0:05.2'ye getir. Nedeni: video 0. saniye = sarkinin 5.2. saniyesi; melodi, bas ve davul sarkinin 5.217. saniyesinde birlikte girer, yani videonun ilk karesinde. Onundeki 5 saniyelik gurultulu giris duyulmaz.
5. Duyarak kontrol (scrcpy kaydi ile olculur): ilk karede melodi ve kick; vuruslar 0.652 sn arayla (92 BPM). Kontrol anlari (melodinin her kabarmasinda bir ulke): 0.00 sn harita ve Roma topu Italya'dan yukseliyor, 0.67 sn top tamamen cikar (sok dalgasi), 1.32 sn kamera Italya'ya yaklasir, 2.63 sn Roma Italya'ya iner, 3.28 sn Italya ROMAN, 4.58 sn Fransa (beyaz bayrak 4.25'te), 7.19 sn Ispanya, 7.84 sn Portekiz, 9.80 sn Britanya (OI!), 12.41 sn Isvicre (tabela kirilir), 15.02 sn Roma Almanya'ya atilir, 17.63 sn NEIN (en guclu kabarma), 18.28 sn Roma ordunun ortasina duser.
6. Next, basligi yaz (asagidaki Baslik), yukle. Aciklama ve etiketler yuklemeden sonra masaustu Studio'dan girilir.
- Turkce ceviri (Kural 11): `../Cikti/RomaGeriDonuyorTurkceMetin.pdf`.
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
	'altBaslikTr': 'Anlatımsız, hayali (“ya olsaydı”) countryball komedisi (19,5 sn): Roma topu bugünkü bayraklarla dolu Avrupa haritasında İtalya’nın içinden yükselir ve melodinin her kabarmasında bir ülkeye iner; her ülkenin bilinen bir countryball şakası vardır. Ekranda yalnızca İngilizce ülke adları, “ROMAN” (Romalı) damgası ve kısa konuşma balonları vardır. Müzik (Vandalism, “bleach (Slowed + Reverb)”) videoya gömülmez; yüklemede YouTube ses kütüphanesinden eklenir ve şarkının 0:05,2’sinden, yani doğrudan melodiden başlar. Gerçeğe dayanan ayrıntılar: Roma’nın bu ülkelerin topraklarını yönetmiş olması, İskoçya’nın dışarıda kalması ve Roma’nın Almanya’da (Ren’in doğusunda) durması; “...not again.” MS 9 Teutoburg yenilgisine göndermedir.',
	'aciklamaEn': ACIKLAMA,
	'aciklamaTr': ACIKLAMA_TR,
}
(k.parent / 'Senaryo' / 'TurkceEkler.json').write_text(json.dumps(ekler, ensure_ascii=False, indent=1), encoding='utf-8')
print('baslik', len(BASLIK), '| aciklama', len(ACIKLAMA), '| etiket', etiketBoy)
