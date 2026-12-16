# Moskova Kapisi: YouTube yayin metni (baslik, aciklama, etiketler) ve Turkce ekleri (Kural 11, Kural 15).
# Olgular: ../Arastirma/Kaynaklar.md; gorsel lisanslari: ../Arastirma/GorselLisanslar.md.
# Kullanim (video klasorunden): python3 Yayin/YayinMetni.py  -> Yayin/YouTube.md ve Senaryo/TurkceEkler.json
import json
from pathlib import Path

BASLIK = 'Did Winter Really Save Moscow Every Time? #history #countryballs'

ACIKLAMA_EN = '''Everyone says winter saves Moscow. Napoleon and Hitler both came for it. But in January 1238, an army arrived in the dead of winter and burned it.

Which one surprised you most? Tell us in the comments.

Notes:
- 1237-38: Batu Khan, a grandson of Genghis Khan, led a deliberate winter campaign against the north-eastern Rus' principalities; a contemporary letter (Friar Julian, 1238) says the Mongols waited for the ground, rivers and marshes to freeze. Ryazan fell in December 1237; Moscow, then a small wooden town, was taken and burned in January 1238 (exact day unknown, about 15-20 January); Vladimir fell on 7 February 1238. It was not the only winter capture: the Golden Horde took Moscow again in the winter of 1293-94.
- 1610-12: Polish-Lithuanian troops entered Moscow on 20/21 September 1610 with the agreement of the boyars, who had elected Prince Wladyslaw as tsar, and held the Kremlin until the garrison surrendered in November 1612.
- 1812: Napoleon's Grande Armee crossed the Niemen on 24 June 1812, entered Moscow on 14 September and left on 19 October. Moscow burned from 14 to 18 September; who started the fire is still debated. The first snow fell in early November. The army figures shown are Charles Joseph Minard's 1869 estimates (about 422,000 at the Niemen, 100,000 in Moscow, 10,000 back at the Niemen). Most of the losses came before the first snow: disease, heat, desertion, supply problems, battles and garrisons left behind.
- 1941: Germany invaded the USSR on 22 June 1941 with more than three million soldiers. In late November German troops reached Krasnaya Polyana, about 30 km from the Kremlin; the Soviet counteroffensive began on 5-6 December. Historians point to several causes, not winter alone: autumn mud, supply breakdown, exhaustion, the cold and fresh Soviet reserves.
- "General Winter" (or "General Frost") is an old nickname; the British cartoon "General Frost Shaving Little Boney" appeared in December 1812.
- The Polish-Lithuanian Commonwealth had no official national flag; its ball uses a simplified period symbol (red-white-red with the White Eagle). Nazi Germany is shown with its 1935-45 national flag as a historical record. The Russian flag and the opening outline of Russia (today's internationally recognised borders) are used for orientation; they are not the historical flags or borders of each era. Routes, the 1941 front line and the occupied area are approximate.

Music: "Moskau" by Dschinghis Khan (1979).

Map data and imagery
Satellite: NASA Blue Marble via NASA GIBS (public domain). Sentinel-2 cloudless 2016 by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016), CC BY 4.0.
Rivers, coastlines and the outline of Russia: Natural Earth (public domain). Army figures: C. J. Minard, 1869 (public domain).
Photo: "Moscow Kremlin in February 2009" by Mikhail Fomichev / RIA Novosti (via mos.ru), CC BY 4.0, https://creativecommons.org/licenses/by/4.0/, cropped.'''

ACIKLAMA_TR = '''Herkes kışın Moskova’yı kurtardığını söyler. Napolyon da Hitler de Moskova’ya geldi. Ama Ocak 1238’de bir ordu karakışın ortasında geldi ve şehri yaktı.

Sizi en çok hangisi şaşırttı? Yorumlarda yazın.

Notlar:
- 1237-38: Cengiz Han’ın torunu Batu Han, kuzeydoğu Rus prensliklerine karşı bilinçli bir kış seferi yürüttü; 1238 tarihli çağdaş bir mektup (Keşiş Julian), Moğolların toprak, nehir ve bataklıklar donana kadar beklediğini yazar. Ryazan Aralık 1237’de düştü; o dönemde küçük ahşap bir kasaba olan Moskova Ocak 1238’de alınıp yakıldı (kesin gün bilinmiyor, yaklaşık 15-20 Ocak); Vladimir 7 Şubat 1238’de düştü. Kışın tek alınış bu değildir: Altın Orda Moskova’yı 1293-94 kışında yeniden aldı.
- 1610-12: Polonya-Litvanya birlikleri, Prens Wladyslaw’ı çar seçmiş olan boyarların rızasıyla 20/21 Eylül 1610’da Moskova’ya girdi ve garnizon Kasım 1612’deki teslimine kadar Kremlin’i tuttu.
- 1812: Napolyon’un Büyük Ordusu 24 Haziran 1812’de Neman’ı geçti, 14 Eylül’de Moskova’ya girdi ve 19 Ekim’de ayrıldı. Moskova 14-18 Eylül arasında yandı; yangını kimin çıkardığı hâlâ tartışmalıdır. İlk kar Kasım başında düştü. Gösterilen ordu sayıları Charles Joseph Minard’ın 1869 tarihli tahminleridir (Neman’da yaklaşık 422.000, Moskova’da 100.000, Neman’a dönüşte 10.000). Kayıpların çoğu ilk kardan önce verildi: hastalık, sıcak, firar, ikmal sorunları, savaşlar ve yolda bırakılan garnizonlar.
- 1941: Almanya 22 Haziran 1941’de üç milyondan fazla askerle Sovyetler Birliği’ni işgal etti. Kasım sonunda Alman birlikleri Kremlin’e yaklaşık 30 km uzaklıktaki Krasnaya Polyana’ya ulaştı; Sovyet karşı taarruzu 5-6 Aralık’ta başladı. Tarihçiler yalnızca kışı değil birkaç nedeni öne çıkarır: sonbahar çamuru, ikmalin çökmesi, yorgunluk, soğuk ve taze Sovyet yedekleri.
- “General Kış” (ya da “General Ayaz”) eski bir lakaptır; İngiliz karikatürü “General Frost Shaving Little Boney” Aralık 1812’de yayımlandı.
- Polonya-Litvanya Birliği’nin resmî ulusal bayrağı yoktu; topu sadeleştirilmiş bir dönem simgesiyle çizildi (kırmızı-beyaz-kırmızı ve Beyaz Kartal). Nazi Almanyası, tarihî kayıt olarak 1935-45 ulusal bayrağıyla gösterilir. Rusya bayrağı ve açılıştaki Rusya ana hatları (bugünkü, uluslararası alanda tanınan sınırlar) yön bulmak için kullanılır; her dönemin tarihî bayrağı veya sınırı değildir. Rotalar, 1941 cephe hattı ve işgal alanı yaklaşıktır.

Müzik: Dschinghis Khan, “Moskau” (1979).

Harita verileri ve görseller
Uydu: NASA Blue Marble, NASA GIBS üzerinden (kamu malı). Sentinel-2 cloudless 2016, EOX IT Services GmbH (değiştirilmiş Copernicus Sentinel 2016 verisi içerir), CC BY 4.0.
Nehirler, kıyılar ve Rusya’nın ana hatları: Natural Earth (kamu malı). Ordu sayıları: C. J. Minard, 1869 (kamu malı).
Fotoğraf: “Moscow Kremlin in February 2009”, Mikhail Fomichev / RIA Novosti (mos.ru üzerinden), CC BY 4.0, kırpılmıştır.'''

ETIKETLER = ', '.join([
	'moscow', 'general winter', 'napoleon', 'hitler', 'mongols', 'batu khan', 'genghis khan', 'countryballs', 'countryball',
	'history', 'history shorts', 'map animation', '1238', '1610', '1812', '1941', 'battle of moscow', 'operation barbarossa',
	'french invasion of russia', 'mongol invasion of rus', 'polish-lithuanian commonwealth', 'kremlin', 'russia', 'ussr', 'france', 'germany', 'poland', 'lithuania', 'mongolia',
	'moskau', 'dschinghis khan', 'minard', 'winter', 'polandball',
])

md = f'''# Moskova Kapisi: YouTube yayin metni (Shorts)

YAYINDA: 2026-11-26 ~23:10, https://youtube.com/shorts/yYPGcYx_GdE (muzik gomulu surum, herkese acik, kapak yuklendi, dil Ingilizce, cocuklara ozel degil, YZ sorusu Hayir).

- Video: `../Cikti/MoskovaKapisi.mp4` (1080x1920, 60 fps, 34.9 sn; kanal sahibinin istegi 30-35 sn). Anlatim yok; ses yalnizca muzik, videoya gomulu.
- Kapak: `../Cikti/Kapak.png` (Kural 17, ilk tasarlanan): karla kapli Kremlin, madalyali General Kis ve yaninda Rusya topu (kanal sahibinin istegi), buz kalibinda Napolyon ve 1941 Almanya toplari, karin icinden gelen Mogol topu; "NOT IN 1238".
- Muzik: Dschinghis Khan "Moskau" (1979). Kurgu sarkinin 0:00'dan baslayan vuruslarina oturur. Iki surum var:
  - `../Cikti/MoskovaKapisi.mp4`: muzik gomulu (Starparade kaydi, -14 LUFS).
  - `../Cikti/MoskovaKapisiSessiz.mp4`: sessiz; kanal sahibinin istegiyle (2026-11-26) muzik telefondaki YouTube uygulamasindan eklenir (asagidaki adimlar). Masaustu Studio lisansli sarki ekleyemez.

## Telefondan yukleme ve muzik ekleme (sessiz surum)
1. `MoskovaKapisiSessiz.mp4` dosyasini telefona gonder (AirDrop).
2. YouTube uygulamasinda alttaki + dugmesine dokun, Short'u sec, sol alttaki galeri simgesinden videoyu sec. Kirpma ekraninda videonun tamamini (34,9 sn) birak, Ileri'ye dokun.
3. Duzenleyicide muzik notasi simgesine (Ses ekle) dokun, "Moskau Dschinghis Khan" ara, 1979 orijinal kaydi sec.
4. Sarkinin baslangicini en basa (0:00) getir. Nedeni: kurgu sarkinin ilk vurusundan itibaren kuruldu; videonun 0. saniyesi = sarkinin 0:00'i, videonun 30. saniyesi = sarkinin 0:30'u. Uygulama sarkinin ortasindan bir yer secerse dalga cizgisini sona kadar saga cekip 0:00'a getir.
5. Duyarak kontrol et: 30,1. saniyede sarkinin ilk "Moskau!" bagirisi, mavi Mogol topunun flasla ekrana girdigi ana denk gelmeli. Erken ya da gec gelirse sarkinin baslangicini o kadar kaydir. Video, "fremd und geheimnisvoll" sozunden hemen sonra biter.
6. Ileri'ye dokun, basligi yaz (asagidaki Baslik), Short'u yukle. Aciklama ve etiketler uzun oldugu icin yuklemeden sonra Studio'dan masaustunde girilebilir.
- Turkce ceviri (Kural 11): `../Cikti/MoskovaKapisiTurkceMetin.pdf`.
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
	'baslikTr': 'Kış Moskova’yı gerçekten her seferinde kurtardı mı?',
	'altBaslikTr': 'Anlatımsız Shorts (34,9 sn): hikâyeyi ekran yazıları, ülke topları (countryball), konuşma balonları ve uydu haritası taşır; müzik (Dschinghis Khan, “Moskau”) videoya gömülüdür ve 0:00’dan kesilmeden çalar. “General Kış” bir karakterdir ve her seferinde başarıyı üstlenir; video bu efsaneyi tarihî verilerle sınar.',
	'aciklamaEn': ACIKLAMA_EN,
	'aciklamaTr': ACIKLAMA_TR,
	'okumaNotu': 'Videoda seslendirme yoktur. Her satırın solundaki zaman, ekran yazısının videoda belirdiği andır (dakika:saniye). Büyük yazı Türkçe çeviri, altındaki küçük ve gri yazı ekrandaki İngilizce özgün metindir.',
	'ekran': [
		{'en': 'Thumbnail', 'tr': 'Kapak: üstte küçük etiket “RUSYA’NIN GENERAL KIŞI”, büyük yazı “1238’DE DEĞİL”. Başlıkla birlikte tek mesaj: “Kış Moskova’yı gerçekten her seferinde kurtardı mı?” sorusuna kapak “1238’de değil” diye cevap verir; video bu yılda ne olduğunu gösterir. General Kış’ın yanında Rusya topu durur: kar taneli top tek başına başka bir ülke sanılmasın.'},
		{'en': 'Music', 'tr': 'Dschinghis Khan, “Moskau” (1979), kanal sahibinin verdiği Starparade kaydı; 0:00’dan kesilmeden çalar. Kurgu şarkının 131,4 BPM vuruşlarına göre kuruldu: ilk 30 saniyelik enstrümantal girişin ilk yarısında Moğollar, Polonya-Litvanya ve Napolyon, daha dolu ikinci yarısının başında (14,85. saniye) Hitler’in ordusu gelir; şarkının ilk “Moskau!” nidasında (30,14. saniye) Moğol topu geri döner. Video, “geheimnisvoll” sözünden sonraki nefes boşluğunda (34,94. saniye) biter.'},
		{'en': 'Flags', 'tr': 'Moğol İmparatorluğu’nun ulusal bayrağı yoktu; topu kanalın Moğol amblemiyle (alev, güneş, hilal) çizilir. Polonya-Litvanya Birliği’nin de resmî bayrağı yoktu; topu kırmızı-beyaz-kırmızı ve kalkanda Beyaz Kartal ile çizilir (modern Polonya bayrağı 1919 tarihlidir, kullanılmadı). Napolyon dönemi Fransası üç renkli bayrakla ve iki köşeli şapkayla; 1941 Almanyası, kanal sahibinin 24 Kasım 2026 kararıyla 1935-1945 ulusal bayrağıyla (gamalı haç) ve sembolsüz çelik miğferle; Sovyetler Birliği 1936 bayrağıyla çizilir. Bugünkü Rusya bayrağı (beyaz-mavi-kırmızı) izleyicinin Rusya’yı tanıması için kullanılır: Rusya topu her sahnede General Kış’ın yanında durur ve haritanın Rusya olduğu girişteki geniş planla gösterilir (bugünkü, uluslararası alanda tanınan sınırlar; tarihî sınır değildir). Bayrak 1238 ve 1610’da henüz yoktu, 1812’de ticaret bayrağıydı.'},
		{'en': 'Balance', 'tr': 'General Kış’ın övünmesi bir şakadır; video bunu verilerle dengeler: 1812’de ordu sayacı kayıpların çoğunun ilk kardan önce verildiğini gösterir, 1941’de “Yalnızca soğuk değil” satırı ve Sovyet topunun bakışı durmanın tek nedeninin kış olmadığını hatırlatır. Kapanış “Moskova’yı kışın alan tek ordu” demez; Altın Orda 1293-94 kışında şehri yeniden aldı (açıklamada yazılıdır). Savaş ve yangın kansız, stilize gösterilir.'},
	],
}
Path('Senaryo/TurkceEkler.json').write_text(json.dumps(ek, ensure_ascii=False, indent=1), encoding='utf-8')
print('aciklama', len(ACIKLAMA_EN), 'etiket', len(ETIKETLER), 'baslik', len(BASLIK), '/', len(BASLIK.split(' #')[0]))
