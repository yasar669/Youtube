import json
from pathlib import Path
ACIKLAMA_EN = '''In May 1939, Germany and Italy signed the "Pact of Steel". By October 1943, Italy was at war with Germany.

Which moment surprised you most? Tell us in the comments.

Notes:
- Pact of Steel (Pact of Friendship and Alliance), Berlin, 22 May 1939. When Germany invaded Poland (1 Sept 1939), Italy stayed out; Mussolini had told Hitler that Italy expected war only after 1942.
- Italy declared war on France and Britain on 10 June 1940, as France was collapsing. France signed armistices on 22 and 24 June 1940.
- Italy invaded Greece on 28 October 1940, hours after Greece rejected an Italian ultimatum (remembered in Greece as "Ochi Day", "No Day"), and was pushed back into Albania. In Libya, British and Commonwealth forces took about 130,000 prisoners (Operation Compass, Dec 1940 - Feb 1941).
- Hungary (20 Nov 1940), Romania (23 Nov 1940) and Bulgaria (1 Mar 1941) joined the Axis. Bulgaria occupied parts of Yugoslavia and Greece but never declared war on the USSR.
- Vichy France (1940-44) was officially neutral but collaborated closely with Germany.
- Erwin Rommel's Afrika Korps landed in Libya in February 1941; Rommel left Africa in March 1943. Germany invaded Yugoslavia and Greece on 6 April 1941; Italy and Hungary joined the attack on Yugoslavia. Yugoslavia surrendered on 17 April and was carved up among Germany, Italy, Hungary, Bulgaria and the new Independent State of Croatia. Greece surrendered on 23 April (Crete fell at the end of May) and was split into German, Italian and Bulgarian occupation zones.
- Germany invaded the USSR on 22 June 1941 with more than three million soldiers in three army groups (towards Leningrad, Moscow and Ukraine), joined by Romania from the first day and Hungary from 27 June. German troops came within about 30 km of the Kremlin (Krasnaya Polyana, late November 1941) before the Soviet counteroffensive of 5 December. Behind the front, German occupation brought mass murder and the Holocaust.
- In 1942 the Axis held most of Europe; on 11 November Germany and Italy also occupied Vichy France. The map's furthest Eastern Front line combines the closest approach to Moscow (Dec 1941) with the advance to Stalingrad and the Caucasus (Nov 1942).
- El Alamein (Nov 1942) and Stalingrad (Feb 1943) turned the war; Axis forces in Africa surrendered in Tunisia on 13 May 1943.
- The Allies landed in Sicily on 10 July 1943; Mussolini was deposed on 25 July. Italy's armistice was announced on 8 September 1943. Germany occupied northern and central Italy, where Mussolini headed a German puppet state, and took over Italy's occupation zones in the Balkans, Greece and southern France.
- On 6 June 1944 (D-Day) the Western Allies landed in Normandy; Paris was liberated in August 1944.
- The Kingdom of Italy declared war on Germany on 13 October 1943 and fought on as a "co-belligerent" (not formally an Ally). The Italian resistance rose on 25 April 1945; German forces in Italy surrendered on 2 May, and Germany on 8 May 1945. Italy also declared war on Japan, effective 15 July 1945.
- About three months after Berlin fell (2 May 1945), the United States dropped atomic bombs on Hiroshima (6 August) and Nagasaki (9 August). Death toll estimates differ: well over 100,000 people in the two cities by the end of 1945 (lowest official estimate, 1946: at least about 105,000; Hiroshima city estimates about 140,000 for Hiroshima alone).
- The USSR declared war on Japan on 8 August and invaded Manchuria the next day. Japan announced its surrender on 15 August and signed it aboard USS Missouri on 2 September 1945. Historians still debate what weighed most in Japan's decision: some stress the atomic bombs, others the Soviet declaration of war, others both.
- Switzerland stayed neutral throughout the war (shown asleep). Turkey stayed neutral until it declared war on Germany on 23 February 1945.
- Nazi Germany is shown with its 1935-45 national flag as a historical record. Red marks Germany and the lands it occupied; its allies keep their own flags (Italy, Hungary, Romania, Bulgaria, Slovakia and the Independent State of Croatia). Vichy France is shown with the French tricolour, which it kept as its flag, until Germany and Italy occupied it in November 1942. In 1945 Japan, the last Axis power, is shown with the Rising Sun war flag of its army (its national flag was the Hinomaru); Korea, annexed by Japan in 1910, is in the red of that flag. The mushroom clouds are stylized. Borders are approximate; the 1940 demarcation line in France, the occupation zones in Greece and southern France and the November 1942 Eastern Front are drawn approximately.

Music: "Shadows" by Pastel Ghost.

Map data and imagery
Historical borders: OpenHistoricalMap (CC0). Natural Earth (public domain).
Satellite: NASA Blue Marble via NASA GIBS (public domain).
Photo: Hiroshima, 1945, from the roof of the Red Cross Hospital. U.S. Strategic Bombing Survey (public domain).'''

ACIKLAMA_TR = '''Mayıs 1939’da Almanya ve İtalya “Çelik Pakt”ı imzaladı. Ekim 1943’te İtalya, Almanya ile savaştaydı.

Sizi en çok hangi an şaşırttı? Yorumlarda yazın.

Notlar:
- Çelik Pakt (Dostluk ve İttifak Paktı), Berlin, 22 Mayıs 1939. Almanya Polonya’yı işgal ettiğinde (1 Eylül 1939) İtalya savaşa girmedi; Mussolini Hitler’e İtalya’nın savaşı ancak 1942’den sonrası için beklediğini bildirmişti.
- İtalya 10 Haziran 1940’ta, Fransa çökerken Fransa ve Britanya’ya savaş ilan etti. Fransa 22 ve 24 Haziran 1940’ta ateşkes imzaladı.
- İtalya 28 Ekim 1940’ta, Yunanistan’ın İtalyan ültimatomunu reddetmesinden birkaç saat sonra Yunanistan’a saldırdı (bu gün Yunanistan’da “OXI Günü”, yani “Hayır Günü” olarak anılır) ve Arnavutluk’a geri püskürtüldü. Libya’da İngiliz ve Commonwealth kuvvetleri yaklaşık 130.000 esir aldı (Compass Harekâtı, Aralık 1940 - Şubat 1941).
- Macaristan (20 Kasım 1940), Romanya (23 Kasım 1940) ve Bulgaristan (1 Mart 1941) Mihver’e katıldı. Bulgaristan Yugoslavya ve Yunanistan’ın bazı bölgelerini işgal etti ama Sovyetler Birliği’ne hiç savaş ilan etmedi.
- Vichy Fransası (1940-44) resmen tarafsızdı ama Almanya ile yakın iş birliği yaptı.
- Erwin Rommel’in Afrika Korps’u Şubat 1941’de Libya’ya çıktı; Rommel Mart 1943’te Afrika’dan ayrıldı. Almanya 6 Nisan 1941’de Yugoslavya ile Yunanistan’ı işgal etti; Yugoslavya’ya saldırıya İtalya ve Macaristan da katıldı. Yugoslavya 17 Nisan’da teslim oldu ve Almanya, İtalya, Macaristan, Bulgaristan ile yeni kurulan Hırvatistan Bağımsız Devleti arasında bölüşüldü. Yunanistan 23 Nisan’da teslim oldu (Girit Mayıs sonunda düştü) ve Alman, İtalyan ve Bulgar işgal bölgelerine ayrıldı.
- Almanya 22 Haziran 1941’de üç ordu grubu ve 3 milyonu aşkın askerle (Leningrad, Moskova ve Ukrayna yönünde) Sovyetler Birliği’ne saldırdı; Romanya ilk günden, Macaristan 27 Haziran’dan itibaren savaşa katıldı. Alman birlikleri Kasım 1941 sonunda Kremlin’e yaklaşık 30 km mesafeye (Krasnaya Polyana) kadar geldi; Sovyet karşı taarruzu 5 Aralık’ta başladı. Cephenin gerisinde Alman işgali toplu katliamlar ve Holokost getirdi.
- 1942’de Mihver Avrupa’nın büyük bölümünü elinde tutuyordu; 11 Kasım’da Almanya ve İtalya Vichy Fransası’nı da işgal etti. Haritadaki en ileri Doğu Cephesi hattı, Moskova’ya en çok yaklaşılan anı (Aralık 1941) Stalingrad ve Kafkasya ilerleyişiyle (Kasım 1942) birleştirir.
- El Alamein (Kasım 1942) ve Stalingrad (Şubat 1943) savaşın yönünü değiştirdi; Afrika’daki Mihver kuvvetleri 13 Mayıs 1943’te Tunus’ta teslim oldu.
- Müttefikler 10 Temmuz 1943’te Sicilya’ya çıktı; Mussolini 25 Temmuz’da görevden alındı. İtalya’nın ateşkesi 8 Eylül 1943’te ilan edildi. Almanya kuzey ve orta İtalya’yı işgal etti (Mussolini orada Almanya’nın kukla devletinin başına geçti) ve İtalya’nın Balkanlar, Yunanistan ve güney Fransa’daki işgal bölgelerini devraldı.
- 6 Haziran 1944’te (D-Day) Batılı Müttefikler Normandiya’ya çıktı; Paris Ağustos 1944’te kurtarıldı.
- İtalya Krallığı 13 Ekim 1943’te Almanya’ya savaş ilan etti ve “ortak savaşan” (resmen müttefik değil) olarak savaştı. İtalyan direnişi 25 Nisan 1945’te ayaklandı; İtalya’daki Alman kuvvetleri 2 Mayıs’ta, Almanya 8 Mayıs 1945’te teslim oldu. İtalya, 15 Temmuz 1945’ten itibaren Japonya ile de savaş hâline girdi.
- Berlin’in düşüşünden (2 Mayıs 1945) yaklaşık üç ay sonra ABD, Hiroşima’ya (6 Ağustos) ve Nagasaki’ye (9 Ağustos) atom bombası attı. Ölü sayısı tahminleri farklıdır: 1945 sonuna kadar iki şehirde 100.000’i rahatlıkla aşan sayıda insan öldü (en düşük resmî tahmin, 1946: en az yaklaşık 105.000; Hiroşima şehrinin tahmini yalnızca Hiroşima için yaklaşık 140.000).
- SSCB 8 Ağustos’ta Japonya’ya savaş ilan etti ve ertesi gün Mançurya’ya girdi. Japonya teslimini 15 Ağustos’ta duyurdu ve 2 Eylül 1945’te USS Missouri’de imzaladı. Japonya’nın kararında neyin daha ağır bastığı tarihçiler arasında hâlâ tartışmalıdır: bazıları atom bombalarını, bazıları Sovyet savaş ilanını, bazıları ikisini birlikte öne çıkarır.
- İsviçre savaş boyunca tarafsız kaldı (uyuyan top). Türkiye 23 Şubat 1945’te Almanya’ya savaş ilan edene kadar tarafsızdı.
- Nazi Almanyası, tarihî kayıt olarak 1935-45 ulusal bayrağıyla gösterilmiştir. Kırmızı, Almanya’yı ve işgal ettiği toprakları gösterir; müttefikleri kendi bayraklarıyla durur (İtalya, Macaristan, Romanya, Bulgaristan, Slovakya ve Hırvatistan Bağımsız Devleti). Vichy Fransası, bayrak olarak koruduğu Fransız üç rengiyle gösterilir; Kasım 1942’de Almanya ve İtalya tarafından işgal edilir. 1945’te Mihver’in son üyesi Japonya, ordusunun Yükselen Güneş savaş bayrağıyla gösterilir (ulusal bayrağı Hinomaru’ydu); 1910’da Japonya’ya ilhak edilen Kore bu bayrağın kırmızısıyladır. Mantar bulutları stilizedir. Sınırlar yaklaşıktır; Fransa’daki 1940 terhis hattı, Yunanistan ve güney Fransa’daki işgal bölgeleri ve Kasım 1942 Doğu Cephesi yaklaşık çizilmiştir.

Müzik: Pastel Ghost, “Shadows”.

Harita verisi ve görüntüler
Tarihi sınırlar: OpenHistoricalMap (CC0). Natural Earth (kamu malı).
Uydu: NASA Blue Marble, NASA GIBS üzerinden (kamu malı).
Fotoğraf: Hiroşima, 1945, Kızılhaç Hastanesi’nin çatısından. ABD Stratejik Bombalama Araştırması (kamu malı).'''

ETIKETLER = 'history, countryballs, countryball, ww2, world war 2, world war ii, italy, germany, kingdom of italy, pact of steel, axis powers, operation barbarossa, d-day, hiroshima, nagasaki, atomic bomb, rommel, ochi day, map animation, poland, france, vichy france, united kingdom, soviet union, ussr, greece, yugoslavia, hungary, romania, bulgaria, croatia, slovakia, albania, libya, switzerland, turkey, türkiye, usa, japan, korea'
BASLIK = 'How the Axis Rose and Fell in World War II #history #countryballs #ww2'
assert len(ACIKLAMA_EN) <= 5000 and len(ETIKETLER) <= 500 and len(BASLIK) <= 100
md = f'''# Ikinci Dunya Savasi (Almanya ve Italya): YouTube yayin metni (Shorts)

- Video: `../Cikti/IkinciDunyaSavasi.mp4` (1080x1920, 60 fps, 39.3 sn). Anlatim yok; ses muzik ve tek sentez patlama efekti (6 Agustos 1945), videoya gomulu (kanal sahibinin secimi, 2026-11-24).
- Kapak: `../Cikti/Kapak.png` (Kural 17, ilk tasarlanan): kopan celik zincir, "BEST FRIENDS… UNTIL 1943".
- Muzik: Pastel Ghost "Shadows" (slowed), 0:00'dan, videoya gomulu (-14 LUFS). Yuklerken uygulamada ayrica ses EKLENMEZ. Content ID hak talebi gelebilir.
- Turkce ceviri (Kural 11): `../Cikti/IkinciDunyaSavasiTurkceMetin.pdf`.
- Ucuncu surum (2026-11-24, kanal sahibinin istekleri): Almanya 1935-1945 ulusal bayragiyla (gamali hac); Yugoslavya ve Yunanistan'in bolusulmesi, Romanya, Macaristan ve Bulgaristan toplari, Vichy Mihver renginde, Mihver'in tek renkte birlesmesi, Rommel topu, uyuyan Turkiye ve Isvicre, Moskova kapisina kadar en ileri Dogu Cephesi hatti, D-Day. Sure degismedi (39.3 sn).
- Dorduncu surum (2026-11-24, kanal sahibinin istegi): Almanya'nin tesliminden sonra 6 Agustos 1945 "gumm"u (sentez patlama sesi, muzik kisilir), irkilen toplar, Japonya (Japon ordusunun Yukselen Gunes bayragiyla), Hiroshima ve Nagasaki'nin stilize mantar bulutlari, Hiroshima harabelerinin kamu mali fotografi (ABD Stratejik Bombalama Arastirmasi, 1945), Japonya'nin teslimi. Sure degismedi (39.3 sn); Sicilya ve Italya'nin teslimi birer vurus kisaltildi.
- Besinci surum (2026-11-24, kanal sahibinin istekleri): Mihver muttefikleri yeniden kendi bayraklariyla (ucuncu surumdeki tek renk Mihver dalgasi ve AXIS gostergesi kaldirildi; Vichy Fransiz uc rengiyle, Kasim 1942'de Alman ve Italyan isgali; Kore Japon bayraginin kirmizisiyla), tek ve guclu patlama sesi (yeniden tasarlandi; Nagasaki sessiz), 20. saniyedeki kamera sicramasi duzeltildi. Sure degismedi (39.3 sn).
- Altinci surum (2026-11-24, kanal sahibinin istegi): 8-10. saniyelerdeki durgunluk giderildi; Yunanistan sahnesinde vuruslara oturan karsilasma (Italya'nin "Easy."si, Yunanistan topunun tepinmesi ve "NO." balonu: 28 Ekim 1940 ultimatomunun reddi, OXI Gunu; Italya'nin irkilmesi) ve yavas kamera yakinlasmasi. Sure degismedi (39.3 sn).
- Yedinci surum (2026-11-24, kanal sahibinin istegi): 17-20. saniyelerdeki durgunluk giderildi; dususe kadar biriken gerilim: Macaristan ve Romanya toplari sinira yurur, saldiri planinin kesik cizgili oklari (Leningrad, Moskova, guney) vurus vurus cizilir, basligin altinda "3,000,000+ GERMAN SOLDIERS" sayaci yukselir, Almanya topu sicramadan once geri cekilir, Sovyet topu terler, kamera yavasca yaklasir. Sure degismedi (39.3 sn).
- BASLIK DEGISTI (2026-11-24, kanal sahibinin istegi: "daha genel, 2. Dunya Savasi konseptli"): eski baslik "How Italy Ended WW2 at War With Germany"; yeni baslik Studio'da kaydedildi ve yenilemeden sonra dogrulandi.
- YAYINLANDI: 2026-11-24 aksam (kanal sahibinin onayiyla hemen, herkese acik): https://youtube.com/shorts/zfFBxqCMQMM . Studio ayarlari: cocuklara ozel degil, ucretli tanitim yok, yapay zeka sorusu Hayir, kategori Egitim, 40 etiket. Telif: Pastel Ghost "Shadows (slowed down)" ses hak talebi; video erisimi ve kanal etkilenmedi (ihtar degil). Topluluk Kurallari: sorun yok.
- Baslik (Kural 15, hashtag'ler haric {len(BASLIK.split(' #')[0])} karakter, iki nokta yok). Aciklama {len(ACIKLAMA_EN)} / 5000 karakter; etiketler {len(ETIKETLER)} / 500 karakter.

## Baslik
{BASLIK}

## Aciklama
{ACIKLAMA_EN}

## Etiketler
{ETIKETLER}
'''
Path('Yayin/YouTube.md').write_text(md, encoding='utf-8')
ek = json.loads(Path('Senaryo/TurkceEkler.json').read_text(encoding='utf-8'))
ek['aciklamaEn'] = ACIKLAMA_EN
ek['aciklamaTr'] = ACIKLAMA_TR
ek['altBaslikTr'] = 'Anlatımsız Shorts: hikâyeyi ekran yazıları, ülke topları (countryball), konuşma balonları ve uydu haritası taşır; müzik (Pastel Ghost, “Shadows”) videoya gömülüdür. Çelik Pakt, iki topu birbirine bağlayan bir çelik zincirle gösterilir; zincir 1943’te kopar. Almanya 1935-1945 ulusal bayrağıyla, Mihver müttefikleri kendi bayraklarıyla çizilir; Ağustos 1945’te Hiroşima ve Nagasaki’ye atılan atom bombaları ve Japonya’nın teslimi de gösterilir (beşinci sürüm).'
for e in ek['ekran']:
    if e['en'] == 'Flags':
        e['tr'] = 'Almanya, kanal sahibinin kararıyla 1935-1945 resmî ulusal bayrağıyla (kırmızı zemin, beyaz daire, 45 derece dönük siyah gamalı haç; 1936 yönetmeliğindeki oranlar) gösterilir; topun üstündeki miğfer sembolsüz Alman çelik miğferidir (M1935). Kırmızı yalnızca Almanya’yı ve işgal ettiği bölgeleri gösterir; İtalyan bölgeleri kalkansız İtalyan üç rengiyle, Mihver müttefikleri (Macaristan, Romanya, Bulgaristan, Slovakya, Hırvatistan Bağımsız Devleti) savaş boyunca kendi bayraklarıyla gösterilir (beşinci sürümde kanal sahibinin isteğiyle üçüncü sürümdeki tek renk Mihver gösterimi kaldırıldı); NDH bayrağındaki Ustaşa “U” harfi çizilmez. İtalya Krallığı bayrağı yeşil-beyaz-kırmızı ve ortada taçsız Savoy kalkanıdır. Vichy Fransası, rejimin de kullandığı Fransız üç rengiyle görünür; Kasım 1942’de Almanya ve İtalya tarafından işgal edilir, Korsika 4 Ekim 1943’te kurtulur. 1945’te Yugoslavya, Demokratik Federal Yugoslavya’nın kızıl yıldızlı bayrağıyla geri gelir. Japonya, kanal sahibinin isteğiyle Japon ordusunun Yükselen Güneş savaş bayrağıyla (1870-1945) çizilir; dönemin ulusal bayrağı Hinomaru’ydu. 1910-1945 arasında Japonya’ya ilhak edilen Kore, bu bayrağın kırmızısıyla gösterilir.'
    if e['en'] == 'Music':
        e['tr'] = 'Pastel Ghost, “Shadows” (yavaşlatılmış sürüm), 0:00’dan; videoya gömülüdür (kanal sahibinin seçimi). Kurgu şarkının 94,9 BPM vuruşlarına göre kuruldu: 10,2. saniyede hi-hat girerken İtalya Yunanistan’da geri itilir, 20,33. saniyedeki büyük düşüşte Almanya Sovyetler Birliği’ne saldırır, 29,19’da zincir kopar. 33,62. saniyede (6 Ağustos 1945 kartı) tek ve güçlü bir patlama sesi gelir; ses sıfırdan sentezlenmiştir (lisans sorunu yok). Müzik patlamadan hemen önce kısılır, patlama boyunca kısık kalır ve 36,78. saniyede kapanış özetiyle geri gelir; Nagasaki (35,04) sessizdir. Bunun için İtalya’nın teslimi ve Sicilya sahneleri birer vuruş kısaltıldı.'
    if e['en'] == 'Balance':
        e['tr'] = 'Mihver’in en geniş anında (Kasım 1942) “Cephenin gerisinde: işgal ve soykırım” satırı görünür; harita genişlemeyi kutlamaz, Almanya fetihlerden sonra mutlu gösterilmez. Gamalı haç yalnızca tarihî bayrak olarak, tarihli olay kartları, soykırım satırı ve yenilgiyle birlikte yer alır (YouTube’un eğitim ve belgesel bağlamı şartı videonun kendi içinde karşılanır). Taraf değiştirme sahnesinde kuzeydeki Mussolini kukla devleti etiketlenir ve 1945’te “KURTULDU · NİSAN 1945” gösterilir: Almanya’ya karşı savaşan, İtalya Krallığı’dır.'
Path('Senaryo/TurkceEkler.json').write_text(json.dumps(ek, ensure_ascii=False, indent=1), encoding='utf-8')
print('aciklama', len(ACIKLAMA_EN), 'etiket', len(ETIKETLER), 'baslik', len(BASLIK.split(' #')[0]))
