// Ortak tarihi bayrak kutuphanesi (Kural 9). Bayraklar bolge dolgusu icin iki parcaya ayrilir:
//   zemin: seritler, duz renk veya resim (resim orantili yerlesir, odak noktasi bolgenin en genis ic noktasina oturur)
//   amblem: arma, kartal, kanton gibi orantisi bozulmamasi gereken parca; bolgenin en genis ic noktasina yerlesir
// Resimler Public/Ortak/Bayrak altindadir; kaynak ve lisanslari ayni klasordeki Lisanslar.json dosyasindadir.
// Duz renkli tanimlar (bayragi olmayan donemler) tasarim rengidir, tarihi bir bayrak iddiasi tasimaz.

export type BayrakZemini =
	| {tur: 'yatay'; renkler: string[]}
	| {tur: 'dikey'; renkler: string[]}
	| {tur: 'duz'; renk: string}
	// doku: dikissiz dosenebilir desen (BayrakDolgu'ya cerceve verildiginde bolgeyi kaplayacak kadar dosenir)
	// dokuGenislik: bir doku karosunun cerceve genisligine orani (desen olcegi)
	// yerlesim 'sigdir': bayrak bolgenin ana parcasinin kutusuna tam sigar (her parcada butun bayrak okunur), kalan alan
	// renk ile dolar; sigdirOlcek bayragin ana kutuya orani; sigdirMerkez bayragin ortasi: ana kutunun ortasi (varsayilan) ya
	// da bolgenin en genis ic noktasi (L bicimli parcalarda kutu ortasi denize dusebilir). Varsayilan 'kapla': odak bolge
	// merkezine oturur, kutu kaplanir.
	| {tur: 'resim'; dosya: string; oran: number; odak: [number, number]; renk?: string; doku?: boolean; dokuGenislik?: number; yerlesim?: 'kapla' | 'sigdir'; sigdirOlcek?: number; sigdirMerkez?: 'kutu' | 'merkez'};

export type BayrakAmblemi = {
	dosya: string;
	oran: number; // genislik / yukseklik
	boyut: number; // amblem yuksekligi = bolgenin ic yaricapi * 2 * boyut
	enAz?: number; // piksel
	enCok?: number; // piksel
};

export type BayrakTanimi = {ad: string; zemin: BayrakZemini; amblem?: BayrakAmblemi};

const DOSYA = 'Ortak/Bayrak/';

// Renkler: Almanya federal bayragi (siyah, kirmizi, altin) ve imparatorluk renkleri (siyah, beyaz, kirmizi)
const SIYAH = '#000000';
const KIRMIZI = '#DD0000';
const ALTIN = '#FFCE00';
const BEYAZ = '#FFFFFF';

const abdSeritleri = Array.from({length: 13}, (_, i) => (i % 2 === 0 ? '#BF0A30' : BEYAZ));

export const BAYRAKLAR = {
	// Siyah-kirmizi-altin: Weimar Cumhuriyeti (1919-1933), Bati Almanya (1949) ve 1990 sonrasi Almanya; Dogu Almanya 1959'a kadar armasiz
	almanya: {ad: 'Germany', zemin: {tur: 'yatay', renkler: [SIYAH, KIRMIZI, ALTIN]}},
	// Dogu Almanya 1959-1990: ayni seritler ve ortada devlet armasi
	doguAlmanya1959: {
		ad: 'German Democratic Republic (1959-1990)',
		zemin: {tur: 'yatay', renkler: [SIYAH, KIRMIZI, ALTIN]},
		amblem: {dosya: DOSYA + 'DdrArmasi1955.png', oran: 1280 / 1308, boyut: 0.82, enAz: 70, enCok: 260},
	},
	// Siyah-beyaz-kirmizi: Kuzey Alman Konfederasyonu (1867) ve Alman Imparatorlugu (1871-1918)
	imparatorluk: {ad: 'German Empire', zemin: {tur: 'yatay', renkler: [SIYAH, BEYAZ, KIRMIZI]}},
	saar1947: {ad: 'Saar Protectorate (1947-1956)', zemin: {tur: 'resim', dosya: DOSYA + 'SaarBayragi1947.png', oran: 1.5, odak: [0.4, 0.5]}},
	abd1912: {
		ad: 'United States (48 stars, 1912-1959)',
		zemin: {tur: 'yatay', renkler: abdSeritleri},
		amblem: {dosya: DOSYA + 'AbdKanton1912.png', oran: 512 / 362, boyut: 1.15, enAz: 60, enCok: 260},
	},
	birlesikKrallik: {ad: 'United Kingdom', zemin: {tur: 'resim', dosya: DOSYA + 'BirlesikKrallikBayragi.png', oran: 2, odak: [0.5, 0.5]}},
	fransa: {ad: 'France', zemin: {tur: 'dikey', renkler: ['#002395', BEYAZ, '#ED2939']}},
	// Italya Krallik (1861-1946) sivil bayragi: yesil-beyaz-kirmizi, ortada Savoy hanedaninin kalkani (kirmizi zemin, beyaz
	// hac, mavi bordur; tacsiz). Kalkan kanalin cizimidir: Public/Ortak/Bayrak/SavoyKalkani.svg
	italyaKrallik: {
		ad: 'Kingdom of Italy (1861-1946)',
		zemin: {tur: 'dikey', renkler: ['#009246', BEYAZ, '#CE2B37']},
		amblem: {dosya: DOSYA + 'SavoyKalkani.svg', oran: 300 / 360, boyut: 0.95, enAz: 40, enCok: 240},
	},
	polonya: {ad: 'Poland', zemin: {tur: 'yatay', renkler: [BEYAZ, '#DC143C']}},
	// Yunanistan: dokuz mavi-beyaz serit ve kantonda beyaz hac (1822'den beri deniz ve dis temsil bayragi)
	yunanistan: {ad: 'Greece', zemin: {tur: 'resim', dosya: DOSYA + 'YunanistanBayragi.svg', oran: 1.5, odak: [0.5, 0.5], renk: '#0D5EAF', yerlesim: 'sigdir', sigdirMerkez: 'merkez'}},
	// Nazi Almanyasi ulusal bayragi (15 Eylul 1935 - Mayis 1945): kirmizi zemin, beyaz daire, 45 derece donuk siyah gamali
	// hac. Yalnizca tarih anlatiminda (egitim ve belgesel baglami) kullanilir; daire kanalin cizimidir (HakenkreuzDiski.svg)
	naziAlmanyasi: {
		ad: 'Nazi Germany (national flag, 1935-1945)',
		zemin: {tur: 'duz', renk: KIRMIZI},
		amblem: {dosya: DOSYA + 'HakenkreuzDiski.svg', oran: 1, boyut: 0.5, enAz: 56, enCok: 190},
	},
	// Macaristan Kralligi: kirmizi-beyaz-yesil (devlet bayragindaki arma cizilmez)
	macaristanKrallik: {ad: 'Kingdom of Hungary', zemin: {tur: 'yatay', renkler: ['#CE2939', BEYAZ, '#477050']}},
	romanyaKrallik: {ad: 'Kingdom of Romania', zemin: {tur: 'dikey', renkler: ['#002B7F', '#FCD116', '#CE1126']}},
	bulgaristanCarlik: {ad: 'Tsardom of Bulgaria', zemin: {tur: 'yatay', renkler: [BEYAZ, '#00966E', '#D62612']}},
	// Slovak Cumhuriyeti (1939-1945): armasiz beyaz-mavi-kirmizi
	slovakya1939: {ad: 'Slovak Republic (1939-1945)', zemin: {tur: 'yatay', renkler: [BEYAZ, '#0B4EA2', '#EE1C25']}},
	// Hirvatistan Bagimsiz Devleti (NDH, 1941-1945): kirmizi-beyaz-mavi ve satranc kalkani; Ustasa "U" harfi cizilmez
	hirvatistanNdh: {
		ad: 'Independent State of Croatia (1941-1945; chequy shield, without the Ustasha letter)',
		zemin: {tur: 'yatay', renkler: ['#E11B22', BEYAZ, '#1B3A8C']},
		amblem: {dosya: DOSYA + 'NdhKalkani.svg', oran: 324 / 384, boyut: 0.75, enAz: 34, enCok: 110},
	},
	yugoslavyaKrallik: {ad: 'Kingdom of Yugoslavia (1918-1941)', zemin: {tur: 'yatay', renkler: ['#0C4076', BEYAZ, '#C6363C']}},
	// Demokratik Federal Yugoslavya (1945): ayni seritler ve beyaz seridin ortasinda kenarsiz kizil yildiz (sari kenar 1946)
	yugoslavya1945: {
		ad: 'Democratic Federal Yugoslavia (1945)',
		zemin: {tur: 'yatay', renkler: ['#0C4076', BEYAZ, '#C6363C']},
		amblem: {dosya: DOSYA + 'KizilYildiz.svg', oran: 1, boyut: 0.45, enAz: 26, enCok: 64},
	},
	// Japon Imparatorluk Ordusu savas bayragi (Yukselen Gunes, 1870-1945): beyaz zemin, ortada disk, 16 kirmizi isin. Ulusal
	// bayrak degildir (donemin ulusal bayragi Hinomaru); 2. Dunya Savasi'ndaki Japon ordusunu temsil eder. Haritada bolgeyi
	// kaplamasi icin isinlari kare tuvalin kenarlarina uzanan bicimi (japonyaOrduIsinlari) cerceve ile kullanilir: disk
	// cercevenin ortasina oturur, disk capi cerceve kenarinin 175/2000'i.
	japonyaOrdu: {ad: 'Empire of Japan (Rising Sun war flag, 1870-1945)', zemin: {tur: 'resim', dosya: DOSYA + 'JaponOrduBayragi.svg', oran: 1.5, odak: [0.5, 0.5], renk: BEYAZ}},
	japonyaOrduIsinlari: {ad: 'Empire of Japan (Rising Sun war flag rays)', zemin: {tur: 'resim', dosya: DOSYA + 'KyokujitsuIsinlari.svg', oran: 1, odak: [0.5, 0.5], renk: BEYAZ}},
	sovyet1936: {
		ad: 'Soviet Union (1936-1955)',
		zemin: {tur: 'duz', renk: '#BC0000'},
		amblem: {dosya: DOSYA + 'SovyetAmblem1936.png', oran: 263 / 346, boyut: 1.0, enAz: 50, enCok: 200},
	},
	prusya1803: {
		ad: 'Kingdom of Prussia (1803-1892)',
		zemin: {tur: 'duz', renk: BEYAZ},
		amblem: {dosya: DOSYA + 'PrusyaBayragi1803.png', oran: 1280 / 854, boyut: 1.7, enAz: 90, enCok: 420},
	},
	// Kutsal Roma Imparatorlugu sancagi: altin zemin, siyah kartal; 1430'lardan sonra cift basli
	kutsalRomaCiftBasli: {
		ad: 'Holy Roman Empire (double-headed eagle, after c. 1430)',
		zemin: {tur: 'duz', renk: '#FFCC1E'},
		amblem: {dosya: DOSYA + 'KutsalRomaSancagiCiftBasli.png', oran: 1280 / 854, boyut: 1.75, enAz: 100, enCok: 470},
	},
	kutsalRomaTekBasli: {
		ad: 'Holy Roman Empire (single-headed eagle, before c. 1430)',
		zemin: {tur: 'duz', renk: '#FFCC33'},
		amblem: {dosya: DOSYA + 'KutsalRomaSancagiTekBasli.png', oran: 1280 / 854, boyut: 1.75, enAz: 100, enCok: 470},
	},
	// Fransa krallik armalari: France ancien (mavi zemin, altin zambak serpintisi; yaklasik 1150-1376) ve France moderne
	// (uc zambak; 1376 sonrasi). Kraliyet sancagi (beyaz zemin, zambaklar ve arma) yaklasik 1638-1790 arasi.
	fransaAncien: {
		ad: 'Kingdom of France (France ancien, c. 1150-1376)',
		zemin: {tur: 'resim', dosya: DOSYA + 'FransaAncienDokusu.png', oran: 1920 / 1497, odak: [0.5, 0.5], renk: '#0B216A', doku: true, dokuGenislik: 1.15},
	},
	fransaModerne: {
		ad: 'Kingdom of France (France moderne, after 1376)',
		zemin: {tur: 'duz', renk: '#0F2C82'},
		amblem: {dosya: DOSYA + 'FransaModerneArmasi.png', oran: 960 / 1468, boyut: 0.95, enAz: 70, enCok: 300},
	},
	// Sancagin beyaz zambakli zemini (dosenir) ve ortada kraliyet armasi; sancaktaki melekli buyuk arma harita olceginde
	// bolgeyi bogdugu icin zemin ve arma ayri verilir
	fransaKraliyetSancagi: {
		ad: 'Royal Standard of the King of France (c. 1638-1790)',
		zemin: {tur: 'resim', dosya: DOSYA + 'FransaKraliyetDokusu.png', oran: 1922 / 1347, odak: [0.5, 0.5], renk: '#FFFFFF', doku: true, dokuGenislik: 0.9},
		amblem: {dosya: DOSYA + 'FransaModerneArmasi.png', oran: 960 / 1468, boyut: 0.95, enAz: 70, enCok: 300},
	},
	// Restorasyon donemi beyaz bayragi (1814-1815, 1815-1830)
	fransaBeyaz1814: {ad: 'Kingdom of France (1814-1830)', zemin: {tur: 'duz', renk: '#FFFFFF'}},
	// Ingiltere kraliyet sancaklari: uc aslan (1198-1340); 1340'tan sonra Fransa tahti iddiasiyla dortlu: France ancien
	// (1340-1406) ve France moderne (1406-1603) ceyrekleri
	ingiltere1198: {
		ad: 'Royal Banner of England (1198-1340)',
		zemin: {tur: 'resim', dosya: DOSYA + 'IngiltereSancagi1198.png', oran: 1920 / 1152, odak: [0.5, 0.5], renk: '#C8102E'},
	},
	ingiltere1340: {
		ad: 'Royal Standard of England (1340-1406)',
		zemin: {tur: 'resim', dosya: DOSYA + 'IngiltereSancagi1340.png', oran: 1920 / 1248, odak: [0.5, 0.5]},
	},
	ingiltere1406: {
		ad: 'Royal Standard of England (1406-1603)',
		zemin: {tur: 'resim', dosya: DOSYA + 'IngiltereSancagi1406.png', oran: 1920 / 1248, odak: [0.5, 0.5]},
	},
	// Valois Burgonya dukleri (1363-1477): duk armasi; Burgonya haci (aspa) sonra Habsburg ve Ispanya tarafindan kullanildi
	burgonyaDuku: {
		ad: 'Duchy of Burgundy (Valois dukes)',
		zemin: {tur: 'duz', renk: '#3F2A17'},
		amblem: {dosya: DOSYA + 'BurgonyaDukuArmasi.png', oran: 960 / 1056, boyut: 0.95, enAz: 70, enCok: 280},
	},
	burgonyaHaci: {
		ad: 'Cross of Burgundy (Habsburg)',
		zemin: {tur: 'resim', dosya: DOSYA + 'BurgonyaHaciBayragi.png', oran: 1.5, odak: [0.5, 0.5], renk: '#FFFFFF'},
	},
	// Osmanli bayragi (1844-1922; Turkiye 1936 Bayrak Kanunu'na kadar ayni bayragi kullandi). Ay-yildiz amblemi
	// OsmanliBayragi1844.svg'den ayrildi (kamu mali).
	osmanli1844: {
		ad: 'Ottoman Empire (1844-1922)',
		zemin: {tur: 'duz', renk: '#E30A17'},
		amblem: {dosya: DOSYA + 'OsmanliAyYildiz.svg', oran: 592 / 454, boyut: 0.9, enAz: 60, enCok: 240},
	},
	// Turkiye bayragi (1936 Turk Bayragi Kanunu olculeri). Ay-yildiz amblemi TurkiyeBayragi.svg'den ayrildi (kamu mali).
	turkiye: {
		ad: 'Turkey',
		zemin: {tur: 'duz', renk: '#E30A17'},
		amblem: {dosya: DOSYA + 'TurkiyeAyYildiz.svg', oran: 41750 / 30000, boyut: 0.9, enAz: 60, enCok: 240},
	},
	// ABD donem bayraklari (tam bayrak resmi; haritada cerceve ile bayrak oraninda yerlesir, kanton sol ustte kalir).
	// Yildiz dizilimleri 1912'ye kadar resmi degildi; kanal cizimleri sadelestirilmis duzendir (Lisanslar.json).
	abd1795: {ad: 'United States (15 stars, 15 stripes, 1795-1818)', zemin: {tur: 'resim', dosya: DOSYA + 'AbdBayragi1795.svg', oran: 1.9, odak: [0.5, 0.5], renk: '#B31942'}},
	abd1867: {ad: 'United States (37 stars, 1867-1877)', zemin: {tur: 'resim', dosya: DOSYA + 'AbdBayragi1867.svg', oran: 1.9, odak: [0.5, 0.5], renk: '#B31942'}},
	abd1912Tam: {ad: 'United States (48 stars, 1912-1959)', zemin: {tur: 'resim', dosya: DOSYA + 'AbdBayragi1912.png', oran: 1.9, odak: [0.5, 0.5], renk: '#B31942'}},
	abd: {ad: 'United States (50 stars, since 1960)', zemin: {tur: 'resim', dosya: DOSYA + 'AbdBayragi.svg', oran: 1.9, odak: [0.5, 0.5], renk: '#B31942'}},
	// Rusya: beyaz-mavi-kirmizi; 1705'ten beri ticaret bayragi, 1896'dan beri devlet bayragi (Moskova Kapisi Kaynaklar.md 9)
	rusya: {ad: 'Russia (white-blue-red; merchant flag from 1705)', zemin: {tur: 'resim', dosya: DOSYA + 'RusyaBayragi.svg', oran: 1.5, odak: [0.5, 0.5], renk: '#0039A6'}},
	danimarka: {ad: 'Denmark (Dannebrog)', zemin: {tur: 'resim', dosya: DOSYA + 'DanimarkaBayragi.svg', oran: 37 / 28, odak: [0.5, 0.5], renk: '#C8102E'}},
	// Gronland (Erfalasorput): 1985'ten beri; daha onceki sahnelerde Gronland Danimarka bayragiyla dolar
	gronland: {ad: 'Greenland (Erfalasorput, since 1985)', zemin: {tur: 'resim', dosya: DOSYA + 'GronlandBayragi.svg', oran: 1.5, odak: [0.5, 0.5], renk: '#FFFFFF'}},
	irak1963: {ad: 'Iraq (1963-1991, three stars)', zemin: {tur: 'resim', dosya: DOSYA + 'IrakBayragi1963.svg', oran: 1.5, odak: [0.5, 0.5], renk: '#CE1126'}},
	irak1991: {ad: 'Iraq (1991-2004, with takbir)', zemin: {tur: 'resim', dosya: DOSYA + 'IrakBayragi1991.svg', oran: 1.5, odak: [0.5, 0.5], renk: '#CE1126'}},
	iranSah: {ad: 'Iran (Lion and Sun, 1964-1980)', zemin: {tur: 'resim', dosya: DOSYA + 'IranBayragi1964.svg', oran: 1.75, odak: [0.5, 0.5], renk: '#319B42'}},
	iran: {ad: 'Iran (since 1980)', zemin: {tur: 'resim', dosya: DOSYA + 'IranBayragi.svg', oran: 1.75, odak: [0.5, 0.5], renk: '#239F40'}},
	kuveyt: {ad: 'Kuwait (since 1961)', zemin: {tur: 'resim', dosya: DOSYA + 'KuveytBayragi.svg', oran: 2, odak: [0.5, 0.5], renk: '#007A3D'}},
	// Bugunku Bati Avrupa bayraklari (Roma Geri Donuyor, 2026-11-30); SVG'ler Wikimedia Commons, kamu mali (Lisanslar.json)
	italya: {ad: 'Italy (since 1946)', zemin: {tur: 'dikey', renkler: ['#009246', '#FFFFFF', '#CE2B37']}},
	ispanya: {ad: 'Spain (since 1981)', zemin: {tur: 'resim', dosya: DOSYA + 'IspanyaBayragi.svg', oran: 1.5, odak: [0.36, 0.5], renk: '#F1BF00'}},
	portekiz: {ad: 'Portugal (since 1911)', zemin: {tur: 'resim', dosya: DOSYA + 'PortekizBayragi.svg', oran: 1.5, odak: [0.4, 0.5], renk: '#DA291C'}},
	isvicre: {ad: 'Switzerland', zemin: {tur: 'resim', dosya: DOSYA + 'IsvicreBayragi.svg', oran: 1, odak: [0.5, 0.5], renk: '#DA291C'}},
	belcika: {ad: 'Belgium', zemin: {tur: 'dikey', renkler: ['#000000', '#FDDA24', '#EF3340']}},
	// Avusturya-Macaristan (1869-1918) sivil bayraginin renk duzeni: sol yari Avusturya kirmizi-beyaz-kirmizi, sag yari
	// Macaristan kirmizi-beyaz-yesil; iki arma cizilmez (kanal cizimi, Birinci Dunya Savasi Shorts'u, 2026-12-02)
	avusturyaMacaristan: {
		ad: 'Austria-Hungary (civil ensign colours, 1869-1918; arms omitted)',
		zemin: {tur: 'resim', dosya: DOSYA + 'AvusturyaMacaristanBayragi.svg', oran: 1.5, odak: [0.5, 0.5], renk: '#FFFFFF'},
	},
	// Sirbistan Kralligi (1882-1918) sivil bayragi: kirmizi-mavi-beyaz (devlet bayragindaki arma cizilmez)
	sirbistanKrallik: {ad: 'Kingdom of Serbia (civil flag, 1882-1918)', zemin: {tur: 'yatay', renkler: ['#C6363C', '#0C4076', BEYAZ]}},
	// Birinci Dunya Savasi donemi ozgun bayraklar (Wikimedia Commons SVG, Chrome ile 1800x1200 PNG; Lisanslar.json):
	// Avusturya-Macaristan sivil sancagi (1869-1918) iki tacli armasiyla (kamu mali)
	avusturyaMacaristanArmali: {
		ad: 'Austria-Hungary (civil ensign with arms, 1869-1918)',
		zemin: {tur: 'resim', dosya: DOSYA + 'AvusturyaMacaristanSivilSancak1869.png', oran: 1.5, odak: [0.5, 0.5], renk: '#FFFFFF'},
	},
	// Sirbistan Kralligi devlet bayragi (1882-1918), mantolu krallik armasiyla (CC BY-SA 3.0, Guilherme Paula; atif gerekli)
	sirbistanDevlet1882: {ad: 'Kingdom of Serbia (state flag, 1882-1918)', zemin: {tur: 'resim', dosya: DOSYA + 'SirbistanDevletBayragi1882.png', oran: 1.5, odak: [0.5, 0.5], renk: '#0C4076'}},
	// Rus Imparatorlugu 1914-1917: beyaz-mavi-kirmizi, sol ustte cift basli kartalli sari kanton (savasin baslangicinda eklendi;
	// Britannica "flag of Russia", FOTW ru_1914). Kamu mali.
	rusya1914: {ad: 'Russian Empire (1914-1917, imperial canton)', zemin: {tur: 'resim', dosya: DOSYA + 'RusyaBayragi1914.png', oran: 1.5, odak: [0.5, 0.5], renk: '#0039A6'}},
	// Roma: tarihi bir bayrak degil kanal tasarimi (kirmizi zemin + SPQR, kartal ve celenkli altin amblem)
	roma: {ad: 'Rome (channel design, not a historical flag)', zemin: {tur: 'duz', renk: '#B3162A'}, amblem: {dosya: DOSYA + 'RomaAmblemi.png', oran: 1, boyut: 0.95, enAz: 40, enCok: 300}},
	// Elba Prensligi (4 Mayis 1814 - 26 Subat 1815): Napolyon'un kabul ettigi beyaz bayrak, kirmizi capraz bant ve uc altin ari
	// (kanal cizimi; FOTW it-elba). Kucuk ada bolgesine butun bayrak okunacak sekilde sigar.
	elba1814: {
		ad: 'Principality of Elba (1814-1815)',
		zemin: {tur: 'resim', dosya: DOSYA + 'ElbaBayragi1814.svg', oran: 1.5, odak: [0.5, 0.5], renk: '#FFFFFF', yerlesim: 'sigdir', sigdirOlcek: 1.15},
	},
	// Avusturya Imparatorlugu (1804-1867) Habsburg renkleri: siyah ve altin sarisi (kanal cizimi, arma yok)
	avusturya1804: {
		ad: 'Austrian Empire (Habsburg colours, 1804-1867)',
		zemin: {tur: 'resim', dosya: DOSYA + 'AvusturyaImparatorlukBayragi1804.svg', oran: 1.5, odak: [0.5, 0.5], renk: '#141414'},
	},
} satisfies Record<string, BayrakTanimi>;

// Bayragi olmayan donemler icin duz dolgu
export const duzDolgu = (ad: string, renk: string): BayrakTanimi => ({ad, zemin: {tur: 'duz', renk}});
