# Osmanli Geri Donuyor: YouTube baslik, aciklama ve etiketleri (Ingilizce) + Turkce karsiliklari (Kural 11, 15, 21).
# Cikti: YouTube.md (yukleme adimlari dahil) ve ../Senaryo/TurkceEkler.json. Sinirlar: baslik 100, aciklama 5000, etiket 500.
# Kullanim: python3 YayinMetni.py
import json
from pathlib import Path

BASLIK = 'The Ottomans Woke Up and Tried One More Time'
HASHTAG = ' #history #countryballs #ottoman'
BASLIK_TR = 'Osmanlılar uyandı ve bir kez daha denedi'

ACIKLAMA = '''The Ottoman Empire wakes up in 2026, takes its old map back in a few beats and marches on Vienna for the third time. This time no army stops it. A border does.

This is a what-if countryball comedy: the story is imagined. The speech bubbles ("GRANDPA?!", "MY LANDS.", "OXI!", "NEM!", "LA!", "AGAIN?!", "PASSPORT?", "WELCOME TO MY LIFE.") are jokes, not quotes. OXI, NEM and LA mean "no" in Greek, Hungarian and Arabic.

The real history behind it:
- 1529: Suleiman the Magnificent besieged Vienna in September and October, then withdrew.
- 1683: Grand Vizier Kara Mustafa Pasha besieged Vienna from July. On 12 September a relief army broke the siege at the Battle of Vienna (Kahlenberg).
- Around 1683 the Ottoman Empire and its vassal states reached from Hungary to Algeria, Egypt, Iraq and the Red Sea coast. The map shows these borders approximately.
- 1 November 1922: the Ottoman sultanate was abolished.
- Today Turkish citizens still need a visa to enter the Schengen Area (EU Regulation 2018/1806, Annex I). The "VISA REJECTED" stamp is a joke.

Should the Ottomans try a fourth time? Tell us in the comments.

Music: "Softcore" by The Neighbourhood (slowed + reverb).

Sources: Encyclopaedia Britannica (Siege of Vienna 1529 and 1683, Treaty of Qasr-e Shirin, History of Turkey); Habsburger.net; Regulation (EU) 2018/1806; Delegation of the European Union to Turkiye.

Map data and imagery
Satellite: NASA Blue Marble Next Generation via NASA GIBS (public domain).
Ottoman borders c. 1683: historical-basemaps by André Ourednik (GPL-3.0) and Natural Earth (public domain); borders are approximate and include vassal states.
Flags: Ottoman flag (1844-1922), Turkey, Greece, Hungary and Jordan from Wikimedia Commons (public domain); Austria drawn by the channel.'''

ACIKLAMA_TR = '''Osmanlı İmparatorluğu 2026’da uyanır, birkaç vuruşta eski haritasını geri alır ve üçüncü kez Viyana’ya yürür. Bu kez onu bir ordu değil, bir sınır durdurur.

Bu bir “ya olsaydı” countryball komedisidir: hikâye hayalîdir. Konuşma balonları (“DEDE?!”, “TOPRAKLARIM.”, “OXI!”, “NEM!”, “LA!”, “YİNE Mİ?!”, “PASAPORT?”, “HAYATIMA HOŞ GELDİN.”) alıntı değil, şakadır. OXI, NEM ve LA Yunanca, Macarca ve Arapça “hayır” demektir.

Arkasındaki gerçek tarih:
- 1529: Kanuni Sultan Süleyman Eylül ve Ekim aylarında Viyana’yı kuşattı, sonra geri çekildi.
- 1683: Sadrazam Merzifonlu Kara Mustafa Paşa Temmuz’dan itibaren Viyana’yı kuşattı. 12 Eylül’de bir yardım ordusu Viyana Muharebesi’nde (Kahlenberg) kuşatmayı kırdı.
- 1683 civarında Osmanlı İmparatorluğu ve vasal devletleri Macaristan’dan Cezayir’e, Mısır’a, Irak’a ve Kızıldeniz kıyısına uzanıyordu. Harita bu sınırları yaklaşık olarak gösterir.
- 1 Kasım 1922: Osmanlı saltanatı kaldırıldı.
- Bugün Türkiye vatandaşları Schengen bölgesine girmek için hâlâ vize almak zorundadır (AB Tüzüğü 2018/1806, Ek I). “VİZE REDDEDİLDİ” damgası bir şakadır.

Osmanlılar dördüncü kez denemeli mi? Yorumlarda yazın.

Müzik: The Neighbourhood, “Softcore” (slowed + reverb).

Kaynaklar: Encyclopaedia Britannica (1529 ve 1683 Viyana kuşatmaları, Kasr-ı Şirin Antlaşması, Türkiye tarihi); Habsburger.net; AB Tüzüğü 2018/1806; Avrupa Birliği Türkiye Delegasyonu.

Harita verisi ve görüntüler: uydu görüntüsü NASA Blue Marble Next Generation (NASA GIBS, kamu malı); 1683 civarı Osmanlı sınırları historical-basemaps, André Ourednik (GPL-3.0) ve Natural Earth (kamu malı), sınırlar yaklaşıktır ve vasal devletleri içerir; bayraklar Wikimedia Commons (kamu malı), Avusturya bayrağı kanal çizimi.'''

ETIKETLER = [
	'ottoman empire', 'ottomans', 'siege of vienna', 'vienna', '1683', '1529', 'suleiman the magnificent', 'kara mustafa pasha',
	'schengen', 'schengen visa', 'what if', 'countryballs', 'countryball', 'history', 'maps',
	'turkey', 'austria', 'greece', 'hungary', 'slovakia', 'bulgaria', 'romania', 'moldova', 'ukraine', 'serbia', 'croatia',
	'bosnia', 'montenegro', 'albania', 'kosovo', 'north macedonia', 'cyprus', 'syria', 'lebanon', 'israel', 'palestine',
	'jordan', 'iraq', 'kuwait', 'saudi arabia', 'egypt', 'sudan', 'eritrea', 'libya', 'tunisia', 'algeria', 'softcore', 'the neighbourhood',
]

baslikTam = BASLIK + HASHTAG
etiketMetni = ', '.join(ETIKETLER)
assert ':' not in BASLIK, 'Kural 15: baslikta iki nokta olmaz'
assert 35 <= len(BASLIK) <= 50, f'Kural 15: baslik {len(BASLIK)} karakter'
assert len(baslikTam) <= 100 and len(ACIKLAMA) <= 5000, 'Kural 21 sinirlari'
assert len(etiketMetni) <= 500, f'etiketler {len(etiketMetni)}'

burasi = Path(__file__).parent
ekler = {
	'baslikEn': baslikTam,
	'baslikTr': BASLIK_TR,
	'aciklamaEn': ACIKLAMA,
	'aciklamaTr': ACIKLAMA_TR,
	'okumaNotu': 'Videoda anlatım yoktur; hikâyeyi ekran yazıları ve konuşma balonları taşır. Zaman damgaları yazının ekranda belirdiği saniyedir. Müzik yüklemede YouTube kütüphanesinden eklenir (The Neighbourhood, “Softcore”, slowed + reverb sürümü, aria kaydı, 3:01.4’ten).',
}
(burasi.parent / 'Senaryo' / 'TurkceEkler.json').write_text(json.dumps(ekler, ensure_ascii=False, indent=1), encoding='utf-8')

md = f'''# Osmanli Geri Donuyor: YouTube yayin metni

**YAYIN DURUMU:** Yuklenmedi. Kanal sahibi "yukle" dedikten sonra Kural 7 ve 21'e gore Android emulatorundeki YouTube uygulamasindan
yuklenir; baska saat soylenmedikce Turkiye saatiyle 17:00'de yayinlanir.

- Video (YUKLENECEK, sessiz): `../Cikti/OsmanliGeriDonuyor.mp4` (1080x1920, 60 fps, 15.75 sn). Anlatim yok; sarki gomulu degil (Kural 7).
- Sesli surum (Kural 30; yalnizca izleme icin, YUKLENMEZ): `../Cikti/OsmanliGeriDonuyorMuzikli.mp4` (sarki gomulu, -14 LUFS).
- Kapak: `../Cikti/Kapak.png` (Kural 17, "OTTOMAN EMPIRE, 2026 / VIENNA, AGAIN?"). Uygulama Shorts'ta ozel kapak almaz; kapak
  karesi olarak 11.0. saniye (sinir kapisi, pasaport, "PASSPORT?") ya da 12.9. saniye ("VISA REJECTED") secilir.
- Muzik: kutuphanede "the neighborhood - softcore (slowed + reverb)", aria (4:07; kaynak youtube.com/watch?v=J3QCESkEd9Y,
  Ses/Ham/SoftcoreSlowedB.wav). Baslangic 3:01.4. Normal hizli, "ultra" ya da "super slowed" kayitlar DEGIL.
- Yeniden zamanlama (2026-12-16, Kural 22): kurgu once kouyou surumune (SlowedA, lhgvLPVMxa0, 4:15, baslangic 3:06.0)
  kurulmustu; o surum ses kutuphanesinde yok ve kanal sesinin yeniden kullanimini kapatmis (Remix yok). Kutuphanedeki diger
  adaylarin kaynak sureleri (liana. 231 sn, Down 240, Christus Aeternum 246) farkli hizdadir. aria surumu SlowedA ile spektral
  aki eslemesiyle olculdu (skor 0.968): t_B = 0.97520 * t_A - 0.030. Kurgu bu oranla yeniden zamanlandi (Remotion Plan.ts:
  OLCEK, KAYMA); video 16.2 sn'den 15.75 sn'ye indi. Kanal sahibi bu yolu secti.
- Rakip kaynagi: ZARAN.AEP, "Mehmed the Conqueror | Edit" (youtube.com/shorts/UQzrjowUM_o, 1.16 M izlenme). Sozler temiz
  (Whisper, tum sarki; Arastirma/MuzikAnalizi.md).
- Ilk surum DVRST "Close Eyes" uzerine kuruluydu; vokal sample'indaki kufur suphesi nedeniyle birakildi (Ses/Ham'daki CloseEyes*.wav
  ve RakipShorts.wav kullanilmiyor).

## Android emulatorunden yukleme ve muzik ekleme (Kural 7, kanal sahibi "yukle" dedikten sonra)
1. `OsmanliGeriDonuyor.mp4` emulatore `adb push` ile `/sdcard/Movies/` klasorune konur.
2. YouTube uygulamasinda + > Short > Add from Gallery, videoyu sec, Next.
3. Add sound > ara: "softcore slowed reverb aria" > "the neighborhood - softcore (slowed + reverb)", aria (4:07) > Add.
4. Sarki adina dokun > Adjust: baslangici 3:01.4'e getir. Nedeni: video 0. saniye = sarkinin 181.4. saniyesi (kopru satiri
   "I don't want to play this whole part" basi); son nakaratin girisi (bas ve tam groove geri gelir) videonun 12.78. saniyesinde
   "VISA REJECTED" damgasina denk gelir.
5. Surum ve baslangic scrcpy kaydiyla olculerek dogrulanir (Kural 21): kayittaki ses Ses/Ham/SoftcoreSlowedB.wav ile eslenir.
6. Next, basligi yaz (asagidaki Baslik), yukle. Aciklama ve etiketler yuklemeden sonra masaustu Studio'dan girilir ve Studio'daki
   degerle birebir dogrulanir.
- Yapay zeka sorusu (Kural 21): seslendirme yok; gorseller kanal cizimi ve degistirilmemis uydu goruntusu oldugu icin "Hayir".
- Turkce ceviri (Kural 11): `../Cikti/OsmanliGeriDonuyorTurkceMetin.pdf`.
- Baslik (Kural 15): hashtag'ler haric {len(BASLIK)} karakter, iki nokta yok. Aciklama {len(ACIKLAMA)} / 5000 karakter; etiketler {len(etiketMetni)} / 500 karakter.

## Baslik
{baslikTam}

## Aciklama
{ACIKLAMA}

## Etiketler
{etiketMetni}
'''
(burasi / 'YouTube.md').write_text(md, encoding='utf-8')
print('baslik', len(BASLIK), '| aciklama', len(ACIKLAMA), '| etiketler', len(etiketMetni))
