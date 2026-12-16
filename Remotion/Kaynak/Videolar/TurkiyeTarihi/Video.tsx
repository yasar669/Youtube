// Turkiye Shorts (9:16): 1918 Mondros -> 1920 Sevr -> Kurtulus -> Cumhuriyet -> Hatay -> Kibris -> 2026, kapanista bugunku
// harita uzerinde Misak-i Milli hatti. Kurgu Ataturk'un Onuncu Yil Nutku'nun orijinal kaydina (29.10.1933) ve videoya
// gomulu "The Untold" montajina gore kuruludur; zamanlar Plan.ts'te KURGU saniyesidir (video -> kurgu: BUKME).
// Ortak altyapi (Kural 9): UyduHarita, BayrakDolgu, Bayraklar, TaramaDolgu, HaritaKatmanlari, YilSayaci,
// FilmGreni, Kimlik.
import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, staticFile, useCurrentFrame} from 'remotion';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, SinirBolgesi, bolgeYolu} from '../../Ortak/Video/BayrakDolgu';
import {BAYRAKLAR, BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {TaramaDolgu, TaramaGorunumu} from '../../Ortak/Video/TaramaDolgu';
import {HaritaIsareti, HaritaOku, OkGorunumu} from '../../Ortak/Video/HaritaKatmanlari';
import {YilSayaci} from '../../Ortak/Video/YilSayaci';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import SinirVerisi from '../../../Public/Videolar/TurkiyeTarihi/Sinirlar.json';
import OrtaDoguGenisZ5 from '../../../Public/Ortak/Uydu/OrtaDoguGenisZ5.json';
import AnadoluGenisZ7 from '../../../Public/Ortak/Uydu/AnadoluGenisZ7.json';
import AnadoluZ8 from '../../../Public/Ortak/Uydu/AnadoluZ8.json';
import {ALTYAZI, BASLIKLAR, BUKME, FPS, KALP, KELIME, KUTU, MUZIK, SURE, VIDEO_SURE, YER, YILLAR} from './Plan';

const W = 1080;
const H = 1920;
const ODAK: [number, number] = [505, 790];
const ALAN_G = 860;
const ALAN_Y = 600;

// Renkler (turuncu kullanilmaz, Kural 12)
const KREM = '#F2EAD6';
const KIRMIZI = '#E30A17';
const ALTIN = '#E6C977';
const CELIK = 'rgba(196,210,226,0.82)';

const MOZAIKLER: UyduMozaigi[] = [
	{dosya: 'Ortak/Uydu/OrtaDoguGenisZ5.jpg', ...OrtaDoguGenisZ5},
	{dosya: 'Ortak/Uydu/AnadoluGenisZ7.jpg', ...AnadoluGenisZ7, kenar: 4},
	{dosya: 'Ortak/Uydu/AnadoluZ8.jpg', ...AnadoluZ8, kenar: 3},
];

type VeriKarti = {id: string; bolgeler: SinirBolgesi[]};
const KARTLAR = (SinirVerisi as unknown as {kartlar: VeriKarti[]}).kartlar;
const B = (kart: string, id: string): SinirBolgesi => {
	const k = KARTLAR.find((x) => x.id === kart);
	const b = k?.bolgeler.find((x) => x.id === id);
	if (!b) throw new Error(`Bolge yok: ${kart}/${id}`);
	return b;
};

// ---------- zaman yardimcilari ----------
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const cikis = Easing.bezier(0.16, 1, 0.3, 1);
const kenet = (x: number) => Math.max(0, Math.min(1, x));
const ara = (t: number, a: number, b: number, e: (x: number) => number = yumusak) => e(kenet((t - a) / Math.max(1e-6, b - a)));
const pencere = (t: number, a: number, b: number, giris = 0.22, cikisSure = 0.22) => ara(t, a, a + giris) * (1 - ara(t, b - cikisSure, b));
const rastgele = (n: number) => {
	const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
	return x - Math.floor(x);
};
// Anahtar degerler arasinda yumusak gecis: [zaman, deger][]
const akis = (t: number, kareler: [number, number][], e: (x: number) => number = yumusak) => {
	if (t <= kareler[0][0]) return kareler[0][1];
	for (let i = 0; i < kareler.length - 1; i++) {
		const [ta, va] = kareler[i];
		const [tb, vb] = kareler[i + 1];
		if (t <= tb) return va + (vb - va) * e(kenet((t - ta) / Math.max(1e-6, tb - ta)));
	}
	return kareler[kareler.length - 1][1];
};
// Kalp atisi zarfi (lub-dub)
const kalpZarfi = (t: number) =>
	KALP.reduce((s, k) => s + Math.exp(-(((t - k) / 0.07) ** 2)) + 0.6 * Math.exp(-(((t - k - 0.24) / 0.06) ** 2)), 0);

// ---------- kamera ----------
const kutuKamera = (k: [number, number, number, number], carpan = 1): Kamera => {
	const [x0, y0] = lonLatDunya(k[0], k[3]);
	const [x1, y1] = lonLatDunya(k[2], k[1]);
	const c = kutuyaSigdir([x0, y0, x1, y1], ALAN_G, ALAN_Y);
	return {...c, olcek: c.olcek * carpan};
};
const KAMERA: [number, Kamera][] = [
	// 1918-1920: genis acilis, Samsun yakin plani, Sevr icin geri cekilme, kalp atislariyla yeniden Samsun'a yaklasma
	[0.0, kutuKamera(KUTU.mondros, 0.96)],
	[1.2, kutuKamera(KUTU.mondros, 1.0)],
	[2.1, kutuKamera(KUTU.turkiye)],
	[3.0, kutuKamera(KUTU.samsun)],
	[3.95, kutuKamera(KUTU.samsun, 1.06)],
	[4.7, kutuKamera(KUTU.sevr)],
	[6.1, kutuKamera(KUTU.sevr, 1.02)],
	[10.95, kutuKamera(KUTU.kalan, 1.04)],
	// 11.0: dalga Samsun'dan cikarken kamera dalgayla birlikte acilir
	[12.3, kutuKamera(KUTU.turkiye)],
	// Kurtulus Savasi: her olayda o bolgeye yakin plan
	[12.85, kutuKamera(KUTU.dogu)],
	[13.05, kutuKamera(KUTU.dogu, 1.03)],
	[13.5, kutuKamera(KUTU.yunanIlerleyisi)],
	[14.0, kutuKamera(KUTU.yunanIlerleyisi, 1.03)],
	[14.35, kutuKamera(KUTU.sakarya)],
	[14.95, kutuKamera(KUTU.sakarya, 1.05)],
	[15.4, kutuKamera(KUTU.guney)],
	[16.0, kutuKamera(KUTU.guney, 1.03)],
	[16.4, kutuKamera(KUTU.taarruz)],
	[17.4, kutuKamera(KUTU.taarruz, 1.05)],
	[17.85, kutuKamera(KUTU.trakya)],
	[18.7, kutuKamera(KUTU.trakya, 1.04)],
	// 1923 Cumhuriyet: butun Turkiye; konusma boyunca Ankara'ya dogru yavas yaklasma
	[19.35, kutuKamera(KUTU.turkiye, 0.98)],
	[25.2, kutuKamera(KUTU.turkiye, 1.06)],
	[28.3, kutuKamera(KUTU.turkiye, 1.03)],
	[29.5, kutuKamera(KUTU.hatay)],
	[34.4, kutuKamera(KUTU.hatay, 1.05)],
	// 1973-2015: turbe ve Kibris ayni yakin planda
	[35.3, kutuKamera(KUTU.kibris)],
	[38.9, kutuKamera(KUTU.kibris, 1.05)],
	[40.3, kutuKamera(KUTU.turkiye)],
	[43.0, kutuKamera(KUTU.turkiye, 1.05)],
	[47.0, kutuKamera(KUTU.turkiye, 1.11)],
	// Misak-i Milli: hat cizilirken kamera geri cekilir, sonra hatta dogru yavasca yaklasir
	[48.7, kutuKamera(KUTU.misak, 1.08)],
	[SURE, kutuKamera(KUTU.misak, 1.13)],
];
const TURKIYE_OLCEK = kutuKamera(KUTU.turkiye).olcek;
const kameraAl = (t: number): Kamera => {
	let k = KAMERA[KAMERA.length - 1][1];
	if (t <= KAMERA[0][0]) k = KAMERA[0][1];
	else
		for (let i = 0; i < KAMERA.length - 1; i++) {
			const [ta, a] = KAMERA[i];
			const [tb, b] = KAMERA[i + 1];
			if (t <= tb) {
				k = kameraYorumla(a, b, yumusak(kenet((t - ta) / (tb - ta))));
				break;
			}
		}
	return {...k, olcek: k.olcek * (1 + 0.009 * kalpZarfi(t))};
};

// ---------- gorunumler ----------
const ISGAL: TaramaGorunumu = {
	cizgiRenk: CELIK,
	cizgiKalinlik: 2.2,
	aralik: 12,
	aci: 45,
	zeminRenk: 'rgba(14,22,34,0.5)',
	kenarRenk: 'rgba(225,233,242,0.9)',
	kenarKalinlik: 1.6,
};
const KAGIT: TaramaGorunumu = {
	cizgiRenk: 'rgba(0,0,0,0)',
	zeminRenk: 'rgba(214,224,236,0.2)',
	kenarRenk: 'rgba(236,241,246,0.95)',
	kenarKalinlik: 2.2,
	kenarKesikli: [11, 7],
};
const HATAY_DEVLETI: TaramaGorunumu = {
	cizgiRenk: 'rgba(242,234,214,0.75)',
	cizgiKalinlik: 2,
	aralik: 10,
	aci: -45,
	zeminRenk: 'rgba(227,10,23,0.42)',
	kenarRenk: KREM,
	kenarKalinlik: 2.4,
	kenarKesikli: [9, 6],
};
const KIBRIS: TaramaGorunumu = {
	cizgiRenk: 'rgba(242,234,214,0.8)',
	cizgiKalinlik: 2,
	aralik: 9,
	aci: 45,
	zeminRenk: 'rgba(227,10,23,0.5)',
	kenarRenk: KREM,
	kenarKalinlik: 2.4,
};
// Misak-i Milli hattinin muzikle parlamasi (sarki 102.5 ve 103.5 vurgulari, kurgu sn)
const MISAK_VURGU = [49.5, 50.5];
const DOLGU = {kenarRenk: KREM, kenarKalinlik: 2.2, kenarOpaklik: 0.85, icGolge: 0.22, isikGucu: 0.3};
const DALGA_SURE = 1.75;
const DALGA_EGRI = Easing.bezier(0.33, 0.15, 0.35, 1);
const DUZ_KIRMIZI: BayrakTanimi = {ad: 'Turkish red (no emblem)', zemin: {tur: 'duz', renk: KIRMIZI}};
const TURK_OKU: OkGorunumu = {
	renk: '#FFF7EA',
	kalinlik: 14,
	basBoyu: 42,
	basGenisligi: 46,
	kontur: 'rgba(70,0,6,0.9)',
	konturKalinlik: 2.5,
	parilti: {renk: 'rgba(255,246,230,0.6)', bulaniklik: 12, kalinlik: 12},
};
const YUNAN_OKU: OkGorunumu = {
	renk: 'rgba(190,206,224,0.95)',
	kalinlik: 10,
	basBoyu: 32,
	basGenisligi: 36,
	kontur: 'rgba(10,16,26,0.85)',
	konturKalinlik: 2,
};

const ll = (p: [number, number]) => lonLatDunya(p[0], p[1]);

// ---------- harita ----------
const Harita: React.FC<{t: number}> = ({t}) => {
	const kamera = kameraAl(t);
	const don = ekranDonusumu(kamera, ODAK);
	const ekran = (p: [number, number]) => {
		const [x, y] = ll(p);
		return don(x, y);
	};
	const olcek = kamera.olcek;
	// Yakin planda (Turkiye genel gorunumunun 1.2 katindan fazla) dolgular yari saydamlasir, uydu ayrintisi gorunur
	const yakinlik = kenet((olcek / TURKIYE_OLCEK - 1.2) / 0.55);

	// Renk derecelendirme: 0-11 soguk ve solgun; dalgayla canlanir; gunes aninda sicak; kirilmada karanlik
	const doygunluk = akis(t, [[0, 0.85], [2.5, 0.45], [6.0, 0.14], [10.9, 0.1], [11.6, 0.85], [40.6, 0.9], [43.0, 1.05], [47.0, 0.75], [SURE, 0.7]]);
	const parlaklik =
		akis(t, [[0, 0.82], [2.5, 0.74], [6.0, 0.66], [10.9, 0.62], [11.6, 0.86], [30.6, 0.86], [31.3, 0.72], [32.8, 0.72], [33.3, 0.88], [40.6, 0.88], [43.0, 1.0], [47.0, 0.86], [47.6, 0.66]]) *
		(1 - 0.62 * pencere(t, MUZIK.kirilmaBas, MUZIK.tutti + 0.15, 0.35, 0.2));
	const soguk = 1 - ara(t, 11.0, 11.8);
	const sicak = pencere(t, 40.4, 47.0, 1.6, 1.2);
	const renkKatmani =
		soguk > 0.01
			? `rgba(36,62,104,${(0.6 * soguk).toFixed(3)})`
			: sicak > 0.01
				? `rgba(232,196,110,${(0.38 * sicak).toFixed(3)})`
				: undefined;

	// --- 1918 Osmanli (Mondros) ---
	const osmanliAcilma = 1; // ilk kare dolu acilir (dongu ve kucuk resim icin)
	const osmanliOpak = akis(t, [[0, 1], [1.25, 1], [2.5, 0.72], [4.5, 0.6], [6.0, 0.22], [11.0, 0.22], [12.6, 0]]);
	const kalanOpak = akis(t, [[4.3, 0], [5.6, 0.9], [11.0, 0.9], [12.8, 0]]);
	const osmanliGri = akis(t, [[0, 0], [1.25, 0.1], [2.5, 0.45], [6.0, 0.8]]);

	// --- isgal taramalari: [kart, bolge, bas, son, gorunum, acilma merkezi] ---
	const taramalar: [string, string, number, number, TaramaGorunumu, [number, number] | undefined][] = [
		['K1919', 'ingiliz', 1.35, 19.1, ISGAL, YER.istanbul],
		['K1919', 'ingilizMusul', 1.45, 11.8, ISGAL, YER.musul],
		['K1919', 'ingilizBatum', 1.55, 12.9, ISGAL, undefined],
		['K1919', 'fransiz', 1.65, 4.15, ISGAL, YER.adana],
		['K1920', 'fransiz', 4.05, 15.7, ISGAL, undefined],
		['K1919', 'fransizSuriye', 1.75, 11.8, ISGAL, undefined],
		['K1919', 'italyan', 1.85, 15.7, ISGAL, undefined],
		['K1919', 'yunan', 2.0, 4.15, ISGAL, YER.izmir],
		['K1920', 'sevrYunan', 4.05, 18.3, ISGAL, YER.izmir],
		['K1921', 'yunan1921', 12.95, 17.3, ISGAL, YER.izmir],
		['K1919', 'ermeni', 2.1, 12.95, ISGAL, YER.kars],
		['K1919', 'gurcu', 2.2, 12.95, ISGAL, undefined],
		['K1920', 'sevrErmeni', 4.45, 11.7, KAGIT, YER.kars],
	];

	// --- Turk dolgulari (kurtulus asamalari): [kart, bolge, bas, acilmaSure, merkez, bayrak] ---
	const kurtulus: [string, string, number, number, [number, number], BayrakTanimi][] = [
		['K1921', 'ankara1920', MUZIK.keman, DALGA_SURE, YER.samsun, BAYRAKLAR.osmanli1844],
		['K1921', 'dogu', 12.45, 0.55, YER.kars, DUZ_KIRMIZI],
		['K1921', 'guney', 14.95, 0.75, YER.adana, DUZ_KIRMIZI],
		['K1923', 'bati', 16.35, 1.0, YER.kocatepe, DUZ_KIRMIZI],
		['K1923', 'trakya', 17.55, 0.6, [27.3, 41.3], DUZ_KIRMIZI],
	];
	const kurtulusSon = 19.15;

	// Isik dalgasi (Samsun)
	const [sx, sy] = ekran(YER.samsun);
	const dalga = ara(t, MUZIK.keman, MUZIK.keman + DALGA_SURE, DALGA_EGRI);
	const dalgaOpak = t >= MUZIK.keman ? 1 - ara(t, MUZIK.keman + DALGA_SURE * 0.7, MUZIK.keman + DALGA_SURE + 0.2) : 0;
	// BayrakDolgu'nun acilma dairesiyle ayni yaricap: bolge kutusunun Samsun'a en uzak kosesi
	const ab = B('K1921', 'ankara1920');
	const [kx0, ky0] = don(ab.kutu[0], ab.kutu[1]);
	const [kx1, ky1] = don(ab.kutu[2], ab.kutu[3]);
	const dalgaR = (Math.hypot(Math.max(sx - kx0, kx1 - sx), Math.max(sy - ky0, ky1 - sy)) + 6) * dalga;

	// Kivilcim
	const kivilcimGor = pencere(t, 2.55, MUZIK.keman + 0.35, 0.35, 0.35);
	const kalp = kalpZarfi(t);
	const kivilcimSonuk = 1 - 0.6 * pencere(t, 10.45, 11.0, 0.15, 0.05);

	// Baskent yildizi: Istanbul -> Ankara (1923)
	const yildizUcus = ara(t, 19.0, 20.1);
	const [ix, iy] = ekran(YER.istanbul);
	const [ax, ay] = ekran(YER.ankara);
	const yx = ix + (ax - ix) * yildizUcus;
	const yy = iy + (ay - iy) * yildizUcus - Math.sin(Math.PI * yildizUcus) * 60;
	const yildizGor = pencere(t, 0.3, 47.0, 0.4, 0.4);

	// Suleyman Sah Turbesi (1921'den itibaren): Caber -> Karakozak (1973) -> Esme (2015)
	const turbe1 = ara(t, 35.0, 35.6);
	const turbe2 = ara(t, 38.75, 39.3);
	const tc = ekran(YER.turbeCaber);
	const tk = ekran(YER.turbeKarakozak);
	const te = ekran(YER.turbeEsme);
	const turbeX = tc[0] + (tk[0] - tc[0]) * turbe1 + (te[0] - tk[0]) * turbe2;
	const turbeY = tc[1] + (tk[1] - tc[1]) * turbe1 + (te[1] - tk[1]) * turbe2;
	const turbeGor = ara(t, 15.1, 15.5);
	const turbeEtiket = pencere(t, 15.15, 16.0, 0.2, 0.2) + pencere(t, 29.6, 36.3, 0.4, 0.3) + pencere(t, 38.6, 39.55, 0.2, 0.25);

	// Lozan sinirinin parlamasi (Cumhuriyet) ve gunes
	const cumhuriyetFlas = pencere(t, MUZIK.darbeler[1] - 0.05, MUZIK.darbeler[1] + 0.9, 0.06, 0.8);
	const gunes = ara(t, KELIME.yeni, MUZIK.darbeler[4], Easing.bezier(0.3, 0, 0.2, 1));
	const gunesSon = 1 - ara(t, MUZIK.darbeler[4] + 0.2, MUZIK.kirilmaBas + 1.2);

	// Misak-i Milli hayaleti
	const misak = ara(t, MUZIK.tutti, MUZIK.tutti + 0.5);
	const titreme = t >= MUZIK.tutti ? Math.floor(t * 20) : 0;
	const titX = (rastgele(titreme) - 0.5) * 3;
	const titY = (rastgele(titreme + 7) - 0.5) * 3;
	const sonme = 0.6 + 0.32 * Math.sin(t * 9.0) * Math.sin(t * 3.1) + 0.2 * (rastgele(Math.floor(t * 12)) - 0.5) * 2;

	// Hatay ve Kibris yakin planlarinda Turkiye dolgusu yari saydam (uydu ayrintisi ve odak bolge one cikar)
	const hatayOdak = 1 - Math.max(0.55 * pencere(t, 29.1, 35.6, 0.6, 0.9), 0.68 * pencere(t, 34.6, 39.9, 0.6, 0.9));
	const hatayDolguOdak = 1 - 0.55 * pencere(t, 34.5, 39.9, 0.6, 0.9);
	// Kibris: 1974 cikarmasi (Mersin -> Girne) ve 1983'te ilan edilen KKTC
	const kibrisAcilma = ara(t, 36.85, 37.45, cikis);
	const kibrisGor = t >= 36.85 ? 1 - 0.4 * ara(t, 40.0, 40.5) - 0.6 * ara(t, MUZIK.tutti - 0.3, MUZIK.tutti + 0.3) : 0;
	const turkDolgu = (bolge: SinirBolgesi, bayrak: BayrakTanimi, ek: Partial<React.ComponentProps<typeof BayrakDolgu>> = {}) => (
		<BayrakDolgu bolge={bolge} bayrak={bayrak} donustur={don} olcek={olcek} gorunum={DOLGU} {...ek} />
	);

	return (
		<AbsoluteFill>
			<UyduTaban
				mozaikler={MOZAIKLER}
				kamera={kamera}
				odak={ODAK}
				gorunum={{
					doygunluk,
					parlaklik,
					kontrast: 1.08,
					vinyet: 0.7,
					ustKarartma: 0.8,
					altKarartma: 0.75,
					renkKatmani,
				}}
			/>

			{/* Gunes: Turkiye'nin arkasindan yukselen altin isik */}
			{gunes * gunesSon > 0.001 ? (
				<AbsoluteFill style={{mixBlendMode: 'screen', opacity: gunes * gunesSon}}>
					<div
						style={{
							position: 'absolute',
							left: ax - 900,
							top: ay - 900,
							width: 1800,
							height: 1800,
							borderRadius: '50%',
							background: `radial-gradient(circle, rgba(255,246,220,0.78) 0%, rgba(240,212,140,0.42) ${7 + 8 * gunes}%, rgba(230,201,119,0.1) ${26 + 14 * gunes}%, rgba(230,201,119,0) 50%)`,
							transform: `scale(${0.35 + 0.65 * gunes})`,
						}}
					/>
					<div
						style={{
							position: 'absolute',
							left: ax - 1100,
							top: ay - 1100,
							width: 2200,
							height: 2200,
							borderRadius: '50%',
							background: `repeating-conic-gradient(from ${t * 8}deg, rgba(255,240,200,0.12) 0deg 4deg, rgba(255,240,200,0) 4deg 15deg)`,
							WebkitMaskImage: 'radial-gradient(circle, #000 6%, rgba(0,0,0,0.5) 24%, transparent 46%)',
							transform: `scale(${0.4 + 0.6 * gunes})`,
						}}
					/>
				</AbsoluteFill>
			) : null}

			{/* 1918 Osmanli: Mondros'ta elde kalan topraklar */}
			<AbsoluteFill style={{filter: `grayscale(${osmanliGri}) brightness(${1 - osmanliGri * 0.35})`}}>
				{turkDolgu(B('K1918', 'mondros'), BAYRAKLAR.osmanli1844, {acilma: osmanliAcilma, opaklik: osmanliOpak * (1 - ara(t, 4.1, 4.5)) * (1 - 0.4 * yakinlik), isik: t < 1.4 ? ara(t, 0.05, 1.35, (x) => x) : undefined})}
				{t >= 4.1 ? turkDolgu(B('K1918', 'mondros'), DUZ_KIRMIZI, {opaklik: osmanliOpak * ara(t, 4.1, 4.5) * (1 - 0.4 * yakinlik)}) : null}
			</AbsoluteFill>
			{kalanOpak > 0 ? (
				<AbsoluteFill style={{filter: 'grayscale(0.5) brightness(0.92)'}}>
					{turkDolgu(B('K1920', 'sevrOsmanli'), BAYRAKLAR.osmanli1844, {opaklik: kalanOpak})}
				</AbsoluteFill>
			) : null}

			{/* Isgal ve Sevr katmanlari */}
			{taramalar.map(([kart, id, bas, son, gorunum, merkez]) => {
				const op = pencere(t, bas, son, 0.3, 0.45);
				if (op <= 0) return null;
				return (
					<TaramaDolgu
						key={`${kart}-${id}`}
						bolge={B(kart, id)}
						donustur={don}
						gorunum={gorunum}
						opaklik={op * (t < MUZIK.keman ? 1 - 0.25 * osmanliGri : 1)}
						kayma={t * 6}
						acilma={ara(t, bas, bas + 0.55, cikis)}
						acilmaMerkezi={merkez ? ekran(merkez) : undefined}
					/>
				);
			})}

			{/* Sevr'den sonra kalan: kenar kalp atisiyla parlar */}
			{pencere(t, 6.0, 11.1, 0.4, 0.15) > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: pencere(t, 6.0, 11.1, 0.4, 0.15)}}>
					<path
						d={bolgeYolu(B('K1920', 'sevrOsmanli'), don)}
						fill="none"
						stroke={KREM}
						strokeWidth={2.6 + 2.4 * kalp}
						strokeOpacity={0.55 + 0.4 * kalp}
						strokeLinejoin="round"
						style={{filter: `drop-shadow(0 0 ${6 + 10 * kalp}px rgba(255,236,220,0.8))`}}
					/>
				</svg>
			) : null}

			{/* Kurtulus asamalari */}
			{t >= MUZIK.keman && t < kurtulusSon + 0.3
				? kurtulus.map(([kart, id, bas, sure, merkez, bayrak]) =>
						t >= bas ? (
							<React.Fragment key={id}>
								{turkDolgu(B(kart, id), bayrak, {
									acilma: ara(t, bas, bas + sure, id === 'ankara1920' ? DALGA_EGRI : Easing.bezier(0.25, 0.4, 0.3, 1)),
									acilmaMerkezi: ll(merkez),
									// o an kurtarilan bolge tam kirmizi; once kurtarilanlar yakin planda yari saydam
									opaklik:
										(1 - ara(t, kurtulusSon, kurtulusSon + 0.3)) *
										(1 - 0.5 * yakinlik * ara(t, bas + Math.max(0.9, sure), bas + Math.max(0.9, sure) + 0.5)),
									isik: id === 'ankara1920' ? ara(t, bas + 0.4, bas + 2.2) : undefined,
								})}
							</React.Fragment>
						) : null,
					)
				: null}

			{/* 1923 Lozan sinirlari (Cumhuriyet), Hatay Devleti, 1939 ve 2026 */}
			{t >= MUZIK.darbeler[1] - 0.05 && t < 40.6
				? turkDolgu(B('K1923', 'lozan'), BAYRAKLAR.turkiye, {acilma: 1, opaklik: ara(t, MUZIK.darbeler[1] - 0.05, MUZIK.darbeler[1] + 0.15) * hatayOdak})
				: null}
			{pencere(t, 28.6, 33.4, 0.4, 0.25) > 0 ? (
				<TaramaDolgu
					bolge={B('K1938', 'hatayDevleti')}
					donustur={don}
					gorunum={HATAY_DEVLETI}
					opaklik={pencere(t, 28.6, 33.4, 0.4, 0.25)}
					kayma={t * 8}
				/>
			) : null}
			{t >= KELIME.inkisafi && t < 40.8
				? turkDolgu(B('K1938', 'hatayDevleti'), DUZ_KIRMIZI, {
						acilma: ara(t, KELIME.inkisafi, KELIME.inkisafi + 0.8, cikis),
						acilmaMerkezi: ll(YER.antakya),
						isik: ara(t, KELIME.inkisafi + 0.3, KELIME.inkisafi + 1.6),
						opaklik: hatayDolguOdak,
					})
				: null}
			{/* Kibris: Kuzey Kibris (1974'ten beri fiili ayrim, 1983 KKTC; yalnizca Turkiye tanir) */}
			{kibrisGor > 0.001 ? (
				<TaramaDolgu
					bolge={B('K1974', 'kuzeyKibris')}
					donustur={don}
					gorunum={KIBRIS}
					opaklik={kibrisGor}
					kayma={t * 8}
					acilma={kibrisAcilma}
					acilmaMerkezi={ekran(YER.girne)}
				/>
			) : null}
			{pencere(t, 37.45, 38.6, 0.25, 0.3) > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: pencere(t, 37.45, 38.6, 0.25, 0.3)}}>
					<path
						d={bolgeYolu(B('K1974', 'kuzeyKibris'), don)}
						fill="none"
						stroke="#FFFFFF"
						strokeWidth={3.5}
						strokeLinejoin="round"
						style={{filter: 'drop-shadow(0 0 10px rgba(255,248,236,0.9))'}}
					/>
				</svg>
			) : null}
			{t >= 40.5
				? turkDolgu(B('K2026', 'tr2026'), BAYRAKLAR.turkiye, {
						acilma: 1,
						opaklik: ara(t, 40.5, 40.8),
						isik: t < MUZIK.tutti ? ara(t, KELIME.yeni, MUZIK.darbeler[4] + 0.6) : undefined,
						gorunum: {...DOLGU, isikGucu: 0.55},
					})
				: null}

			{/* Cumhuriyet: sinir parlamasi */}
			{cumhuriyetFlas > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: cumhuriyetFlas}}>
					<path
						d={bolgeYolu(B('K1923', 'lozan'), don)}
						fill="rgba(255,248,236,0.22)"
						stroke="#FFFFFF"
						strokeWidth={4}
						strokeLinejoin="round"
						style={{filter: 'drop-shadow(0 0 14px rgba(255,245,230,0.95))'}}
					/>
				</svg>
			) : null}

			{/* Isik dalgasi */}
			{dalgaOpak > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: dalgaOpak}}>
					<circle cx={sx} cy={sy} r={dalgaR} fill="none" stroke="rgba(255,250,240,0.95)" strokeWidth={14 + 26 * (1 - dalga)} style={{filter: 'blur(7px)'}} />
					<circle cx={sx} cy={sy} r={dalgaR} fill="none" stroke="#FFFFFF" strokeWidth={3.5} />
					<circle cx={sx} cy={sy} r={34 + dalga * 90} fill={`rgba(255,248,235,${(0.7 * (1 - dalga)).toFixed(3)})`} style={{filter: 'blur(14px)'}} />
				</svg>
			) : null}

			{/* Oklar: Yunan ilerleyisi (1921) ve Buyuk Taarruz (1922) */}
			<HaritaOku
				noktalar={[ll(YER.eskisehir), ll([31.3, 39.68]), ll(YER.polatli)]}
				donustur={don}
				gorunum={{...YUNAN_OKU, opaklik: pencere(t, 13.25, 15.1, 0.2, 0.5)}}
				ilerleme={ara(t, 13.25, 14.0) * (1 - 0.35 * ara(t, 14.2, 14.9))}
			/>
			{pencere(t, 14.0, 15.0, 0.08, 0.4) > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: pencere(t, 14.0, 15.0, 0.08, 0.4)}}>
					{(() => {
						const [px, py] = ekran(YER.polatli);
						return (
							<>
								<circle cx={px} cy={py} r={22 + 40 * ara(t, 14.0, 14.6)} fill="none" stroke={KREM} strokeWidth={3} opacity={1 - ara(t, 14.0, 14.6)} />
								<line x1={px - 30} y1={py - 40} x2={px - 30} y2={py + 40} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.9)) drop-shadow(0 2px 4px rgba(0,0,0,0.8))'}} />
							</>
						);
					})()}
				</svg>
			) : null}
			<HaritaOku
				noktalar={[ll(YER.kocatepe), ll([29.4, 38.68]), ll([28.2, 38.5]), ll(YER.izmir)]}
				donustur={don}
				gorunum={{...TURK_OKU, opaklik: pencere(t, 16.0, 17.9, 0.15, 0.5)}}
				ilerleme={ara(t, 16.05, 17.0, Easing.bezier(0.4, 0, 0.3, 1))}
			/>
			<HaritaOku
				noktalar={[ll(YER.kocatepe), ll([30.1, 39.4]), ll(YER.bursa)]}
				donustur={don}
				gorunum={{...TURK_OKU, kalinlik: 9, basBoyu: 30, basGenisligi: 32, opaklik: pencere(t, 16.2, 17.9, 0.15, 0.5)}}
				ilerleme={ara(t, 16.25, 17.1, Easing.bezier(0.4, 0, 0.3, 1))}
			/>

			{/* 1974: Mersin'den Girne'ye cikarma */}
			<HaritaOku
				noktalar={[ll(YER.mersin), ll([34.1, 36.02]), ll([33.36, 35.43])]}
				donustur={don}
				gorunum={{...TURK_OKU, kalinlik: 10, basBoyu: 32, basGenisligi: 34, opaklik: pencere(t, 36.4, 38.0, 0.15, 0.5)}}
				ilerleme={ara(t, 36.45, 37.05, Easing.bezier(0.4, 0, 0.3, 1))}
			/>

			{/* Montro: Bogazlar */}
			{pencere(t, 27.0, 28.6, 0.15, 0.4) > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: pencere(t, 27.0, 28.6, 0.15, 0.4)}}>
					{[YER.istanbul, YER.canakkale].map((p, i) => {
						const [x, y] = ekran(p);
						const r = ara(t, 27.0 + i * 0.12, 27.9 + i * 0.12);
						return (
							<g key={i}>
								<circle cx={x} cy={y} r={10 + 46 * r} fill="none" stroke={ALTIN} strokeWidth={3} opacity={1 - r * 0.7} />
								<circle cx={x} cy={y} r={7} fill={ALTIN} stroke="rgba(0,0,0,0.6)" strokeWidth={1.5} />
							</g>
						);
					})}
				</svg>
			) : null}

			{/* 1932 Agri Dagi */}
			{pencere(t, 25.4, 27.1, 0.2, 0.3) > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: pencere(t, 25.4, 27.1, 0.2, 0.3)}}>
					{(() => {
						const [x, y] = ekran(YER.agri);
						const r = ara(t, 25.4, 26.3);
						return (
							<>
								<circle cx={x} cy={y} r={10 + 40 * r} fill="none" stroke={KREM} strokeWidth={3} opacity={1 - r * 0.7} />
								<path d={`M${x - 14},${y + 9}L${x},${y - 13}L${x + 14},${y + 9}Z`} fill={KREM} stroke="rgba(0,0,0,0.7)" strokeWidth={1.5} />
							</>
						);
					})()}
				</svg>
			) : null}

			{/* Misak-i Milli: bugunku haritanin ustunde, isikli bir kuyrukla cizilen kesik hat. Hat yalnizca bugunku
			    sinirin disinda kalan yerde gorunur (Turkiye siniri maskelenir); hayalet bolgeler titrer ve muzikle parlar. */}
			{misak > 0
				? (() => {
						const misakYol = bolgeYolu(B('KMISAK', 'misak'), don);
						const trYol = bolgeYolu(B('K2026', 'tr2026'), don);
						const hayaletYol = bolgeYolu(B('KMISAK', 'hayalet'), don);
						const sartliYol = bolgeYolu(B('KMISAK', 'sartli'), don);
						const ciz = ara(t, MUZIK.tutti + 0.05, MUZIK.tutti + 1.9, Easing.bezier(0.42, 0.05, 0.3, 1));
						const kuyruk = 0.04;
						const kuyrukGor = 1 - ara(t, MUZIK.tutti + 1.75, MUZIK.tutti + 2.15);
						const dolgu = ara(t, MUZIK.tutti + 0.5, MUZIK.tutti + 1.9);
						const tamam = pencere(t, MUZIK.tutti + 1.85, MUZIK.tutti + 2.7, 0.08, 0.6);
						const vurgu = Math.max(tamam, ...MISAK_VURGU.map((v) => Math.exp(-(((t - v) / 0.14) ** 2))));
						const hatOpak = Math.max(0.5, Math.min(1, 0.6 + 0.42 * sonme + 0.4 * vurgu));
						return (
							<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: misak}}>
								<defs>
									<pattern id="misakTarama" patternUnits="userSpaceOnUse" width={11} height={11} patternTransform={`rotate(45) translate(${(t * 10) % 11} 0)`}>
										<line x1={0} y1={-1} x2={0} y2={12} stroke="rgba(255,240,240,0.75)" strokeWidth={1.8} />
									</pattern>
									<mask id="misakMaske" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
										<path d={misakYol} pathLength={1} fill="none" stroke="#FFFFFF" strokeWidth={70} strokeDasharray={`${ciz} 2`} strokeLinejoin="round" />
										<path d={trYol} fill="none" stroke="#000000" strokeWidth={18} strokeLinejoin="round" />
									</mask>
								</defs>
								<g opacity={dolgu} style={{filter: `drop-shadow(0 0 ${(10 + 12 * vurgu).toFixed(1)}px rgba(227,10,23,0.75))`}}>
									<path d={hayaletYol} fill={`rgba(227,10,23,${(0.3 + 0.18 * sonme + 0.15 * vurgu).toFixed(3)})`} fillRule="evenodd" />
									<path d={hayaletYol} fill="url(#misakTarama)" fillRule="evenodd" opacity={0.4 + 0.35 * sonme} />
									<path d={sartliYol} fill={`rgba(227,10,23,${(0.16 + 0.1 * sonme).toFixed(3)})`} fillRule="evenodd" />
									<path d={sartliYol} fill="url(#misakTarama)" fillRule="evenodd" opacity={0.25 + 0.2 * sonme} />
								</g>
								<g mask="url(#misakMaske)">
									<g transform={`translate(${titX.toFixed(2)} ${titY.toFixed(2)})`}>
										<path d={misakYol} fill="none" stroke="rgba(0,0,0,0.8)" strokeWidth={9.5} strokeDasharray="20 12" strokeDashoffset={-t * 24} strokeLinejoin="round" />
										<path
											d={misakYol}
											fill="none"
											stroke="#FFFFFF"
											strokeWidth={5.6}
											strokeOpacity={hatOpak}
											strokeDasharray="20 12"
											strokeDashoffset={-t * 24}
											strokeLinejoin="round"
											style={{filter: `drop-shadow(0 0 ${(5 + 14 * vurgu).toFixed(1)}px rgba(255,250,240,0.95))`}}
										/>
									</g>
								</g>
								{kuyrukGor > 0 ? (
									<g opacity={kuyrukGor}>
										<path
											d={misakYol}
											pathLength={1}
											fill="none"
											stroke="rgba(255,244,228,0.9)"
											strokeWidth={26}
											strokeLinecap="round"
											strokeDasharray={`${kuyruk} 2`}
											strokeDashoffset={-(ciz - kuyruk)}
											style={{filter: 'blur(10px)'}}
										/>
										<path
											d={misakYol}
											pathLength={1}
											fill="none"
											stroke="#FFFFFF"
											strokeWidth={7}
											strokeLinecap="round"
											strokeDasharray={`${kuyruk * 0.45} 2`}
											strokeDashoffset={-(ciz - kuyruk * 0.45)}
										/>
									</g>
								) : null}
							</svg>
						);
					})()
				: null}

			{/* Baskent yildizi */}
			{yildizGor > 0 ? <Yildiz x={t < 19.0 ? ix : yx} y={t < 19.0 ? iy : yy} r={13} opaklik={yildizGor} parlak={t >= 19.0 && t < 20.4} /> : null}

			{/* Suleyman Sah Turbesi */}
			{turbeGor > 0 ? <TurbeIsareti x={turbeX} y={turbeY} gor={turbeGor} etiket={Math.min(1, turbeEtiket)} solda={turbeX > 640} /> : null}

			{/* Kivilcim (Samsun) */}
			{kivilcimGor > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: kivilcimGor * kivilcimSonuk}}>
					<circle cx={sx} cy={sy} r={26 + 34 * kalp} fill="rgba(255,236,200,0.5)" style={{filter: 'blur(14px)'}} />
					<circle cx={sx} cy={sy} r={14 + 26 * Math.min(1, kalp)} fill="none" stroke="#FFF7E8" strokeWidth={2} opacity={0.7 * Math.min(1, kalp)} />
					<circle cx={sx} cy={sy} r={6 + 2.5 * kalp} fill="#FFFFFF" />
				</svg>
			) : null}

			{/* Isgal ve Sevr etiketleri */}
			<HaritaEtiketleri t={t} ekran={ekran} />

			{/* Kurtulus Savasi yakin planlarinda sehirler */}
			{SEHIRLER.map(([ad, konum, bas, son], i) => {
				const o = pencere(t, bas, son, 0.2, 0.25);
				if (o <= 0) return null;
				const [x, y] = ekran(konum);
				if (x < -40 || x > W + 40 || y < 380 || y > H) return null;
				return (
					<HaritaIsareti
						key={`${ad}-${i}`}
						x={x}
						y={y}
						etiket={ad}
						gorunurluk={o}
						nabiz={(t * 0.9) % 1}
						renk={KREM}
						yaziRengi={KREM}
						yaziTipi={yaziTipleri.etiket}
						boyut={27}
						etiketYonu={x > 700 ? 'sol' : 'sag'}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

const Yildiz: React.FC<{x: number; y: number; r: number; opaklik: number; parlak: boolean}> = ({x, y, r, opaklik, parlak}) => {
	const noktalar = Array.from({length: 10}, (_, i) => {
		const a = -Math.PI / 2 + (i * Math.PI) / 5;
		const rr = i % 2 === 0 ? r : r * 0.45;
		return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
	}).join(' ');
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: opaklik}}>
			{parlak ? <circle cx={x} cy={y} r={r * 2.6} fill="rgba(255,236,190,0.55)" style={{filter: 'blur(10px)'}} /> : null}
			<polygon points={noktalar} fill={ALTIN} stroke="rgba(0,0,0,0.75)" strokeWidth={1.6} strokeLinejoin="round" />
		</svg>
	);
};

const TurbeIsareti: React.FC<{x: number; y: number; gor: number; etiket: number; solda: boolean}> = ({x, y, gor, etiket, solda}) => (
	<AbsoluteFill style={{opacity: gor}}>
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			<circle cx={x} cy={y} r={15} fill="none" stroke={KREM} strokeWidth={2} opacity={0.75} />
			<line x1={x} y1={y} x2={x} y2={y + 46} stroke={KREM} strokeWidth={2.5} style={{filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.9))'}} />
			<circle cx={x} cy={y} r={7} fill={KIRMIZI} stroke={KREM} strokeWidth={2.5} />
		</svg>
		<Img
			src={staticFile('Ortak/Bayrak/TurkiyeBayragi.svg')}
			style={{position: 'absolute', left: x + 1, top: y + 22, width: 36, height: 24, outline: `1.5px solid ${KREM}`, boxShadow: '0 2px 6px rgba(0,0,0,0.8)'}}
		/>
		{etiket > 0 ? (
			<div
				style={{
					position: 'absolute',
					left: solda ? x - 14 : x + 46,
					top: y + 14,
					transform: solda ? 'translateX(-100%)' : undefined,
					textAlign: solda ? 'right' : 'left',
					opacity: etiket,
					whiteSpace: 'nowrap',
					textShadow: '0 2px 8px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9)',
				}}
			>
				<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 25, letterSpacing: 2, color: KREM}}>{'TOMB OF S\u00dcLEYMAN SHAH'}</div>
				<div style={{fontFamily: yaziTipleri.metin, fontSize: 21, color: KREM, opacity: 0.9}}>Turkish flag &amp; guards since 1921</div>
			</div>
		) : null}
	</AbsoluteFill>
);

// Kurtulus Savasi yakin planlarinda gosterilen sehirler: [ad, konum, bas, son]
const SEHIRLER: [string, [number, number], number, number][] = [
	['ANKARA', YER.ankara, 11.5, 18.95],
	['KARS', YER.kars, 12.5, 13.1],
	['ERZURUM', YER.erzurum, 12.5, 13.1],
	['\u0130ZM\u0130R', YER.izmir, 13.1, 17.6],
	['ESK\u0130\u015eEH\u0130R', YER.eskisehir, 13.1, 14.95],
	['POLATLI', YER.polatli, 14.0, 14.95],
	['AFYON', [30.54, 38.76], 13.3, 17.6],
	['ADANA', YER.adana, 15.0, 16.0],
	['ANTEP', [37.38, 37.06], 15.0, 16.0],
	['MARA\u015e', [36.94, 37.58], 15.0, 16.0],
	['URFA', [38.79, 37.16], 15.0, 16.0],
	['BURSA', YER.bursa, 16.0, 17.6],
	['ED\u0130RNE', [26.56, 41.68], 17.6, 18.95],
	['\u0130STANBUL', YER.istanbul, 17.6, 18.95],
];

// Bolge etiketleri: [metin, alt metin, konum, bas, son]
const ETIKETLER: [string, string | undefined, [number, number], number, number][] = [
	['BRITISH', undefined, [29.6, 41.35], 1.4, 4.1],
	['BRITISH', undefined, [43.4, 35.6], 1.5, 6.0],
	['FRENCH', undefined, [36.4, 37.35], 1.7, 6.0],
	['ITALIAN', undefined, [30.4, 37.05], 1.9, 6.0],
	['GREEK', undefined, [27.9, 38.75], 2.05, 4.1],
	['GREECE', undefined, [27.9, 38.75], 4.1, 6.1],
	['ARMENIAN', undefined, [43.6, 40.25], 2.15, 4.4],
	['GREECE', undefined, [27.0, 41.45], 4.2, 6.1],
	['ARMENIA', 'border by US arbitration, Nov 1920', [41.6, 39.75], 4.6, 6.1],
	['STRAITS', 'international', [29.1, 40.25], 4.4, 6.1],
	['SAMSUN', undefined, [36.33, 41.75], 2.6, 4.05],
	['NORTHERN CYPRUS', 'TRNC', [33.3, 35.7], 37.5, 39.45],
	['REPUBLIC OF CYPRUS', undefined, [33.05, 34.42], 37.6, 39.45],
	['MOSUL', 'Kirkuk, Sulaymaniyah', [43.6, 35.75], 48.15, SURE + 1],
	['WESTERN THRACE', 'plebiscite', [26.0, 42.05], 48.4, SURE + 1],
	['BATUMI', 'plebiscite', [41.9, 41.95], 48.6, SURE + 1],
];

const HaritaEtiketleri: React.FC<{t: number; ekran: (p: [number, number]) => [number, number]}> = ({t, ekran}) => (
	<>
		{ETIKETLER.map(([metin, alt, konum, bas, son], i) => {
			const o = pencere(t, bas, son, 0.2, 0.3);
			if (o <= 0) return null;
			const [x, y] = ekran(konum);
			const misak = bas >= MUZIK.tutti;
			return (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: x,
						top: y,
						transform: 'translate(-50%, -50%)',
						opacity: o * (misak ? 0.85 : 1),
						textAlign: 'center',
						whiteSpace: 'nowrap',
						textShadow: '0 2px 8px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.95)',
					}}
				>
					<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 25, letterSpacing: 3, color: misak ? ALTIN : KREM}}>{metin}</div>
					{alt ? <div style={{fontFamily: yaziTipleri.metin, fontSize: 19, color: misak ? ALTIN : KREM, opacity: 0.85}}>{alt}</div> : null}
				</div>
			);
		})}
	</>
);

// ---------- ust katmanlar ----------
const Ust: React.FC<{t: number}> = ({t}) => {
	const yil = akis(t, YILLAR, Easing.bezier(0.35, 0, 0.25, 1));
	const yilOnce = akis(t - 1 / FPS, YILLAR, Easing.bezier(0.35, 0, 0.25, 1));
	const baslik = BASLIKLAR.find((b) => t >= b.bas && t < b.son);
	const bGor = baslik ? (baslik.bas === 0 ? 1 - ara(t, baslik.son - 0.14, baslik.son) : pencere(t, baslik.bas, baslik.son, 0.16, 0.14)) : 0;
	const yaz = ALTYAZI.find((a) => t >= a.bas - 0.1 && t < a.son);
	const yGor = yaz ? pencere(t, yaz.bas - 0.1, yaz.son, 0.2, 0.25) : 0;

	const tuttiFlas = pencere(t, MUZIK.tutti - 0.02, MUZIK.tutti + 0.45, 0.02, 0.4);
	const keman = pencere(t, MUZIK.keman - 0.02, MUZIK.keman + 0.35, 0.02, 0.3);
	const gunesFlas = pencere(t, MUZIK.darbeler[4] - 0.03, MUZIK.darbeler[4] + 0.5, 0.03, 0.45);

	return (
		<AbsoluteFill>
			{/* Yil sayaci */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 150}}>
				<YilSayaci
					deger={yil}
					basamak={4}
					boyut={176}
					hiz={(yil - yilOnce) * FPS}
					stil={{fontFamily: yaziTipleri.baslik, fontWeight: 800, color: KREM, textShadow: '0 6px 26px rgba(0,0,0,0.85)', letterSpacing: -2}}
				/>
			</div>

			{/* Olay basligi */}
			{baslik && bGor > 0 ? (
				<div style={{position: 'absolute', left: 60, right: 60, top: 344, textAlign: 'center', opacity: bGor, transform: `translateY(${(1 - bGor) * 10}px)`}}>
					{baslik.vurgu ? (
						<div
							style={{
								fontFamily: yaziTipleri.baslik,
								fontWeight: 700,
								fontSize: baslik.ust.length > 16 ? 50 : 64,
								lineHeight: 1.05,
								color: '#FFFFFF',
								textShadow: '0 4px 24px rgba(0,0,0,0.9)',
							}}
						>
							{baslik.ust}
						</div>
					) : (
						<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: 5, color: KREM, textShadow: '0 3px 16px rgba(0,0,0,0.95)'}}>
							{baslik.ust}
						</div>
					)}
					{baslik.alt ? (
						<div
							style={{
								marginTop: 8,
								fontFamily: yaziTipleri.baslikItalik,
								fontStyle: 'italic',
								fontSize: baslik.alt.length > 48 ? 27 : 32,
								color: KREM,
								opacity: 0.9,
								textShadow: '0 3px 14px rgba(0,0,0,0.95)',
							}}
						>
							{baslik.alt}
						</div>
					) : null}
				</div>
			) : null}

			{/* Altyazi */}
			{yaz && yGor > 0 ? (
				<div style={{position: 'absolute', left: 70, right: 70, top: 1300, textAlign: 'center', opacity: yGor}}>
					<div
						style={{
							display: 'inline-block',
							padding: '10px 22px 14px',
							background: 'rgba(6,9,14,0.55)',
							borderRadius: 6,
							fontFamily: yaziTipleri.baslikItalik,
							fontStyle: 'italic',
							fontSize: 46,
							lineHeight: 1.18,
							color: '#FFFFFF',
							textShadow: '0 2px 10px rgba(0,0,0,0.9)',
						}}
					>
						{yaz.metin}
					</div>
				</div>
			) : null}

			{/* Flaslar */}
			{keman > 0 ? <AbsoluteFill style={{background: '#FFF8EE', opacity: 0.32 * keman, mixBlendMode: 'screen'}} /> : null}
			{gunesFlas > 0 ? <AbsoluteFill style={{background: '#FFF3D6', opacity: 0.22 * gunesFlas, mixBlendMode: 'screen'}} /> : null}
			{tuttiFlas > 0 ? <AbsoluteFill style={{background: '#FFFFFF', opacity: 0.55 * tuttiFlas}} /> : null}
		</AbsoluteFill>
	);
};

// Video saniyesi -> kurgu saniyesi (Plan.ts BUKME; parcali dogrusal)
const kurguZamani = (v: number) => {
	for (let i = 0; i < BUKME.length - 1; i++) {
		const [va, ka] = BUKME[i];
		const [vb, kb] = BUKME[i + 1];
		if (v <= vb) return ka + ((kb - ka) * (v - va)) / (vb - va);
	}
	const [vs, ks] = BUKME[BUKME.length - 1];
	return ks + (v - vs);
};

const TurkiyeVideo: React.FC = () => {
	const f = useCurrentFrame();
	const t = kurguZamani(f / FPS);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Harita t={t} />
			<Ust t={t} />
			<FilmGreni yogunluk={t < MUZIK.keman ? 0.1 : 0.06} olcek={1.1} cizik={t < MUZIK.keman ? 0.35 : 0} />
			{/* Kanal filigrani: video boyunca soluk ve sabit */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 1600,
					textAlign: 'center',
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: 26,
					letterSpacing: '0.42em',
					color: KREM,
					opacity: 0.46,
					textShadow: '0 2px 8px rgba(0,0,0,0.8)',
				}}
			>
				YASAR NIGIZ
			</div>
		</AbsoluteFill>
	);
};

export const TurkiyeKompozisyonlari: React.FC = () => (
	<Composition id="TurkiyeTarihi" component={TurkiyeVideo} durationInFrames={Math.round(VIDEO_SURE * FPS)} fps={FPS} width={W} height={H} />
);
