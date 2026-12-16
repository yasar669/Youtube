// Turkiye Shorts zaman plani. Bu dosyadaki tum zamanlar KURGU saniyesidir; video saniyesine BUKME ile cevrilir:
// acilis (kayiplar, kurgu 0-6) kanal sahibinin istegiyle yavaslatildi, kurgu 6'dan sonra video = kurgu + 5.
// Muzik: Secession Studios "The Untold", videoya gomulu montaj: video 0-8 = sarki 16-24 (sakin ostinato girisi),
//   video 8-56 = sarki 56-104 (kurgu 6'dan sonra kurgu sn = sarki sn - 53).
//   Olcum: Videolar/Shorts/TurkiyeTarihi/Arastirma/MuzikAnalizi.md
// Ses: Ataturk, Onuncu Yil Nutku (29.10.1933) orijinal kayit; A kesiti video = kayit - 350.46, B kesiti video = kayit - 376.30.
//   Olcum: Videolar/Shorts/TurkiyeTarihi/Arastirma/SesKaynaklari.md
// Tarihler ve sinirlar: Videolar/Shorts/TurkiyeTarihi/Arastirma/Kaynaklar.md

export const FPS = 60;
export const SURE = 51.0; // kurgu suresi
export const ACILIS_UZAMA = 5.0;
export const VIDEO_SURE = SURE + ACILIS_UZAMA; // 56.0
// [video sn, kurgu sn]: Mondros-isgal-Samsun yaklasik 2 kat, Sevr 1.5 kat yavas; Sevr basligi muzik ekiyle (video 8.0) baslar
export const BUKME: [number, number][] = [
	[0, 0],
	[8.0, 4.05],
	[11.0, 6.0],
	[VIDEO_SURE, SURE],
];

// Muzik olaylari
export const MUZIK = {
	geriCekilme: 2.5, // karanlik bolum basi
	keman: 11.0, // keman temasi + buyuk darbe
	darbeler: [11.0, 19.0, 27.0, 35.0, 43.0, 51.0],
	ortaVurgular: [15.5, 16.0, 22.5],
	kirilmaBas: 43.25, // orkestra susar
	kirilmaSon: 46.75,
	tutti: 47.0,
};

// Kalp atisi (videoya gomulu ses efektiyle ayni anlar; 60 BPM muzik izgarasina oturur)
export const KALP = [6.0, 7.0, 8.0, 9.0, 10.0];

// Ses dosyalarinin videodaki baslangici (dosyalarin basinda 0.30 sn pay vardir)
export const SES = {nutukA: 17.92, nutukB: 43.9};

// Altyazi bloklari (Ingilizce; Turk-Alman Universitesi cevirisinden uyarlama). Zamanlar Turkce ifadelerin konusulma
// araliklaridir (kelime zamanlari SesKaynaklari.md).
export const ALTYAZI: {bas: number; son: number; metin: string}[] = [
	{bas: 18.24, son: 21.9, metin: 'I have no doubt'},
	{bas: 22.16, son: 27.6, metin: 'that the long-forgotten, great civilized character of the Turkish nation'},
	{bas: 27.87, son: 31.5, metin: 'and its great talent for civilization,'},
	{bas: 31.79, son: 34.8, metin: 'through its development from now on,'},
	{bas: 35.13, son: 40.3, metin: 'on the high horizon of the civilization to come,'},
	{bas: 40.6, son: 43.6, metin: 'will rise like a new sun.'},
	{bas: 44.2, son: 47.0, metin: 'How happy is the one who says, “I am a Turk!”'},
];

// Kelime anlari (gorsel tetikleyiciler)
export const KELIME = {
	asla: 18.24,
	turklugun: 22.16,
	vasfi: 25.83,
	kabiliyeti: 29.11,
	inkisafi: 33.04,
	atinin: 35.13,
	ufkunda: 38.69,
	yeni: 40.6,
	gunes: 41.14,
	dogacaktir: 41.9,
	dogacaktirSon: 42.59,
	ne: 44.2,
	turkum: 45.59,
	diyeneSon: 46.75,
};

// Yer koordinatlari (boylam, enlem)
export const YER: Record<string, [number, number]> = {
	samsun: [36.33, 41.29],
	ankara: [32.86, 39.93],
	istanbul: [28.98, 41.01],
	izmir: [27.14, 38.42],
	kocatepe: [30.62, 38.72],
	eskisehir: [30.52, 39.78],
	polatli: [32.15, 39.58], // Sakarya muharebe alani
	bursa: [29.06, 40.19],
	kars: [43.1, 40.6],
	erzurum: [41.27, 39.9],
	adana: [35.32, 37.0],
	antakya: [36.16, 36.2],
	agri: [44.3, 39.7], // Agri Dagi
	canakkale: [26.41, 40.15],
	musul: [43.13, 36.34],
	// Suleyman Sah Turbesi: Caber Kalesi (1921-1973), Karakozak (1973-2015), Esme (2015-; gecici)
	turbeCaber: [38.4808, 35.8975],
	turbeKarakozak: [38.2075, 36.6394],
	turbeEsme: [38.1056, 36.8792],
	mersin: [34.63, 36.79],
	girne: [33.32, 35.34], // 1974 cikarmasi Girne'nin batisinda (Pentemili)
};

// Kamera kutulari (bati, guney, dogu, kuzey; derece)
export const KUTU: Record<string, [number, number, number, number]> = {
	mondros: [24.6, 34.2, 47.0, 42.6],
	sevr: [24.8, 35.4, 47.6, 42.4],
	turkiye: [25.5, 35.7, 45.1, 42.2],
	hatay: [35.2, 35.35, 39.1, 37.65],
	misak: [22.8, 34.0, 47.6, 43.2],
	kibris: [31.8, 34.3, 39.2, 37.4], // Kibris, Hatay ve turbe konumlari birlikte
	// Kurtulus Savasi yakin planlari
	samsun: [33.6, 39.9, 39.0, 42.6],
	kalan: [30.4, 38.2, 42.2, 42.6],
	dogu: [38.6, 38.3, 45.3, 41.9],
	yunanIlerleyisi: [26.0, 37.4, 34.4, 41.0],
	sakarya: [29.6, 38.6, 33.9, 40.7],
	guney: [32.4, 35.4, 40.2, 38.7],
	taarruz: [26.0, 37.5, 31.8, 40.4],
	trakya: [25.5, 39.8, 29.8, 42.2],
};

// Ust basliklar: yil sayacinin altinda olay adi (ust) ve kisa aciklama (alt). "vurgu" basliklar haritanin ustunde buyuk
// serif cumle olarak cizilir.
export type Baslik = {bas: number; son: number; ust: string; alt?: string; vurgu?: boolean};
export const BASLIKLAR: Baslik[] = [
	{bas: 0.0, son: 1.25, ust: '30 OCT \u00b7 ARMISTICE OF MUDROS', alt: 'The First World War ends for the Ottomans'},
	{bas: 1.25, son: 2.55, ust: 'ALLIED OCCUPATION', alt: 'Occupation zones (approx.)'},
	{bas: 2.55, son: 4.05, ust: '19 MAY \u00b7 SAMSUN', alt: 'Mustafa Kemal lands'},
	{bas: 4.05, son: 6.1, ust: '10 AUG \u00b7 TREATY OF S\u00c8VRES', alt: 'Signed, never ratified'},
	{bas: 6.1, son: 10.9, ust: 'THIS WAS ALL THAT WAS LEFT', vurgu: true},
	{bas: 11.0, son: 12.45, ust: 'WAR OF INDEPENDENCE', alt: '1919\u20131922'},
	{bas: 12.45, son: 13.05, ust: 'THE EAST', alt: 'Kars retaken \u00b7 Treaty of Gyumri'},
	{bas: 13.05, son: 14.0, ust: 'THE GREEK ADVANCE', alt: 'Toward Ankara'},
	{bas: 14.0, son: 14.95, ust: 'BATTLE OF SAKARYA', alt: '23 Aug \u2013 13 Sep \u00b7 the advance is stopped'},
	{bas: 14.95, son: 16.0, ust: 'TREATY OF ANKARA', alt: '20 Oct \u00b7 France agrees to withdraw'},
	{bas: 16.0, son: 16.95, ust: 'THE GREAT OFFENSIVE', alt: '26 Aug'},
	{bas: 16.95, son: 17.55, ust: '\u0130ZM\u0130R', alt: '9 Sep'},
	{bas: 17.55, son: 18.95, ust: 'EASTERN THRACE', alt: 'Armistice of Mudanya \u00b7 11 Oct'},
	{bas: 18.95, son: 25.4, ust: 'THE REPUBLIC', alt: '29 Oct \u00b7 capital: Ankara'},
	{bas: 25.4, son: 27.0, ust: 'BORDER SWAP WITH IRAN', alt: 'Mount Ararat'},
	{bas: 27.0, son: 28.6, ust: 'MONTREUX CONVENTION', alt: 'Turkey regains control of the Straits'},
	{bas: 28.6, son: 30.55, ust: 'HATAY STATE', alt: 'Founded 2 Sep 1938'},
	{bas: 30.55, son: 32.95, ust: '10 NOV 1938', alt: 'Atat\u00fcrk dies'},
	{bas: 32.95, son: 34.75, ust: 'HATAY JOINS TURKEY', alt: 'Months after his death'},
	{bas: 34.75, son: 36.35, ust: 'TOMB OF S\u00dcLEYMAN SHAH', alt: '1973 \u00b7 moved before a dam lake covered the site'},
	{bas: 36.35, son: 37.45, ust: '20 JUL 1974 \u00b7 CYPRUS', alt: 'Turkish troops land \u00b7 the island is divided'},
	{bas: 37.45, son: 38.6, ust: '15 NOV 1983 \u00b7 NORTHERN CYPRUS', alt: 'Declares independence \u00b7 recognised only by T\u00fcrkiye'},
	{bas: 38.6, son: 39.55, ust: 'TOMB OF S\u00dcLEYMAN SHAH', alt: '2015 \u00b7 moved to E\u015fme, by the border'},
	{bas: 39.55, son: 40.5, ust: 'TURKEY \u2192 T\u00dcRK\u0130YE', alt: 'The English name changes'},
	{bas: 40.5, son: 47.0, ust: 'T\u00dcRK\u0130YE', alt: 'Today'},
	{bas: 47.0, son: 52.0, ust: 'NATIONAL PACT', alt: 'Misak-\u0131 Mill\u00ee \u00b7 borders claimed by the last Ottoman parliament (approx.)'},
];

// Yil sayaci anahtar kareleri [zaman, yil]; aralarda sayac akar
export const YILLAR: [number, number][] = [
	[0.0, 1918], [1.0, 1918], [1.3, 1919], [3.8, 1919], [4.1, 1920], [12.75, 1920], [13.05, 1921], [15.7, 1921],
	[16.0, 1922], [18.7, 1922], [19.0, 1923], [22.2, 1923], [25.4, 1932], [26.7, 1932], [27.0, 1936], [28.3, 1936],
	[28.6, 1938], [32.7, 1938], [33.0, 1939], [34.75, 1939], [35.2, 1973], [36.3, 1973], [36.5, 1974], [37.4, 1974],
	[37.7, 1983], [38.55, 1983], [38.85, 2015], [39.5, 2015], [39.75, 2022], [40.3, 2022], [40.5, 2026], [SURE, 2026],
];
