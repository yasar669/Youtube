// Ikinci Dunya Savasi: Almanya ve Italya (Shorts, 1080x1920, 60 fps). Celik Pakt (1939) gercek bir celik zincir olarak iki
// topu birbirine baglar. Almanya Polonya'ya ve Fransa'ya girer; Italya "hazir degilim" der, Fransa duserken katilir,
// Yunanistan'da geri itilir, Libya'da bozguna ugrar; zincir gerilir ve Almanya pesinden suruklenir. 1941'de Almanya doguya
// doner, Nisan 1941'de Yugoslavya ve Yunanistan Mihver arasinda bolusulur; Romanya ve Macaristan'la Sovyetler'e saldirir
// (muzigin dususu), Kasim 1942'de Mihver Avrupa'nin cogunu tutar, 1942-43'te geri cekilir; Muttefikler Sicilya'ya cikar,
// Italya teslim olur, Almanya kuzeyi isgal eder ve 13 Ekim 1943'te Italya Almanya'ya savas ilan eder: zincir kopar. 1945'te
// Almanya teslim olur; uc ay sonra (6 Agustos 1945) bir "gumm" ile Avrupa'daki toplar irkilip doguya bakar, kamera beyaz
// perdenin arkasinda Japonya'ya gecer (Japonya, Almanya gibi savas donemi bayragiyla: Japon ordusunun Yukselen Gunes
// bayragi): Hiroshima ve Nagasaki'nin stilize mantar bulutlari, Hiroshima harabelerinin kamu mali fotografi ve Japonya'nin
// teslimi (kanal sahibinin istegi; kurbanlar tahmini sayiyla anilir, saka yapilmaz). Kapanis
// ozeti Avrupa'da. Topraklar OpenHistoricalMap'in tarihli sinirlariyla buyur ve kuculur (Veri/KartTanimi.py).
// Karakterler ortak UlkeTopu ve CelikMigfer; video anlatimsizdir, muzik gomuludur. Zamanlama: Plan.ts. Olgular:
// Videolar/Shorts/IkinciDunyaSavasi/Arastirma/Kaynaklar.md. Almanya 1935-1945 resmi ulusal bayragiyla (gamali hac) cizilir;
// kanal sahibinin karari (2026-11-24), egitim baglami videonun icinde (tarihler, isgal ve soykirim satiri, yenilgi).
import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, Still, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, BayrakDolguGorunumu, SinirBolgesi, bolgeYolu} from '../../Ortak/Video/BayrakDolgu';
import {BAYRAKLAR, BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {GozIfadesi, TopZemini, UlkeTopu} from '../../Ortak/Video/UlkeTopu';
import {CelikMigfer, RommelKepi} from '../../Ortak/Video/TopSapkalari';
import {NaziAlmanyaYuzu, SovyetYuzu} from '../../Ortak/Video/TopYuzleri';
import {AskeriSimge} from '../../Ortak/Video/AskeriSimgeler';
import SinirVerisi from '../../../Public/Videolar/IkinciDunyaSavasi/Sinirlar.json';
import SinirVerisiJaponya from '../../../Public/Videolar/IkinciDunyaSavasi/SinirlarJaponya.json';
import DunyaTamNgZ3 from '../../../Public/Ortak/Uydu/DunyaTamNgZ3.json';
import AvrupaGenisNgZ5 from '../../../Public/Ortak/Uydu/AvrupaGenisNgZ5.json';
import AvrupaZ7 from '../../../Public/Ortak/Uydu/AvrupaZ7.json';
import JaponyaNgZ8 from '../../../Public/Ortak/Uydu/JaponyaNgZ8.json';
import {FAZ, FPS, H, SURE, T, VURUS, W, b} from './Plan';
import Fotolar from './Fotolar.json';

// Bu videonun dili: celik (soguk gumus) ve kopma kirmizisi; turuncu yok (Kural 12)
const CELIK = '#D9E7F3';
const CELIK_KOYU = '#8FA2B4';
const KIRMIZI = '#FF3B4E';
const KONTUR = '#0F141B';
const OKYANUS = '#21507F';

// ---------------------------------------------------------------- yardimcilar
type LL = [number, number];
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const il = (t: number, a: number, s: number, e: (x: number) => number = yumusak) => (s <= 0 ? (t >= a ? 1 : 0) : interpolate(t, [a, a + s], [0, 1], {...kenet, easing: e}));
const karis = (a: number, c: number, u: number) => a + (c - a) * u;
const aralik = (t: number, a: number, c: number, giris = 0.25, cikis = 0.25) => il(t, a, giris) * (1 - il(t, c - cikis, cikis));

// ---------------------------------------------------------------- harita
const M = (dosya: string, veri: unknown, ek: Partial<UyduMozaigi> = {}): UyduMozaigi => ({dosya: `Ortak/Uydu/${dosya}.jpg`, ...(veri as UyduMozaigi), ...ek});
// Japonya (z8) yalnizca 1945 yakin planinda gorunur; Avrupa cekimlerinde kadraj disindadir
const MOZAIKLER: UyduMozaigi[] = [
	M('DunyaTamNgZ3', DunyaTamNgZ3),
	M('AvrupaGenisNgZ5', AvrupaGenisNgZ5, {kenar: 2}),
	M('AvrupaZ7', AvrupaZ7, {kenar: 3, olcekAraligi: [34, 50]}),
	M('JaponyaNgZ8', JaponyaNgZ8, {kenar: 2, olcekAraligi: [100, 140]}),
];
// parlak ve serin sabah isigi (Kural 14): ciddiyet karanlikla degil renk ve kurguyla
const GORUNUM = {parlaklik: 1.2, kontrast: 1.06, doygunluk: 1.28, tonDondur: 2, golgeKaldirma: 'rgb(28, 70, 112)'};

type VeriKarti = {id: string; bolgeler: SinirBolgesi[]};
// Japonya (K1945) Avrupa kara maskesi degismesin diye ayri dosyada uretilir (Veri/KartTanimi.py)
const KARTLAR = [...(SinirVerisi as unknown as {kartlar: VeriKarti[]}).kartlar, ...(SinirVerisiJaponya as unknown as {kartlar: VeriKarti[]}).kartlar];
const B = (kart: string, id: string): SinirBolgesi => {
	const k = KARTLAR.find((x) => x.id === kart);
	const r = k?.bolgeler.find((x) => x.id === id);
	if (!r) throw new Error(`bolge yok: ${kart}/${id}`);
	return r;
};
const R = {
	almanya39: B('K1939', 'almanya'),
	italya39: B('K1939', 'italya'),
	arnavutluk39: B('K1939', 'arnavutluk'),
	libya: B('K1939', 'libya'),
	polonya: B('K1939', 'polonya'),
	fransa: B('K1939', 'fransa'),
	yunanistan: B('K1939', 'yunanistan'),
	britanya: B('K1939', 'britanya'),
	almanya39b: B('K1939B', 'almanya'),
	sovyet39b: B('K1939B', 'sovyet'),
	almanya40: B('K1940', 'almanya'),
	belcika40: B('K1940', 'belcika'),
	korsika: B('K1940', 'korsika'),
	isgal40: B('K1940', 'isgal'),
	isgalFransa: B('K1940', 'isgalFransa'),
	italya40: B('K1940', 'italya'),
	sovyet40: B('K1940', 'sovyet'),
	yugoslavya: B('K1941', 'yugoslavya'),
	yugoAlman: B('K1941', 'yugoAlman'),
	ndh: B('K1941', 'ndh'),
	italyaYugo: B('K1941', 'italyaYugo'),
	arnavutluk: B('K1941', 'arnavutluk'),
	macaristan: B('K1941', 'macaristan'),
	bulgaristan: B('K1941', 'bulgaristan'),
	bulgarYunan: B('K1941', 'bulgarYunan'),
	yunanAlman: B('K1941', 'yunanAlman'),
	yunanItalyan: B('K1941', 'yunanItalyan'),
	romanya40: B('K1941', 'romanya40'),
	slovakya: B('K1941', 'slovakya'),
	almanya42: B('K1942', 'almanya'),
	dogu42: B('K1942', 'dogu'),
	romanya42: B('K1942', 'romanya'),
	vichy42: B('K1942', 'vichy'),
	fransaItalyan: B('K1942', 'fransaItalyan'),
	kuzey43: B('K1943', 'kuzey'),
	guney43: B('K1943', 'guney'),
	almanItalyan: B('K1943', 'almanItalyan'),
	japonya: B('K1945', 'japonya'),
	kore: B('K1945', 'kore'),
};

// Italya'nin Fransa'daki bolgesi Korsika'siz: Eylul 1943'te Almanya yalnizca anakaradaki bolgeyi devraldi; Korsika Almanlara
// gecmedi, 4 Ekim 1943'te kurtuldu (Arastirma/Kaynaklar.md satir 24). Korsika'nin kutusundaki poligon cikarilir.
const FRANSA_ALMAN43 = ((): SinirBolgesi => {
	const r = R.fransaItalyan;
	const [kx0, ky0, kx1, ky1] = R.korsika.kutu;
	const icinde = ([x, y]: number[]) => x >= kx0 - 0.01 && x <= kx1 + 0.01 && y >= ky0 - 0.01 && y <= ky1 + 0.01;
	const p = r.p.filter((pol) => !pol[0].every(icinde));
	const k: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
	for (const pol of p)
		for (const [x, y] of pol[0]) {
			k[0] = Math.min(k[0], x);
			k[1] = Math.min(k[1], y);
			k[2] = Math.max(k[2], x);
			k[3] = Math.max(k[3], y);
		}
	return {...r, id: 'fransaAlman43', p, kutu: k};
})();

const kam = (lon: number, lat: number, olcek: number): Kamera => {
	const [x, y] = lonLatDunya(lon, lat);
	return {x, y, olcek};
};
const ODAK: [number, number] = [540, 1060];

const YER: Record<string, LL> = {
	berlin: [13.4, 52.52],
	varsova: [21.0, 52.23],
	paris: [2.35, 48.86],
	roma: [12.5, 41.9],
	moskova: [37.62, 55.75],
	stalingrad: [44.5, 48.7],
	leningrad: [30.3, 59.94],
	alamein: [28.95, 30.83],
	sicilya: [14.1, 37.5],
	brenner: [11.5, 47.0],
	belgrad: [20.46, 44.8],
	zagreb: [15.98, 45.81],
	budapeste: [19.04, 47.5],
	sofya: [23.32, 42.7],
	tiran: [19.82, 41.33],
	ljubljana: [14.5, 46.05],
	selanik: [22.94, 40.64],
	atina: [23.73, 37.98],
	kavala: [24.4, 40.94],
	bukres: [26.1, 44.43],
	yas: [27.6, 47.16],
	bratislava: [17.1, 48.15],
	vichy: [3.43, 46.13],
	nis: [7.26, 43.7],
	adriyatik: [16.0, 42.5],
	hiroshima: [132.45, 34.39],
	nagasaki: [129.87, 32.75],
};

// cekimler: her cekim onceki cekimin son kamerasindan `gecis` surede a'ya gecer, sonra bir sonraki cekime kadar a'dan
// b'ye yavasca kayar. Her olayda kamera o bolgeye gider (harita yonelim ve netlik notu).
type Cekim = {bas: number; gecis: number; a: Kamera; b: Kamera};
const CEKIMLER: Cekim[] = [
	{bas: 0, gecis: 0, a: kam(13.0, 47.6, 50), b: kam(13.1, 47.5, 55)},
	{bas: T.polonya - 0.35, gecis: 0.5, a: kam(16.0, 49.4, 50), b: kam(16.4, 49.4, 52)},
	{bas: T.fransa - 0.35, gecis: 0.5, a: kam(8.6, 47.0, 46), b: kam(8.9, 46.8, 47.5)},
	// Yunanistan: karsilasma boyunca kamera yavasca yakinlasir ve sinira kayar (5. surum; eskiden neredeyse sabitti, 8-10 sn
	// arasi goruntu duruyormus gibiydi)
	{bas: T.yunanistan - 0.5, gecis: 0.55, a: kam(18.6, 40.0, 54), b: kam(19.6, 39.7, 63)},
	{bas: T.libya - 1.0, gecis: 0.55, a: kam(20.2, 36.3, 46), b: kam(20.4, 36.4, 47.5)},
	// Nisan 1941: Libya'dan Balkanlar'a (Libya kiyisi altta, Macaristan ustte kalir)
	{bas: T.yugoslavyaGorunur - 0.1, gecis: 0.55, a: kam(20.6, 41.6, 48), b: kam(20.8, 41.4, 50)},
	// 1941: Mihver blogu Fransa'dan Sovyet sinirina tek kadrajda toplanir
	{bas: T.dogu - 0.35, gecis: 0.7, a: kam(21.0, 49.6, 28.5), b: kam(22.5, 49.8, 27.5)},
	// 22 Haziran 1941'e dogru gerilim: kamera sinira dogru yavasca yaklasir (6. surum; a onceki cekimin son hali, kesme gorunmez)
	{bas: T.tarih, gecis: 0, a: kam(22.5, 49.8, 27.5), b: kam(24.0, 50.4, 30.5)},
	{bas: T.barbarossa, gecis: 0.4, a: kam(32.0, 50.0, 27.5), b: kam(33.0, 49.9, 27)},
	// Kasim 1942: Mihver'in en genis hali, Atlantik'ten Stalingrad'a butun Avrupa
	{bas: T.zirve - 0.55, gecis: 0.6, a: kam(21.0, 53.0, 27), b: kam(21.3, 52.9, 27.6)},
	{bas: T.donum - 0.4, gecis: 0.5, a: kam(27.0, 44.0, 25.5), b: kam(26.0, 44.0, 26)},
	{bas: T.sicilya - 0.5, gecis: 0.55, a: kam(13.6, 40.3, 64), b: kam(13.7, 40.5, 67)},
	{bas: T.teslim - 0.45, gecis: 0.5, a: kam(12.8, 42.4, 54), b: kam(12.9, 42.6, 57)},
	// 6 Haziran 1944: Normandiya
	{bas: T.dday - 0.4, gecis: 0.55, a: kam(4.0, 49.2, 40), b: kam(4.8, 49.3, 41)},
	{bas: T.son1945 - 0.5, gecis: 0.6, a: kam(14.2, 48.9, 39), b: kam(13.8, 48.6, 42)},
	// 6-9 Agustos 1945: bati Japonya (Hiroshima sagda, Nagasaki solda); kesme beyaz perdenin arkasinda, yavas yaklasma
	{bas: T.japonya, gecis: 0, a: kam(131.23, 34.52, 182), b: kam(131.2, 34.45, 198)},
	// kapanis: Avrupa'ya donus (1945 cekiminin son hali)
	{bas: T.kapanis, gecis: 0, a: kam(13.7, 48.6, 42), b: kam(13.5, 48.45, 44)},
];
const cekimSuruklenme = (c: Cekim, t: number, son: number) => kameraYorumla(c.a, c.b, il(t, c.bas + c.gecis, Math.max(0.01, son - c.bas - c.gecis), Easing.linear));
const kameraAl = (t: number): Kamera => {
	let i = 0;
	for (let j = 0; j < CEKIMLER.length; j++) if (t >= CEKIMLER[j].bas) i = j;
	const c = CEKIMLER[i];
	const sonraki = CEKIMLER[i + 1]?.bas ?? SURE + 1;
	const hedef = cekimSuruklenme(c, t, sonraki);
	if (i === 0 || t >= c.bas + c.gecis) return hedef;
	const onceki = cekimSuruklenme(CEKIMLER[i - 1], c.bas, c.bas);
	return kameraYorumla(onceki, c.a, il(t, c.bas, c.gecis, Easing.bezier(0.55, 0, 0.25, 1)));
};
const ekranOlcegi = (k: Kamera) => Math.max(0.78, Math.min(1.25, Math.sqrt(k.olcek / 46)));

// muzik bolumleri: girişte hafif, hi-hat ile orta, dususten sonra tam vurus nabzi; atom sahnesinde muzik kisildigi icin
// nabiz neredeyse durur, kapanista geri gelir
const bolumGucu = (t: number) => (t < b(16) ? 0.35 : t < T.barbarossa ? 0.6 : t < T.atom ? 1 : t < T.kapanis ? 0.12 : 0.6);
const vurusNabzi = (t: number) => {
	const f = (((t - FAZ) % VURUS) + VURUS) % VURUS;
	return bolumGucu(t) * Math.exp(-f * 10);
};

const DARBELER: [number, number][] = [
	[T.polonya, 10],
	[T.fransa, 12],
	[T.yunanistan, 8],
	[T.hayir, 5],
	[T.geriItme, 12],
	[T.libya, 12],
	[T.yardim, 14],
	[T.yugoslavya, 12],
	[T.barbarossa, 26],
	[T.donum, 18],
	[T.donum + 0.5, 12],
	[T.sicilya, 14],
	[T.teslim, 14],
	[T.ilan, 26],
	[T.dday, 14],
	[T.son1945, 14],
	[T.atom, 30],
	[T.japonya, 14],
];
const sarsinti = (t: number): [number, number] => {
	let dx = 0;
	let dy = 0;
	for (const [an, guc] of DARBELER) {
		const d = t - an;
		if (d < 0 || d > 0.6) continue;
		const g = guc * Math.exp(-d * 8);
		dx += g * (random(`sx${an}${Math.round(d * 60)}`) - 0.5) * 2;
		dy += g * (random(`sy${an}${Math.round(d * 60)}`) - 0.5) * 2;
	}
	return [dx, dy];
};

// ---------------------------------------------------------------- bolge dolgulari
// Almanya: 1935-1945 resmi ulusal bayragi (kanal sahibinin karari). Cekirdekte (ilhak edilen Reich) beyaz daire ve gamali
// hac; isgal altindaki bolgeler ayni kirmizi (Alman denetimi), ulke sinirlari beyaz kenarla okunur. Daire her surumde 1939
// Almanya'sinin ic merkezinde sabit kalir (bolge buyurken ziplamaz).
const ALMANYA: BayrakTanimi = BAYRAKLAR.naziAlmanyasi;
const ALMANYA_KIRMIZI = '#DD0000';
const ISGAL: BayrakTanimi = {ad: 'German-occupied (red of the Nazi German flag)', zemin: {tur: 'duz', renk: ALMANYA_KIRMIZI}};
const ITALYA: BayrakTanimi = {...BAYRAKLAR.italyaKrallik, amblem: {...BAYRAKLAR.italyaKrallik.amblem, enCok: 150}};
// Japonya (1945): Japon ordusunun savas bayragi (Yukselen Gunes; kanal sahibinin istegi, Almanya'nin bayragi gibi savas
// donemi bayragi). Isinlarin merkezi (disk) Shikoku'da; cerceve kenari 16 dunya birimi -> disk capi ~1.4 birim
const JAPONYA_ORDU: BayrakTanimi = BAYRAKLAR.japonyaOrduIsinlari;
// Japonya'nin ilhak ettigi Kore: Japon savas bayraginin isin kirmizisi (Public/Ortak/Bayrak/JaponOrduBayragi.svg)
const JAPONYA_ILHAK: BayrakTanimi = {ad: 'Japanese-annexed (red of the Japanese war flag)', zemin: {tur: 'duz', renk: '#B0313F'}};
const JAPONYA_CERCEVE = ((): [number, number, number, number] => {
	const [x, y] = lonLatDunya(133.55, 33.75);
	return [x - 8, y - 8, x + 8, y + 8];
})();
// Italya'nin ilhak ve isgal bolgeleri: kalkansiz uc renk, her bolge kendi kutusunda (Arnavutluk ve Yunanistan kirmizi
// seride dusmesin, Alman kirmizisiyla karismasin)
const ITALYA_BOLGE: BayrakTanimi = {ad: 'Italian-annexed or occupied', zemin: BAYRAKLAR.italyaKrallik.zemin};
// Sovyetler Birligi: koyu ve yari saydam kirmizi; Alman kirmizisindan parlaklik ve saydamlikla ayrilir. Amblem topta
// durur (bolgenin ic merkezi Urallarda kaldigi icin haritada kadraj kenarinda kesik gorunurdu)
const SOVYET: BayrakTanimi = {ad: 'Soviet Union (1936-1955)', zemin: {tur: 'duz', renk: '#8E0D1C'}};
const BRITANYA: BayrakTanimi = {
	ad: 'United Kingdom',
	zemin: {tur: 'resim', dosya: 'Ortak/Bayrak/BirlesikKrallikBayragi.png', oran: 1280 / 768, odak: [0.5, 0.5], renk: '#0B2A73', yerlesim: 'sigdir', sigdirOlcek: 0.92, sigdirMerkez: 'merkez'},
};
const NEON = {renk: '#FFFFFF', kalinlik: 8, bulaniklik: 7, opaklik: 0.9};
const DOLGU_GORUNUM: BayrakDolguGorunumu = {
	kenarRenk: '#FFFFFF',
	kenarKalinlik: 2.4,
	kenarOpaklik: 1,
	golge: {renk: 'rgba(0,0,0,0.32)', bulaniklik: 10, kayma: 6},
	icGolge: 0.1,
	isikGucu: 0.42,
	kenarParlama: NEON,
};
// cekirdek Almanya'nin her surumunde daire ayni yerde (Hessen-Turingiya; acilista Berlin'deki topun arkasinda kalmaz) ve
// 1939 Almanya'sinin ic yaricapiyla ayni boyda durur
const cekirdek = (r: SinirBolgesi): SinirBolgesi => ({...r, merkez: lonLatDunya(10.3, 51.0), yaricap: R.almanya39.yaricap});
const beyazlama = (t: number, an: number) => (t >= an && t < an + 0.7 ? 0.55 * Math.exp(-(t - an) * 7) : 0);
const isikBandi = (t: number, an: number) => (t >= an && t < an + 1.1 ? (t - an) / 1.1 : undefined);
const dunya = (ll: LL) => lonLatDunya(ll[0], ll[1]);

const Topraklar: React.FC<{t: number; kamera: Kamera; kapak?: boolean}> = ({t, kamera, kapak}) => {
	const d = ekranDonusumu(kamera, ODAK);
	const nabiz = vurusNabzi(t);
	const gorunum: BayrakDolguGorunumu = {...DOLGU_GORUNUM, kenarParlama: {...NEON, opaklik: 0.62 + 0.38 * nabiz, kalinlik: NEON.kalinlik + 4 * nabiz}};
	const kumas = {guc: 0.11, faz: t * 0.35, dalgaBoyu: 9};
	// 1945: butun Mihver bolgeleri Berlin'e dogru cozulur
	const cokus = kapak ? 0 : il(t, T.son1945 - 0.1, 1.2, Easing.inOut(Easing.cubic));
	const dolgu = (
		anahtar: string,
		bolge: SinirBolgesi,
		bayrak: BayrakTanimi,
		o: {opaklik: number; acilma?: number; merkez?: LL; an?: number; cerceve?: [number, number, number, number]},
	) => {
		const acilma = o.acilma ?? 1;
		if (o.opaklik <= 0.001 || acilma <= 0.001) return null;
		return (
			<BayrakDolgu
				key={anahtar}
				bolge={bolge}
				bayrak={bayrak}
				donustur={d}
				olcek={kamera.olcek}
				opaklik={o.opaklik}
				acilma={acilma}
				acilmaMerkezi={o.merkez ? dunya(o.merkez) : undefined}
				gorunum={gorunum}
				kumas={kumas}
				cerceve={o.cerceve}
				beyazlama={o.an !== undefined ? beyazlama(t, o.an) : 0}
				isik={o.an !== undefined ? isikBandi(t, o.an) : undefined}
			/>
		);
	};
	if (kapak)
		return (
			<AbsoluteFill>
				{dolgu('almanya39', cekirdek(R.almanya39), ALMANYA, {opaklik: 0.95})}
				{dolgu('italya39', R.italya39, ITALYA, {opaklik: 0.95, cerceve: R.italya39.kutu})}
				{dolgu('arnavutluk39', R.arnavutluk39, ITALYA_BOLGE, {opaklik: 0.95})}
			</AbsoluteFill>
		);
	const ac = (an: number, s = 0.55) => il(t, an, s, Easing.out(Easing.cubic));
	// isgal bolgeleri kendi merkezlerinden acilir, 1945'te Berlin'e dogru cozulur
	const yon = (m: LL): LL => (t < T.son1945 - 0.2 ? m : YER.berlin);
	// Almanya cekirdegi: 1939 -> Ekim 1939 -> 1940 -> 1941-45 (her surum oncekinin uzerinde Berlin'den acilir)
	const a39b = ac(T.polonya - 0.05, 0.7);
	const a40 = ac(T.fransa - 0.05, 0.7);
	const a42 = ac(T.barbarossa, 0.5);
	const bitis = 1 - il(t, T.son1945 + 1.2, 0.5);
	const almanyaOpak = 0.93 * bitis;
	const isgalOpak = 0.9 * bitis;
	// dogu: Barbarossa supurmesi (Varsova'dan), 1943'te dogudan geri cekilme
	const doguAc = il(t, T.barbarossa, T.zirve - T.barbarossa + 0.25, Easing.out(Easing.cubic)) * (1 - 0.36 * il(t, T.donum, 1.3));
	const italyaGenel = 1 - il(t, T.teslim, 0.5);
	const libyaOpak = 0.95 * (1 - il(t, T.afrika, 0.8));
	// Sovyetler Birligi Almanya doguya donunce belirir (koyu ve yari saydam: Mihver kirmizisindan ayrilir)
	const sovyetOpak = 0.6 * il(t, T.dogu - 0.25, 0.4);
	// Mihver muttefikleri savas boyunca kendi bayraklariyla durur (5. surum, kanal sahibinin karari: 3. surumdeki "tek Mihver
	// rengi" dalgasi kaldirildi, "her ulke kendi rengine"); kirmizi yalnizca Almanya ve Almanya'nin isgal ettigi yerlerdir
	const mihver = (an: number) => 0.92 * il(t, an, 0.3) * (1 - cokus);
	// Temmuz 1941: Romanya Besarabya ve Kuzey Bukovina'yi geri alir, Transnistriya'yi yonetir (ayni bayrak, ayni cerceve)
	const r42 = ac(T.barbarossa + 0.15, 0.9);
	// Kasim 1942 (Anton harekati): Almanya Vichy bolgesini, Italya guneydogu Fransa'yi ve Korsika'yi isgal eder
	const anton = ac(T.zirve - 0.1, 0.8);
	// Eylul 1943: Italya'nin isgal bolgeleri (Balkanlar, Yunanistan, guney Fransa) Almanya'ya gecer; Italyan renkleri Alman
	// kirmizisi ustlerini kapladiktan sonra kalkar
	const almanAlir = ac(T.teslim + 0.1, 0.9);
	const italyanGider = 1 - il(t, T.teslim + 1.0, 0.3);
	// D-Day: Fransa ve Belcika'daki Alman kirmizisi Normandiya'dan doguya cekilir (Berlin'e dogru daralir)
	const kurtulus = il(t, T.dday + 0.3, 1.7, Easing.inOut(Easing.cubic));
	return (
		<AbsoluteFill>
			{dolgu('britanya', R.britanya, BRITANYA, {opaklik: 0.92 * il(t, T.polonya + 0.4, 0.5)})}
			{dolgu('fransa', R.fransa, BAYRAKLAR.fransa, {opaklik: 0.9 * il(t, T.polonya + 0.4, 0.5), an: T.fransaGorunur})}
			{dolgu('sovyet', R.sovyet40, SOVYET, {opaklik: sovyetOpak, an: T.dogu})}
			{dolgu('polonya', R.polonya, BAYRAKLAR.polonya, {opaklik: 0.92 * il(t, T.polonyaGorunur, 0.3) * (1 - il(t, T.polonya + 0.2, 0.45)), an: T.polonyaGorunur})}
			{dolgu('yunanistan', R.yunanistan, BAYRAKLAR.yunanistan, {opaklik: 0.94 * (il(t, T.yunanistanGorunur, 0.3) * (1 - il(t, T.bolusme + 0.5, 0.35)) + il(t, T.son1945 + 0.6, 0.5)), an: T.yunanistanGorunur})}
			{dolgu('yugoslavya', R.yugoslavya, BAYRAKLAR.yugoslavyaKrallik, {opaklik: 0.94 * il(t, T.yugoslavyaGorunur, 0.3) * (1 - il(t, T.yugoslavya + 0.6, 0.3)), an: T.yugoslavyaGorunur})}
			{dolgu('yugoslavya45', R.yugoslavya, BAYRAKLAR.yugoslavya1945, {opaklik: 0.94 * il(t, T.son1945 + 0.6, 0.5)})}
			{/* Mihver muttefikleri kendi bayraklariyla (1945'e kadar) */}
			{dolgu('macaristan', R.macaristan, BAYRAKLAR.macaristanKrallik, {opaklik: mihver(T.yugoslavya), acilma: ac(T.yugoslavya + 0.05), merkez: YER.budapeste})}
			{dolgu('ndh', R.ndh, BAYRAKLAR.hirvatistanNdh, {opaklik: mihver(T.yugoslavya), acilma: ac(T.yugoslavya + 0.1), merkez: YER.zagreb})}
			{dolgu('bulgaristan', R.bulgaristan, BAYRAKLAR.bulgaristanCarlik, {opaklik: mihver(T.yugoslavya), acilma: ac(T.yugoslavya + 0.15), merkez: YER.sofya})}
			{dolgu('bulgarYunan', R.bulgarYunan, BAYRAKLAR.bulgaristanCarlik, {opaklik: mihver(T.bolusme), acilma: ac(T.bolusme + 0.1), merkez: YER.kavala, cerceve: R.bulgaristan.kutu})}
			{dolgu('slovakya', R.slovakya, BAYRAKLAR.slovakya1939, {opaklik: mihver(T.dogu + 0.3), acilma: ac(T.dogu + 0.3), merkez: YER.bratislava})}
			{dolgu('romanya40', R.romanya40, BAYRAKLAR.romanyaKrallik, {opaklik: mihver(T.dogu + 0.4) * (r42 >= 1 ? 0 : 1), acilma: ac(T.dogu + 0.4), merkez: YER.bukres, cerceve: R.romanya42.kutu})}
			{dolgu('romanya42', R.romanya42, BAYRAKLAR.romanyaKrallik, {opaklik: 0.92 * (1 - cokus), acilma: r42, merkez: YER.yas, cerceve: R.romanya42.kutu})}
			{/* Italya, Libya ve Italyan bolgeleri kendi renkleriyle; Eylul 1943'te Italyan bolgeleri Almanya'ya gecer */}
			{dolgu('libya', R.libya, ITALYA, {opaklik: libyaOpak})}
			{dolgu('italya39', R.italya39, ITALYA, {opaklik: 0.94 * (1 - il(t, T.yugoslavya + 0.3, 0.3)), cerceve: R.italya39.kutu})}
			{dolgu('arnavutluk39', R.arnavutluk39, ITALYA_BOLGE, {opaklik: 0.94 * (1 - il(t, T.yugoslavya + 0.6, 0.3))})}
			{dolgu('italya40', R.italya40, ITALYA, {opaklik: 0.94 * italyaGenel * il(t, T.yugoslavya, 0.3), cerceve: R.italya39.kutu})}
			{dolgu('arnavutluk', R.arnavutluk, ITALYA_BOLGE, {opaklik: 0.94 * italyanGider, acilma: ac(T.yugoslavya + 0.12), merkez: YER.tiran})}
			{dolgu('italyaYugo', R.italyaYugo, ITALYA_BOLGE, {opaklik: 0.94 * italyanGider, acilma: ac(T.yugoslavya + 0.12), merkez: YER.ljubljana})}
			{dolgu('yunanItalyan', R.yunanItalyan, ITALYA_BOLGE, {opaklik: 0.94 * italyanGider, acilma: ac(T.bolusme + 0.05), merkez: YER.atina})}
			{/* Italya'nin Fransa'daki bolgesi Italya'nin cercevesinde: yesil serit Italya'nin devami gibi okunur (kendi kutusunda
			    Korsika uc rengin kirmizi seridine dusup Alman isgali gibi gorunuyordu) */}
			{dolgu('fransaItalyan', R.fransaItalyan, ITALYA_BOLGE, {opaklik: 0.94 * italyanGider, acilma: anton, merkez: YER.nis, cerceve: R.italya39.kutu})}
			{dolgu('guney43', R.guney43, ITALYA, {opaklik: 0.95 * il(t, T.teslim, 0.4), cerceve: R.italya39.kutu})}
			{dolgu('kuzeyItalya', R.kuzey43, ITALYA, {opaklik: 0.95 * il(t, T.son1945 + 0.3, 0.5), cerceve: R.italya39.kutu})}
			{/* Almanya: cekirdek gamali hacli bayrakla; isgal ettigi bolgeler ayni kirmizi. Vichy Fransasi 1940-42 kendi bayragiyla
			    (rejim Fransiz uc rengini kullandi; alttaki Fransa dolgusu gorunur), Kasim 1942'de Almanya ve Italya isgal eder */}
			{dolgu('almanya39', cekirdek(R.almanya39), ALMANYA, {opaklik: almanyaOpak * (a39b >= 1 ? 0 : 1)})}
			{dolgu('almanya39b', cekirdek(R.almanya39b), ALMANYA, {opaklik: almanyaOpak * (a40 >= 1 ? 0 : 1), acilma: a39b * (1 - cokus), merkez: YER.berlin})}
			{dolgu('almanya40', cekirdek(R.almanya40), ALMANYA, {opaklik: almanyaOpak * (a42 >= 1 ? 0 : 1), acilma: a40 * (1 - cokus), merkez: YER.berlin})}
			{dolgu('almanya42', cekirdek(R.almanya42), ALMANYA, {opaklik: almanyaOpak, acilma: a42 * (1 - cokus), merkez: YER.berlin})}
			{dolgu('isgal40', R.isgal40, ISGAL, {opaklik: isgalOpak, acilma: il(t, T.fransa - 0.05, 0.8) * (1 - cokus), merkez: YER.berlin})}
			{dolgu('belcika', R.belcika40, ISGAL, {opaklik: isgalOpak, acilma: il(t, T.fransa - 0.05, 0.8) * (1 - kurtulus) * (1 - cokus), merkez: YER.berlin})}
			{dolgu('isgalFransa', R.isgalFransa, ISGAL, {opaklik: isgalOpak, acilma: il(t, T.fransa, 0.6) * (1 - kurtulus) * (1 - cokus), merkez: YER.berlin})}
			{dolgu('vichy42', R.vichy42, ISGAL, {opaklik: isgalOpak, acilma: anton * (1 - kurtulus) * (1 - cokus), merkez: t < T.dday ? YER.vichy : YER.berlin})}
			{dolgu('fransaAlman43', FRANSA_ALMAN43, ISGAL, {opaklik: isgalOpak, acilma: almanAlir * (1 - kurtulus) * (1 - cokus), merkez: t < T.dday ? YER.nis : YER.berlin})}
			{/* Korsika Fransiz oldugu donemlerde kendi kutusunda kucuk bir uc renkle (Fransa dolgusunun cercevesinde kirmizi seride
			    dusuyordu): 1940-42 Vichy, Kasim 1942'de Italyan isgali, Eylul 1943'te Italyan renginden dogrudan Fransiz uc rengine
			    (ada 4 Ekim 1943'te kurtuldu; Alman kirmizisina hic boyanmaz) */}
			{dolgu('korsika', R.korsika, BAYRAKLAR.fransa, {opaklik: 0.9 * (il(t, T.polonya + 0.4, 0.5) * (1 - il(t, T.zirve - 0.1, 0.4)) + il(t, T.teslim + 0.7, 0.4))})}
			{dolgu('yugoAlman', R.yugoAlman, ISGAL, {opaklik: isgalOpak, acilma: ac(T.yugoslavya) * (1 - cokus), merkez: yon(YER.belgrad)})}
			{dolgu('yunanAlman', R.yunanAlman, ISGAL, {opaklik: isgalOpak, acilma: ac(T.bolusme) * (1 - cokus), merkez: yon(YER.selanik)})}
			{dolgu('arnavutlukAlman', R.arnavutluk, ISGAL, {opaklik: isgalOpak, acilma: almanAlir * (1 - cokus), merkez: yon(YER.tiran)})}
			{dolgu('italyaYugoAlman', R.italyaYugo, ISGAL, {opaklik: isgalOpak, acilma: almanAlir * (1 - cokus), merkez: yon(YER.ljubljana)})}
			{dolgu('yunanItalyanAlman', R.yunanItalyan, ISGAL, {opaklik: isgalOpak, acilma: almanAlir * (1 - cokus), merkez: yon(YER.atina)})}
			{dolgu('dogu42', R.dogu42, ISGAL, {opaklik: isgalOpak, acilma: doguAc * (1 - cokus), merkez: yon(YER.varsova)})}
			{dolgu('kuzey43', R.kuzey43, ISGAL, {opaklik: isgalOpak * il(t, T.teslim, 0.3), acilma: il(t, T.teslim, 0.9, Easing.out(Easing.cubic)) * (1 - cokus), merkez: yon(YER.brenner)})}
			{/* Agustos 1945: Mihver'in son uyesi Japonya, kanal sahibinin istegiyle Japon ordusunun savas bayragi (Yukselen Gunes)
			    ile: disk Shikoku'da, isinlar butun adalara yayilir; 1910-1945 arasinda Japonya'ya ilhak edilmis Kore, Almanya'nin
			    isgal bolgeleri gibi isgalcinin rengi: Japon bayraginin kirmizisi. Avrupa'daki 1945 cozulmesinden etkilenmez,
			    kesmede bombanin isigi uzerinden gecer */}
			{dolgu('kore', R.kore, JAPONYA_ILHAK, {opaklik: 0.9 * il(t, T.atom, 0.2), an: T.japonya})}
			{dolgu('japonya', R.japonya, JAPONYA_ORDU, {opaklik: 0.93 * il(t, T.atom, 0.2), an: T.japonya, cerceve: JAPONYA_CERCEVE})}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- karakterler
type TopTuru = 'almanya' | 'italya' | 'polonya' | 'fransa' | 'yunanistan' | 'britanya' | 'sovyet' | 'abd' | 'yugoslavya' | 'macaristan' | 'romanya' | 'bulgaristan' | 'turkiye' | 'isvicre' | 'rommel' | 'japonya';
const BAYRAK = 'Ortak/Bayrak/';
// Almanya topu: 1935-1945 bayraginin kirmizisi; migfer ustte, beyaz daire ve gamali hac gozlerin altinda
const ZEMIN: Record<TopTuru, TopZemini> = {
	almanya: {tur: 'duz', renk: '#DD0000'},
	italya: {tur: 'duz', renk: '#FFFFFF'},
	polonya: {tur: 'resim', dosya: BAYRAK + 'PolonyaBayragi.svg', oran: 1.6, odak: [0.5, 0.5]},
	fransa: {tur: 'resim', dosya: BAYRAK + 'FransaBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
	yunanistan: {tur: 'resim', dosya: BAYRAK + 'YunanistanBayragi.svg', oran: 1.5, odak: [0.42, 0.55], renk: '#0D5EAF'},
	britanya: {tur: 'resim', dosya: BAYRAK + 'BirlesikKrallikBayragi.png', oran: 1280 / 768, odak: [0.5, 0.5]},
	sovyet: {tur: 'duz', renk: '#C20A0A'},
	abd: {tur: 'resim', dosya: BAYRAK + 'AbdBayragi1912.png', oran: 1280 / 674, olcek: 1.05, odak: [0.33, 0.45], renk: '#FFFFFF'},
	yugoslavya: {tur: 'resim', dosya: BAYRAK + 'YugoslavyaBayragi.svg', oran: 2, odak: [0.5, 0.5]},
	macaristan: {tur: 'resim', dosya: BAYRAK + 'MacaristanBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
	romanya: {tur: 'resim', dosya: BAYRAK + 'RomanyaBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
	bulgaristan: {tur: 'resim', dosya: BAYRAK + 'BulgaristanBayragi.svg', oran: 5 / 3, odak: [0.5, 0.5]},
	turkiye: {tur: 'resim', dosya: BAYRAK + 'TurkiyeBayragi.svg', oran: 1.5, odak: [0.43, 0.5]},
	isvicre: {tur: 'duz', renk: '#DA291C'},
	// Rommel (Afrika Korps): Almanya topunun cole kepli bicimi
	rommel: {tur: 'duz', renk: '#DD0000'},
	// Japonya: Japon ordusunun savas bayragi (Yukselen Gunes, 1870-1945; kanal sahibinin istegi); disk topun ortasinda
	japonya: {tur: 'resim', dosya: BAYRAK + 'JaponOrduBayragi.svg', oran: 1.5, odak: [0.5, 0.5], renk: '#FFFFFF'},
};
const TABAN_CAP: Record<TopTuru, number> = {almanya: 212, italya: 202, polonya: 165, fransa: 170, yunanistan: 165, britanya: 176, sovyet: 296, abd: 186, yugoslavya: 168, macaristan: 164, romanya: 164, bulgaristan: 160, turkiye: 168, isvicre: 120, rommel: 176, japonya: 196};

const KALKAN = 'M0,0 H300 V236 Q300,296 236,318 Q178,334 150,360 Q122,334 64,318 Q0,296 0,236 Z';
// Almanya topu: migfer ustteki ucte biri ortuyor; 1935-1945 bayraginin beyaz dairesi ve 45 derece donuk gamali haci
// gozlerin altinda (HakenkreuzDiski.svg ile ayni cizim)
const AlmanyaYuzu = NaziAlmanyaYuzu;

// Isvicre topu: kirmizi ve gozlerin altinda beyaz hac (kollar genisliginden 1/6 uzun)
const IsvicreYuzu: React.FC<{cap: number}> = ({cap}) => {
	const D = cap;
	const w = D * 0.115;
	const a = D * 0.19;
	const cx = D * 0.5;
	const cy = D * 0.66;
	return (
		<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0}}>
			<rect x={cx - w / 2} y={cy - a} width={w} height={2 * a} fill="#FFFFFF" />
			<rect x={cx - a} y={cy - w / 2} width={2 * a} height={w} fill="#FFFFFF" />
		</svg>
	);
};

// Japonya topu: bayrak zeminde (Yukselen Gunes); bombadan sonra topun uzerine yavasca kurum lekeleri cokar (yikimin
// sembolu; yara, kan veya agiz cizilmez)
const JaponyaYuzu: React.FC<{cap: number; kurum: number}> = ({cap, kurum}) => {
	const D = cap;
	const LEKE = '#3B4047';
	if (kurum <= 0.01) return null;
	return (
		<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0}}>
			{kurum > 0.01 ? (
				<g opacity={kurum} style={{filter: `blur(${(D * 0.035).toFixed(1)}px)`}}>
					<ellipse cx={D * 0.17} cy={D * 0.34} rx={D * 0.17} ry={D * 0.11} fill={LEKE} opacity={0.6} />
					<ellipse cx={D * 0.86} cy={D * 0.6} rx={D * 0.15} ry={D * 0.13} fill={LEKE} opacity={0.55} />
					<ellipse cx={D * 0.34} cy={D * 0.9} rx={D * 0.22} ry={D * 0.09} fill={LEKE} opacity={0.5} />
					<ellipse cx={D * 0.7} cy={D * 0.13} rx={D * 0.12} ry={D * 0.07} fill={LEKE} opacity={0.45} />
				</g>
			) : null}
		</svg>
	);
};

// irkilme: topun ustunde zipla-belir-kaybol unlem (gumm aninda)
const Unlem: React.FC<{x: number; y: number; cap: number; dt: number}> = ({x, y, cap, dt}) => {
	if (dt < 0 || dt > 0.95 || cap <= 1) return null;
	const u = interpolate(dt, [0, 0.12, 0.2, 0.75, 0.95], [0, 1.25, 1, 1, 0], kenet);
	const boy = cap * 0.46;
	return (
		<div style={{position: 'absolute', left: x + cap * 0.3, top: y - cap * 1.12, transform: `translate(-50%, -100%) scale(${u}) rotate(${(8 * Math.sin(dt * 40)).toFixed(1)}deg)`, transformOrigin: '50% 100%', opacity: Math.min(1, u * 1.5), fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: boy, lineHeight: 1, color: '#FFFFFF', WebkitTextStroke: `${Math.max(3, boy * 0.09).toFixed(1)}px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: `0 0 ${(boy * 0.25).toFixed(0)}px rgba(255,255,255,0.7)`}}>
			!
		</div>
	);
};

// tarafsiz ulkeler uyur: topun ustunde yukselip kaybolan "z" harfleri
const Uyku: React.FC<{x: number; y: number; cap: number; t: number; opaklik: number}> = ({x, y, cap, t, opaklik}) => {
	if (opaklik <= 0 || cap <= 1) return null;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: opaklik}}>
			{[0, 1, 2].map((i) => {
				const f = (t * 0.55 + i / 3) % 1;
				const boy = cap * (0.15 + 0.14 * f);
				return (
					<text key={i} x={x + cap * (0.28 + 0.42 * f)} y={y - cap * (0.92 + 0.5 * f)} fontFamily={yaziTipleri.baslik} fontWeight={800} fontSize={boy} fill="#FFFFFF" stroke={KONTUR} strokeWidth={Math.max(2, boy * 0.14)} paintOrder="stroke" opacity={Math.sin(f * Math.PI)}>
						z
					</text>
				);
			})}
		</svg>
	);
};

// Sovyet topu: kirmizi ve sol ustte orak-cekic-yildiz (1936 bayragindan kirpilmis amblem)
// Italya Krallik topu: yesil-beyaz-kirmizi ve gozlerin altinda Savoy kalkani
const ItalyaYuzu: React.FC<{cap: number; kimlik: string}> = ({cap, kimlik}) => {
	const D = cap;
	const kw = D * 0.27;
	const s = kw / 300;
	return (
		<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0}}>
			<defs>
				<clipPath id={`${kimlik}-ic`}>
					<path d={KALKAN} transform="translate(22 22) scale(0.8533 0.8778)" />
				</clipPath>
			</defs>
			<rect x={0} y={0} width={D / 3 + 0.5} height={D} fill="#009246" />
			<rect x={D / 3} y={0} width={D / 3 + 0.5} height={D} fill="#FFFFFF" />
			<rect x={(2 * D) / 3} y={0} width={D / 3} height={D} fill="#CE2B37" />
			<g transform={`translate(${(D / 2 - kw / 2).toFixed(2)} ${(D * 0.565).toFixed(2)}) scale(${s.toFixed(4)})`}>
				<path d={KALKAN} fill="#0A5BB5" />
				<g clipPath={`url(#${kimlik}-ic)`}>
					<rect width={300} height={360} fill="#D5172B" />
					<rect x={124} width={52} height={360} fill="#FFFFFF" />
					<rect y={133} width={300} height={52} fill="#FFFFFF" />
				</g>
			</g>
		</svg>
	);
};

// beyaz bayrak (teslim): topun yanindan yukselen sopa ve dalgalanan bez
const BeyazBayrak: React.FC<{x: number; y: number; cap: number; t: number; u: number; sol?: boolean}> = ({x, y, cap, t, u, sol}) => {
	if (u <= 0.01) return null;
	const yon = sol ? -1 : 1;
	const x0 = x + yon * cap * 0.3;
	const y0 = y - cap * 0.62;
	const x1 = x + yon * cap * 0.4;
	const y1 = y - cap * (0.62 + 0.95 * u);
	const w = cap * 0.55 * u;
	const h = cap * 0.34 * u;
	const dalga = (i: number) => Math.sin(t * 9 + i * 1.7) * cap * 0.035;
	const bez = `M${x1},${y1} C${x1 + yon * w * 0.33},${y1 - h * 0.12 + dalga(0)} ${x1 + yon * w * 0.66},${y1 + h * 0.12 + dalga(1)} ${x1 + yon * w},${y1 + dalga(2)} L${x1 + yon * w},${y1 + h + dalga(2)} C${x1 + yon * w * 0.66},${y1 + h * 1.12 + dalga(1)} ${x1 + yon * w * 0.33},${y1 + h * 0.88 + dalga(0)} ${x1},${y1 + h} Z`;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<line x1={x0} y1={y0} x2={x1} y2={y1 - cap * 0.04} stroke={KONTUR} strokeWidth={cap * 0.07} strokeLinecap="round" />
			<line x1={x0} y1={y0} x2={x1} y2={y1 - cap * 0.04} stroke="#B9A88A" strokeWidth={cap * 0.04} strokeLinecap="round" />
			<path d={bez} fill="#FFFFFF" stroke={KONTUR} strokeWidth={Math.max(2, cap * 0.025)} strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.8))'}} />
		</svg>
	);
};

type Ruh = {ifade: GozIfadesi; bakis: [number, number]; ter?: number};
const TerDamlasi: React.FC<{x: number; y: number; r: number; opaklik: number}> = ({x, y, r, opaklik}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: opaklik}}>
		<path d={`M${x},${y - r * 1.8} C${x + r * 0.9},${y - r * 0.5} ${x + r * 1.1},${y + r * 0.4} ${x},${y + r} C${x - r * 1.1},${y + r * 0.4} ${x - r * 0.9},${y - r * 0.5} ${x},${y - r * 1.8} Z`} fill="#8FD3FF" stroke="#FFFFFF" strokeWidth={Math.max(1.5, r * 0.25)} />
	</svg>
);
const ruhAl = (t: number, tablo: [number, Ruh][]): Ruh => {
	let r = tablo[0][1];
	for (const [an, x] of tablo) if (t >= an) r = x;
	return r;
};
const kirp = (t: number, tohum: number) => {
	const per = 2.6 + tohum * 0.7;
	const f = (t + tohum * 1.3) % per;
	return f < 0.15 ? Math.sin((f / 0.15) * Math.PI) : 0;
};

// yol: duraklar (an = inis ani). Iki durak arasinda top `sure` saniyelik bir siceramayla ilerler; kavis yayin yuksekligi
// (ekran mesafesine oran), don ziplama boyunca donme (derece).
type Durak = {t: number; ll: LL; sure?: number; kavis?: number; don?: number};
// irkilme: o anda zipla, titre ve unlem; kurum: o andan sonra topa cokan kurum (yalniz Japonya)
type Karakter = {ad: string; tur: TopTuru; bas: number; son?: number; yol: Durak[]; ruh: [number, Ruh][]; boyut?: number; tohum: number; bayrak?: [number, number]; bayrakSol?: boolean; onde?: [number, number]; uyku?: [number, number]; irkilme?: number; kurum?: number};

const KARAKTERLER: Karakter[] = [
	{
		ad: 'almanya',
		tur: 'almanya',
		bas: -1,
		tohum: 1,
		yol: [
			{t: 0, ll: [13.6, 52.4]},
			{t: T.polonya, ll: [19.4, 52.1], sure: 0.45},
			{t: T.fransa, ll: [3.2, 48.5], sure: 0.55},
			// Akdeniz sahnelerinde Viyana yakininda bekler: yazi kartinin altinda gorunur, haritadaki daireyi ortmez
			{t: T.yunanistan - 0.2, ll: [15.6, 48.1], sure: 0.5},
			{t: T.yugoslavya, ll: [19.9, 44.6], sure: 0.42, kavis: 0.2},
			{t: T.dogu, ll: [22.5, 53.6], sure: 0.6},
			// dususten once kisa bir geri cekilme: buyuk siceyisin hazirligi
			{t: T.gerilme, ll: [21.6, 53.3], sure: 0.28, kavis: 0.25},
			{t: T.barbarossa + 0.4, ll: [31.0, 54.4], sure: 0.45, kavis: 0.12},
			// Aralik 1941: Moskova kapisi (Krasnaya Polyana, Kremlin'e ~30 km); zirvede orada kalir
			{t: T.barbarossa + 1.05, ll: [35.9, 55.7], sure: 0.45, kavis: 0.1},
			{t: T.donum + 0.12, ll: [30.6, 53.6], sure: 0.32, kavis: 0.14, don: -360},
			{t: T.teslim, ll: [13.4, 46.0], sure: 0.6, kavis: 0.1},
			{t: T.dday + 0.35, ll: [13.4, 52.4], sure: 0.5, kavis: 0.15},
		],
		ruh: [
			[0, {ifade: 'mutlu', bakis: [0.1, 0.5]}],
			[0.9, {ifade: 'normal', bakis: [0.2, 0.6]}],
			[T.polonya - 0.5, {ifade: 'kisik', bakis: [0.9, 0]}],
			[T.polonya + 0.4, {ifade: 'kisik', bakis: [-0.4, 0.3]}],
			[T.fransa - 0.6, {ifade: 'kisik', bakis: [-0.9, 0.1]}],
			[T.fransa + 0.5, {ifade: 'kisik', bakis: [0.6, 0.6]}],
			[T.yunanistan, {ifade: 'normal', bakis: [0.8, 0.8]}],
			[T.imdat, {ifade: 'kapali', bakis: [0.6, 0.6]}],
			[T.yardim, {ifade: 'kisik', bakis: [0.3, 0.9]}],
			[T.yugoslavyaGorunur, {ifade: 'kisik', bakis: [0.2, 0.9]}],
			[T.yugoslavya, {ifade: 'kisik', bakis: [0.5, 0.8]}],
			[T.dogu, {ifade: 'kisik', bakis: [0.95, -0.1]}],
			[T.muttefik, {ifade: 'normal', bakis: [-0.3, 0.9]}],
			[T.tarih, {ifade: 'kisik', bakis: [0.95, -0.1]}],
			[T.barbarossa + 1.05, {ifade: 'kisik', bakis: [0.95, 0]}],
			[T.donum - 0.2, {ifade: 'iri', bakis: [0.8, -0.2], ter: 1}],
			[T.teslim, {ifade: 'kisik', bakis: [0.6, 0.7]}],
			[T.ilan, {ifade: 'iri', bakis: [0.6, 0.8], ter: 1}],
			[T.dday, {ifade: 'iri', bakis: [-0.95, 0.3], ter: 1}],
			[T.son1945, {ifade: 'iri', bakis: [0.3, 0.2], ter: 1}],
			[T.beyazBayrak, {ifade: 'kapali', bakis: [0, 0.3], ter: 0.6}],
			// 6 Agustos 1945: gumm, doguya bakar
			[T.atom, {ifade: 'iri', bakis: [0.95, -0.35], ter: 1}],
			[T.kapanis, {ifade: 'kapali', bakis: [0, 0.3], ter: 0.4}],
		],
		bayrak: [T.beyazBayrak, 99],
		bayrakSol: true,
		irkilme: T.atom,
	},
	{
		ad: 'italya',
		tur: 'italya',
		bas: -1,
		tohum: 2,
		yol: [
			{t: 0, ll: [12.4, 43.3]},
			{t: T.italyaKatilir, ll: [6.3, 43.6], sure: 0.45},
			{t: T.yunanistan, ll: [20.6, 40.3], sure: 0.6, kavis: 0.22},
			// "Easy.": kendinden emin kucuk bir siceyisle Yunanistan'a bir adim; "NO." sonrasi irkilip geri seker
			{t: T.kolay, ll: [20.8, 40.1], sure: 0.26, kavis: 0.35},
			{t: T.sasirma, ll: [20.4, 40.5], sure: 0.22, kavis: 0.3},
			{t: T.geriItme + 0.1, ll: [19.4, 41.4], sure: 0.3, kavis: 0.15, don: 360},
			{t: T.libya - 0.6, ll: [22.8, 31.7], sure: 0.5, kavis: 0.2},
			{t: T.libya + 0.12, ll: [16.2, 30.4], sure: 0.32, kavis: 0.15, don: -360},
			{t: T.dogu, ll: [13.6, 42.3], sure: 0.55},
			{t: T.teslim + 0.25, ll: [16.4, 40.9], sure: 0.45},
			{t: T.ilan, ll: [16.3, 41.0], sure: 0.32, kavis: 0.9},
			{t: T.son1945 + 0.3, ll: [12.8, 43.4], sure: 0.5},
		],
		ruh: [
			[0, {ifade: 'mutlu', bakis: [-0.1, -0.6]}],
			[0.9, {ifade: 'normal', bakis: [-0.1, -0.7]}],
			[T.polonya, {ifade: 'iri', bakis: [0.4, -0.6]}],
			[T.hazirDegil, {ifade: 'kapali', bakis: [0, 0]}],
			[T.fransa, {ifade: 'normal', bakis: [-0.8, -0.3]}],
			[T.italyaKatilir, {ifade: 'mutlu', bakis: [-0.5, 0]}],
			[T.yunanistan, {ifade: 'mutlu', bakis: [0.5, 0.3]}],
			[T.hayir + 0.15, {ifade: 'iri', bakis: [0.7, 0.45], ter: 1}],
			[T.geriItme, {ifade: 'iri', bakis: [0.6, 0.4], ter: 1}],
			[T.libya - 0.6, {ifade: 'normal', bakis: [0.8, 0]}],
			[T.libya, {ifade: 'iri', bakis: [0.6, -0.3], ter: 1}],
			[T.yardim + 0.2, {ifade: 'mutlu', bakis: [0.3, -0.4]}],
			[T.dogu, {ifade: 'normal', bakis: [0.6, -0.5]}],
			[T.sicilya, {ifade: 'iri', bakis: [0.3, 0.9], ter: 1}],
			[T.teslim, {ifade: 'kapali', bakis: [0, 0], ter: 0.6}],
			[T.ilan, {ifade: 'kisik', bakis: [-0.7, -0.6]}],
			[T.son1945, {ifade: 'normal', bakis: [0.2, -0.6]}],
			[T.atom, {ifade: 'iri', bakis: [0.95, -0.3], ter: 1}],
			// kapanis: Hiroshima'dan sonra sevinc yok; sakin, Almanya'ya bakar
			[T.kapanis, {ifade: 'normal', bakis: [0.1, -0.75]}],
		],
		bayrak: [T.teslim + 0.1, T.ilan - 0.05],
		bayrakSol: false,
		onde: [T.teslim, T.son1945],
		irkilme: T.atom,
	},
	{
		ad: 'polonya',
		tur: 'polonya',
		bas: T.polonyaGorunur,
		son: T.polonya + 0.4,
		tohum: 3,
		yol: [
			{t: T.polonyaGorunur, ll: [22.3, 51.4]},
			{t: T.polonya + 0.45, ll: [24.6, 50.9], sure: 0.45, kavis: 0.06},
		],
		ruh: [
			[T.polonyaGorunur, {ifade: 'iri', bakis: [-0.8, -0.1], ter: 1}],
			[T.polonya, {ifade: 'kapali', bakis: [0, 0]}],
		],
	},
	{
		ad: 'fransa',
		tur: 'fransa',
		bas: T.fransaGorunur,
		son: T.fransa + 0.55,
		tohum: 4,
		yol: [
			{t: T.fransaGorunur, ll: [1.4, 46.9]},
			{t: T.fransa + 0.45, ll: [0.2, 45.6], sure: 0.45, kavis: 0.06},
		],
		ruh: [
			[T.fransaGorunur, {ifade: 'kisik', bakis: [0.8, -0.3]}],
			[T.fransa, {ifade: 'kapali', bakis: [0, 0]}],
		],
	},
	{
		ad: 'yunanistan',
		tur: 'yunanistan',
		bas: T.yunanistanGorunur,
		son: T.bolusme + 0.2,
		tohum: 5,
		yol: [
			{t: T.yunanistanGorunur, ll: [24.0, 37.7]},
			// ofkeyle yerinde tepinir (vurusta), sonra hi-hat'te hamle
			{t: T.tepinme, ll: [24.0, 37.7], sure: 0.26, kavis: 0.3},
			{t: T.geriItme, ll: [22.4, 39.0], sure: 0.22, kavis: 0.1},
			{t: T.geriItme + 0.55, ll: [24.0, 37.7], sure: 0.35},
			{t: T.bolusme + 0.35, ll: [25.2, 36.8], sure: 0.4, kavis: 0.06},
		],
		ruh: [
			[T.yunanistanGorunur, {ifade: 'normal', bakis: [-0.7, 0.2]}],
			[T.kolay, {ifade: 'kisik', bakis: [-0.8, 0]}],
			[T.geriItme + 0.6, {ifade: 'mutlu', bakis: [-0.5, -0.2]}],
			[T.yardim, {ifade: 'iri', bakis: [-0.4, -0.8], ter: 1}],
			[T.yunanSaldiri + 0.15, {ifade: 'kapali', bakis: [0, 0]}],
		],
	},
	{
		ad: 'britanya',
		tur: 'britanya',
		bas: T.libya - 0.75,
		tohum: 6,
		yol: [
			{t: T.libya - 0.75, ll: [27.6, 30.4]},
			{t: T.libya, ll: [21.6, 31.1], sure: 0.26, kavis: 0.08},
			{t: T.libya + 0.7, ll: [28.4, 30.5], sure: 0.4},
			{t: T.zirve, ll: [31.0, 30.0], sure: 0.4},
			{t: T.donum, ll: [28.4, 30.8], sure: 0.3, kavis: 0.1},
			{t: T.afrika, ll: [16.0, 31.4], sure: 0.5},
			{t: T.sicilya, ll: [16.6, 37.4], sure: 0.5},
			{t: T.ilan, ll: [19.6, 39.6], sure: 0.45},
			{t: T.dday + 0.1, ll: [2.2, 49.6], sure: 0.6, kavis: 0.25},
			{t: T.son1945, ll: [3.0, 52.0], sure: 0.5},
		],
		ruh: [
			[T.libya - 0.75, {ifade: 'kisik', bakis: [-0.9, 0]}],
			[T.libya + 0.5, {ifade: 'mutlu', bakis: [-0.6, 0]}],
			[T.donum, {ifade: 'kisik', bakis: [-0.9, 0]}],
			[T.ilan, {ifade: 'kisik', bakis: [-0.8, -0.6]}],
			[T.dday, {ifade: 'kisik', bakis: [0.9, 0.1]}],
			[T.son1945, {ifade: 'kisik', bakis: [0.9, 0]}],
			[T.atom, {ifade: 'iri', bakis: [0.95, -0.35], ter: 1}],
			[T.kapanis, {ifade: 'kisik', bakis: [0.9, 0]}],
		],
		irkilme: T.atom,
	},
	{
		ad: 'sovyet',
		tur: 'sovyet',
		bas: T.dogu,
		tohum: 7,
		yol: [
			{t: T.dogu, ll: [41.5, 56.0]},
			{t: T.zirve, ll: [43.4, 58.6], sure: 0.4},
			// donum: Moskova karsi taarruzu (Aralik 1941), ardindan Stalingrad (Kasim 1942, Uranus Romen ordularini vurdu)
			{t: T.donum, ll: [37.0, 56.1], sure: 0.32, kavis: 0.12},
			{t: T.donum + 0.5, ll: [43.6, 48.6], sure: 0.36, kavis: 0.2},
			{t: T.donum + 1.2, ll: [40.2, 50.4], sure: 0.4},
			{t: T.son1945, ll: [22.5, 52.5], sure: 0.55},
		],
		boyut: 1,
		ruh: [
			[T.dogu, {ifade: 'normal', bakis: [-0.8, 0]}],
			[T.tarih, {ifade: 'kisik', bakis: [-0.9, 0.1]}],
			// plan oklari cizildikce gozleri oklara kayar, terlemeye baslar
			[T.planKuzey + 0.1, {ifade: 'kisik', bakis: [-0.75, -0.55]}],
			[T.planMerkez + 0.1, {ifade: 'kisik', bakis: [-0.95, 0.05]}],
			[T.planGuney + 0.1, {ifade: 'kisik', bakis: [-0.75, 0.55], ter: 0.7}],
			[T.barbarossa, {ifade: 'iri', bakis: [-0.9, 0.1], ter: 1}],
			[T.donum - 0.3, {ifade: 'kisik', bakis: [-0.9, 0.2]}],
			[T.son1945, {ifade: 'kisik', bakis: [-0.9, 0]}],
			[T.atom, {ifade: 'iri', bakis: [0.95, -0.35], ter: 1}],
			[T.kapanis, {ifade: 'kisik', bakis: [-0.9, 0]}],
		],
		irkilme: T.atom,
	},
	{
		ad: 'abd',
		tur: 'abd',
		bas: T.afrika,
		tohum: 8,
		yol: [
			{t: T.afrika, ll: [4.0, 34.6]},
			{t: T.sicilya, ll: [12.2, 37.7], sure: 0.5},
			{t: T.ilan, ll: [12.6, 39.3], sure: 0.45},
			{t: T.dday + 0.2, ll: [-3.4, 48.4], sure: 0.65, kavis: 0.25},
			{t: T.son1945, ll: [7.2, 49.8], sure: 0.5},
		],
		ruh: [
			[T.afrika, {ifade: 'kisik', bakis: [0.8, 0]}],
			[T.sicilya + 0.5, {ifade: 'mutlu', bakis: [0, -0.4]}],
			[T.ilan, {ifade: 'kisik', bakis: [-0.2, -0.8]}],
			[T.dday, {ifade: 'kisik', bakis: [0.9, 0.1]}],
			[T.son1945, {ifade: 'kisik', bakis: [0.9, 0]}],
			[T.atom, {ifade: 'iri', bakis: [0.95, -0.35], ter: 1}],
			[T.kapanis, {ifade: 'kisik', bakis: [0.9, 0]}],
		],
		irkilme: T.atom,
	},
	{
		ad: 'yugoslavya',
		tur: 'yugoslavya',
		bas: T.yugoslavyaGorunur,
		son: T.yugoslavya + 0.3,
		tohum: 9,
		yol: [
			{t: T.yugoslavyaGorunur, ll: [17.9, 43.8]},
			{t: T.yugoslavya + 0.42, ll: [16.6, 43.0], sure: 0.36, kavis: 0.06},
		],
		ruh: [
			[T.yugoslavyaGorunur, {ifade: 'iri', bakis: [0.6, 0.7], ter: 1}],
			[T.yugoslavya, {ifade: 'kapali', bakis: [0, 0]}],
		],
	},
	{
		ad: 'macaristan',
		tur: 'macaristan',
		bas: T.muttefik,
		son: T.donum + 0.55,
		tohum: 10,
		yol: [
			{t: T.muttefik, ll: [20.6, 47.6]},
			{t: T.sinirMacar, ll: [21.9, 48.5], sure: 0.3, kavis: 0.3},
			{t: T.barbarossa + 0.6, ll: [34.6, 50.2], sure: 0.5, kavis: 0.14},
			{t: T.zirve + 0.15, ll: [39.6, 50.2], sure: 0.45},
			{t: T.donum + 0.62, ll: [35.0, 50.8], sure: 0.3, kavis: 0.12, don: 360},
		],
		ruh: [
			[T.muttefik, {ifade: 'mutlu', bakis: [0.3, -0.8]}],
			[T.tarih, {ifade: 'kisik', bakis: [0.95, -0.2]}],
			[T.donum, {ifade: 'iri', bakis: [0.8, 0], ter: 1}],
			[T.donum + 0.5, {ifade: 'kapali', bakis: [0, 0], ter: 0.6}],
		],
	},
	{
		ad: 'romanya',
		tur: 'romanya',
		bas: T.muttefik + 0.14,
		son: T.donum + 0.55,
		tohum: 11,
		yol: [
			{t: T.muttefik + 0.14, ll: [28.6, 45.9]},
			{t: T.sinirRomen, ll: [27.4, 47.2], sure: 0.3, kavis: 0.3},
			{t: T.barbarossa + 0.5, ll: [29.6, 46.6], sure: 0.45, kavis: 0.14},
			{t: T.zirve + 0.05, ll: [44.3, 47.0], sure: 0.45},
			{t: T.donum + 0.62, ll: [38.0, 46.6], sure: 0.3, kavis: 0.12, don: -360},
		],
		ruh: [
			[T.muttefik + 0.14, {ifade: 'mutlu', bakis: [-0.4, -0.8]}],
			[T.tarih, {ifade: 'kisik', bakis: [0.95, -0.3]}],
			[T.donum, {ifade: 'iri', bakis: [0.8, -0.2], ter: 1}],
			[T.donum + 0.5, {ifade: 'kapali', bakis: [0, 0], ter: 0.6}],
		],
	},
	// Bulgaristan: Mart 1941'de Mihver'e katildi, Nisan 1941'de Yugoslavya ve Yunanistan'dan pay aldi; Sovyetler Birligi'ne
	// savas ilan etmedi (Barbarossa'da yerinde kalir)
	{
		ad: 'bulgaristan',
		tur: 'bulgaristan',
		bas: T.bulgaristanGorunur,
		son: T.sicilya - 0.75,
		tohum: 12,
		yol: [
			{t: T.bulgaristanGorunur, ll: [25.6, 42.8]},
			{t: T.bolusme + 0.15, ll: [24.4, 41.3], sure: 0.36, kavis: 0.2},
			{t: T.dogu + 0.25, ll: [24.6, 42.4], sure: 0.4},
		],
		ruh: [
			[T.bulgaristanGorunur, {ifade: 'mutlu', bakis: [-0.6, -0.5]}],
			[T.bolusme, {ifade: 'kisik', bakis: [-0.4, 0.6]}],
			[T.dogu, {ifade: 'normal', bakis: [-0.2, -0.8]}],
			[T.barbarossa, {ifade: 'kisik', bakis: [0.7, -0.6]}],
		],
	},
	// Rommel ve Afrika Korps (Subat 1941 - Mart 1943): Libya'ya iner, El Alamein'e kadar ilerler, geri atilir, Tunus'tan cekilir
	{
		ad: 'rommel',
		tur: 'rommel',
		bas: T.yardim,
		son: T.afrika + 0.4,
		tohum: 13,
		yol: [
			{t: T.yardim, ll: [22.0, 31.9]},
			{t: T.zirve, ll: [26.6, 31.2], sure: 0.5, kavis: 0.15},
			{t: T.donum + 0.15, ll: [21.5, 31.7], sure: 0.32, kavis: 0.14, don: -360},
			{t: T.afrika + 0.3, ll: [9.6, 34.8], sure: 0.5},
		],
		ruh: [
			[T.yardim, {ifade: 'kisik', bakis: [-0.6, 0.2]}],
			[T.tekrar, {ifade: 'kisik', bakis: [-0.85, 0.1]}],
			[T.dogu, {ifade: 'kisik', bakis: [0.8, 0]}],
			[T.donum - 0.15, {ifade: 'iri', bakis: [0.8, 0], ter: 1}],
			[T.donum + 0.3, {ifade: 'kapali', bakis: [0, 0], ter: 0.6}],
		],
	},
	// tarafsiz ulkeler uyur: Isvicre butun savas boyunca (Agustos 1945'teki gumle irkilerek uyanir); Turkiye Subat 1945'teki
	// savas ilanina kadar
	{
		ad: 'isvicre',
		tur: 'isvicre',
		bas: -1,
		tohum: 14,
		yol: [{t: 0, ll: [8.5, 47.3]}],
		ruh: [
			[0, {ifade: 'kapali', bakis: [0, 0.2]}],
			[T.atom, {ifade: 'iri', bakis: [0.95, -0.3], ter: 1}],
			[T.kapanis, {ifade: 'normal', bakis: [0.5, -0.2]}],
		],
		uyku: [0, T.atom],
		irkilme: T.atom,
	},
	{
		ad: 'turkiye',
		tur: 'turkiye',
		bas: -1,
		tohum: 15,
		yol: [{t: 0, ll: [33.0, 39.3]}],
		// 23 Subat 1945: Almanya'ya savas ilan eder (savasmadan); 1945 sahnesinde uyanir
		ruh: [
			[0, {ifade: 'kapali', bakis: [0, 0.2]}],
			[T.son1945 - 0.2, {ifade: 'normal', bakis: [-0.9, -0.4]}],
		],
		uyku: [0, T.son1945 - 0.2],
	},
	// Japonya (Agustos 1945, Japon ordusunun savas bayragiyla): Hiroshima'nin ardindan bulutlara bakar, Nagasaki'ye doner;
	// harabelerle birlikte gozlerini kapatir ve beyaz bayragi kaldirir (Japonya'nin teslimi). Kyushu'nun guneydogusunda,
	// bulutlarin altinda durur.
	{
		ad: 'japonya',
		tur: 'japonya',
		bas: T.japonya - 0.02,
		tohum: 16,
		yol: [{t: 0, ll: [132.1, 30.9]}],
		ruh: [
			[T.japonya, {ifade: 'iri', bakis: [0.35, -0.9], ter: 1}],
			[T.nagasaki, {ifade: 'iri', bakis: [-0.75, -0.6], ter: 1}],
			[T.harabe, {ifade: 'kapali', bakis: [0, 0.3], ter: 0}],
		],
		bayrak: [T.harabe + 0.2, 99],
		bayrakSol: false,
		kurum: T.japonya,
	},
];

type TopDurumu = {ad: string; tur: TopTuru; x: number; y: number; cap: number; ezilme: number; egim: number; opaklik: number; ruh: Ruh; kirpma: number; havada: boolean; ka: Karakter};

const topDurumu = (k: Karakter, t: number, kamera: Kamera): TopDurumu | null => {
	if (t < k.bas) return null;
	if (k.son !== undefined && t > k.son + 0.4) return null;
	const d = ekranDonusumu(kamera, ODAK);
	const ekran = (ll: LL) => d(...dunya(ll));
	const s = ekranOlcegi(kamera);
	let i = 0;
	while (i + 1 < k.yol.length && t >= k.yol[i + 1].t) i++;
	const durak = k.yol[i];
	const sonraki = k.yol[i + 1];
	let [x, y] = ekran(durak.ll);
	let ezilme = 0;
	let egim = 0;
	let havada = false;
	if (sonraki) {
		const sure = sonraki.sure ?? 0.42;
		const kalkis = sonraki.t - sure;
		if (t >= kalkis) {
			const u = (t - kalkis) / sure;
			const [x1, y1] = ekran(sonraki.ll);
			const mesafe = Math.hypot(x1 - x, y1 - y);
			const yay = Math.max(50, Math.min(340, mesafe * (sonraki.kavis ?? 0.35)));
			x = karis(x, x1, u);
			y = karis(y, y1, u) - 4 * u * (1 - u) * yay;
			ezilme = -0.13 * Math.sin(Math.PI * u);
			egim = (sonraki.don ?? 0) * Easing.inOut(Easing.quad)(u) + (x1 > x ? 8 : -8) * Math.sin(Math.PI * u);
			havada = true;
		} else if (t > kalkis - 0.14) {
			ezilme = 0.14 * Math.sin(((t - (kalkis - 0.14)) / 0.14) * Math.PI * 0.5);
		}
	}
	if (!havada && i > 0) {
		const dt = t - durak.t;
		if (dt < 0.7) ezilme += 0.3 * Math.exp(-dt * 9) * Math.cos(dt * 26);
	}
	// irkilme (6 Agustos 1945 gummu): kisa siceyis, inis ezilmesi ve titreme
	if (k.irkilme !== undefined) {
		const dt = t - k.irkilme;
		const c0 = TABAN_CAP[k.tur] * s * (k.boyut ?? 1);
		if (dt >= 0 && dt < 0.3) {
			const u = dt / 0.3;
			y -= Math.sin(Math.PI * u) * c0 * 0.32;
			ezilme = -0.12 * Math.sin(Math.PI * u);
			havada = true;
		} else if (dt >= 0.3 && dt < 1.0) {
			ezilme += 0.24 * Math.exp(-(dt - 0.3) * 9) * Math.cos((dt - 0.3) * 26);
		}
		if (dt >= 0 && dt < 1.4) x += Math.sin(dt * 82) * c0 * 0.02 * (1 - dt / 1.4);
	}
	if (!havada) {
		const f = (((t - FAZ) % VURUS) + VURUS) % VURUS;
		ezilme += 0.045 * bolumGucu(t) * Math.exp(-f * 16);
	}
	const belirme = k.bas < 0 ? 1 : il(t, k.bas, 0.38, Easing.out(Easing.back(2.4)));
	const solma = k.son === undefined ? 1 : 1 - il(t, k.son, 0.4);
	const cap = TABAN_CAP[k.tur] * s * (k.boyut ?? 1) * belirme;
	const ruh = ruhAl(t, k.ruh);
	return {ad: k.ad, tur: k.tur, x, y, cap, ezilme, egim, opaklik: solma, ruh, kirpma: kirp(t, k.tohum), havada, ka: k};
};

const Top: React.FC<{d: TopDurumu; t: number; kimlik: string}> = ({d, t, kimlik}) => {
	const {x, y, cap, ezilme, egim, opaklik, ruh, kirpma, tur} = d;
	if (cap <= 1 || opaklik <= 0) return null;
	const bayrakU = d.ka.bayrak ? il(t, d.ka.bayrak[0], 0.35, Easing.out(Easing.back(1.8))) * (1 - il(t, d.ka.bayrak[1], 0.2)) : 0;
	return (
		<>
			{bayrakU > 0 ? <BeyazBayrak x={x} y={y} cap={cap} t={t} u={bayrakU} sol={d.ka.bayrakSol} /> : null}
			<UlkeTopu
				x={x}
				y={y}
				cap={cap}
				zemin={ZEMIN[tur]}
				icerik={
					tur === 'italya' ? (
						<ItalyaYuzu cap={cap} kimlik={kimlik} />
					) : tur === 'almanya' || tur === 'rommel' ? (
						<AlmanyaYuzu cap={cap} />
					) : tur === 'sovyet' ? (
						<SovyetYuzu cap={cap} />
					) : tur === 'isvicre' ? (
						<IsvicreYuzu cap={cap} />
					) : tur === 'japonya' ? (
						<JaponyaYuzu cap={cap} kurum={d.ka.kurum !== undefined ? 0.85 * il(t, d.ka.kurum, 0.6) : 0} />
					) : undefined
				}
				ifade={ruh.ifade}
				bakis={ruh.bakis}
				ter={tur === 'almanya' || tur === 'rommel' ? 0 : ruh.ter}
				kirpma={ruh.ifade === 'normal' ? kirpma : 0}
				ezilme={ezilme}
				egim={egim}
				opaklik={opaklik}
				golge={!d.havada}
			/>
			{tur === 'almanya' ? <CelikMigfer x={x} y={y} cap={cap} egim={egim} ezilme={ezilme} opaklik={opaklik} kimlik={`${kimlik}-m`} /> : null}
			{tur === 'rommel' ? <RommelKepi x={x} y={y} cap={cap} egim={egim} ezilme={ezilme} opaklik={opaklik} kimlik={`${kimlik}-k`} /> : null}
			{d.ka.uyku && t >= d.ka.uyku[0] && t < d.ka.uyku[1] ? <Uyku x={x} y={y} cap={cap} t={t} opaklik={opaklik} /> : null}
			{(tur === 'almanya' || tur === 'rommel') && (ruh.ter ?? 0) > 0 ? <TerDamlasi x={x + cap * 0.52} y={y - cap * 0.9} r={cap * 0.07} opaklik={(ruh.ter ?? 0) * opaklik} /> : null}
			{d.ka.irkilme !== undefined ? <Unlem x={x} y={y - (tur === 'almanya' ? cap * 0.12 : 0)} cap={cap} dt={t - d.ka.irkilme} /> : null}
		</>
	);
};

// ---------------------------------------------------------------- celik zincir (Celik Pakt)
// Iki topun arasinda celik baklalar. Toplar uzaklastikca zincir gerilir, kizarir ve titrer; yakinlastikca sarkar.
// Ateskeste (Eylul 1943) ortadaki bakla kizarir ve catlar; 13 Ekim 1943'te kopar: iki yarim kendi topundan sarkar.
const ZINCIR_BOY = 250; // sarkmasiz dinlenme uzunlugu (piksel, olcek 1)
type Nokta = [number, number];
const egriNoktasi = (a: Nokta, c: Nokta, z: Nokta, u: number): Nokta => [
	(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * z[0],
	(1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * z[1],
];
const ZincirParcasi: React.FC<{a: Nokta; z: Nokta; sarkma: number; adim: number; gerilim: number; t: number; tohum: number; kizil?: number; sicakUc?: number; opaklik?: number; parilti?: number}> = ({a, z, sarkma, adim, gerilim, t, tohum, kizil = 0, sicakUc = 0, opaklik = 1, parilti = -9}) => {
	const boy = Math.hypot(z[0] - a[0], z[1] - a[1]);
	if (boy < 4 || opaklik <= 0) return null;
	const c: Nokta = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2 + sarkma];
	// yay uzunluguna gore esit aralikli baklalar
	const N = 60;
	const noktalar: Nokta[] = Array.from({length: N + 1}, (_, i) => egriNoktasi(a, c, z, i / N));
	const kum: number[] = [0];
	for (let i = 1; i <= N; i++) kum.push(kum[i - 1] + Math.hypot(noktalar[i][0] - noktalar[i - 1][0], noktalar[i][1] - noktalar[i - 1][1]));
	const toplam = kum[N];
	const n = Math.max(2, Math.round(toplam / adim));
	const baklalar = Array.from({length: n}, (_, j) => {
		const hedef = ((j + 0.5) / n) * toplam;
		let i = 1;
		while (i < N && kum[i] < hedef) i++;
		const u = (hedef - kum[i - 1]) / Math.max(1e-6, kum[i] - kum[i - 1]);
		const p: Nokta = [karis(noktalar[i - 1][0], noktalar[i][0], u), karis(noktalar[i - 1][1], noktalar[i][1], u)];
		const aci = (Math.atan2(noktalar[i][1] - noktalar[i - 1][1], noktalar[i][0] - noktalar[i - 1][0]) * 180) / Math.PI;
		// gerilimde titreme
		const tit = gerilim * 3.2 * Math.sin(t * 70 + j * 1.9 + tohum);
		const nx = -Math.sin((aci * Math.PI) / 180);
		const ny = Math.cos((aci * Math.PI) / 180);
		return {x: p[0] + nx * tit, y: p[1] + ny * tit, aci, j};
	});
	const govde = (j: number) => {
		const k = Math.max(kizil, gerilim * 0.75);
		const ortada = Math.exp(-Math.pow((j - (n - 1) / 2) / Math.max(1, n * 0.12), 2));
		const kk = Math.min(1, Math.max(k * (kizil > 0 ? ortada * 1.4 : 1), sicakUc * Math.pow(j / Math.max(1, n - 1), 3)));
		const isik = Math.exp(-Math.pow((j / Math.max(1, n - 1) - parilti) / 0.09, 2));
		const r = karis(178, 255, kk);
		const g = karis(190, 70, kk);
		const bb = karis(202, 80, kk);
		return `rgb(${Math.round(karis(r, 255, isik))}, ${Math.round(karis(g, 255, isik))}, ${Math.round(karis(bb, 255, isik))})`;
	};
	const yol = `M${a[0].toFixed(1)},${a[1].toFixed(1)} Q${c[0].toFixed(1)},${c[1].toFixed(1)} ${z[0].toFixed(1)},${z[1].toFixed(1)}`;
	const L = adim;
	const parlamaRenk = gerilim > 0.05 || kizil > 0.05 ? `rgba(255, ${Math.round(karis(255, 70, Math.max(gerilim, kizil)))}, ${Math.round(karis(255, 90, Math.max(gerilim, kizil)))}, 0.8)` : 'rgba(255,255,255,0.75)';
	return (
		<g opacity={opaklik}>
			<path d={yol} fill="none" stroke={parlamaRenk} strokeWidth={L * 0.95} strokeLinecap="round" opacity={0.55} style={{filter: `blur(${(L * 0.3).toFixed(1)}px)`}} />
			{baklalar.map(({x, y, aci, j}) =>
				j % 2 === 0 ? (
					<g key={j} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${aci.toFixed(1)})`}>
						<rect x={-L * 0.66} y={-L * 0.34} width={L * 1.32} height={L * 0.68} rx={L * 0.34} fill="none" stroke={KONTUR} strokeWidth={L * 0.3} />
						<rect x={-L * 0.66} y={-L * 0.34} width={L * 1.32} height={L * 0.68} rx={L * 0.34} fill="none" stroke={govde(j)} strokeWidth={L * 0.18} />
						<path d={`M${-L * 0.4},${-L * 0.36} L${L * 0.4},${-L * 0.36}`} stroke="#FFFFFF" strokeWidth={L * 0.07} strokeLinecap="round" opacity={0.85} />
					</g>
				) : (
					<g key={j} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${aci.toFixed(1)})`}>
						<rect x={-L * 0.7} y={-L * 0.17} width={L * 1.4} height={L * 0.34} rx={L * 0.17} fill={govde(j)} stroke={KONTUR} strokeWidth={L * 0.1} />
						<path d={`M${-L * 0.5},${-L * 0.06} L${L * 0.5},${-L * 0.06}`} stroke="#FFFFFF" strokeWidth={L * 0.06} strokeLinecap="round" opacity={0.8} />
					</g>
				),
			)}
		</g>
	);
};

const Zincir: React.FC<{t: number; g: TopDurumu; i: TopDurumu; s: number; katman: 'arka' | 'on'}> = ({t, g, i, s, katman}) => {
	const A: Nokta = [g.x, g.y - g.cap * 0.45];
	const Z: Nokta = [i.x, i.y - i.cap * 0.5];
	const dx = Z[0] - A[0];
	const dy = Z[1] - A[1];
	const mesafe = Math.hypot(dx, dy) || 1;
	const yx = dx / mesafe;
	const yy = dy / mesafe;
	const a: Nokta = [A[0] + yx * g.cap * 0.36, A[1] + yy * g.cap * 0.36];
	const z: Nokta = [Z[0] - yx * i.cap * 0.36, Z[1] - yy * i.cap * 0.36];
	const boy = Math.hypot(z[0] - a[0], z[1] - a[1]);
	const L0 = ZINCIR_BOY * s;
	const adim = 24 * s;
	const gerilim = Math.max(0, Math.min(1, (boy - L0) / (L0 * 1.6)));
	const sarkma = boy < L0 ? Math.sqrt(Math.max(0, L0 * L0 - boy * boy)) * 0.5 + 8 : 8 * (1 - gerilim);
	// catlama (ateskes) ve kopma (savas ilani)
	const catlak = il(t, T.teslim, 0.4) * (t < T.ilan ? 1 : 0);
	const kopuk = t >= T.ilan;
	if (!kopuk) {
		if (katman !== 'arka') return null;
		const kizil = catlak * (0.75 + 0.25 * Math.sin(t * 20));
		// acilista (Celik Pakt) zincir boyunca vurusla kayan isik
		const parilti = t < T.polonya ? ((((t - FAZ) / VURUS) % 2) / 2) * 1.4 - 0.2 : -9;
		return (
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<ZincirParcasi a={a} z={z} sarkma={sarkma} adim={adim} gerilim={catlak > 0 ? Math.max(gerilim, 0.25) : gerilim} t={t} tohum={1} kizil={kizil} parilti={parilti} />
			</svg>
		);
	}
	if (katman !== 'on') return null;
	// kopma: iki yarim kendi topundan sarkar (yay-sonum salinimi)
	const dt = t - T.ilan;
	const yarim = Math.max(L0, boy) / 2;
	const salinim = (yon: number) => {
		const k = 1 - Math.exp(-dt * 3.2) * Math.cos(dt * 7.5);
		const aciBas = Math.atan2(yon * dy, yon * dx);
		const aciSon = Math.PI / 2 + yon * 0.12;
		return aciBas + (aciSon - aciBas) * Math.min(1.15, k);
	};
	// Almanya'nin yarisi kendi topundan sarkar; Italya'nin yarisi duser ve kaybolur (Italya zincirden kurtuldu)
	const ucG: Nokta = [a[0] + Math.cos(salinim(1)) * yarim * 0.85, a[1] + Math.sin(salinim(1)) * yarim * 0.85];
	const orta: Nokta = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2];
	const dus = 1100 * dt * dt;
	const iA: Nokta = [z[0] - 30 * dt, z[1] + dus * 0.7];
	const iZ: Nokta = [orta[0] + 60 * dt, orta[1] + dus];
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<ZincirParcasi a={a} z={ucG} sarkma={10} adim={adim} gerilim={0} t={t} tohum={2} sicakUc={Math.max(0, 1 - dt * 0.8)} />
			<ZincirParcasi a={iA} z={iZ} sarkma={6} adim={adim} gerilim={0} t={t} tohum={3} sicakUc={Math.max(0, 1 - dt * 1.2)} opaklik={1 - il(t, T.ilan + 0.15, 0.5)} />
		</svg>
	);
};

// kopma ve iniş kivilcimlari
const Kivilcim: React.FC<{x: number; y: number; dt: number; n: number; tohum: string; renkler: string[]; hiz?: number}> = ({x, y, dt, n, tohum, renkler, hiz = 1}) => {
	if (dt < 0 || dt > 1.3) return null;
	return (
		<g>
			{Array.from({length: n}, (_, i) => {
				const aci = random(`${tohum}a${i}`) * Math.PI * 2;
				const v = (300 + random(`${tohum}v${i}`) * 900) * hiz;
				const px = x + Math.cos(aci) * v * dt;
				const py = y + Math.sin(aci) * v * dt + 700 * dt * dt;
				const uz = 10 + random(`${tohum}u${i}`) * 18;
				const o = Math.max(0, 1 - dt / (0.6 + random(`${tohum}o${i}`) * 0.7));
				return <line key={i} x1={px} y1={py} x2={px - Math.cos(aci) * uz} y2={py - Math.sin(aci) * uz + 6} stroke={renkler[i % renkler.length]} strokeWidth={4} strokeLinecap="round" opacity={o} />;
			})}
		</g>
	);
};

// ---------------------------------------------------------------- atom bombalari (6 ve 9 Agustos 1945)
// Stilize mantar bulutu (Kural 10: vahset goruntusu yerine sembol): yer noktasinda parlama, yukselen sap ve karnabahar
// bicimli bas, yerde yayilan sok halkasi ve toz etegi. Renkler beyaz ve gri; ilk anlarin sicakligi soluk altin ve pembe
// (turuncu yok, Kural 12). Bas daireleri ve sap once koyu konturla, sonra konturusuz cizilir: yalniz dis siluet kontur alir.
const AtomBulutu: React.FC<{x: number; y: number; k: number; dt: number; tohum: number}> = ({x, y, k, dt, tohum}) => {
	if (dt < 0) return null;
	const id = `atom${tohum}`;
	const buyu = 1 - Math.exp(-dt / 0.5);
	const H = 360 * k * (0.1 + 0.9 * (1 - Math.exp(-dt / 0.55)));
	const R = 125 * k * (0.28 + 0.72 * buyu);
	const by = y - H;
	const sicak = Math.exp(-dt / 0.42);
	const daireler: {cx: number; cy: number; r: number; alt?: boolean}[] = [];
	for (let i = 0; i < 9; i++) {
		const a = Math.PI * (0.06 + 0.88 * (i / 8));
		const r = R * (0.35 + 0.08 * random(`${id}r${i}`)) * (1 + 0.05 * Math.sin(dt * 2.3 + i * 1.3));
		daireler.push({cx: x + Math.cos(a) * R * 0.72, cy: by - Math.sin(a) * R * 0.36, r});
	}
	daireler.push({cx: x, cy: by - R * 0.3, r: R * 0.5});
	for (let i = 0; i < 5; i++) {
		const u = i / 4 - 0.5;
		daireler.push({cx: x + u * R * 1.3, cy: by + R * 0.17 + Math.abs(u) * R * 0.06, r: R * (0.28 + 0.05 * random(`${id}a${i}`)), alt: true});
	}
	// sap: tepede ince, ortada daralir, yerde etek gibi acilir (u: 0 tepe, 1 yer)
	const sapUst = by + R * 0.28;
	const gen = (u: number) => R * (0.19 + 0.08 * Math.pow(1 - u, 2) + 0.46 * Math.pow(u, 3));
	const sol: string[] = [];
	const sag: string[] = [];
	for (let i = 0; i <= 12; i++) {
		const u = i / 12;
		const yy = sapUst + (y - sapUst) * u;
		const dalga = Math.sin(u * 7 + dt * 3 + tohum) * R * 0.025;
		sol.push(`${(x - gen(u) + dalga).toFixed(1)},${yy.toFixed(1)}`);
		sag.push(`${(x + gen(u) + dalga).toFixed(1)},${yy.toFixed(1)}`);
	}
	const sap = `M${sol.join(' L')} L${sag.reverse().join(' L')} Z`;
	const halkaU = Math.min(1, dt / 1.1);
	const halkaR = (40 + 600 * Math.pow(halkaU, 0.55)) * k;
	const etekR = (50 + 190 * buyu) * k;
	const parlamaU = Math.min(1, dt / 0.22);
	// tabanda kabaran toz (base surge): sapin eteginde yana yayilan kucuk kumeler
	const taban = Array.from({length: 7}, (_, i) => {
		const u = (i / 6) * 2 - 1;
		return {cx: x + u * etekR * 0.7, cy: y - etekR * (0.05 + 0.07 * (1 - Math.abs(u))), r: etekR * (0.14 + 0.07 * (1 - Math.abs(u))) * (0.9 + 0.2 * random(`${id}t${i}`))};
	});
	const sekiller = (dolgu: boolean) => (
		<>
			{taban.map((c, i) => (
				<circle key={`t${i}`} cx={c.cx} cy={c.cy} r={c.r} fill={dolgu ? `url(#${id}-alt)` : KONTUR} />
			))}
			<path d={sap} fill={dolgu ? `url(#${id}-sap)` : KONTUR} />
			{daireler.map((c, i) => (
				<circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill={dolgu ? `url(#${id}-${c.alt ? 'alt' : 'bas'})` : KONTUR} />
			))}
		</>
	);
	return (
		<g>
			<defs>
				<radialGradient id={`${id}-bas`} cx="40%" cy="32%" r="72%">
					<stop offset="0%" stopColor="#FFFFFF" />
					<stop offset="55%" stopColor="#E7ECF1" />
					<stop offset="100%" stopColor="#A3AEBA" />
				</radialGradient>
				<radialGradient id={`${id}-alt`} cx="45%" cy="30%" r="75%">
					<stop offset="0%" stopColor="#E9EDF1" />
					<stop offset="60%" stopColor="#BAC3CD" />
					<stop offset="100%" stopColor="#87929F" />
				</radialGradient>
				<linearGradient id={`${id}-sap`} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stopColor="#CDD5DD" />
					<stop offset="42%" stopColor="#F6F8FA" />
					<stop offset="100%" stopColor="#97A2AE" />
				</linearGradient>
				<radialGradient id={`${id}-etek`}>
					<stop offset="0%" stopColor="#EEF1F4" stopOpacity="0.95" />
					<stop offset="55%" stopColor="#C4CCD5" stopOpacity="0.7" />
					<stop offset="100%" stopColor="#C4CCD5" stopOpacity="0" />
				</radialGradient>
				<radialGradient id={`${id}-isik`}>
					<stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
					<stop offset="35%" stopColor="#FFF3C6" stopOpacity="0.9" />
					<stop offset="70%" stopColor="#FFD5DE" stopOpacity="0.4" />
					<stop offset="100%" stopColor="#FFD5DE" stopOpacity="0" />
				</radialGradient>
			</defs>
			{/* yerde sok halkasi ve toz etegi */}
			{halkaU < 1 ? <ellipse cx={x} cy={y} rx={halkaR} ry={halkaR * 0.3} fill="none" stroke="#FFFFFF" strokeWidth={(3 + 11 * (1 - halkaU)) * k} opacity={0.9 * (1 - halkaU)} /> : null}
			<ellipse cx={x} cy={y} rx={etekR * 1.15} ry={etekR * 0.36} fill={`url(#${id}-etek)`} />
			{/* bulut: dis kontur, sonra dolgu; ustte yumusak beyaz parilti */}
			<g transform={`translate(0 0)`} style={{filter: `drop-shadow(0 0 ${(10 * k).toFixed(1)}px rgba(255,255,255,0.55))`}}>
				<g stroke={KONTUR} strokeWidth={6 * k} strokeOpacity={0.75}>
					{sekiller(false)}
				</g>
				{sekiller(true)}
			</g>
			{/* ilk anlarin sicakligi: basin icinde soluk altin-pembe isik */}
			{sicak > 0.02 ? <circle cx={x} cy={by} r={R * 1.25} fill={`url(#${id}-isik)`} opacity={sicak} /> : null}
			{/* patlama parlamasi */}
			{parlamaU < 1 ? <circle cx={x} cy={y - 20 * k} r={(50 + 330 * parlamaU) * k} fill={`url(#${id}-isik)`} opacity={1 - parlamaU} /> : null}
		</g>
	);
};

// bombardiman ucaklari (B-29, ustten silut, Muttefik mavisi): bombayi biraktiktan sonra donup uzaklasir. Enola Gay
// Tinian'a (guneydogu), Bockscar yakit azligindan Okinawa'ya (guneybati) donmustur.
const UCUSLAR: {an: number; sure: number; yer: LL; yon: [number, number]}[] = [
	{an: T.japonya - 0.35, sure: 1.3, yer: YER.hiroshima, yon: [1, 1.05]},
	{an: T.nagasaki - 0.15, sure: 1.05, yer: YER.nagasaki, yon: [-1, 0.9]},
];
const Atomlar: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	if (t < T.japonya - 0.05 || t >= T.kapanis) return null;
	const d = ekranDonusumu(kamera, ODAK);
	const s = ekranOlcegi(kamera);
	const [hx, hy] = d(...dunya(YER.hiroshima));
	const [nx, ny] = d(...dunya(YER.nagasaki));
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<AtomBulutu x={nx} y={ny} k={s} dt={t - T.nagasaki} tohum={2} />
			<AtomBulutu x={hx} y={hy} k={s} dt={t - (T.japonya - 0.3)} tohum={1} />
			{UCUSLAR.map((u, i) => {
				const p = (t - u.an) / u.sure;
				if (p < 0 || p > 1) return null;
				const [ux, uy] = d(...dunya(u.yer));
				const L = Math.hypot(u.yon[0], u.yon[1]);
				const yol = 300 * s * Easing.in(Easing.quad)(p) + 40 * s;
				const aci = (Math.atan2(u.yon[0], -u.yon[1]) * 180) / Math.PI;
				return (
					<AskeriSimge key={i} tur="ucak" x={ux + (u.yon[0] / L) * yol} y={uy - 90 * s + (u.yon[1] / L) * yol} boy={96 * s} aci={aci} renk={MU.renk} kontur="#FFFFFF" konturKalinlik={2.2} opaklik={Math.min(1, p * 6) * (1 - il(p, 0.7, 0.3))} />
				);
			})}
		</svg>
	);
};

// ---------------------------------------------------------------- oklar
// plan: saldiri plani (yari saydam govde, akan kesik cizgili beyaz kontur); gercek ok ayni yoldan dususte buyur
type OkTanimi = {bas: number; sure: number; son: number; a: LL; z: LL; renk: string; ic: string; gen: number; kavis?: number; plan?: boolean};
const AL = {renk: '#24272D', ic: '#6B7380'};
const IT = {renk: '#0A8F4E', ic: '#62D59A'};
const MU = {renk: '#2563D8', ic: '#8FB8FF'};
const SO = {renk: '#D3121F', ic: '#FF7B84'};
const OKLAR: OkTanimi[] = [
	{bas: T.polonya - 0.45, sure: 0.5, son: T.fransa - 0.5, a: [13.6, 52.3], z: [20.3, 52.2], ...AL, gen: 30, kavis: -0.12},
	{bas: T.fransa - 0.5, sure: 0.55, son: T.yunanistan - 0.6, a: [8.2, 50.6], z: [3.0, 49.0], ...AL, gen: 32, kavis: 0.15},
	{bas: T.fransa - 0.4, sure: 0.5, son: T.yunanistan - 0.6, a: [8.0, 52.2], z: [4.8, 51.4], ...AL, gen: 22, kavis: 0.1},
	{bas: T.italyaKatilir - 0.35, sure: 0.4, son: T.yunanistan - 0.6, a: [8.6, 44.4], z: [6.6, 44.2], ...IT, gen: 20, kavis: -0.2},
	{bas: T.yunanistan - 0.4, sure: 0.5, son: T.geriItme, a: [19.9, 40.8], z: [21.5, 39.4], ...IT, gen: 26, kavis: -0.15},
	{bas: T.geriItme - 0.15, sure: 0.35, son: T.libya - 0.8, a: [21.9, 39.0], z: [20.0, 40.9], ...MU, gen: 30, kavis: 0.15},
	{bas: T.libya - 0.3, sure: 0.4, son: T.yugoslavya, a: [26.2, 31.0], z: [19.8, 31.6], ...MU, gen: 32, kavis: -0.15},
	// Subat 1941: Afrika Korps Sicilya'dan Libya'ya
	{bas: T.yardim - 0.5, sure: 0.5, son: T.yugoslavya - 0.1, a: [13.6, 38.2], z: [20.6, 32.4], ...AL, gen: 26, kavis: -0.12},
	// Nisan 1941: Avusturya ve Bulgaristan'dan Yugoslavya'ya, Bulgaristan'dan Yunanistan'a
	{bas: T.yugoslavya - 0.4, sure: 0.45, son: T.dogu - 0.3, a: [15.9, 47.2], z: [17.9, 45.0], ...AL, gen: 26, kavis: 0.1},
	{bas: T.yugoslavya - 0.3, sure: 0.45, son: T.dogu - 0.3, a: [23.4, 43.4], z: [21.4, 43.7], ...AL, gen: 24, kavis: -0.15},
	{bas: T.yunanSaldiri - 0.1, sure: 0.4, son: T.dogu - 0.3, a: [23.6, 42.1], z: [22.9, 40.4], ...AL, gen: 26, kavis: -0.1},
	// Barbarossa: uc ordu grubu (Kuzey, Merkez, Guney) ve Kafkasya
	// Haziran 1941 saldiri plani (uc ordu grubu): dususe kadar vurus vurus cizilir, dususte gercek oklar ustlerinden buyur
	{bas: T.planKuzey, sure: 0.55, son: T.barbarossa + 0.2, a: [21.5, 55.2], z: [29.6, 59.3], ...AL, gen: 38, kavis: -0.12, plan: true},
	{bas: T.planMerkez, sure: 0.55, son: T.barbarossa + 0.2, a: [23.8, 53.0], z: [36.4, 55.55], ...AL, gen: 46, kavis: -0.06, plan: true},
	{bas: T.planGuney, sure: 0.55, son: T.barbarossa + 0.3, a: [24.6, 50.2], z: [43.2, 48.7], ...AL, gen: 44, kavis: -0.1, plan: true},
	{bas: T.barbarossa, sure: 0.7, son: T.donum - 0.2, a: [21.5, 55.2], z: [29.6, 59.3], ...AL, gen: 38, kavis: -0.12},
	{bas: T.barbarossa, sure: 0.85, son: T.donum - 0.2, a: [23.8, 53.0], z: [36.4, 55.55], ...AL, gen: 46, kavis: -0.06},
	{bas: T.barbarossa + 0.1, sure: 1.2, son: T.donum - 0.2, a: [24.6, 50.2], z: [43.2, 48.7], ...AL, gen: 44, kavis: -0.1},
	{bas: T.barbarossa + 0.6, sure: 1.0, son: T.donum - 0.2, a: [37.5, 47.0], z: [43.6, 43.7], ...AL, gen: 30, kavis: 0.12},
	// donum noktasi: Stalingrad karsi taarruzu, El Alamein -> Tunus, Mesale (ABD)
	{bas: T.donum - 0.4, sure: 0.45, son: T.sicilya - 0.5, a: [41.5, 56.6], z: [36.2, 55.6], ...SO, gen: 40, kavis: 0.1},
	{bas: T.donum + 0.1, sure: 0.5, son: T.sicilya - 0.5, a: [47.5, 50.2], z: [41.0, 48.4], ...SO, gen: 44, kavis: 0.15},
	{bas: T.donum - 0.2, sure: 0.8, son: T.sicilya - 0.5, a: [29.0, 30.6], z: [12.5, 33.0], ...MU, gen: 34, kavis: -0.12},
	{bas: T.afrika - 0.3, sure: 0.5, son: T.sicilya - 0.5, a: [-1.0, 34.5], z: [7.8, 36.2], ...MU, gen: 30, kavis: -0.12},
	{bas: T.sicilya - 0.45, sure: 0.5, son: T.teslim - 0.4, a: [11.0, 36.0], z: [14.0, 37.3], ...MU, gen: 32, kavis: -0.2},
	{bas: T.teslim - 0.45, sure: 0.5, son: T.ilan, a: [11.4, 47.6], z: [11.0, 44.9], ...AL, gen: 32, kavis: 0.1},
	// 1945: Almanya'ya her yonden
	// 6 Haziran 1944: Ingiltere'den Normandiya'ya, ardindan doguya
	{bas: T.dday - 0.2, sure: 0.45, son: T.son1945 - 0.3, a: [-2.2, 50.8], z: [-1.2, 49.45], ...MU, gen: 28, kavis: 0.12},
	{bas: T.dday - 0.1, sure: 0.45, son: T.son1945 - 0.3, a: [0.6, 50.9], z: [-0.3, 49.45], ...MU, gen: 28, kavis: -0.12},
	{bas: T.dday + 0.7, sure: 0.8, son: T.son1945 - 0.3, a: [0.2, 49.1], z: [6.0, 49.6], ...MU, gen: 34, kavis: -0.1},
	{bas: T.son1945 - 0.3, sure: 0.7, son: T.japonya, a: [24.5, 52.4], z: [15.3, 52.4], ...SO, gen: 40, kavis: -0.05},
	{bas: T.son1945 - 0.2, sure: 0.7, son: T.japonya, a: [1.0, 49.4], z: [9.6, 50.9], ...MU, gen: 36, kavis: -0.1},
	{bas: T.son1945 - 0.1, sure: 0.7, son: T.japonya, a: [11.8, 43.4], z: [11.6, 46.4], ...MU, gen: 26, kavis: 0.1},
];

const OkCiz: React.FC<{o: OkTanimi; t: number; d: (x: number, y: number) => [number, number]; s: number}> = ({o, t, d, s}) => {
	const u = il(t, o.bas, o.sure, Easing.out(Easing.cubic));
	const opak = 1 - il(t, o.son, 0.35);
	if (u <= 0.03 || opak <= 0) return null;
	const buyume = Math.min(1, u * 3);
	const P0 = d(...dunya(o.a));
	const P2 = d(...dunya(o.z));
	const dx = P2[0] - P0[0];
	const dy = P2[1] - P0[1];
	const L = Math.hypot(dx, dy) || 1;
	const P1: Nokta = [(P0[0] + P2[0]) / 2 - (dy / L) * L * (o.kavis ?? 0), (P0[1] + P2[1]) / 2 + (dx / L) * L * (o.kavis ?? 0)];
	const gen = o.gen * s;
	const bas = gen * 1.5 * buyume;
	const N = 28;
	// ucun egri parametresi: u; govde ucundan bas boyu kadar geride biter
	const noktalar = Array.from({length: N + 1}, (_, i) => egriNoktasi(P0, P1, P2, (i / N) * u));
	const uc = noktalar[N];
	const onceki = noktalar[N - 1];
	const ta = Math.atan2(uc[1] - onceki[1], uc[0] - onceki[0]);
	const govdeSon: Nokta = [uc[0] - Math.cos(ta) * bas, uc[1] - Math.sin(ta) * bas];
	const sol: Nokta[] = [];
	const sag: Nokta[] = [];
	for (let i = 0; i <= N; i++) {
		const p = i === N ? govdeSon : noktalar[i];
		const q = noktalar[Math.min(N, i + 1)];
		const r = noktalar[Math.max(0, i - 1)];
		const a = Math.atan2(q[1] - r[1], q[0] - r[0]);
		const w = (gen / 2) * (0.45 + 0.55 * (i / N));
		sol.push([p[0] - Math.sin(a) * w, p[1] + Math.cos(a) * w]);
		sag.push([p[0] + Math.sin(a) * w, p[1] - Math.cos(a) * w]);
	}
	const kanat = gen * 1.05 * buyume;
	const k1: Nokta = [govdeSon[0] - Math.sin(ta) * kanat, govdeSon[1] + Math.cos(ta) * kanat];
	const k2: Nokta = [govdeSon[0] + Math.sin(ta) * kanat, govdeSon[1] - Math.cos(ta) * kanat];
	const f = (p: Nokta) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
	const sekil = `M${sol.map(f).join(' L')} L${f(k1)} L${f(uc)} L${f(k2)} L${sag.reverse().map(f).join(' L')} Z`;
	const orta = `M${noktalar.slice(0, N).map(f).join(' L')}`;
	if (o.plan)
		return (
			<g opacity={opak}>
				<path d={sekil} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" opacity={0.35} style={{filter: 'blur(5px)'}} />
				<path d={sekil} fill="rgba(36,39,45,0.42)" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="16 10" strokeDashoffset={(-t * 70).toFixed(1)} strokeLinejoin="round" />
			</g>
		);
	return (
		<g opacity={opak}>
			<path d={sekil} fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" opacity={0.55} style={{filter: 'blur(6px)'}} />
			<path d={sekil} fill={o.renk} stroke="#FFFFFF" strokeWidth={4.5} strokeLinejoin="round" />
			<path d={orta} fill="none" stroke={o.ic} strokeWidth={gen * 0.16} strokeLinecap="round" opacity={0.75} />
		</g>
	);
};

const Oklar: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	const d = ekranDonusumu(kamera, ODAK);
	const s = ekranOlcegi(kamera);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{OKLAR.map((o, i) => (
				<OkCiz key={i} o={o} t={t} d={d} s={s} />
			))}
		</svg>
	);
};

// ---------------------------------------------------------------- yer etiketleri
type Etiket = {ll: LL; metin: string; bas: number; son: number; alt?: boolean; cek?: number};
const ETIKETLER: Etiket[] = [
	{ll: [0.2, 44.2], metin: 'VICHY FRANCE', bas: T.vichy + 0.15, son: T.yunanistan - 0.55, alt: true},
	{ll: [22.0, 31.9], metin: 'ROMMEL', bas: T.yardim + 0.15, son: T.yugoslavya + 0.3, alt: true},
	{ll: [22.3, 51.4], metin: 'POLAND', bas: T.polonyaGorunur + 0.1, son: T.polonya + 0.3, alt: true},
	{ll: [1.4, 46.9], metin: 'FRANCE', bas: T.fransaGorunur + 0.1, son: T.fransa + 0.3, alt: true},
	{ll: [24.0, 37.7], metin: 'GREECE', bas: T.yunanistanGorunur + 0.1, son: T.geriItme + 1.2, alt: true},
	{ll: [18.0, 28.8], metin: 'LIBYA', bas: T.libya - 0.9, son: T.yardim + 1.5, alt: true},
	{ll: [41.5, 56.0], metin: 'USSR', bas: T.dogu + 0.2, son: T.barbarossa, alt: true},
	{ll: [17.9, 43.8], metin: 'YUGOSLAVIA', bas: T.yugoslavyaGorunur + 0.1, son: T.yugoslavya + 0.25, alt: true},
	{ll: YER.moskova, metin: 'MOSCOW', bas: T.barbarossa + 0.5, son: T.donum - 0.3, alt: true},
	{ll: YER.leningrad, metin: 'LENINGRAD', bas: T.barbarossa + 0.5, son: T.zirve - 0.15},
	{ll: YER.stalingrad, metin: 'STALINGRAD', bas: T.donum - 0.3, son: T.sicilya - 0.6, alt: true, cek: 0.3},
	{ll: YER.alamein, metin: 'EL ALAMEIN', bas: T.donum, son: T.sicilya - 0.6, alt: true},
	{ll: YER.sicilya, metin: 'SICILY', bas: T.sicilya - 0.2, son: T.teslim - 0.4, alt: true},
	{ll: [10.9, 44.4], metin: 'MUSSOLINI’S PUPPET STATE', bas: T.isgal + 0.1, son: T.dday, alt: true},
	{ll: [10.6, 44.6], metin: 'LIBERATED · APRIL 1945', bas: T.son1945 + 0.6, son: SURE + 1, alt: true},
	{ll: YER.hiroshima, metin: 'HIROSHIMA', bas: T.japonya + 0.1, son: T.kapanis + 0.3, alt: true},
	{ll: YER.nagasaki, metin: 'NAGASAKI', bas: T.nagasaki + 0.05, son: T.kapanis + 0.3, alt: true},
];
const YerEtiketi: React.FC<{x: number; y: number; metin: string; opaklik: number; alt?: boolean; cek?: number}> = ({x, y, metin, opaklik, alt, cek = 0}) =>
	opaklik <= 0 ? null : (
		<div style={{position: 'absolute', left: x, top: alt ? y + 18 : y - 18, transform: `translate(${-50 - 40 * cek}%, ${alt ? '0' : '-100%'}) scale(${0.85 + 0.15 * opaklik})`, opacity: opaklik, whiteSpace: 'nowrap'}}>
			<div
				style={{
					padding: '5px 16px 6px',
					borderRadius: 22,
					background: 'rgba(12,16,24,0.78)',
					border: `2.5px solid ${CELIK}`,
					boxShadow: '0 0 14px rgba(217,231,243,0.55)',
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: 30,
					letterSpacing: 2.5,
					color: '#FFFFFF',
				}}
			>
				{metin}
			</div>
		</div>
	);
const Etiketler: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	const d = ekranDonusumu(kamera, ODAK);
	return (
		<AbsoluteFill>
			{ETIKETLER.map((e, i) => {
				const o = aralik(t, e.bas, e.son, 0.25, 0.3);
				if (o <= 0) return null;
				const [x, y] = d(...dunya(e.ll));
				return (
					<React.Fragment key={i}>
						{!e.alt ? <div style={{position: 'absolute', left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: 9, background: '#FFFFFF', border: `4px solid ${KONTUR}`, opacity: o, boxShadow: '0 0 12px rgba(255,255,255,0.9)'}} /> : null}
						<YerEtiketi x={x} y={y} metin={e.metin} opaklik={o} alt={e.alt} cek={e.cek} />
					</React.Fragment>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- konusma balonlari
const Balon: React.FC<{x: number; y: number; genislik: number; ilerleme: number; kuyruk?: number; boyut?: number; vurgu?: boolean; children: React.ReactNode}> = ({x, y, genislik, ilerleme, kuyruk = 0.3, boyut = 46, vurgu, children}) => {
	if (ilerleme <= 0) return null;
	const s = interpolate(ilerleme, [0, 0.7, 1], [0.2, 1.08, 1], kenet);
	const sol = Math.max(30, Math.min(W - 30 - genislik, x - genislik * kuyruk));
	const kx = x - sol;
	return (
		<div style={{position: 'absolute', left: sol, top: y, width: genislik, transform: `translateY(-100%) scale(${s})`, transformOrigin: `${(kx / genislik) * 100}% 100%`, opacity: Math.min(1, ilerleme * 2)}}>
			<div
				style={{
					position: 'relative',
					marginBottom: 30,
					padding: '18px 26px',
					borderRadius: 28,
					background: '#FFFFFF',
					border: `5px solid ${KONTUR}`,
					boxShadow: `0 0 0 4px ${vurgu ? KIRMIZI : CELIK}, 0 12px 30px rgba(0,0,0,0.42)`,
					fontFamily: yaziTipleri.metin,
					fontWeight: 700,
					fontSize: boyut,
					lineHeight: 1.1,
					color: vurgu ? '#C8102E' : KONTUR,
					textAlign: 'center',
				}}
			>
				{children}
				<svg width={60} height={44} style={{position: 'absolute', left: Math.max(20, Math.min(genislik - 80, kx - 30)), bottom: -40, overflow: 'visible'}}>
					<path d="M8,0 L28,36 L46,0" fill="#FFFFFF" stroke={KONTUR} strokeWidth={5} strokeLinejoin="round" />
					<rect x={5} y={-10} width={44} height={11} fill="#FFFFFF" />
				</svg>
			</div>
		</div>
	);
};
type BalonTanimi = {kim: string; bas: number; son: number; metin: string; genislik: number; vurgu?: boolean; boyut?: number; kuyruk?: number};
const BALONLAR: BalonTanimi[] = [
	{kim: 'italya', bas: T.hazirDegil, son: T.fransa - 0.25, metin: 'Not ready yet…', genislik: 380},
	{kim: 'italya', bas: T.italyaKatilir + 0.12, son: T.yunanistan - 0.45, metin: 'NOW I’m ready!', genislik: 380, kuyruk: 0.16},
	{kim: 'italya', bas: T.kolay, son: T.hayir - 0.05, metin: 'Easy.', genislik: 200},
	// Yunanistan'in "Hayir"i: 28 Ekim 1940'ta Italyan ultimatomunun reddi (Yunanistan'da "OXI Gunu"); kuyruk solda, balon saga
	// acilir (Italya topunun ustune binmesin)
	{kim: 'yunanistan', bas: T.hayir, son: T.geriItme, metin: 'NO.', genislik: 170, vurgu: true, boyut: 50, kuyruk: 0.22},
	{kim: 'italya', bas: T.imdat, son: T.yardim + 0.2, metin: 'HELP!!', genislik: 230, vurgu: true},
	{kim: 'rommel', bas: T.tekrar, son: T.yugoslavya - 0.05, metin: '…again?', genislik: 260},
	{kim: 'almanya', bas: T.ne, son: T.dday - 0.1, metin: 'ITALY?!', genislik: 270, vurgu: true, boyut: 54},
];
const Balonlar: React.FC<{t: number; toplar: TopDurumu[]}> = ({t, toplar}) => (
	<AbsoluteFill>
		{BALONLAR.map((bl, i) => {
			const top = toplar.find((x) => x.ad === bl.kim);
			if (!top) return null;
			const ilerleme = il(t, bl.bas, 0.3) * (1 - il(t, bl.son, 0.18));
			if (ilerleme <= 0) return null;
			const ust = top.y - top.cap - (top.ad === 'almanya' || top.ad === 'rommel' ? top.cap * 0.12 : 0) - 10;
			return (
				<Balon key={i} x={top.x} y={Math.max(430, ust)} genislik={bl.genislik} ilerleme={ilerleme} kuyruk={bl.kuyruk ?? 0.5} vurgu={bl.vurgu} boyut={bl.boyut}>
					{bl.metin}
				</Balon>
			);
		})}
	</AbsoluteFill>
);

// ---------------------------------------------------------------- etki halkalari ve kivilcimlar
const ETKILER = (t: number): {an: number; kim: string; g: number}[] =>
	[
		{an: T.polonya, kim: 'almanya', g: 1},
		{an: T.fransa, kim: 'almanya', g: 1.1},
		{an: T.italyaKatilir, kim: 'italya', g: 0.7},
		{an: T.yunanistan, kim: 'italya', g: 0.8},
		{an: T.tepinme, kim: 'yunanistan', g: 0.6},
		{an: T.hayir, kim: 'yunanistan', g: 0.8},
		{an: T.geriItme, kim: 'yunanistan', g: 1},
		{an: T.libya, kim: 'britanya', g: 1},
		{an: T.yardim, kim: 'rommel', g: 1.1},
		{an: T.bolusme + 0.15, kim: 'bulgaristan', g: 0.6},
		{an: T.yugoslavya, kim: 'almanya', g: 1.1},
		{an: T.muttefik, kim: 'macaristan', g: 0.6},
		{an: T.muttefik + 0.14, kim: 'romanya', g: 0.6},
		{an: T.sinirMacar, kim: 'macaristan', g: 0.5},
		{an: T.sinirRomen, kim: 'romanya', g: 0.5},
		{an: T.barbarossa + 0.4, kim: 'almanya', g: 1.3},
		{an: T.barbarossa + 1.05, kim: 'almanya', g: 1},
		{an: T.donum, kim: 'sovyet', g: 1.4},
		{an: T.donum + 0.5, kim: 'sovyet', g: 1.2},
		{an: T.afrika, kim: 'abd', g: 1},
		{an: T.sicilya, kim: 'abd', g: 1.1},
		{an: T.sicilya, kim: 'britanya', g: 1.1},
		{an: T.teslim, kim: 'almanya', g: 1.2},
		{an: T.donum, kim: 'britanya', g: 1},
		{an: T.dday + 0.1, kim: 'britanya', g: 1},
		{an: T.dday + 0.2, kim: 'abd', g: 1.1},
		{an: T.son1945, kim: 'sovyet', g: 1.1},
	].filter((e) => t >= e.an && t < e.an + 0.9);

const Halkalar: React.FC<{t: number; toplar: TopDurumu[]}> = ({t, toplar}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
		{ETKILER(t).map((e, i) => {
			const top = toplar.find((x) => x.ad === e.kim);
			if (!top) return null;
			const dt = t - e.an;
			const r = (40 + 320 * Math.pow(dt / 0.9, 0.6)) * e.g * (top.cap / 160);
			const o = 1 - dt / 0.9;
			return (
				<g key={i}>
					<ellipse cx={top.x} cy={top.y - 4} rx={r} ry={r * 0.34} fill="none" stroke="#FFFFFF" strokeWidth={10 * o + 1} opacity={o * 0.9} />
					<ellipse cx={top.x} cy={top.y - 4} rx={r * 0.7} ry={r * 0.24} fill="none" stroke={CELIK} strokeWidth={5 * o + 1} opacity={o * 0.7} />
					<Kivilcim x={top.x} y={top.y - top.cap * 0.3} dt={dt} n={14} tohum={`h${e.an}${e.kim}`} renkler={['#FFFFFF', CELIK, '#FFF3B0']} hiz={0.6} />
				</g>
			);
		})}
	</svg>
);

// ---------------------------------------------------------------- ust yazilar
const UstGolge: React.FC<{yukseklik: number; opaklik: number}> = ({yukseklik, opaklik}) =>
	opaklik <= 0 ? null : (
		<div style={{position: 'absolute', left: 0, top: 0, width: W, height: yukseklik, opacity: opaklik, background: 'linear-gradient(180deg, rgba(7,10,18,0.66) 0%, rgba(7,10,18,0.42) 58%, rgba(7,10,18,0) 100%)'}} />
	);

type YaziKarti = {bas: number; son: number; ust: string; ana: string; ana2?: string; ana2Bas?: number; ana2Vurgu?: boolean; ana2Kucuk?: boolean};
const YAZILAR: YaziKarti[] = [
	{bas: T.polonya, son: T.fransa, ust: 'SEPT 1939', ana: 'Germany invades Poland'},
	{bas: T.fransa, son: T.yunanistan, ust: '1940', ana: 'France falls in six weeks'},
	{bas: T.yunanistan, son: T.geriItme, ust: 'OCT 1940', ana: 'Italy invades Greece'},
	{bas: T.geriItme, son: T.yardim, ust: '1940–41', ana: 'Pushed back in Greece', ana2: 'Routed in Libya', ana2Bas: T.libya},
	{bas: T.yardim, son: T.yugoslavya, ust: '1941', ana: 'Germany steps in'},
	{bas: T.yugoslavya, son: T.dogu, ust: 'APRIL–MAY 1941', ana: 'Yugoslavia and Greece fall', ana2: 'Carved up by the Axis', ana2Bas: T.yugoslavya + VURUS * 0.75},
	{bas: T.dogu, son: T.tarih, ust: '1941', ana: 'Germany turns east', ana2: 'with Romania and Hungary', ana2Bas: T.muttefik},
	{bas: T.barbarossa, son: T.zirve, ust: '22 JUNE 1941', ana: 'Germany invades the USSR'},
	{bas: T.zirve, son: T.donum, ust: '1941–42', ana: 'The Axis at its peak', ana2: 'Behind the front: occupation and genocide', ana2Bas: T.zirve + VURUS * 0.5, ana2Kucuk: true},
	{bas: T.donum, son: T.sicilya, ust: '1941–43', ana: 'The tide turns'},
	{bas: T.sicilya, son: T.teslim, ust: 'JULY 1943', ana: 'Allies land in Sicily'},
	{bas: T.teslim, son: T.ilan, ust: 'SEPT 1943', ana: 'Italy surrenders', ana2: 'Germany occupies the north', ana2Bas: T.isgal},
	{bas: T.ilan, son: T.dday, ust: 'OCT 1943', ana: 'Italy declares war', ana2: 'on GERMANY', ana2Bas: T.ilan + 0.18, ana2Vurgu: true},
	{bas: T.dday, son: T.son1945, ust: '6 JUNE 1944', ana: 'D-Day', ana2: 'Allies land in Normandy', ana2Bas: T.dday + VURUS * 0.75},
	{bas: T.son1945, son: T.atom, ust: 'MAY 1945', ana: 'Germany surrenders'},
	// gummla birlikte tarih atlar: bomba Berlin'in dusmesinden uc ay sonra (Kural 10)
	{bas: T.atom, son: T.harabe, ust: '6 AUGUST 1945', ana: 'US drops atomic bomb\non Hiroshima', ana2: '9 AUGUST: Nagasaki', ana2Bas: T.nagasaki},
	{bas: T.harabe, son: T.kapanis, ust: 'AUGUST 1945', ana: 'Japan surrenders', ana2: 'Over 100,000 killed in the two cities (est.)', ana2Bas: T.harabe + VURUS * 0.5, ana2Kucuk: true},
];

const Ust: React.FC<{t: number}> = ({t}) => {
	const kanca = 1 - il(t, T.polonya - 0.18, 0.18);
	const tarih = aralik(t, T.tarih, T.barbarossa + 0.02, 0.25, 0.12);
	// 22 Haziran 1941'de saldiran Alman askeri: 3 milyondan fazla (USHMM, National WWII Museum; Arastirma/Kaynaklar.md
	// satir 42). Sayac plan oklariyla birlikte yukselir, sonunda "+" alir (kaynak "more than three million" der)
	const asker = il(t, T.planKuzey - 0.05, 0.25);
	const sayim = il(t, T.planKuzey, T.gerilme - T.planKuzey, Easing.inOut(Easing.cubic));
	const askerMetni = (Math.round((3_000_000 * sayim) / 10_000) * 10_000).toLocaleString('en-US') + (sayim >= 1 ? '+' : '');
	const kart = YAZILAR.find((k) => t >= k.bas - 0.02 && t < k.son);
	const golge = Math.max(kanca, tarih, kart ? 1 : 0, il(t, T.kapanis, 0.3));
	return (
		<AbsoluteFill>
			<UstGolge yukseklik={560} opaklik={golge} />
			{kanca > 0 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 106, textAlign: 'center', opacity: kanca}}>
					<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: CELIK, textShadow: '0 3px 12px rgba(0,0,0,0.85)'}}>WW2 · GERMANY &amp; ITALY</div>
					<div style={{marginTop: 4, fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 132, lineHeight: 0.98, color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 8px 30px rgba(0,0,0,0.75)'}}>
						BEST FRIENDS…
					</div>
					<div style={{marginTop: 8, fontFamily: yaziTipleri.baslikItalik, fontSize: 44, color: '#FFFFFF', textShadow: '0 2px 12px rgba(0,0,0,0.95)'}}>Pact of Steel · May 1939</div>
				</div>
			) : null}
			{tarih > 0 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 118, textAlign: 'center', opacity: tarih, transform: `scale(${0.9 + 0.1 * tarih + 0.04 * vurusNabzi(t)})`}}>
					<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: CELIK, textShadow: '0 3px 12px rgba(0,0,0,0.85)'}}>OPERATION BARBAROSSA</div>
					<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 132, lineHeight: 1.02, color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 8px 30px rgba(0,0,0,0.75)'}}>
						22 JUNE 1941
					</div>
					{asker > 0 ? (
						<div style={{marginTop: 4, opacity: Math.min(1, asker * 1.4), transform: `translateY(${((1 - asker) * 14).toFixed(1)}px)`}}>
							<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 76, lineHeight: 1, color: '#FFFFFF', WebkitTextStroke: `2.5px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 6px 24px rgba(0,0,0,0.8)', fontVariantNumeric: 'tabular-nums'}}>
								{askerMetni}
							</div>
							<div style={{marginTop: 4, fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 32, letterSpacing: 6, color: CELIK, textShadow: '0 3px 12px rgba(0,0,0,0.85)'}}>GERMAN SOLDIERS</div>
						</div>
					) : null}
				</div>
			) : null}
			{kart ? <KartYazisi k={kart} t={t} /> : null}
		</AbsoluteFill>
	);
};

const KartYazisi: React.FC<{k: YaziKarti; t: number}> = ({k, t}) => {
	const giris = il(t, k.bas - 0.02, 0.22, Easing.out(Easing.cubic));
	const cikis = 1 - il(t, k.son - 0.16, 0.14);
	const o = giris * cikis;
	const ana2 = k.ana2 && k.ana2Bas !== undefined ? il(t, k.ana2Bas, 0.22, Easing.out(Easing.back(1.6))) : 0;
	return (
		<div style={{position: 'absolute', left: 40, right: 40, top: 112, textAlign: 'center', opacity: o, transform: `translateY(${(1 - giris) * 24}px)`}}>
			<div style={{display: 'inline-block', padding: '4px 22px 6px', borderRadius: 30, background: 'rgba(10,14,22,0.7)', border: `3px solid ${CELIK}`, fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: 5, color: CELIK}}>{k.ust}</div>
			<div style={{marginTop: 12, fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 70, lineHeight: 1.05, color: '#FFFFFF', WebkitTextStroke: `2px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 5px 22px rgba(0,0,0,0.8)', whiteSpace: 'pre-line'}}>{k.ana}</div>
			{ana2 > 0 ? (
				<div
					style={{
						marginTop: 6,
						fontFamily: k.ana2Vurgu ? yaziTipleri.baslik : yaziTipleri.metin,
						fontWeight: k.ana2Vurgu ? 800 : 700,
						fontSize: k.ana2Vurgu ? 104 : k.ana2Kucuk ? 50 : 62,
						lineHeight: 1.02,
						color: k.ana2Vurgu ? KIRMIZI : k.ana2Kucuk ? '#FFFFFF' : CELIK,
						WebkitTextStroke: `${k.ana2Vurgu ? 3 : 2}px ${KONTUR}`,
						paintOrder: 'stroke fill',
						textShadow: k.ana2Vurgu ? `0 6px 24px rgba(0,0,0,0.8), 0 0 ${26 * ana2}px rgba(255,59,78,0.75)` : '0 5px 22px rgba(0,0,0,0.8)',
						transform: k.ana2Kucuk ? undefined : `scale(${ana2})`,
						opacity: Math.min(1, ana2 * 1.5),
					}}
				>
					{k.ana2}
				</div>
			) : null}
		</div>
	);
};

// kapanis: iki satirlik ozet (kapaktaki sozun karsiligi)
const Kapanis: React.FC<{t: number}> = ({t}) => {
	const u1 = il(t, T.kapanis, 0.3, Easing.out(Easing.back(1.6)));
	const u2 = il(t, T.kapanis + VURUS * 1.25, 0.3, Easing.out(Easing.back(1.6)));
	if (u1 <= 0) return null;
	return (
		<div style={{position: 'absolute', left: 30, right: 30, top: 120, textAlign: 'center'}}>
			<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: CELIK, textShadow: '0 3px 12px rgba(0,0,0,0.85)', opacity: Math.min(1, u1)}}>ITALY IN WW2</div>
			<div style={{marginTop: 10, fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 68, lineHeight: 1.08, color: '#FFFFFF', WebkitTextStroke: `2px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 5px 22px rgba(0,0,0,0.8)', transform: `scale(${u1})`}}>
				Joined the war
				<br />
				with Germany.
			</div>
			{u2 > 0 ? (
				<div style={{marginTop: 14, fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 68, lineHeight: 1.08, color: KIRMIZI, WebkitTextStroke: `2px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 5px 22px rgba(0,0,0,0.8), 0 0 22px rgba(255,59,78,0.5)', transform: `scale(${u2})`}}>
					Ended it fighting
					<br />
					Germany.
				</div>
			) : null}
		</div>
	);
};

// ---------------------------------------------------------------- efektler
const FLASLAR: [number, number][] = [
	[T.polonya, 0.1],
	[T.fransa, 0.1],
	[T.geriItme, 0.2],
	[T.libya, 0.2],
	[T.yardim, 0.25],
	[T.yugoslavya, 0.18],
	[T.barbarossa, 0.4],
	[T.donum, 0.3],
	[T.sicilya, 0.3],
	[T.teslim, 0.25],
	[T.ilan, 0.45],
	[T.dday, 0.22],
	[T.son1945, 0.3],
	[T.atom, 0.3],
	// Nagasaki: tek patlama sesi (kanal sahibinin istegi) Hiroshima'dadir; ikinci bulut sessiz ve yumusak bir isikla yukselir
	[T.nagasaki, 0.14],
];
const Flas: React.FC<{t: number}> = ({t}) => {
	const o = FLASLAR.reduce((a, [an, g]) => a + (t >= an && t < an + 0.6 ? g * Math.exp(-(t - an) * 9) : 0), 0);
	return o > 0.004 ? <AbsoluteFill style={{background: '#F3F8FF', opacity: Math.min(0.7, o)}} /> : null;
};

// kesme perdesi: Japonya'ya ve Avrupa'ya donus kesmeleri bembeyaz bir parlamanin arkasinda olur (bombanin isigi)
const PERDELER: [number, number, number][] = [
	[T.japonya, 1, 5.5],
	[T.kapanis, 0.6, 6],
];
const Perde: React.FC<{t: number}> = ({t}) => {
	const o = PERDELER.reduce((a, [an, g, sonum]) => {
		if (t >= an - 0.1 && t < an) return a + g * ((t - (an - 0.1)) / 0.1);
		if (t >= an && t < an + 1.4) return a + g * Math.exp(-(t - an) * sonum);
		return a;
	}, 0);
	return o > 0.004 ? <AbsoluteFill style={{background: '#FFFDF6', opacity: Math.min(1, o)}} /> : null;
};

// 6 Agustos 1945: gumm aninda dogudan (sag kenar) gelen isik; kesmeden hemen once yeniden buyur ve perdeye karisir
const DoguIsigi: React.FC<{t: number}> = ({t}) => {
	if (t < T.atom || t >= T.japonya) return null;
	const dt = t - T.atom;
	const o = Math.min(1, dt / 0.05) * (0.18 + 0.72 * Math.exp(-dt * 4.2)) + 0.5 * il(t, T.japonya - 0.4, 0.3);
	return (
		<AbsoluteFill
			style={{
				background: 'radial-gradient(circle at 112% 42%, rgba(255,253,242,0.96) 0%, rgba(255,246,216,0.62) 20%, rgba(255,226,233,0.24) 42%, rgba(255,255,255,0) 66%)',
				opacity: Math.min(1, o),
			}}
		/>
	);
};

// Hiroshima'nin harabeleri: ABD Stratejik Bombalama Arastirmasi'nin 1945 fotografi, Kizilhac Hastanesi'nin catisindan
// (kamu mali; insan gorunmez), baski kagidi cercevesinde haritanin uzerine gelir, cok yavas yaklasir. Kaynak ve lisans:
// Arastirma/GorselLisanslar.md, Gorsel/Ham/Lisanslar.json
const HARABE = {dosya: Fotolar.HiroshimaHarabeleri.dosya, oran: Fotolar.HiroshimaHarabeleri.g / Fotolar.HiroshimaHarabeleri.y, odak: '50% 50%', alt: 'HIROSHIMA · 1945'};
const HarabeFotografi: React.FC<{t: number}> = ({t}) => {
	if (t < T.harabe || t >= T.kapanis) return null;
	const u = il(t, T.harabe, 0.34, Easing.out(Easing.back(1.5)));
	const genislik = 920;
	const yukseklik = genislik / HARABE.oran;
	const zum = 1.02 + 0.06 * il(t, T.harabe, T.kapanis - T.harabe, Easing.linear);
	return (
		<div
			style={{
				position: 'absolute',
				left: 540 - genislik / 2 - 16,
				top: 448,
				width: genislik + 32,
				padding: '16px 16px 62px',
				background: '#F5F2EA',
				borderRadius: 6,
				boxShadow: '0 22px 50px rgba(0,0,0,0.55), 0 0 0 3px rgba(255,255,255,0.9)',
				transform: `translateY(${((1 - u) * 60).toFixed(1)}px) rotate(-1.6deg) scale(${(0.86 + 0.14 * u).toFixed(3)})`,
				opacity: Math.min(1, u * 1.6),
			}}
		>
			<div style={{width: genislik, height: yukseklik, overflow: 'hidden', background: '#2B2F35'}}>
				<Img src={staticFile(HARABE.dosya)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: HARABE.odak, transform: `scale(${zum.toFixed(4)})`}} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 32, letterSpacing: 5, color: '#262B32'}}>{HARABE.alt}</div>
		</div>
	);
};

const Filigran: React.FC = () => (
	<div style={{position: 'absolute', left: 0, right: 0, top: 1846, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 24, letterSpacing: '0.42em', color: '#F2EAD6', opacity: 0.42, textShadow: '0 2px 8px rgba(0,0,0,0.8)'}}>
		YASAR NIGIZ
	</div>
);

// ---------------------------------------------------------------- sahne
const Sahne: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	const s = ekranOlcegi(kamera);
	const toplar = KARAKTERLER.map((k) => topDurumu(k, t, kamera)).filter((x): x is TopDurumu => x !== null);
	const g = toplar.find((x) => x.ad === 'almanya');
	const it = toplar.find((x) => x.ad === 'italya');
	// zincirin kopma noktasi (kivilcim icin)
	let kopma: Nokta | null = null;
	if (g && it) kopma = [(g.x + it.x) / 2, (g.y - g.cap * 0.45 + it.y - it.cap * 0.5) / 2];
	const onde = (d: TopDurumu) => (d.ka.onde && t >= d.ka.onde[0] && t < d.ka.onde[1] ? 400 : 0);
	const sirali = [...toplar].sort((p, q) => p.y + onde(p) - (q.y + onde(q)));
	return (
		<AbsoluteFill>
			<Oklar t={t} kamera={kamera} />
			<Atomlar t={t} kamera={kamera} />
			{g && it ? <Zincir t={t} g={g} i={it} s={s} katman="arka" /> : null}
			<Halkalar t={t} toplar={toplar} />
			{sirali.map((d) => (
				<Top key={d.ad} d={d} t={t} kimlik={`top-${d.ad}`} />
			))}
			{g && it ? <Zincir t={t} g={g} i={it} s={s} katman="on" /> : null}
			{kopma ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					{/* ateskeste catlak kivilcimlari, ilanda kopma patlamasi */}
					{[0, 1, 2, 3]
						.filter((n) => T.teslim + n * 2 * VURUS < T.ilan)
						.map((n) => (
							<Kivilcim key={n} x={kopma![0]} y={kopma![1]} dt={t - (T.teslim + n * 2 * VURUS)} n={10} tohum={`c${n}`} renkler={[KIRMIZI, '#FFFFFF']} hiz={0.45} />
						))}
					<Kivilcim x={kopma[0]} y={kopma[1]} dt={t - T.ilan} n={46} tohum="kop" renkler={['#FFFFFF', CELIK, KIRMIZI, '#FFF3B0']} hiz={1.1} />
					{t >= T.ilan && t < T.ilan + 0.5 ? <circle cx={kopma[0]} cy={kopma[1]} r={40 + 420 * (t - T.ilan)} fill="none" stroke="#FFFFFF" strokeWidth={14 * (1 - (t - T.ilan) / 0.5)} opacity={1 - (t - T.ilan) / 0.5} /> : null}
				</svg>
			) : null}
			<Etiketler t={t} kamera={kamera} />
			<Balonlar t={t} toplar={toplar} />
		</AbsoluteFill>
	);
};

export const IkinciDunyaSavasiVideo: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const kamera = kameraAl(t);
	const [sx, sy] = sarsinti(t);
	const zum = 1.015 + 0.01 * vurusNabzi(t);
	const sonus = 1 - il(t, SURE - 0.5, 0.5);
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zum})`, opacity: sonus}}>
				<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={GORUNUM} />
				<Topraklar t={t} kamera={kamera} />
				<Sahne t={t} kamera={kamera} />
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: sonus}}>
				<DoguIsigi t={t} />
				<HarabeFotografi t={t} />
				<Ust t={t} />
				<Kapanis t={t} />
			</AbsoluteFill>
			<Flas t={t} />
			<Perde t={t} />
			<Filigran />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapak (Kural 17: ilk tasarlanan)
// Avrupa haritasinda Almanya (1935-1945 bayragi) ve Italya Krallik bayragiyla parlar. Ustte migferli Almanya topu
// sasirmis; altta Italya topu, yaninda Britanya ve ABD, Almanya'ya kararli bakar. Aralarindaki celik zincir Alpler'in
// ustunde kopmus, kivilcimlar sacilir. Yazi: "BEST FRIENDS… UNTIL 1943" (Kural 15: baslikla birlikte tek mesaj).
export const IkinciDunyaSavasiKapak: React.FC = () => {
	const kamera = kam(12.6, 47.6, 52);
	const t = 0.4;
	const g: TopDurumu = {ad: 'almanya', tur: 'almanya', x: 430, y: 1000, cap: 300, ezilme: 0, egim: -6, opaklik: 1, ruh: {ifade: 'iri', bakis: [0.5, 0.7], ter: 1}, kirpma: 0, havada: false, ka: KARAKTERLER[0]};
	const it: TopDurumu = {ad: 'italya', tur: 'italya', x: 612, y: 1780, cap: 320, ezilme: 0, egim: 4, opaklik: 1, ruh: {ifade: 'kisik', bakis: [-0.5, -0.8]}, kirpma: 0, havada: false, ka: {...KARAKTERLER[1], bayrak: undefined}};
	const uk: TopDurumu = {ad: 'britanya', tur: 'britanya', x: 912, y: 1772, cap: 196, ezilme: 0, egim: 0, opaklik: 1, ruh: {ifade: 'kisik', bakis: [-0.8, -0.6]}, kirpma: 0, havada: false, ka: KARAKTERLER[5]};
	const us: TopDurumu = {ad: 'abd', tur: 'abd', x: 290, y: 1790, cap: 200, ezilme: 0, egim: 0, opaklik: 1, ruh: {ifade: 'kisik', bakis: [0.6, -0.7]}, kirpma: 0, havada: false, ka: KARAKTERLER[7]};
	// kopan zincir: iki yarim Alpler'in ustunde ayrilir; kopma noktasinda beyaz-kirmizi parlama ve kivilcimlar
	const ust1: Nokta = [g.x + 30, g.y - 22];
	const ust2: Nokta = [it.x - 12, it.y - it.cap + 6];
	const ara = (u: number): Nokta => [karis(ust1[0], ust2[0], u), karis(ust1[1], ust2[1], u)];
	const kirik1 = ara(0.42);
	const kirik2 = ara(0.6);
	const kx = (kirik1[0] + kirik2[0]) / 2;
	const ky = (kirik1[1] + kirik2[1]) / 2;
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={{...GORUNUM, parlaklik: 1.25, doygunluk: 1.34}} />
			<Topraklar t={t} kamera={kamera} kapak />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<circle cx={kx} cy={ky} r={150} fill={KIRMIZI} opacity={0.42} style={{filter: 'blur(34px)'}} />
				<circle cx={kx} cy={ky} r={62} fill="#FFFFFF" opacity={0.9} style={{filter: 'blur(16px)'}} />
				{Array.from({length: 12}, (_, i) => {
					const a = (i / 12) * Math.PI * 2 + 0.2;
					const r1 = 40;
					const r2 = 110 + (i % 3) * 38;
					return <line key={i} x1={kx + Math.cos(a) * r1} y1={ky + Math.sin(a) * r1} x2={kx + Math.cos(a) * r2} y2={ky + Math.sin(a) * r2} stroke="#FFFFFF" strokeWidth={i % 2 ? 4 : 7} strokeLinecap="round" opacity={0.95} />;
				})}
				<ZincirParcasi a={ust1} z={kirik1} sarkma={8} adim={46} gerilim={0} t={t} tohum={1} sicakUc={1} />
				<ZincirParcasi a={ust2} z={kirik2} sarkma={-8} adim={46} gerilim={0} t={t} tohum={2} sicakUc={1} />
				<Kivilcim x={kx} y={ky} dt={0.1} n={36} tohum="kapakK" renkler={['#FFFFFF', '#FFF3B0', KIRMIZI, CELIK]} hiz={1.3} />
			</svg>
			<Top d={us} t={t} kimlik="kp-us" />
			<Top d={uk} t={t} kimlik="kp-uk" />
			<Top d={g} t={t} kimlik="kp-g" />
			<Top d={it} t={t} kimlik="kp-it" />
			<UstGolge yukseklik={640} opaklik={1} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 44, letterSpacing: 7, color: CELIK, textShadow: '0 3px 12px rgba(0,0,0,0.85)'}}>
				WW2 · GERMANY &amp; ITALY
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 164, textAlign: 'center', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 164, lineHeight: 0.94, color: '#FFFFFF', WebkitTextStroke: `4px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 8px 34px rgba(0,0,0,0.85)'}}>
				BEST FRIENDS…
				<br />
				<span style={{color: KIRMIZI, textShadow: '0 8px 34px rgba(0,0,0,0.85), 0 0 30px rgba(255,59,78,0.6)'}}>UNTIL 1943</span>
			</div>
			<Filigran />
		</AbsoluteFill>
	);
};

export const IkinciDunyaSavasiKompozisyonlari: React.FC = () => (
	<>
		<Composition id="IkinciDunyaSavasi" component={IkinciDunyaSavasiVideo} durationInFrames={Math.round(SURE * FPS)} fps={FPS} width={W} height={H} />
		<Still id="IkinciDunyaSavasiKapak" component={IkinciDunyaSavasiKapak} width={W} height={H} />
	</>
);
