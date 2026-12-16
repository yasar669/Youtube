# Gronland Pazarligi: YouTube yayin metni (baslik, aciklama, etiketler) ve Turkce ekleri (Kural 11, Kural 15).
# Olgular: ../Arastirma/Kaynaklar.md; gorsel lisanslari: ../Arastirma/GorselLisanslar.md; muzik: ../Arastirma/MuzikAnalizi.md.
# Kullanim (video klasorunden): python3 Yayin/YayinMetni.py  -> Yayin/YouTube.md ve Senaryo/TurkceEkler.json
import json
from pathlib import Path

BASLIK = 'America Once Bought a Land the Size of Greenland #history #countryballs #greenland'

ACIKLAMA_EN = '''America bought Louisiana from France, Alaska from Russia and three Caribbean islands from Denmark. Then it asked about Greenland.

Which deal surprised you most? Tell us in the comments.

Notes:
- 1803: France sold Louisiana to the United States for $15 million (80 million francs: $11.25 million in bonds plus $3.75 million in American claims the US assumed), about 828,000 sq mi (2.14 million km²). The treaty is dated April 30, 1803.
- 1867: Russia sold Alaska for $7.2 million (treaty March 30, 1867; transfer October 18, 1867). The Treasury warrant for the payment is dated August 1, 1868.
- 1916-17: Denmark sold the Danish West Indies (today's US Virgin Islands: St. Thomas, St. John and St. Croix) for $25 million in gold (treaty August 4, 1916; transfer March 31, 1917). On the day of signing, Secretary of State Robert Lansing declared that the US "will not object to the Danish Government extending their political and economic interests to the whole of Greenland" (Foreign Relations of the United States, 1917). It was a pledge not to object, not a formal recognition of sovereignty.
- 1946: On December 14, 1946, Secretary of State James Byrnes proposed to Danish Foreign Minister Gustav Rasmussen, among other options, an outright US purchase of Greenland (FRUS 1947, vol. III). US records reported by the Associated Press in 1991 put the figure at $100 million in gold; it is not documented that the figure was given to Denmark. Rasmussen was shocked but did not reject it on the spot; Denmark declined in 1947. The two countries signed a defense agreement on April 27, 1951.
- 2019: US President Donald Trump floated buying Greenland. Greenland's foreign ministry: "We're open for business, not for sale" (August 16, 2019). Danish PM Mette Frederiksen called it an "absurd discussion".
- 2024-26: Greenland's premier Mute B. Egede: "We are not for sale and will never be for sale" (December 23, 2024). On September 22, 2026, the US, Denmark and Greenland signed a defense agreement that reaffirms the sovereignty and territorial integrity of the Kingdom of Denmark.
- Size: the Louisiana Purchase covered about 2.14 million km², Greenland 2.17 million km² (about 81% ice; population 56,945 in July 2026, Statistics Greenland). In the closing shot Louisiana is rotated on the globe and re-projected, so it grows with the Mercator map's distortion.
- Flags: balls and regions use period flags (15-star US flag in 1803, 37 stars in 1867, 48 stars in 1917 and 1946). Greenland's own flag dates from 1985, so earlier scenes show it with the Danish flag. The 1803 borders are approximate. The dialogue is stylised; the events are real.

Music: "Money, Money, Money" by ABBA (1976).

Map data and imagery
Satellite: NASA Blue Marble Next Generation via NASA GIBS (public domain).
Borders: Natural Earth (public domain); the 1803 lines are drawn by the channel from the Mississippi River, the 1795 and 1819 treaty lines and the Continental Divide (approximate).
Photos: "Ilulissat Icefjord" by Quintin Soloviev, Wikimedia Commons, CC BY 4.0, https://creativecommons.org/licenses/by/4.0/, cropped. "Nuuk, Greenland (P-070650-00-05)" by Aurore Martignoni, © European Union, 2026 - EC Audiovisual Service, via Wikimedia Commons, CC BY 4.0, cropped. "Visit of Ursula von der Leyen, President of the European Commission, to Greenland (P-070390-00-11)" by Aurore Martignoni, © European Union, 2026 - EC Audiovisual Service, via Wikimedia Commons, CC BY 4.0, cropped.'''

ACIKLAMA_TR = '''Amerika Louisiana’yı Fransa’dan, Alaska’yı Rusya’dan ve üç Karayip adasını Danimarka’dan satın aldı. Sonra Grönland’ı sordu.

Sizi en çok hangi anlaşma şaşırttı? Yorumlarda yazın.

Notlar:
- 1803: Fransa Louisiana’yı 15 milyon dolara (80 milyon frank: 11,25 milyon dolar tahvil ve ABD’nin üstlendiği 3,75 milyon dolarlık Amerikan alacakları) ABD’ye sattı; yaklaşık 828.000 mil kare (2,14 milyon km²). Antlaşma 30 Nisan 1803 tarihlidir.
- 1867: Rusya Alaska’yı 7,2 milyon dolara sattı (antlaşma 30 Mart 1867, devir 18 Ekim 1867). Ödemenin Hazine ödeme emri 1 Ağustos 1868 tarihlidir.
- 1916-17: Danimarka, Danimarka Batı Hint Adaları’nı (bugünkü ABD Virjin Adaları: St. Thomas, St. John ve St. Croix) 25 milyon dolar altına sattı (antlaşma 4 Ağustos 1916, devir 31 Mart 1917). İmza günü Dışişleri Bakanı Robert Lansing, ABD’nin “Danimarka hükümetinin siyasi ve ekonomik çıkarlarını Grönland’ın tamamına genişletmesine itiraz etmeyeceğini” beyan etti (Foreign Relations of the United States, 1917). Bu, resmî bir egemenlik tanıması değil, itiraz etmeme taahhüdüdür.
- 1946: 14 Aralık 1946’da Dışişleri Bakanı James Byrnes, Danimarka Dışişleri Bakanı Gustav Rasmussen’e, başka seçeneklerin yanında, Grönland’ın doğrudan satın alınmasını önerdi (FRUS 1947, cilt III). Associated Press’in 1991’de aktardığı ABD belgeleri rakamı 100 milyon dolar altın olarak verir; rakamın Danimarka’ya söylendiği belgelenmemiştir. Rasmussen şaşırdı ama teklifi anında reddetmedi; Danimarka 1947’de reddetti. İki ülke 27 Nisan 1951’de bir savunma anlaşması imzaladı.
- 2019: ABD Başkanı Donald Trump Grönland’ı satın alma fikrini dile getirdi. Grönland dışişleri: “İş birliğine açığız, satılık değiliz” (16 Ağustos 2019). Danimarka Başbakanı Mette Frederiksen bunu “saçma bir tartışma” diye nitelendirdi.
- 2024-26: Grönland Başbakanı Múte B. Egede: “Satılık değiliz ve asla satılık olmayacağız” (23 Aralık 2024). 22 Eylül 2026’da ABD, Danimarka ve Grönland, Danimarka Krallığı’nın egemenliğini ve toprak bütünlüğünü yeniden teyit eden bir savunma anlaşması imzaladı.
- Büyüklük: Louisiana alımı yaklaşık 2,14 milyon km², Grönland 2,17 milyon km² (yaklaşık %81’i buz; nüfus Temmuz 2026’da 56.945, Grönland İstatistik Kurumu). Kapanışta Louisiana küre üzerinde döndürülüp yeniden izdüşürülür; bu yüzden Mercator haritasının bozulmasıyla büyür.
- Bayraklar: toplar ve bölgeler dönem bayraklarıyla çizilir (1803’te 15 yıldızlı, 1867’de 37 yıldızlı, 1917 ve 1946’da 48 yıldızlı ABD bayrağı). Grönland’ın kendi bayrağı 1985 tarihlidir; daha önceki sahnelerde Grönland Danimarka bayrağıyla gösterilir. 1803 sınırları yaklaşıktır. Konuşmalar kurgusaldır; olaylar gerçektir.

Müzik: ABBA, “Money, Money, Money” (1976).'''

ETIKETLER = ', '.join([
	'greenland', 'denmark', 'united states', 'usa', 'america', 'france', 'russia', 'us virgin islands', 'danish west indies',
	'louisiana purchase', 'alaska purchase', 'greenland purchase', 'buy greenland', 'greenland not for sale', 'trump greenland',
	'history', 'countryballs', 'countryball', 'maps', 'map', 'geography', 'mercator', 'true size', 'abba money money money',
])

md = f'''# Gronland Pazarligi: YouTube yayin metni

- Video: `../Cikti/GronlandPazarligi.mp4` (1080x1920, 60 fps, 36.6 sn). Anlatim yok; video SESSIZDIR (Kural 7: sarki gomulmez).
- Kapak: `../Cikti/Kapak.png` (Kural 17, ilk tasarlanan): Gronland kendi bayragiyla, ipte sallanan $100,000,000 fiyat etiketi ve ustunde kirmizi "NOT FOR SALE" damgasi; sol altta altin kulceleriyle terleyen ABD topu, sagda kisik gozlu Gronland ve Danimarka toplari.
- Muzik: ABBA "Money, Money, Money" (1976), YouTube ses kutuphanesinden (148K Shorts). Kurgu sarkinin 0:45'ten baslayan vuruslarina oturur.

## Android emulatorunden yukleme ve muzik ekleme (Kural 7)
1. `GronlandPazarligi.mp4` emulatore `adb push` ile `/sdcard/Movies/` klasorune konur.
2. YouTube uygulamasinda + > Short > Add from Gallery, videoyu sec, Next.
3. Add sound > ara: "money money money abba" > ABBA'nin orijinal kaydi ("Money, Money, Money, ABBA", 148K Shorts; Mamma Mia surumu DEGIL) > Add.
4. Sarki adina dokun > Adjust: baslangici 0:45'e getir. Nedeni: video 0. saniye = sarkinin 0:45'i; videonun 10. saniyesi = sarkinin 0:55'i. Uygulamanin varsayilan baslangici 0:23'tur, mutlaka degistirilir.
5. Duyarak kontrol (emulator kaydi ile olculur): ilk "Money," 0,87. saniyede, ABD topunun Nuuk'un renkli evlerinin ustune firladigi ana denk gelir; "Always sunny" 10,8. saniyede Karayipler'e geciste beyaz gunes flasina denk gelir; video ikinci "It's a rich man's world"den sonra, kita 2 baslamadan biter.
6. Next, basligi yaz (asagidaki Baslik), yukle. Aciklama ve etiketler yuklemeden sonra masaustu Studio'dan girilir.
- Turkce ceviri (Kural 11): `../Cikti/GronlandPazarligiTurkceMetin.pdf`.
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
	'baslikTr': 'Amerika bir zamanlar Grönland büyüklüğünde bir toprak satın aldı',
	'altBaslikTr': 'Anlatımsız Shorts (36,6 sn): hikâyeyi kısa ekran yazıları, ülke topları (countryball), sarı fiyat çıkartmaları ve uydu haritası taşır. Müzik (ABBA, “Money, Money, Money”) videoya gömülmez; yüklemede YouTube ses kütüphanesinden eklenir ve şarkının 0:45’inden başlar.',
	'aciklamaEn': ACIKLAMA_EN,
	'aciklamaTr': ACIKLAMA_TR,
	'okumaNotu': 'Videoda seslendirme yoktur. Her satırın solundaki zaman, ekran yazısının videoda belirdiği andır (dakika:saniye). Büyük yazı Türkçe çeviri, altındaki küçük ve gri yazı ekrandaki İngilizce özgün metindir.',
	'ekran': [
		{'en': 'Thumbnail', 'tr': 'Kapak: üstte küçük etiket “1946’DAN BERİ GRÖNLAND”, büyük yazı kırmızı damga “SATILIK DEĞİL”; üstünde Grönland’a yapışmış sarı fiyat çıkartması “100.000.000 dolar / altın olarak, gizli ABD planı, 1946”. Başlıkla birlikte tek mesaj: “Amerika bir zamanlar Grönland büyüklüğünde bir toprak satın aldı” ama Grönland satılık değil; video hangi toprak olduğunu (Louisiana) ve Grönland’ın neden hep “hayır” dediğini gösterir.'},
		{'en': 'Music', 'tr': 'ABBA, “Money, Money, Money” (1976). Kural 7 gereği videoya gömülmez; yüklemede YouTube uygulamasının ses kütüphanesinden eklenir ve 0:45’ten başlatılır. Kurgu şarkının 120,8 BPM vuruşlarına kuruldu: ilk “Money, money, money” kancadaki üç fotoğraf kesimine, “in the rich man’s world” 1803 satışına, ikinci “Money, money, money” Alaska satışına, “Always sunny” Karayipler’e, uzun “Aha-ahaaa” 1946’da yığılan altına, “If I had a little money” 1947 reddine denk gelir. Video ikinci kıta başlamadan (şarkının 81,6. saniyesi) biter.'},
		{'en': 'Flags', 'tr': 'ABD topu ve haritadaki ABD dönem bayraklarıyla çizilir: 1803’te 15 yıldız ve 15 şerit, 1867’de 37 yıldız, 1917 ve 1946’da 48 yıldız, 2019’dan itibaren 50 yıldız (1912’den önceki yıldız dizilimleri resmî değildi, sadeleştirilmiş düzen kullanıldı). Fransa üç renkli bayrak ve Napolyon şapkasıyla, Rusya beyaz-mavi-kırmızı (1705’ten beri ticaret bayrağı) ile, Danimarka Dannebrog ile çizilir. Grönland’ın kendi bayrağı (Erfalasorput) 1985’te kabul edildi; 1946-47 sahnelerinde Grönland Danimarka bayrağıyla, 2019’dan itibaren kendi bayrağıyla gösterilir.'},
		{'en': 'Balance', 'tr': 'Video yalnızca savaşsız satın almaları gösterir (1848 Meksika ve 1898 Filipinler savaş antlaşmalarıdır, dahil edilmedi). 1946 teklifinde Danimarka anında “hayır” demedi; ret 1947’ye bağlanır ve tırnaklı bir “No.” kullanılmaz. 2019’da Danimarka Başbakanı’nın “saçma” sözü, 2024’te Grönland Başbakanı’nın “Satılık değiliz” sözü birebir alıntıdır; 2019’daki Grönland hükümeti açıklaması ve 2026 savunma anlaşması (egemenlik değişmedi) ekranı sade tutmak için yalnızca açıklamada verilir. Güncel siyasi yorum yapılmaz.'},
	],
}
Path('Senaryo/TurkceEkler.json').write_text(json.dumps(ek, ensure_ascii=False, indent=1), encoding='utf-8')
print('aciklama', len(ACIKLAMA_EN), 'etiket', len(ETIKETLER), 'baslik', len(BASLIK), '/', len(BASLIK.split(' #')[0]))
