// Moskova Kapisi (Shorts, 1080x1920, 60 fps). "Kis Moskova'yi korur" efsanesiyle oynayan countryball kurgusu. Kanca:
// karla kapli Kremlin'in gercek fotografinda General Kis "Nobody takes Moscow." der. Sonra Moskova'nin kapisina gelenler
// sirayla: 1238 Mogollar kisin gelir ve sehri yakar; 1610 Polonya-Litvanya Kremlin'e yerlesir (General Kis Eylul'de uyur);
// 1812 Napolyon'un ordusu kar yokken Moskova'ya gelirken erir (Minard'in verisi; serit ve top incelir), sehir yanar,
// Ekim'de geri cekilir ve kar baslar; 1941 Hitler'in ordusu batidan kirmizi bir dalga gibi yayilir, Aralik'ta Kremlin'e
// ~30 km'de durur, Sovyet karsi taarruzu onu geri iter. Her seferinde General Kis basariyi ustlenir. Muzigin ilk "Moskau!"
// nidasinda (30.14 sn) Mogol topu geri doner: "I came IN winter." Kapanis: Batu Han, Cengiz Han'in torunu (sarkiyi soyleyen
// grubun adi da Dschinghis Khan). Zamanlama: Plan.ts. Olgular: Videolar/Shorts/MoskovaKapisi/Arastirma/Kaynaklar.md.
// Gorsel dil (bu videoya ozgu): buz ve ates. Kis = karla beyazlayan parlak harita ve buz mavisi; yangin = kirmizi ve sicak
// beyaz (turuncu yok, Kural 12). Karanlik katman yok; yazilar yalnizca yerel golgeyle okunur (Kural 14).
// Almanya 1941 sahnesinde 1935-1945 bayragiyla (gamali hac) cizilir: kanal sahibinin 2026-11-24 karari (Mihver devletleri
// 2. Dunya Savasi iceriginde savas donemi bayraklariyla); isgal edilen yer isgalcinin renginde.
import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, Still, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, SinirBolgesi, bolgeYolu} from '../../Ortak/Video/BayrakDolgu';
import {BAYRAKLAR} from '../../Ortak/Video/Bayraklar';
import {GozIfadesi, TopZemini, UlkeTopu} from '../../Ortak/Video/UlkeTopu';
import {CelikMigfer, GeneralKasketi, HusarKanatlari, IkiKoseSapka} from '../../Ortak/Video/TopSapkalari';
import {NaziAlmanyaYuzu, PolonyaLitvanyaYuzu, SovyetYuzu} from '../../Ortak/Video/TopYuzleri';
import {MogolAmblemi} from '../../Ortak/Video/BayrakCizimleri';
import SinirVerisi from '../../../Public/Videolar/MoskovaKapisi/Sinirlar.json';
import NehirVerisi from '../../../Public/Videolar/MoskovaKapisi/Nehirler.json';
import DunyaTamNgZ3 from '../../../Public/Ortak/Uydu/DunyaTamNgZ3.json';
import RusyaBatiNgZ7 from '../../../Public/Ortak/Uydu/RusyaBatiNgZ7.json';
import MoskovaBolgeNgZ8 from '../../../Public/Ortak/Uydu/MoskovaBolgeNgZ8.json';
import MoskovaS2Z10 from '../../../Public/Ortak/Uydu/MoskovaS2Z10.json';
import MoskovaMerkezS2Z12 from '../../../Public/Ortak/Uydu/MoskovaMerkezS2Z12.json';
import {FAZ, FPS, H, SURE, T, VURUS, W, b} from './Plan';
import {METIN} from './Metin';

// ---------------------------------------------------------------- renkler (Kural 12: turuncu yok)
const BUZ = '#DDF1FF';
const BUZ_ORTA = '#9FD0F5';
const BUZ_KOYU = '#3E7FC4';
const KONTUR = '#0E1622';
const ATES = '#FF2E4A';
const ATES_KOYU = '#C8102E';
const ATES_BEYAZ = '#FFF4F0';
const ALTIN = '#F2D27A';
const MOGOL_MAVI = '#2C80D2';
const OKYANUS = '#2A5E8E';

// ---------------------------------------------------------------- yardimcilar
type LL = [number, number];
type Nokta = [number, number];
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const il = (t: number, a: number, s: number, e: (x: number) => number = yumusak) => (s <= 0 ? (t >= a ? 1 : 0) : interpolate(t, [a, a + s], [0, 1], {...kenet, easing: e}));
const karis = (a: number, c: number, u: number) => a + (c - a) * u;
const aralik = (t: number, a: number, c: number, giris = 0.2, cikis = 0.2) => il(t, a, giris) * (1 - il(t, c - cikis, cikis));
const vurusNo = (t: number) => (t - FAZ) / VURUS;
// her vurusta yukselip sonen nabiz: 0.07 sn'lik yumusak yukselis (tek karede sicrama olmasin; KareAtlama taramasi
// basamakli nabzi her vurusta goruntu sicramasi olarak buldu), sonra `sure` icinde soner
const NABIZ_YUKSELIS = 0.07;
const nabiz = (t: number, sure = 0.26) => {
	const n = Math.floor(vurusNo(t));
	const x = t - b(n);
	if (x < 0) return 0;
	if (x < NABIZ_YUKSELIS) {
		const u = x / NABIZ_YUKSELIS;
		return u * u * (3 - 2 * u);
	}
	const v = (x - NABIZ_YUKSELIS) / sure;
	return v < 1 ? (1 - v) * (1 - v) : 0;
};
// a anindan itibaren s saniyelik ziplama yayi (0 -> 1 -> 0)
const yay = (t: number, a: number, s: number) => (t < a || t > a + s ? 0 : Math.sin(((t - a) / s) * Math.PI));
const geri = Easing.out(Easing.back(1.8));

// ---------------------------------------------------------------- harita
const M = (dosya: string, veri: unknown, ek: Partial<UyduMozaigi> = {}): UyduMozaigi => ({dosya: `Ortak/Uydu/${dosya}.jpg`, ...(veri as UyduMozaigi), ...ek});
const MOZAIKLER: UyduMozaigi[] = [
	M('DunyaTamNgZ3', DunyaTamNgZ3),
	M('RusyaBatiNgZ7', RusyaBatiNgZ7, {kenar: 2}),
	M('MoskovaBolgeNgZ8', MoskovaBolgeNgZ8, {kenar: 3, olcekAraligi: [150, 230]}),
	M('MoskovaS2Z10', MoskovaS2Z10, {kenar: 4, olcekAraligi: [430, 640]}),
	M('MoskovaMerkezS2Z12', MoskovaMerkezS2Z12, {kenar: 4, olcekAraligi: [1300, 1900]}),
];
const ODAK: Nokta = [540, 1010];
const kam = (lon: number, lat: number, olcek: number): Kamera => {
	const [x, y] = lonLatDunya(lon, lat);
	return {x, y, olcek};
};

const YER: Record<string, LL> = {
	moskova: [37.618, 55.751],
	kremlin: [37.617, 55.752],
	ryazan: [40.67, 54.4], // Eski Ryazan (Staraya Ryazan): Aralik 1237'de yakilan sehir
	kolomna: [38.78, 55.1],
	vladimir: [40.4, 56.13],
	smolensk: [32.05, 54.78],
	klusino: [35.15, 55.62],
	kovno: [23.9, 54.9],
	borodino: [35.82, 55.52],
	brest: [23.7, 52.1],
	krasnayaPolyana: [37.42, 56.0],
	tula: [37.62, 54.19],
};

// Kamera: her kayit bir onceki durumdan kendi kamerasina `s` saniyede gecer
type KameraKaydi = {t: number; s: number; k: Kamera};
// Genis plan: Rusya'nin tamami. Dunya mozaigi 180. meridyende biter; sag kenar tam oraya oturur (kadrajda bos alan kalmaz).
const genisKamera = (olcek: number, y: number): Kamera => ({x: 256 - (W - ODAK[0]) / olcek, y, olcek});
const RUSYA_GENIS = genisKamera(8.9, 61.5);
const KAMERA: KameraKaydi[] = [
	{t: 0, s: 0, k: RUSYA_GENIS},
	{t: T.harita, s: T.kucul - T.harita, k: genisKamera(9.5, 62.5)},
	{t: T.kucul, s: T.inis - T.kucul, k: kam(38.85, 55.12, 320)},
	{t: T.inis, s: T.yaz1610 - T.inis, k: kam(38.7, 55.25, 350)},
	{t: T.yaz1610 - 0.15, s: 0.75, k: kam(35.1, 55.25, 172)},
	{t: T.polonya + 0.6, s: T.generalUyur - T.polonya, k: kam(36.4, 55.45, 215)},
	{t: T.napolyon - 0.35, s: 0.7, k: kam(29.4, 55.05, 92)},
	{t: T.yuruyus + 0.3, s: T.moskova1812 - T.yuruyus, k: kam(33.6, 55.3, 112)},
	{t: T.moskova1812, s: T.ekim - T.moskova1812, k: kam(36.85, 55.62, 215)},
	{t: T.ekim, s: 1.3, k: kam(32.0, 55.0, 98)},
	{t: T.hitler - 0.12, s: 0.42, k: kam(31.2, 54.9, 92)},
	{t: T.yayilma + 0.6, s: T.otuzKm - T.yayilma - 0.6, k: kam(37.4, 55.84, 560)},
	{t: T.karsiTaarruz, s: 1.6, k: kam(36.9, 55.8, 300)},
	{t: T.zafer - 0.25, s: 0.85, k: kam(37.62, 55.745, 700)},
	{t: T.zafer + 0.6, s: T.donum - T.zafer - 0.6, k: kam(37.7, 55.745, 980)},
	{t: T.donum, s: 0.45, k: kam(37.95, 55.72, 660)},
	{t: T.kapanis, s: T.bitis - T.kapanis, k: kam(37.9, 55.73, 720)},
];
const kameraAl = (t: number): Kamera => {
	let k = KAMERA[0].k;
	for (let i = 1; i < KAMERA.length; i++) {
		const r = KAMERA[i];
		if (t < r.t) break;
		k = kameraYorumla(k, r.k, il(t, r.t, r.s));
	}
	return k;
};
const ekranAl = (kamera: Kamera) => {
	const d = ekranDonusumu(kamera, ODAK);
	return (ll: LL): Nokta => d(...lonLatDunya(ll[0], ll[1]));
};

// Mevsim: 1 kis (kar), 0 yaz. 1238 kis; 1610 Eylul; 1812 Haziran-Eylul, Ekim'de kar baslar; 1941 Haziran, Aralik'ta kar
const kis = (t: number) => {
	if (t < T.yaz1610) return 1;
	if (t < T.ekim) return 1 - il(t, T.yaz1610, 0.5);
	if (t < T.hitler - 0.2) return il(t, T.kasim, 0.8);
	if (t < T.aralik) return 1 - il(t, T.hitler - 0.2, 0.3);
	return il(t, T.aralik, 0.9);
};
// kar yagisinin yogunlugu
const karYogunluk = (t: number) => {
	if (t < T.harita) return 0.55 + 0.6 * il(t, T.perde, T.harita - T.perde);
	if (t < T.yaz1610) return 0.8;
	if (t < T.ekim) return 0.8 * (1 - il(t, T.yaz1610, 0.4));
	if (t < T.hitler - 0.2) return 0.9 * il(t, T.kasim, 0.6);
	if (t < T.aralik) return 0.9 * (1 - il(t, T.hitler - 0.2, 0.25));
	if (t < T.gerilim) return il(t, T.aralik, 0.8) * (t < T.zafer ? 1 : 0.6);
	return 0.6 + 0.9 * il(t, T.gerilim, 2.5) - 0.7 * il(t, T.donum + 0.3, 1.2);
};

const R = (id: string): SinirBolgesi => {
	const kartlar = (SinirVerisi as unknown as {kartlar: {id: string; bolgeler: SinirBolgesi[]}[]}).kartlar;
	const r = kartlar.flatMap((k) => k.bolgeler).find((x) => x.id === id);
	if (!r) throw new Error(`bolge yok: ${id}`);
	return r;
};
const ALMANYA41 = R('almanya41');
// Bugunku Rusya (Natural Earth; Kirim cikarilmis, Veri/KartTanimi.py): yalnizca yon bulma icin, tarihi sinir degil
const RUSYA = R('rusya');

const Harita: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	// genis planda (Rusya'nin tamami) kis ortusu dunyayi soluk griye ceker; orada hafif tutulur, renkler dogal kalir
	const genis = 1 - Math.max(0, Math.min(1, (Math.log(kamera.olcek) - Math.log(14)) / (Math.log(70) - Math.log(14))));
	const k = kis(t) * (1 - 0.75 * genis);
	const gorunum = {
		parlaklik: karis(karis(1.5, 1.4, k), 1.22, genis),
		kontrast: karis(karis(1.06, 1.18, k), 1.1, genis),
		doygunluk: karis(karis(1.35, 0.42, k), 1.2, genis),
		tonDondur: 0,
		golgeKaldirma: `rgb(${Math.round(karis(karis(34, 70, k), 40, genis))}, ${Math.round(karis(karis(62, 92, k), 92, genis))}, ${Math.round(karis(karis(52, 122, k), 150, genis))})`,
	};
	return (
		<AbsoluteFill>
			<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={gorunum} />
			{/* kar ortusu: ovalari beyazlatir, ormanlari soguk maviye ceker (karartma degil, aydinlatma) */}
			<AbsoluteFill style={{background: 'rgb(226, 240, 252)', mixBlendMode: 'screen', opacity: 0.24 * k}} />
			<AbsoluteFill style={{background: 'rgb(110, 170, 235)', mixBlendMode: 'soft-light', opacity: 0.5 * k}} />
			{/* yaz: sicak degil, berrak yesil (altin isik yok; Kural 12) */}
			<AbsoluteFill style={{background: 'rgb(150, 215, 170)', mixBlendMode: 'soft-light', opacity: 0.35 * (1 - k) * (1 - genis)}} />
		</AbsoluteFill>
	);
};

// Nehirler (Natural Earth 10m): kisin donmus, buz mavisi ve parlak; yazin berrak mavi
type NehirParcasi = {ad: string; sira: number; p: [number, number][]};
const NEHIRLER = (NehirVerisi as unknown as {nehirler: NehirParcasi[]}).nehirler;
const Nehirler: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	const d = ekranDonusumu(kamera, ODAK);
	const k = kis(t);
	const olc = Math.max(0.7, Math.min(2.2, kamera.olcek / 220));
	const yollar = NEHIRLER.map((n) => ({w: (n.sira <= 4 ? 5 : n.sira <= 6 ? 3.8 : 2.8) * olc, d: 'M' + n.p.map(([x, y]) => d(x, y).map((v) => v.toFixed(1)).join(',')).join('L')}));
	const renk = k > 0.5 ? '#EAF7FF' : '#5BB4F0';
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none'}}>
			{yollar.map((y, i) => (
				<path key={`g${i}`} d={y.d} fill="none" stroke={k > 0.5 ? '#9FD0F5' : '#2C7FC0'} strokeWidth={y.w * 2.6} strokeLinecap="round" strokeLinejoin="round" opacity={0.45} style={{filter: 'blur(3px)'}} />
			))}
			{yollar.map((y, i) => (
				<path key={`n${i}`} d={y.d} fill="none" stroke={renk} strokeWidth={y.w} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />
			))}
		</svg>
	);
};

// 1941: Alman isgal alani batidan (Brest) dalga gibi yayilir; Aralik'ta Moskova'nin onunde durur, karsi taarruzda dogu
// kenari geri cekilir (solma maskesi)
const Isgal1941: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	if (t < T.hitler - 0.05 || t > T.zafer + 0.6) return null;
	const d = ekranDonusumu(kamera, ODAK);
	// cephe batidan doguya ilerler (kutu genisligine oran); karsi taarruzda dogu kenari geri cekilir
	const ilerle = il(t, T.hitler, T.otuzKm - T.hitler, Easing.out(Easing.cubic));
	const geriCekil = il(t, T.karsiTaarruz + 0.1, 2.2);
	// kutu genisligine oran: 0.25 ~ 23 D (Brest'in dogusu, kadrajin bati kenari), 1.0 tam cephe
	const on = karis(karis(0.25, 1.0, ilerle), 0.83, geriCekil);
	const solma = {bas: on, bitis: on + karis(0.06, 0.045, geriCekil)};
	const acilma = 1;
	const opak = 1 - il(t, T.zafer - 0.2, 0.7);
	const beyaz = 0.55 * aralik(t, T.hitler, T.hitler + 0.5, 0.02, 0.45);
	return (
		<BayrakDolgu
			bolge={ALMANYA41}
			bayrak={BAYRAKLAR.naziAlmanyasi}
			donustur={d}
			olcek={kamera.olcek}
			acilma={acilma}
			acilmaMerkezi={lonLatDunya(...YER.brest)}
			opaklik={0.9 * opak}
			solma={solma}
			beyazlama={beyaz}
			kumas={{guc: 0.12, faz: t * 0.35, dalgaBoyu: 2.2}}
			amblemOlcegi={1 + 0.06 * nabiz(t)}
			gorunum={{
				kenarRenk: '#FFFFFF',
				kenarKalinlik: 3.5,
				kenarOpaklik: 0.95,
				golge: {renk: 'rgba(40,0,10,0.35)', bulaniklik: 14, kayma: 8},
				icGolge: 0.12,
				kenarParlama: {renk: '#FFFFFF', kalinlik: 14, bulaniklik: 10, opaklik: 0.7 + 0.3 * nabiz(t)},
			}}
		/>
	);
};

// ---------------------------------------------------------------- Rusya: genis plan
// Kanal sahibinin istegi (2026-11-26): izleyici haritanin Rusya oldugunu ilk bakista anlamali, Moskova tek basina yetmez.
// b4'te bugunku Rusya bayrakla dolu cizilir ("RUSSIA", Moskova isaretli); b5.5'te kamera Moskova'ya inerken dolgu haritada
// kalir ve soner. Kose konum haritasi denendi, kanal sahibi reddetti ("baslangicta gostermen yeterli, kucultme").
// Bugunku sinir yon bulma icindir, tarihi bir sinir iddiasi degildir (dolgu yillik kartlardan once kalkar).
const RUSYA_SERIT = [56.7, 76.3]; // dunya birimi y: anakara kutusunun (37-96) ucte birleri; ust beyaz, orta mavi, alt kirmizi
const RUSYA_YOLU = bolgeYolu(RUSYA, (x, y) => [x, y]);
const MOSKOVA_DUNYA = lonLatDunya(37.618, 55.751);

const RusyaSekli: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	if (t < T.harita - 0.05) return null;
	// sonerken yari saydam seritlerin sinirlari yatay cizgi gibi gorunur; kisa tutulur
	const gorunur = 1 - il(t, T.kucul, 0.2);
	if (gorunur <= 0.01) return null;
	// sekil haritaya oturur (kameranin donusumu)
	const s = kamera.olcek;
	const tx = ODAK[0] - kamera.x * s;
	const ty = ODAK[1] - kamera.y * s;
	const giris = il(t, T.harita, 0.3, geri);
	const [kx, ky] = RUSYA.kutu;
	const [kx1, ky1] = [RUSYA.kutu[2], RUSYA.kutu[3]];
	const [mx, my] = [MOSKOVA_DUNYA[0] * s + tx, MOSKOVA_DUNYA[1] * s + ty];
	const [ax, ay] = [RUSYA.merkez[0] * s + tx, RUSYA.merkez[1] * s + ty];
	const genisYazi = giris * (1 - il(t, T.kucul, 0.15));
	const parilti = ((t * 0.12) % 1) * 1.6 - 0.3;
	const kimlik = 'rusya-sekli';
	return (
		<div style={{position: 'absolute', inset: 0, opacity: gorunur, pointerEvents: 'none'}}>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.38))'}}>
				<defs>
					<clipPath id={`${kimlik}-k`} clipPathUnits="userSpaceOnUse">
						<path d={RUSYA_YOLU} fillRule="evenodd" />
					</clipPath>
					<linearGradient id={`${kimlik}-p`} gradientUnits="userSpaceOnUse" x1={kx + (kx1 - kx) * parilti} y1={ky} x2={kx + (kx1 - kx) * (parilti + 0.35)} y2={ky1}>
						<stop offset={0} stopColor="#FFFFFF" stopOpacity={0} />
						<stop offset={0.5} stopColor="#FFFFFF" stopOpacity={0.26} />
						<stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
					</linearGradient>
				</defs>
				<g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={giris}>
					<path d={RUSYA_YOLU} fill="none" stroke="#FFFFFF" strokeWidth={16} vectorEffect="non-scaling-stroke" strokeLinejoin="round" opacity={0.55} style={{filter: 'blur(5px)'}} />
					<g clipPath={`url(#${kimlik}-k)`}>
						<rect x={kx - 1} y={ky - 1} width={kx1 - kx + 2} height={RUSYA_SERIT[0] - ky + 1} fill="#FFFFFF" />
						<rect x={kx - 1} y={RUSYA_SERIT[0]} width={kx1 - kx + 2} height={RUSYA_SERIT[1] - RUSYA_SERIT[0]} fill="#0039A6" />
						<rect x={kx - 1} y={RUSYA_SERIT[1]} width={kx1 - kx + 2} height={ky1 - RUSYA_SERIT[1] + 1} fill="#D52B1E" />
						<rect x={kx - 1} y={ky - 1} width={kx1 - kx + 2} height={ky1 - ky + 2} fill={`url(#${kimlik}-p)`} />
					</g>
					<path d={RUSYA_YOLU} fill="none" stroke={KONTUR} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
					<path d={RUSYA_YOLU} fill="none" stroke="#FFFFFF" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
				</g>
			</svg>
			{genisYazi > 0.01 ? (
				<>
					<div style={{position: 'absolute', left: ax - 400, width: 800, top: ay - 78, textAlign: 'center', opacity: Math.min(1, genisYazi * 1.4), transform: `scale(${0.75 + 0.25 * genisYazi})`, fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 132, lineHeight: 1, letterSpacing: 6, color: '#FFFFFF', WebkitTextStroke: `6px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 26px rgba(255,255,255,0.65), 0 8px 24px rgba(0,0,0,0.45)'}}>
						{METIN.rusya}
					</div>
					<div style={{position: 'absolute', left: mx, top: my, opacity: genisYazi}}>
						<KremlinSimgesi x={0} y={-14} boyut={62} parlama={nabiz(t) * 0.6} />
						<div style={{position: 'absolute', left: -150, width: 300, top: 14, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 42, letterSpacing: 5, color: '#FFFFFF', WebkitTextStroke: `4px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 14px rgba(255,255,255,0.6)'}}>
							{METIN.moskova}
						</div>
					</div>
				</>
			) : null}
		</div>
	);
};

// ---------------------------------------------------------------- rotalar
// Catmull-Rom ile yumusatilmis ekran yolu
const yumusat = (p: Nokta[], adim = 10): Nokta[] => {
	if (p.length < 3) return p;
	const s: Nokta[] = [];
	for (let i = 0; i < p.length - 1; i++) {
		const p0 = p[Math.max(0, i - 1)];
		const p1 = p[i];
		const p2 = p[i + 1];
		const p3 = p[Math.min(p.length - 1, i + 2)];
		for (let j = 0; j < adim; j++) {
			const u = j / adim;
			const u2 = u * u;
			const u3 = u2 * u;
			const f = (a: number, c: number, e: number, g: number) => 0.5 * (2 * c + (-a + e) * u + (2 * a - 5 * c + 4 * e - g) * u2 + (-a + 3 * c - 3 * e + g) * u3);
			s.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
		}
	}
	s.push(p[p.length - 1]);
	return s;
};
const uzunluklar = (p: Nokta[]) => {
	const L = [0];
	for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
	return L;
};
// yolun u (0-1) kesirindeki nokta, yon ve o noktaya kadarki parca
const yolKesiti = (p: Nokta[], u: number) => {
	const L = uzunluklar(p);
	const hedef = L[L.length - 1] * Math.max(0, Math.min(1, u));
	let i = 1;
	while (i < L.length - 1 && L[i] < hedef) i++;
	const a = p[i - 1];
	const c = p[i];
	const seg = L[i] - L[i - 1] || 1;
	const v = (hedef - L[i - 1]) / seg;
	const uc: Nokta = [karis(a[0], c[0], v), karis(a[1], c[1], v)];
	const aci = Math.atan2(c[1] - a[1], c[0] - a[0]);
	return {uc, aci, parca: [...p.slice(0, i), uc] as Nokta[]};
};
const yolD = (p: Nokta[]) => 'M' + p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('L');

// Kalin, neon kenarli ok: govde renk, ust parlama ve ok basi
const Ok: React.FC<{noktalar: Nokta[]; u: number; renk: string; ic?: string; kalinlik?: number; opaklik?: number; kesik?: boolean}> = ({noktalar, u, renk, ic, kalinlik = 18, opaklik = 1, kesik}) => {
	if (u <= 0.001 || opaklik <= 0) return null;
	const {uc, aci, parca} = yolKesiti(yumusat(noktalar), u);
	const d = yolD(parca);
	const bas = kalinlik * 2.3;
	const ca = Math.cos(aci);
	const sa = Math.sin(aci);
	const nok = (ileri: number, yan: number): string => `${(uc[0] + ca * ileri - sa * yan).toFixed(1)},${(uc[1] + sa * ileri + ca * yan).toFixed(1)}`;
	const ucgen = `M${nok(bas * 0.55, 0)} L${nok(-bas * 0.55, bas * 0.62)} L${nok(-bas * 0.3, 0)} L${nok(-bas * 0.55, -bas * 0.62)} Z`;
	const dash = kesik ? `${kalinlik * 1.4} ${kalinlik * 0.9}` : undefined;
	return (
		<g opacity={opaklik}>
			<path d={d} fill="none" stroke="#FFFFFF" strokeWidth={kalinlik + 12} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} style={{filter: 'blur(6px)'}} />
			<path d={d} fill="none" stroke="#FFFFFF" strokeWidth={kalinlik + 7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
			<path d={d} fill="none" stroke={renk} strokeWidth={kalinlik} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
			{ic ? <path d={d} fill="none" stroke={ic} strokeWidth={kalinlik * 0.34} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} /> : null}
			<path d={ucgen} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={8} strokeLinejoin="round" />
			<path d={ucgen} fill={renk} stroke={KONTUR} strokeWidth={2} strokeLinejoin="round" />
		</g>
	);
};

// Minard'in verisi (Charles Joseph Minard, 1869; kamu mali): Napolyon'un ana kolunun ilerleyisi ve geri cekilisi. Sayilar
// tahmindir (ekranda "est."). Kovno'daki 422,000 Minard'in toplam rakamidir; ana kol Vilnius'tan sonra 340,000'den izlenir.
type MinardNoktasi = [number, number, number];
const MINARD_ILERI: MinardNoktasi[] = [
	[23.9, 54.9, 422000], [24.5, 55.0, 340000], [25.5, 54.5, 340000], [26.0, 54.7, 320000], [27.0, 54.8, 300000], [28.0, 54.9, 280000],
	[28.5, 55.0, 240000], [29.0, 55.1, 210000], [30.0, 55.2, 180000], [30.3, 55.3, 175000], [32.0, 54.8, 145000], [33.2, 54.9, 140000],
	[34.4, 55.5, 127100], [35.5, 55.4, 100000], [36.0, 55.5, 100000], [37.6, 55.75, 100000],
];
const MINARD_GERI: MinardNoktasi[] = [
	[37.6, 55.75, 100000], [37.5, 55.7, 98000], [37.0, 55.0, 97000], [36.8, 55.0, 96000], [35.4, 55.3, 87000], [34.3, 55.2, 55000],
	[33.3, 54.8, 37000], [32.0, 54.6, 24000], [30.4, 54.4, 20000], [29.2, 54.3, 20000], [28.5, 54.2, 20000], [28.3, 54.3, 20000],
	[27.5, 54.5, 20000], [26.8, 54.3, 12000], [26.4, 54.4, 14000], [25.0, 54.4, 8000], [24.4, 54.4, 10000], [23.9, 54.9, 10000],
];
const minardKumulatif = (n: MinardNoktasi[]) => uzunluklar(n.map(([lo, la]) => lonLatDunya(lo, la) as Nokta));
// rota boyunca u kesirinde (dunya uzunluguna gore) konum ve asker sayisi
const minardDurum = (n: MinardNoktasi[], u: number) => {
	const L = minardKumulatif(n);
	const hedef = L[L.length - 1] * Math.max(0, Math.min(1, u));
	let i = 1;
	while (i < L.length - 1 && L[i] < hedef) i++;
	const v = (hedef - L[i - 1]) / (L[i] - L[i - 1] || 1);
	const a = n[i - 1];
	const c = n[i];
	return {ll: [karis(a[0], c[0], v), karis(a[1], c[1], v)] as LL, sayi: karis(a[2], c[2], v), i, v};
};
const ILERI_U = (t: number) => il(t, T.yuruyus, T.moskova1812 - T.yuruyus, Easing.bezier(0.35, 0, 0.6, 1));
const GERI_U = (t: number) => il(t, T.ekim, T.hitler - 0.35 - T.ekim, Easing.bezier(0.3, 0, 0.5, 1));

// Genisligi asker sayisiyla orantili serit (kokart halkalari gibi: dis kirmizi, beyaz, ic mavi)
const MinardSeridi: React.FC<{noktalar: MinardNoktasi[]; u: number; e: (ll: LL) => Nokta; olcek: number; renkler: string[]; enCok: number}> = ({noktalar, u, e, renkler, enCok}) => {
	if (u <= 0.001) return null;
	const {i, v, ll, sayi} = minardDurum(noktalar, u);
	const n: MinardNoktasi[] = [...noktalar.slice(0, i), [ll[0], ll[1], sayi]];
	// ekran noktalarini sik ornekle (genislik de yorumlanir)
	const p: {q: Nokta; w: number}[] = [];
	for (let k = 0; k < n.length - 1; k++) {
		const a = e([n[k][0], n[k][1]]);
		const c = e([n[k + 1][0], n[k + 1][1]]);
		for (let j = 0; j < 6; j++) {
			const s = j / 6;
			p.push({q: [karis(a[0], c[0], s), karis(a[1], c[1], s)], w: karis(n[k][2], n[k + 1][2], s)});
		}
	}
	p.push({q: e([n[n.length - 1][0], n[n.length - 1][1]]), w: n[n.length - 1][2]});
	void v;
	if (p.length < 2) return null;
	const kenar = (oran: number) => {
		const sol: Nokta[] = [];
		const sag: Nokta[] = [];
		for (let k = 0; k < p.length; k++) {
			const a = p[Math.max(0, k - 1)].q;
			const c = p[Math.min(p.length - 1, k + 1)].q;
			let nx = -(c[1] - a[1]);
			let ny = c[0] - a[0];
			const l = Math.hypot(nx, ny) || 1;
			nx /= l;
			ny /= l;
			const w = Math.max(2.5, (p[k].w / 422000) * enCok * oran) / 2;
			sol.push([p[k].q[0] + nx * w, p[k].q[1] + ny * w]);
			sag.push([p[k].q[0] - nx * w, p[k].q[1] - ny * w]);
		}
		return 'M' + [...sol, ...sag.reverse()].map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('L') + 'Z';
	};
	return (
		<g>
			<path d={kenar(1.0)} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" opacity={0.6} style={{filter: 'blur(5px)'}} />
			<path d={kenar(1.0)} fill={renkler[0]} stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
			{renkler[1] ? <path d={kenar(0.64)} fill={renkler[1]} /> : null}
			{renkler[2] ? <path d={kenar(0.3)} fill={renkler[2]} /> : null}
		</g>
	);
};

// ---------------------------------------------------------------- sehirler ve yangin
const KremlinSimgesi: React.FC<{x: number; y: number; boyut: number; parlama?: number}> = ({x, y, boyut, parlama = 0}) => {
	const s = boyut / 100;
	return (
		<svg width={boyut * 1.6} height={boyut * 1.3} viewBox="-80 -100 160 130" style={{position: 'absolute', left: x - boyut * 0.8, top: y - boyut * 1.0, overflow: 'visible', filter: `drop-shadow(0 0 ${6 + 10 * parlama}px rgba(255,255,255,${0.75 + 0.25 * parlama})) drop-shadow(0 4px 6px rgba(0,0,0,0.45))`}}>
			<g stroke={KONTUR} strokeWidth={2.2 / Math.max(0.6, s) + 1} strokeLinejoin="round">
				{/* surlar ve mazgallar */}
				<path d="M-70,24 L-70,0 L-62,0 L-62,-6 L-56,-6 L-56,0 L-46,0 L-46,-6 L-40,-6 L-40,0 L40,0 L40,-6 L46,-6 L46,0 L56,0 L56,-6 L62,-6 L62,0 L70,0 L70,24 Z" fill="#D7263D" />
				{/* yan kuleler */}
				<path d="M-66,0 L-66,-26 L-58,-40 L-50,-26 L-50,0 Z" fill="#C21F35" />
				<path d="M50,0 L50,-26 L58,-40 L66,-26 L66,0 Z" fill="#C21F35" />
				<path d="M-66,-26 L-58,-40 L-50,-26 Z" fill="#2E8C6E" />
				<path d="M50,-26 L58,-40 L66,-26 Z" fill="#2E8C6E" />
				{/* ana kule: govde, katlar ve sivri cati */}
				<path d="M-16,0 L-16,-44 L16,-44 L16,0 Z" fill="#D7263D" />
				<path d="M-12,-44 L-12,-60 L12,-60 L12,-44 Z" fill="#E4E9EE" />
				<path d="M-12,-60 L0,-96 L12,-60 Z" fill="#2E8C6E" />
				<circle cx={0} cy={-66} r={0} fill="none" />
			</g>
			<circle cx={0} cy={-52} r={4.5} fill={ALTIN} stroke={KONTUR} strokeWidth={1.2} />
		</svg>
	);
};

const SehirEtiketi: React.FC<{x: number; y: number; ad: string; boyut?: number; opaklik?: number; nokta?: boolean}> = ({x, y, ad, boyut = 30, opaklik = 1, nokta = true}) => {
	if (opaklik <= 0.01) return null;
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: opaklik}}>
			{nokta ? <div style={{position: 'absolute', left: -9, top: -9, width: 18, height: 18, borderRadius: 9, background: '#FFFFFF', border: `4px solid ${KONTUR}`, boxShadow: '0 0 10px rgba(255,255,255,0.9)'}} /> : null}
			<div
				style={{
					position: 'absolute',
					left: 16,
					top: -boyut * 0.62,
					whiteSpace: 'nowrap',
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: boyut,
					letterSpacing: 3,
					color: '#FFFFFF',
					WebkitTextStroke: `${Math.max(2, boyut * 0.1)}px ${KONTUR}`,
					paintOrder: 'stroke fill',
					textShadow: '0 2px 8px rgba(0,0,0,0.55)',
				}}
			>
				{ad}
			</div>
		</div>
	);
};

// Yangin: kirmizi alev dilleri, sicak beyaz cekirdek, yukselen duman ve kivilcim (sari ve turuncu yok)
const Ates: React.FC<{x: number; y: number; dt: number; boyut: number; tohum: string; son?: number}> = ({x, y, dt, boyut, tohum, son = 99}) => {
	if (dt < 0 || dt > son + 1.2) return null;
	const gir = Math.min(1, dt / 0.35);
	const sonus = 1 - Math.max(0, Math.min(1, (dt - son) / 1.2));
	const g = gir * sonus;
	if (g <= 0.01) return null;
	const B = boyut;
	const diller = Array.from({length: 7}, (_, i) => {
		const r = random(`${tohum}-d${i}`);
		const ox = (i - 3) * B * 0.14 + (r - 0.5) * B * 0.08;
		const h = B * (0.55 + 0.45 * random(`${tohum}-h${i}`)) * (0.85 + 0.15 * Math.sin(dt * 14 + i * 1.7)) * (1 - Math.abs(i - 3) * 0.12);
		const w = B * 0.17;
		const egri = Math.sin(dt * 9 + i) * B * 0.05;
		return `M${ox - w},0 C${ox - w * 0.9},${-h * 0.45} ${ox + egri - w * 0.2},${-h * 0.7} ${ox + egri},${-h} C${ox + egri + w * 0.3},${-h * 0.65} ${ox + w * 0.95},${-h * 0.4} ${ox + w},0 Z`;
	});
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: g, pointerEvents: 'none'}}>
			<svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
				{/* duman: acik gri, yukselir ve buyur (karanlik kitle degil) */}
				{Array.from({length: 5}, (_, i) => {
					const faz = (dt * 0.55 + i / 5) % 1;
					return (
						<circle
							key={`s${i}`}
							cx={Math.sin(i * 2.1 + dt) * B * 0.25 + faz * B * 0.5}
							cy={-B * 0.6 - faz * B * 2.2}
							r={B * (0.3 + faz * 0.7)}
							fill="#C9CED6"
							opacity={(1 - faz) * 0.5}
							style={{filter: `blur(${B * 0.12}px)`}}
						/>
					);
				})}
				<ellipse cx={0} cy={-B * 0.2} rx={B * 1.1} ry={B * 0.7} fill={ATES} opacity={0.45} style={{filter: `blur(${B * 0.3}px)`}} />
				{diller.map((d, i) => (
					<path key={`a${i}`} d={d} fill={ATES_KOYU} stroke="#FFFFFF" strokeWidth={2.5} strokeLinejoin="round" />
				))}
				{diller.map((d, i) => (
					<path key={`b${i}`} d={d} fill={ATES} transform={`translate(0 ${B * 0.04}) scale(0.72 0.7)`} />
				))}
				{diller.map((d, i) => (
					<path key={`c${i}`} d={d} fill={ATES_BEYAZ} transform={`translate(0 ${B * 0.02}) scale(0.38 0.42)`} />
				))}
				{Array.from({length: 10}, (_, i) => {
					const faz = (dt * 0.9 + random(`${tohum}-k${i}`)) % 1;
					return <circle key={`k${i}`} cx={(random(`${tohum}-kx${i}`) - 0.5) * B * 1.2 + Math.sin(dt * 5 + i) * 6} cy={-B * 0.3 - faz * B * 1.8} r={2.5 + 2 * random(`${tohum}-kr${i}`)} fill={i % 3 === 0 ? ALTIN : '#FFFFFF'} opacity={1 - faz} />;
				})}
			</svg>
		</div>
	);
};

// ---------------------------------------------------------------- kar
const KAR_SAYI = 170;
const Kar: React.FC<{t: number; yogunluk: number; ruzgar?: number}> = ({t, yogunluk, ruzgar = 0}) => {
	if (yogunluk <= 0.01) return null;
	const n = Math.round(KAR_SAYI * Math.min(1.6, yogunluk));
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			{Array.from({length: n}, (_, i) => {
				const r1 = random(`kar-x${i}`);
				const r2 = random(`kar-y${i}`);
				const r3 = random(`kar-s${i}`);
				const yakin = r3 > 0.8;
				const hiz = (yakin ? 380 : 160) + r3 * 140;
				const yy = ((r2 * (H + 80) + t * hiz) % (H + 80)) - 40;
				const xx = (((r1 * (W + 200) + Math.sin(t * 1.3 + i) * 26 + t * (40 + 220 * ruzgar)) % (W + 200)) + W + 200) % (W + 200) - 100;
				const rr = yakin ? 5 + r3 * 4 : 1.8 + r3 * 3;
				return <circle key={i} cx={xx} cy={yy} r={rr} fill="#FFFFFF" opacity={Math.min(1, yogunluk) * (yakin ? 0.85 : 0.75)} style={yakin ? {filter: 'blur(1.2px)'} : undefined} />;
			})}
		</svg>
	);
};

// ---------------------------------------------------------------- karakterler
type TopTuru = 'general' | 'rusya' | 'mogol' | 'polonya' | 'fransa' | 'almanya' | 'sovyet';
type TopDurumu = {
	tur: TopTuru;
	x: number;
	y: number;
	cap: number;
	ifade?: GozIfadesi;
	bakis?: [number, number];
	ter?: number;
	egim?: number;
	ezilme?: number;
	opaklik?: number;
	kirpma?: number;
	buz?: number; // 0-1 donma (Almanya 1941)
	kanat?: number; // husar kanatlarinin salinimi
	uyku?: number; // "z z z"
	madalya?: number; // General Kis'in madalyalari
};

const ZEMIN: Record<TopTuru, TopZemini> = {
	general: {tur: 'duz', renk: '#EAF6FF'},
	rusya: {tur: 'resim', dosya: 'Ortak/Bayrak/RusyaBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
	mogol: {tur: 'duz', renk: MOGOL_MAVI},
	// Polonya-Litvanya Birligi: resmi bayragi yoktu; donem simgesi (kirmizi-beyaz-kirmizi, kalkanda Beyaz Kartal)
	polonya: {tur: 'resim', dosya: 'Ortak/Bayrak/PolonyaLitvanya1610Seritler.svg', oran: 1.5, odak: [0.5, 0.5]},
	fransa: {tur: 'resim', dosya: 'Ortak/Bayrak/FransaBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
	almanya: {tur: 'duz', renk: '#DD0000'},
	sovyet: {tur: 'duz', renk: '#C20A0A'},
};

// Kar tanesi (alti kollu, her kolda iki dal)
const KarTanesi: React.FC<{boyut: number; renk: string; kenar?: string; kalinlik?: number}> = ({boyut, renk, kenar = KONTUR, kalinlik = 0.075}) => {
	const r = boyut / 2;
	const kol = (a: number) => {
		const c = Math.cos(a);
		const s = Math.sin(a);
		const P = (u: number, v: number) => `${(r + c * u * r - s * v * r).toFixed(1)},${(r + s * u * r + c * v * r).toFixed(1)}`;
		return `M${P(0, 0)} L${P(0.95, 0)} M${P(0.5, 0)} L${P(0.74, 0.22)} M${P(0.5, 0)} L${P(0.74, -0.22)} M${P(0.72, 0)} L${P(0.88, 0.14)} M${P(0.72, 0)} L${P(0.88, -0.14)}`;
	};
	const d = Array.from({length: 6}, (_, i) => kol((i * Math.PI) / 3 - Math.PI / 2)).join(' ');
	return (
		<svg width={boyut} height={boyut} viewBox={`0 0 ${boyut} ${boyut}`} style={{overflow: 'visible'}}>
			<path d={d} fill="none" stroke={kenar} strokeWidth={boyut * kalinlik * 1.9} strokeLinecap="round" />
			<path d={d} fill="none" stroke={renk} strokeWidth={boyut * kalinlik} strokeLinecap="round" />
			<circle cx={r} cy={r} r={boyut * 0.09} fill={renk} stroke={kenar} strokeWidth={boyut * 0.03} />
		</svg>
	);
};

const TopIcerigi: React.FC<{d: TopDurumu; kimlik: string}> = ({d, kimlik}) => {
	const D = d.cap;
	if (d.tur === 'general') {
		const k = D * 0.36;
		return (
			<>
				{/* kiragi: kenarlarda ince buz kristali dokusu */}
				<div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 45%, rgba(255,255,255,0) 52%, rgba(159,208,245,0.55) 100%)`}} />
				<div style={{position: 'absolute', left: D / 2 - k / 2, top: D * 0.73 - k / 2, width: k, height: k}}>
					<KarTanesi boyut={k} renk={BUZ_KOYU} kenar="#FFFFFF" kalinlik={0.08} />
				</div>
				{d.madalya && d.madalya > 0 ? (
					<div style={{position: 'absolute', inset: 0}}>
						{[0.24, 0.76].map((mx, i) => (
							<div key={mx} style={{position: 'absolute', left: D * mx - D * 0.065, top: D * 0.62, width: D * 0.13, height: D * 0.2, opacity: Math.max(0, Math.min(1, (d.madalya ?? 0) - i)), transform: `scale(${Math.max(0, Math.min(1.25, (d.madalya ?? 0) - i))})`}}>
								<div style={{position: 'absolute', left: D * 0.025, top: 0, width: D * 0.08, height: D * 0.08, background: i === 0 ? 'linear-gradient(90deg,#002395 33%,#FFFFFF 33% 66%,#ED2939 66%)' : 'linear-gradient(90deg,#000 33%,#FFFFFF 33% 66%,#DD0000 66%)', border: `2px solid ${KONTUR}`}} />
								<div style={{position: 'absolute', left: D * 0.015, top: D * 0.075, width: D * 0.1, height: D * 0.1, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #FFF6C8, ${ALTIN} 55%, #9C7518)`, border: `2px solid ${KONTUR}`}} />
							</div>
						))}
					</div>
				) : null}
			</>
		);
	}
	if (d.tur === 'mogol') {
		const o = D * 0.5;
		return (
			<div style={{position: 'absolute', left: D / 2 - o / 2, top: D * 0.72 - o / 2, width: o, height: o}}>
				<MogolAmblemi boyut={o} kimlik={`${kimlik}-a`} />
			</div>
		);
	}
	if (d.tur === 'almanya') return <NaziAlmanyaYuzu cap={D} />;
	if (d.tur === 'sovyet') return <SovyetYuzu cap={D} />;
	if (d.tur === 'polonya') return <PolonyaLitvanyaYuzu cap={D} />;
	return null;
};

const Top: React.FC<{d: TopDurumu; t: number; kimlik: string}> = ({d, t, kimlik}) => {
	const op = d.opaklik ?? 1;
	if (op <= 0.01 || d.cap < 2) return null;
	const ortak = {x: d.x, y: d.y, cap: d.cap, egim: d.egim ?? 0, ezilme: d.ezilme ?? 0, opaklik: op, kimlik: `${kimlik}-s`};
	return (
		<>
			{d.tur === 'polonya' ? <HusarKanatlari {...ortak} dalga={d.kanat ?? 0} kimlik={`${kimlik}-k`} /> : null}
			<UlkeTopu
				x={d.x}
				y={d.y}
				cap={d.cap}
				zemin={ZEMIN[d.tur]}
				ifade={d.ifade}
				bakis={d.bakis}
				ter={d.ter}
				egim={d.egim}
				ezilme={d.ezilme}
				opaklik={op}
				kirpma={d.kirpma}
				kontur={{renk: '#FFFFFF', parlama: d.cap * 0.09}}
				icerik={<TopIcerigi d={d} kimlik={kimlik} />}
			/>
			{d.tur === 'general' ? (
				<GeneralKasketi
					{...ortak}
					rozet={(r) => (
						<svg width={r} height={r} style={{overflow: 'visible'}}>
							<foreignObject width={r} height={r}>
								<KarTanesi boyut={r} renk={ALTIN} kenar={KONTUR} kalinlik={0.1} />
							</foreignObject>
						</svg>
					)}
				/>
			) : null}
			{d.tur === 'fransa' ? <IkiKoseSapka {...ortak} /> : null}
			{d.tur === 'almanya' ? <CelikMigfer {...ortak} /> : null}
			{d.buz && d.buz > 0 ? <BuzKaplama d={d} /> : null}
			{d.uyku && d.uyku > 0 ? <Uyku d={d} t={t} /> : null}
		</>
	);
};

// Donma: topun ustune yari saydam buz kabugu, kristal kenarlar ve parlama
const BuzKaplama: React.FC<{d: TopDurumu}> = ({d}) => {
	const D = d.cap;
	const u = d.buz ?? 0;
	return (
		<div style={{position: 'absolute', left: d.x - D * 0.66, top: d.y - D * 1.42, width: D * 1.32, height: D * 1.5, opacity: u, pointerEvents: 'none'}}>
			<svg width={D * 1.32} height={D * 1.5} viewBox="-60 -60 120 120" preserveAspectRatio="none" style={{overflow: 'visible'}}>
				<path d="M-54,-40 L-40,-56 L42,-58 L56,-42 L58,40 L44,56 L-42,58 L-56,42 Z" fill="rgba(255,255,255,0.35)" stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" opacity={0.6} style={{filter: 'blur(4px)'}} />
				<path d="M-54,-40 L-40,-56 L42,-58 L56,-42 L58,40 L44,56 L-42,58 L-56,42 Z" fill="rgba(196,230,255,0.5)" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
				<path d="M-40,-56 L-30,-44 L34,-46 L42,-58 M56,-42 L46,-32 L46,30 L58,40 M-56,42 L-44,32 L-44,-30 L-54,-40" fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.75} />
				<path d="M-36,-30 L-18,-44 M30,-40 L44,-20 M-44,10 L-30,34 M20,44 L40,30" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.9} />
				<path d="M-28,-46 Q-6,-52 10,-48" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.8} />
			</svg>
		</div>
	);
};

const Uyku: React.FC<{d: TopDurumu; t: number}> = ({d, t}) => (
	<div style={{position: 'absolute', left: d.x + d.cap * 0.3, top: d.y - d.cap * 1.25, opacity: d.uyku}}>
		{[0, 1, 2].map((i) => {
			const faz = (t * 0.8 + i / 3) % 1;
			return (
				<div key={i} style={{position: 'absolute', left: faz * d.cap * 0.35, top: -faz * d.cap * 0.6, fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: d.cap * (0.18 + 0.12 * faz), color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill', opacity: Math.sin(faz * Math.PI)}}>
					z
				</div>
			);
		})}
	</div>
);

// Karakterlerin zaman cizelgesi. Harita sahnelerinde konum dunya koordinatindan (e), kanca/zafer/kapanista ekrandan verilir.
const durumlar = (t: number, e: (ll: LL) => Nokta, olcek: number): TopDurumu[] => {
	const L: TopDurumu[] = [];
	const n = nabiz(t);
	const kucuk = Math.max(0.75, Math.min(1.25, olcek / 240));

	// ---- General Kis
	{
		let d: TopDurumu | null = null;
		let sahne: 'kanca' | 's1238' | 's1610' | 's1812' | 's1941' | 'zafer' | null = null;
		if (t < T.harita) {
			sahne = 'kanca';
			d = {tur: 'general', x: 330, y: 1700, cap: 380 * (1 + 0.06 * yay(t, T.kancaBalon, 0.3)), ifade: t < T.kancaBalon ? 'normal' : 'kisik', bakis: [0.35, -0.25], ezilme: 0.04 * n};
		} else if (t >= T.kolomna - 0.25 && t < T.yaz1610 + 0.3) {
			sahne = 's1238';
			const [x, y] = e([38.35, 55.345]); // Mogol rotasinin ustunde, Moskova etiketinin guneydogusunda
			const cik = il(t, T.kolomna - 0.25, 0.45, geri);
			const sok = t >= T.moskova1238;
			d = {
				tur: 'general',
				x,
				y: y + 30,
				cap: 175 * cik,
				ifade: sok ? 'iri' : t >= T.generalDur ? 'kisik' : 'normal',
				bakis: sok ? [-0.7, -0.4] : [0.6, 0.35],
				ter: il(t, T.generalSok, 0.3),
				ezilme: t >= T.mogolGecer + 0.3 && t < T.mogolGecer + 0.8 ? 0.22 * yay(t, T.mogolGecer + 0.3, 0.5) : 0.05 * n,
				egim: sok ? -8 : 0,
				opaklik: 1 - il(t, T.yaz1610, 0.3),
			};
		} else if (t >= T.generalUyur - 0.3 && t < T.napolyon) {
			sahne = 's1610';
			const [x, y] = e([37.05, 55.18]);
			d = {tur: 'general', x, y: y + 20, cap: 150 * il(t, T.generalUyur - 0.3, 0.3), ifade: 'kapali', bakis: [0, 0.2], uyku: il(t, T.generalUyur, 0.3), ezilme: 0.06 * Math.sin(t * 3), opaklik: 1 - il(t, T.napolyon - 0.35, 0.3)};
		} else if (t >= T.kasim && t < T.hitler) {
			// geri cekilen Fransa topunun pesinden kosar
			sahne = 's1812';
			const f = minardDurum(MINARD_GERI, GERI_U(t));
			const [fx, fy] = e(f.ll);
			const kos = il(t, T.kasim, 0.6);
			d = {tur: 'general', x: fx + karis(420, 150, kos), y: fy + 20 - 40 * yay(t, b(Math.floor(vurusNo(t))), VURUS), cap: 150, ifade: t >= T.generalKosar ? 'mutlu' : 'kisik', bakis: [-0.7, 0], egim: -8, opaklik: il(t, T.kasim, 0.25) * (1 - il(t, T.hitler - 0.3, 0.25))};
		} else if (t >= T.aralik + 0.2 && t < T.zafer) {
			sahne = 's1941';
			const one = il(t, T.generalYine - 0.2, 0.35, geri);
			const [x0, y0] = e([38.5, 55.78]);
			const [x1, y1] = e([38.3, 55.6]);
			d = {tur: 'general', x: karis(x0, x1, one), y: karis(y0, y1, one) + 20, cap: karis(140, 175, one) * il(t, T.aralik + 0.2, 0.4, geri), ifade: t >= T.generalYine ? 'mutlu' : 'normal', bakis: [-0.5, 0.2], ezilme: 0.05 * n, opaklik: 1 - il(t, T.zafer - 0.25, 0.25)};
		} else if (t >= T.zafer) {
			sahne = 'zafer';
			const gir = il(t, T.zafer, 0.45, geri);
			const yanBak = il(t, T.yanBakis, 0.5);
			const sok = t >= T.donum;
			const kacis = il(t, T.donum, 0.35);
			d = {
				tur: 'general',
				x: karis(380, 300, kacis),
				y: 1640,
				cap: 400 * gir * (sok ? 0.92 : 1),
				ifade: sok ? 'iri' : t >= T.ovunme ? 'kisik' : 'mutlu',
				bakis: sok ? [0.75, -0.1] : [karis(0.1, 0.85, yanBak), karis(-0.2, 0, yanBak)],
				ter: sok ? 1 : il(t, T.ter, 0.5),
				madalya: il(t, b(49), 0.25, geri) + il(t, b(50), 0.25, geri),
				ezilme: sok ? -0.12 * yay(t, T.donum, 0.4) : 0.05 * n,
				egim: sok ? -10 * kacis : Math.sin(t * 38) * 1.5 * il(t, T.ter, 0.5),
			};
		}
		if (d) L.push(d);
		// Rusya topu harita sahnelerinde de General Kis'in yaninda (kanal sahibinin istegi, 2026-11-26: yalniz kis bayragi
		// baska bir ulke sanilabilir; izleyici General Kis'in Rusya'nin oldugunu anlamali). Kanca ve zaferde kendi yerinde durur.
		if (d && (sahne === 's1238' || sahne === 's1610' || sahne === 's1812' || sahne === 's1941')) {
			const D = d.cap;
			const r: TopDurumu = {tur: 'rusya', x: d.x, y: d.y, cap: D * 0.74, opaklik: d.opaklik, ezilme: 0.05 * n};
			if (sahne === 's1238') {
				const sok = t >= T.mogolGecer + 0.3;
				Object.assign(r, {x: d.x - D * 0.42, y: d.y + D * 0.78, ifade: sok ? 'iri' : 'normal', bakis: t >= T.moskova1238 ? [-0.7, -0.5] : sok ? [-0.6, -0.3] : [0.6, 0.3], ter: il(t, T.moskova1238, 0.3)});
			} else if (sahne === 's1610') {
				// General Kis uyurken Rusya topu Kremlin'deki Polonya'ya bakip terler
				Object.assign(r, {x: d.x - D * 0.92, y: d.y + D * 0.05, ifade: 'iri', bakis: [0.75, -0.6], ter: 0.8, egim: Math.sin(t * 30) * 2});
			} else if (sahne === 's1812') {
				// ikisi birlikte geri cekilen Fransa'nin pesinden kosar
				Object.assign(r, {x: d.x + D * 0.92, y: d.y + 6, ifade: 'mutlu', bakis: [-0.7, 0], egim: -8});
			} else {
				const yine = t >= T.generalYine;
				Object.assign(r, {x: d.x + D * 0.05, y: d.y + D * 0.86, ifade: yine ? 'mutlu' : 'normal', bakis: t >= T.sovyetBakis ? [-0.7, -0.4] : [-0.6, -0.5]});
			}
			L.push(r);
		}
	}

	// ---- Rusya (bugun): kanca ve sondaki ucluk
	{
		if (t < T.harita) {
			L.push({tur: 'rusya', x: 790, y: 1730, cap: 300, ifade: t < T.kancaRusya ? 'normal' : 'mutlu', bakis: [-0.45, -0.2], ezilme: 0.06 * yay(t, T.kancaRusya, 0.3)});
		} else if (t >= T.zafer + 0.4) {
			const gir = il(t, T.zafer + 0.4, 0.45, geri);
			const sok = t >= T.donum;
			const alkis = t < T.ovunme ? yay(t, b(Math.floor(vurusNo(t))), VURUS) : 0;
			const kac = il(t, T.donum, 0.35, geri);
			L.push({tur: 'rusya', x: karis(800, 590, kac), y: karis(1760, 1840, kac) - 50 * alkis, cap: 250 * gir * karis(1, 0.78, kac), ifade: sok ? 'iri' : t >= T.yanBakis ? 'normal' : 'mutlu', bakis: sok ? [0.6, -0.5] : [-0.5, -0.2], ter: sok ? 1 : 0});
		}
	}

	// ---- Mogollar
	{
		if (t >= T.ryazan - 0.35 && t < T.yaz1610 + 0.2) {
			const u1 = il(t, T.ryazan - 0.35, T.moskova1238 - T.ryazan + 0.35, Easing.bezier(0.4, 0, 0.6, 1));
			const u2 = il(t, T.vladimir, 1.0);
			const yol = u2 > 0 ? MOGOL_ROTA2 : MOGOL_ROTA;
			const s = yolKesiti(yumusat(yol.map(e)), u2 > 0 ? u2 : u1);
			const atla = 150 * yay(t, T.mogolGecer + 0.25, 0.6);
			L.push({
				tur: 'mogol',
				x: s.uc[0],
				y: s.uc[1] - atla + 20,
				cap: 175 * kucuk * il(t, T.ryazan - 0.35, 0.3, geri),
				ifade: 'kisik',
				bakis: [Math.cos(s.aci) * 0.8, Math.sin(s.aci) * 0.6],
				ezilme: atla > 0 ? -0.1 : 0.07 * n,
				opaklik: 1 - il(t, T.yaz1610 - 0.1, 0.3),
			});
		}
		if (t >= T.donum - 0.05) {
			const gir = il(t, T.donum - 0.05, 0.4, geri);
			L.push({tur: 'mogol', x: karis(1350, 815, gir), y: 1500, cap: 440, ifade: 'kisik', bakis: [-0.75, -0.05], ezilme: 0.08 * nabiz(t), egim: karis(14, -4, gir)});
		}
	}

	// ---- Polonya-Litvanya (husar kanatli, ucar)
	if (t >= T.polonya - 0.2 && t < T.napolyon) {
		const u = il(t, T.polonya - 0.2, T.kremlin1610 - T.polonya + 0.2, Easing.bezier(0.35, 0, 0.45, 1));
		const s = yolKesiti(yumusat(POLONYA_ROTA.map(e)), u);
		const kon = t >= T.kremlin1610;
		const [kx, ky] = e(YER.kremlin);
		const ucus = kon ? 0 : 60 + 30 * Math.sin(t * 9);
		L.push({
			tur: 'polonya',
			x: kon ? kx : s.uc[0],
			y: kon ? ky - 30 : s.uc[1] - ucus,
			cap: 160 * kucuk,
			ifade: kon ? 'mutlu' : 'kisik',
			bakis: kon ? [0, -0.2] : [0.8, -0.1],
			kanat: t * 1.6,
			ezilme: kon ? 0.18 * yay(t, T.kremlin1610, 0.3) + 0.04 * n : -0.06,
			egim: kon ? 0 : 6,
			opaklik: 1 - il(t, T.napolyon - 0.35, 0.3),
		});
	}

	// ---- Fransa (Napolyon): Minard seridinin ucunda, ordusuyla birlikte kuculur
	if (t >= T.napolyon - 0.1 && t < T.hitler) {
		const ileri = t < T.ekim;
		const durum = ileri ? minardDurum(MINARD_ILERI, ILERI_U(t)) : minardDurum(MINARD_GERI, GERI_U(t));
		const [x, y] = e(durum.ll);
		const cap = 70 + 160 * Math.sqrt(durum.sayi / 422000);
		const bos = t >= T.bosSehir && t < T.ekim;
		const yanaKay = t >= T.moskova1812 && t < T.ekim + 0.6 ? 110 * il(t, T.moskova1812, 0.4) * (1 - il(t, T.ekim, 0.6)) : 0;
		const adim = yay(t, b(Math.floor(vurusNo(t))), VURUS);
		L.push({
			tur: 'fransa',
			x: x - yanaKay,
			y: y - (t > T.yuruyus && t < T.moskova1812 ? 24 * adim : 0) + 10,
			cap: cap * il(t, T.napolyon - 0.1, 0.35, geri),
			ifade: bos ? 'iri' : ileri ? 'kisik' : 'iri',
			bakis: bos ? [Math.sin(t * 5) * 0.8, -0.2] : ileri ? [0.8, -0.1] : [-0.8, 0.1],
			ter: ileri ? (bos ? 0.8 : 0) : 1,
			ezilme: 0.05 * n,
			opaklik: 1 - il(t, T.hitler - 0.3, 0.25),
		});
	}

	// ---- Almanya (1941)
	if (t >= T.hitler && t < T.zafer + 0.1) {
		const u = il(t, T.hitler, T.otuzKm - T.hitler, Easing.bezier(0.3, 0.1, 0.25, 1));
		const s = yolKesiti(yumusat(ALMAN_ROTA.map(e)), u);
		const geriIt = il(t, T.karsiTaarruz + 0.15, 1.6);
		const [gx, gy] = e([35.9, 55.55]);
		const donma = il(t, T.donma, 0.6);
		L.push({
			tur: 'almanya',
			x: karis(s.uc[0], gx, geriIt),
			y: karis(s.uc[1], gy, geriIt) + 10 - (t < T.otuzKm ? 20 * yay(t, b(Math.floor(vurusNo(t))), VURUS) : 0),
			cap: 185 * Math.max(0.85, Math.min(1.15, olcek / 240)) * il(t, T.hitler, 0.35, geri),
			ifade: t >= T.karsiTaarruz ? 'iri' : 'kisik',
			bakis: t >= T.karsiTaarruz ? [0.8, -0.3] : [0.85, -0.15],
			ter: il(t, T.aralik, 0.5),
			buz: donma * (1 - il(t, T.karsiTaarruz + 0.2, 0.4)),
			egim: geriIt > 0 && geriIt < 1 ? -14 * Math.sin(geriIt * Math.PI) : 0,
			ezilme: 0.05 * n,
			opaklik: 1 - il(t, T.zafer - 0.25, 0.3),
		});
	}

	// ---- Sovyetler Birligi (1941)
	if (t >= T.moskovaYakin && t < T.zafer + 0.1) {
		const [mx, my] = e([38.1, 55.52]);
		const ileri = il(t, T.karsiTaarruz, 0.45, geri);
		const [hx, hy] = e([37.05, 55.78]);
		L.push({
			tur: 'sovyet',
			x: karis(mx, hx, ileri),
			y: karis(my, hy, ileri) + 20,
			cap: 205 * Math.max(0.85, Math.min(1.2, olcek / 240)) * il(t, T.moskovaYakin, 0.35, geri),
			ifade: t >= T.sovyetBakis ? 'kisik' : t >= T.karsiTaarruz ? 'kisik' : 'normal',
			bakis: t >= T.sovyetBakis ? [0.7, -0.3] : [-0.8, -0.1],
			ezilme: 0.05 * n + 0.15 * yay(t, T.karsiTaarruz, 0.3),
			opaklik: 1 - il(t, T.zafer - 0.25, 0.3),
		});
	}
	return L;
};

// Rotalar (yaklasik; aciklamada "routes approximate")
const MOGOL_ROTA: LL[] = [[42.2, 53.9], YER.ryazan, [39.7, 54.8], YER.kolomna, [38.2, 55.43], [37.86, 55.6]];
const MOGOL_ROTA2: LL[] = [[37.86, 55.6], [38.3, 55.95], [39.2, 56.1], YER.vladimir];
const POLONYA_ROTA: LL[] = [[30.6, 54.55], YER.smolensk, [33.7, 55.25], YER.klusino, [36.5, 55.68], YER.kremlin];
const ALMAN_ROTA: LL[] = [YER.brest, [27.56, 53.9], [30.3, 54.5], YER.smolensk, [34.3, 55.2], [35.7, 55.75], [36.75, 56.12]];

// ---------------------------------------------------------------- konusma balonlari
type BalonKaydi = {kim: TopTuru; metin: string; bas: number; bit: number; boyut?: number; yon?: 1 | -1};
const BALONLAR: BalonKaydi[] = METIN.balonlar;

const Balon: React.FC<{x: number; y: number; metin: string; ilerleme: number; boyut: number; yon: 1 | -1; ust?: boolean}> = ({x, y, metin, ilerleme, boyut, yon}) => {
	if (ilerleme <= 0.01) return null;
	const s = 0.4 + 0.6 * ilerleme;
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(${yon === 1 ? '-18%' : '-82%'}, -100%) scale(${s})`, transformOrigin: `${yon === 1 ? '18%' : '82%'} 100%`, opacity: Math.min(1, ilerleme * 1.5)}}>
			<div
				style={{
					position: 'relative',
					padding: `${boyut * 0.32}px ${boyut * 0.55}px`,
					background: '#FFFFFF',
					border: `5px solid ${KONTUR}`,
					borderRadius: boyut * 0.7,
					boxShadow: `0 0 0 5px ${BUZ_ORTA}, 0 10px 24px rgba(0,0,0,0.35)`,
					fontFamily: yaziTipleri.metin,
					fontWeight: 700,
					fontSize: boyut,
					lineHeight: 1.08,
					color: KONTUR,
					whiteSpace: 'pre',
					textAlign: 'center',
				}}
			>
				{metin}
				<svg width={50} height={40} style={{position: 'absolute', left: yon === 1 ? '14%' : undefined, right: yon === -1 ? '14%' : undefined, bottom: -34, overflow: 'visible'}}>
					<path d={yon === 1 ? 'M4,0 L40,0 L8,34 Z' : 'M46,0 L10,0 L42,34 Z'} fill="#FFFFFF" stroke={KONTUR} strokeWidth={5} strokeLinejoin="round" />
					<rect x={0} y={-6} width={50} height={8} fill="#FFFFFF" />
				</svg>
			</div>
		</div>
	);
};

const Balonlar: React.FC<{t: number; toplar: TopDurumu[]}> = ({t, toplar}) => (
	<>
		{BALONLAR.map((bk, i) => {
			if (t < bk.bas - 0.05 || t > bk.bit + 0.2) return null;
			const top = [...toplar].reverse().find((d) => d.tur === bk.kim);
			if (!top) return null;
			const ilerleme = il(t, bk.bas, 0.22, geri) * (1 - il(t, bk.bit, 0.18));
			const yon = bk.yon ?? (top.x > W * 0.6 ? -1 : 1);
			return <Balon key={i} x={top.x} y={top.y - top.cap * 1.08 - (top.tur === 'general' || top.tur === 'fransa' ? top.cap * 0.18 : 0)} metin={bk.metin} ilerleme={ilerleme} boyut={bk.boyut ?? 50} yon={yon} />;
		})}
	</>
);

// ---------------------------------------------------------------- ust kartlar, sayaclar
type KartKaydi = {bas: number; bit: number; yil: string; alt: string; vurgu?: string};
const KARTLAR: KartKaydi[] = METIN.kartlar;

// yerel golge: yalnizca yazinin arkasinda yumusak bir leke (Kural 14)
const YerelGolge: React.FC<{y: number; yukseklik: number; opaklik?: number}> = ({y, yukseklik, opaklik = 0.42}) => (
	<div style={{position: 'absolute', left: -60, right: -60, top: y, height: yukseklik, background: `radial-gradient(ellipse 60% 50% at 50% 50%, rgba(6,14,26,${opaklik}) 0%, rgba(6,14,26,${opaklik * 0.5}) 45%, rgba(6,14,26,0) 75%)`}} />
);

const UstKart: React.FC<{t: number}> = ({t}) => (
	<>
		{KARTLAR.map((k, i) => {
			if (t < k.bas - 0.05 || t > k.bit + 0.25) return null;
			const g = il(t, k.bas, 0.25, geri);
			const c = 1 - il(t, k.bit, 0.2);
			const yilDegisti = i > 0 && KARTLAR[i - 1].yil === k.yil && t - k.bas < 2;
			return (
				<div key={i} style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: c}}>
					<YerelGolge y={-40} yukseklik={320} />
					<div
						style={{
							position: 'relative',
							fontFamily: yaziTipleri.baslik,
							fontWeight: 800,
							fontSize: 150,
							lineHeight: 1,
							color: '#FFFFFF',
							WebkitTextStroke: `5px ${KONTUR}`,
							paintOrder: 'stroke fill',
							textShadow: `0 0 26px rgba(159,208,245,0.85), 0 8px 26px rgba(0,0,0,0.5)`,
							transform: yilDegisti ? 'none' : `scale(${0.7 + 0.3 * g})`,
							opacity: yilDegisti ? 1 : Math.min(1, g * 1.4),
						}}
					>
						{k.yil}
					</div>
					<div
						style={{
							position: 'relative',
							marginTop: 6,
							fontFamily: yaziTipleri.etiket,
							fontWeight: 700,
							fontSize: 46,
							letterSpacing: 4,
							color: k.vurgu ?? BUZ,
							WebkitTextStroke: `3px ${KONTUR}`,
							paintOrder: 'stroke fill',
							textShadow: '0 3px 12px rgba(0,0,0,0.6)',
							transform: `translateY(${(1 - g) * 20}px)`,
							opacity: Math.min(1, g * 1.4),
						}}
					>
						{k.alt}
					</div>
					{k.not ? (
						<div style={{position: 'relative', marginTop: 6, fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 34, color: '#FFFFFF', WebkitTextStroke: `2.5px ${KONTUR}`, paintOrder: 'stroke fill', opacity: il(t, k.bas + 0.6, 0.3)}}>
							{k.not}
						</div>
					) : null}
				</div>
			);
		})}
	</>
);

// Sehre giren yabanci ordular (sag ust rozet): bir toplam iddiasi degil, bu videoda gorulen uc girisin yillari (Kural 10).
// General Kis "Nobody takes Moscow" derken rozet hala uc yili gosterir.
// Kanal sahibinin istegi (2026-11-26): yillarin yanindaki renkli noktalar kaldirildi, baslik "Armies That Got In".
const GIRISLER = [
	{an: T.moskova1238, yil: '1238'},
	{an: T.kremlin1610, yil: '1610'},
	{an: T.moskova1812, yil: '1812'},
];
const Sayac: React.FC<{t: number}> = ({t}) => {
	if (t < T.moskova1238 || t > T.donum - 0.05) return null;
	const g = il(t, T.moskova1238, 0.3, geri) * (1 - il(t, T.donum - 0.3, 0.25));
	const son = [...GIRISLER].reverse().find((x) => t >= x.an);
	const pop = son ? yay(t, son.an, 0.35) : 0;
	return (
		<div style={{position: 'absolute', right: 22, top: 450, width: 300, textAlign: 'center', opacity: g, transform: `scale(${0.6 + 0.4 * g})`, transformOrigin: '50% 0%'}}>
			<YerelGolge y={-30} yukseklik={420} opaklik={0.36} />
			<div style={{position: 'relative', height: 86}}>
				<KremlinSimgesi x={125} y={80} boyut={64} parlama={pop} />
			</div>
			<div style={{position: 'relative', fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 40, lineHeight: 1.02, color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill', whiteSpace: 'pre-line'}}>
				{METIN.sayacEtiketi}
			</div>
			<div style={{position: 'relative', marginTop: 10}}>
				{GIRISLER.map((x) => {
					const v = il(t, x.an, 0.3, geri);
					if (v <= 0.01) return null;
					const p = Math.max(yay(t, x.an, 0.4), yay(t, b(53 + GIRISLER.indexOf(x)), 0.45));
					return (
						<div key={x.yil} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: 70, opacity: Math.min(1, v * 1.5), transform: `scale(${0.6 + 0.4 * v + 0.15 * p})`}}>
							<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 62, lineHeight: 1, color: '#FFFFFF', WebkitTextStroke: `4px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: `0 0 ${4 + 16 * p}px rgba(255,255,255,${0.4 + 0.5 * p})`}}>{x.yil}</div>
						</div>
					);
				})}
			</div>
		</div>
	);
};

// Napolyon'un ordu sayaci (Minard tahmini) ve mevsim simgesi
const OrduSayaci: React.FC<{t: number}> = ({t}) => {
	if (t < T.napolyon || t > T.hitler) return null;
	const ileri = t < T.ekim;
	const durum = ileri ? minardDurum(MINARD_ILERI, ILERI_U(t)) : minardDurum(MINARD_GERI, GERI_U(t));
	const sayi = Math.round(durum.sayi / 1000) * 1000;
	const g = il(t, T.napolyon, 0.3, geri) * (1 - il(t, T.hitler - 0.3, 0.25));
	const gunes = t < T.kasim;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center', opacity: g}}>
			<YerelGolge y={-40} yukseklik={300} opaklik={0.36} />
			<div style={{position: 'relative', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 38, letterSpacing: 4, color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill'}}>
				{METIN.orduEtiketi}
			</div>
			<div style={{position: 'relative', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 118, lineHeight: 1, color: '#FFFFFF', WebkitTextStroke: `5px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: `0 0 20px rgba(0,35,149,0.6)`}}>
				{sayi.toLocaleString('en-US')}
			</div>
			<div style={{position: 'relative', marginTop: 8, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 38, letterSpacing: 3, color: gunes ? '#FFF3B0' : BUZ, WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill'}}>
				{gunes ? (
					<svg width={46} height={46} viewBox="-23 -23 46 46">
						{Array.from({length: 8}, (_, i) => (
							<line key={i} x1={0} y1={-13} x2={0} y2={-21} stroke="#FFF3B0" strokeWidth={4} strokeLinecap="round" transform={`rotate(${i * 45 + t * 30})`} />
						))}
						<circle r={10} fill="#FFF3B0" stroke={KONTUR} strokeWidth={2.5} />
					</svg>
				) : (
					<KarTanesi boyut={44} renk={BUZ} kenar={KONTUR} />
				)}
				{gunes ? METIN.karYok : METIN.karVar}
			</div>
		</div>
	);
};

// 1941: asker sayaci ve 30 km olcusu
const Hitler41Ekleri: React.FC<{t: number; e: (ll: LL) => Nokta}> = ({t, e}) => {
	const g = aralik(t, T.yayilma, T.aralik, 0.3, 0.3);
	const o = aralik(t, T.otuzKm, T.karsiTaarruz + 0.2, 0.3, 0.3);
	const [ax, ay] = e(YER.krasnayaPolyana);
	const [mx, my] = e(YER.kremlin);
	const u = il(t, T.otuzKm, 0.5);
	return (
		<>
			{g > 0.01 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 1520, textAlign: 'center', opacity: g}}>
					<YerelGolge y={-40} yukseklik={260} opaklik={0.36} />
					<div style={{position: 'relative', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 104, lineHeight: 1, color: '#FFFFFF', WebkitTextStroke: `5px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 22px rgba(221,0,0,0.6)'}}>
						{(Math.round((3000000 * il(t, T.yayilma, 1.6, Easing.out(Easing.cubic))) / 50000) * 50000).toLocaleString('en-US')}+
					</div>
					<div style={{position: 'relative', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 38, letterSpacing: 4, color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill'}}>{METIN.askerEtiketi}</div>
				</div>
			) : null}
			{o > 0.01 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: o}}>
					<line x1={ax} y1={ay} x2={karis(ax, mx, u)} y2={karis(ay, my, u)} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.6} style={{filter: 'blur(4px)'}} />
					<line x1={ax} y1={ay} x2={karis(ax, mx, u)} y2={karis(ay, my, u)} stroke="#FFFFFF" strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />
					<circle cx={ax} cy={ay} r={11} fill="#DD0000" stroke="#FFFFFF" strokeWidth={4} />
				</svg>
			) : null}
			{o > 0.01 ? (
				<div style={{position: 'absolute', left: Math.min(ax, mx) - 250, top: (ay + my) / 2 - 36, width: 220, textAlign: 'right', opacity: o * u, fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 64, color: '#FFFFFF', WebkitTextStroke: `4px ${KONTUR}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', textShadow: '0 0 18px rgba(255,255,255,0.7)'}}>
					{METIN.otuzKm}
				</div>
			) : null}
		</>
	);
};

// Sovyet karsi taarruzu: Moskova'dan disa dogru uc kalin ok (beyaz-altin)
const KarsiOklar: React.FC<{t: number; e: (ll: LL) => Nokta}> = ({t, e}) => {
	const u = il(t, T.karsiTaarruz, 0.9, Easing.out(Easing.cubic));
	const op = 1 - il(t, T.zafer - 0.4, 0.4);
	if (u <= 0) return null;
	const yollar: LL[][] = [
		[[37.5, 55.9], [37.1, 56.15], [36.5, 56.4]],
		[[37.35, 55.72], [36.8, 55.68], [36.1, 55.6]],
		[[37.6, 55.45], [37.4, 55.0], [37.2, 54.6]],
	];
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{yollar.map((y, i) => (
				<Ok key={i} noktalar={y.map(e)} u={il(t, T.karsiTaarruz + i * 0.12, 0.8, Easing.out(Easing.cubic))} renk="#FFFFFF" ic={ALTIN} kalinlik={20} opaklik={op} />
			))}
		</svg>
	);
};

// Haritadaki rotalar, sehirler ve yanginlar
const HaritaUstu: React.FC<{t: number; e: (ll: LL) => Nokta; olcek: number}> = ({t, e, olcek}) => {
	const atesBoyut = Math.max(46, Math.min(130, olcek * 0.3));
	const mogolU = il(t, T.ryazan - 0.35, T.moskova1238 - T.ryazan + 0.35, Easing.bezier(0.4, 0, 0.6, 1));
	const mogolU2 = il(t, T.vladimir, 1.0);
	const mogolOp = 1 - il(t, T.yaz1610 - 0.1, 0.35);
	const polU = il(t, T.polonya - 0.2, T.kremlin1610 - T.polonya + 0.2, Easing.bezier(0.35, 0, 0.45, 1));
	const polOp = aralik(t, T.polonya - 0.25, T.napolyon, 0.15, 0.3);
	const minardOp = aralik(t, T.napolyon - 0.1, T.hitler, 0.2, 0.3);
	const [mx, my] = e(YER.moskova);
	const moskovaEtiket = t < T.zafer - 0.2 ? il(t, T.kucul + 0.2, 0.3) : 1 - il(t, T.zafer - 0.2, 0.3);
	return (
		<>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{mogolOp > 0 ? <Ok noktalar={MOGOL_ROTA.map(e)} u={mogolU} renk={MOGOL_MAVI} ic={ALTIN} kalinlik={20} opaklik={mogolOp} /> : null}
				{mogolOp > 0 && mogolU2 > 0 ? <Ok noktalar={MOGOL_ROTA2.map(e)} u={mogolU2} renk={MOGOL_MAVI} ic={ALTIN} kalinlik={20} opaklik={mogolOp} /> : null}
				{polOp > 0 ? <Ok noktalar={POLONYA_ROTA.map(e)} u={polU} renk="#DC143C" ic="#FFFFFF" kalinlik={18} opaklik={polOp} kesik /> : null}
				{minardOp > 0 ? (
					<g opacity={minardOp}>
						<MinardSeridi noktalar={MINARD_ILERI} u={ILERI_U(t)} e={e} olcek={olcek} renkler={['#ED2939', '#FFFFFF', '#002395']} enCok={70} />
						<MinardSeridi noktalar={MINARD_GERI} u={GERI_U(t)} e={e} olcek={olcek} renkler={['#0E1622', '#FFFFFF']} enCok={70} />
					</g>
				) : null}
			</svg>
			{/* sehir adi yalnizca Moskova (kanal sahibinin istegi: yazilar sade); genis planda Moskova'yi Rusya sekli isaretler */}
			<div style={{position: 'absolute', left: mx, top: my, opacity: moskovaEtiket}}>
				<KremlinSimgesi x={0} y={0} boyut={Math.max(52, Math.min(96, olcek * 0.28))} parlama={nabiz(t) * 0.6} />
				<div style={{position: 'absolute', left: -150, width: 300, top: 18, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: 5, color: '#FFFFFF', WebkitTextStroke: `4px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 14px rgba(255,255,255,0.6)'}}>
					{METIN.moskova}
				</div>
			</div>
			{/* yanginlar */}
			<Ates {...xy(e(YER.ryazan))} dt={t - T.ryazan} boyut={atesBoyut * 0.7} tohum="ryazan" son={T.yaz1610 - T.ryazan - 0.4} />
			<Ates {...xy(e(YER.kolomna))} dt={t - T.kolomna} boyut={atesBoyut * 0.7} tohum="kolomna" son={T.yaz1610 - T.kolomna - 0.4} />
			<Ates {...xy(e(YER.moskova))} dt={t - T.moskova1238} boyut={atesBoyut} tohum="m1238" son={T.yaz1610 - T.moskova1238 - 0.4} />
			<Ates {...xy(e(YER.vladimir))} dt={t - (T.vladimir + 0.9)} boyut={atesBoyut * 0.7} tohum="vladimir" son={T.yaz1610 - T.vladimir - 1.3} />
			<Ates {...xy(e(YER.moskova))} dt={t - T.yangin1812} boyut={atesBoyut * 1.8} tohum="m1812" son={T.ekim - T.yangin1812 + 0.6} />
		</>
	);
};
const xy = (p: Nokta) => ({x: p[0], y: p[1]});

// ---------------------------------------------------------------- kanca: Kremlin fotografi
const KancaFotografi: React.FC<{t: number}> = ({t}) => {
	if (t >= T.harita) return null;
	const op = 1;
	const zum = 1.04 + 0.05 * il(t, 0, T.perde + 1, Easing.linear);
	return (
		<AbsoluteFill style={{opacity: op}}>
			<Img src={staticFile('Videolar/MoskovaKapisi/KremlinKar1.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '66% 50%', transform: `scale(${zum})`, transformOrigin: '60% 55%', filter: 'brightness(1.04) saturate(1.12) contrast(1.03)'}} />
		</AbsoluteFill>
	);
};

const KancaBasligi: React.FC<{t: number}> = ({t}) => {
	const g = t < T.harita ? 1 : 0;
	if (g <= 0.01) return null;
	return (
		<div style={{position: 'absolute', left: 30, right: 30, top: 170, textAlign: 'center', opacity: g}}>
			<YerelGolge y={-50} yukseklik={360} opaklik={0.55} />
			<div style={{position: 'relative', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 110, lineHeight: 1.0, color: '#FFFFFF', WebkitTextStroke: `7px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 6px 22px rgba(0,0,0,0.6)'}}>
				{METIN.kanca[0]}
				<br />
				<span style={{color: ALTIN}}>{METIN.kanca[1]}</span>
			</div>
		</div>
	);
};

// Kancada General Kis'in ad etiketi: kar taneli top bir karakterdir, bir ulke degil (yaninda Rusya topu)
const GeneralAdi: React.FC<{t: number}> = ({t}) => {
	if (t >= T.harita) return null;
	return (
		<div style={{position: 'absolute', left: 330 - 300, width: 600, top: 1714, textAlign: 'center'}}>
			<span style={{display: 'inline-block', padding: '7px 24px 9px', borderRadius: 30, background: BUZ_KOYU, border: '4px solid #FFFFFF', boxShadow: '0 6px 16px rgba(0,0,0,0.35)', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 36, letterSpacing: 4, color: '#FFFFFF', transform: `scale(${1 + 0.05 * yay(t, T.kancaBalon, 0.3)})`}}>
				{METIN.generalAdi}
			</span>
		</div>
	);
};

// Zafer: skor tablosu (General Kis ovunur; rozet hala 3 der)
const Skor: React.FC<{t: number}> = ({t}) => {
	const g = aralik(t, T.zafer + 0.3, T.gerilim + 0.4, 0.3, 0.3);
	if (g <= 0.01) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', opacity: g, transform: `scale(${0.8 + 0.2 * il(t, T.zafer + 0.3, 0.3, geri)})`}}>
			<YerelGolge y={-40} yukseklik={300} opaklik={0.4} />
			<div style={{position: 'relative', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 116, lineHeight: 1, color: '#FFFFFF', WebkitTextStroke: `5px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 26px rgba(159,208,245,0.9)'}}>{METIN.skor}</div>
			<div style={{position: 'relative', marginTop: 8, fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 46, letterSpacing: 5, color: BUZ, WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill'}}>{METIN.skorAlt}</div>
		</div>
	);
};

// Gerilim: karin icinde doguda Mogol ambleminin parlamasi
const Parilti: React.FC<{t: number}> = ({t}) => {
	const g = il(t, T.golge, 1.5) * (1 - il(t, T.donum - 0.1, 0.15));
	if (g <= 0.01) return null;
	const titre = 0.75 + 0.25 * Math.sin(t * 7);
	return (
		<div style={{position: 'absolute', left: 860, top: 1080, width: 260, height: 260, opacity: g * titre}}>
			<div style={{position: 'absolute', inset: -60, borderRadius: '50%', background: `radial-gradient(circle, rgba(44,128,210,0.75) 0%, rgba(44,128,210,0) 70%)`, filter: 'blur(10px)'}} />
			<div style={{position: 'absolute', left: 40, top: 40, opacity: 0.85}}>
				<MogolAmblemi boyut={180} kimlik="parilti" />
			</div>
		</div>
	);
};

// Kapanis karti
const Kapanis: React.FC<{t: number}> = ({t}) => {
	const g1 = il(t, T.kapanis, 0.3, geri);
	const g2 = il(t, T.kapanis2, 0.3, geri);
	const kucuk = aralik(t, T.donum + 0.1, T.kapanis + 0.1, 0.25, 0.2);
	return (
		<>
			{kucuk > 0.01 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', opacity: kucuk}}>
					<YerelGolge y={-30} yukseklik={200} opaklik={0.4} />
					<div style={{position: 'relative', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 96, color: '#FFFFFF', WebkitTextStroke: `5px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 22px rgba(44,128,210,0.8)'}}>{METIN.donumKart}</div>
				</div>
			) : null}
			{g1 > 0.01 ? (
				<div style={{position: 'absolute', left: 40, right: 40, top: 170, textAlign: 'center'}}>
					<YerelGolge y={-50} yukseklik={480} opaklik={0.42} />
					<div style={{position: 'relative', opacity: Math.min(1, g1 * 1.4), transform: `scale(${0.75 + 0.25 * g1})`}}>
						<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 46, letterSpacing: 5, color: BUZ, WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill'}}>{METIN.kapanisUst}</div>
						<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 92, lineHeight: 1.02, color: '#FFFFFF', WebkitTextStroke: `5px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 24px rgba(44,128,210,0.75)'}}>
							{METIN.kapanis.map((s, i) => (
								<React.Fragment key={i}>
									{i > 0 ? <br /> : null}
									<span style={{color: i === METIN.kapanisVurgu ? ALTIN : undefined}}>{s}</span>
								</React.Fragment>
							))}
						</div>
					</div>
					{g2 > 0.01 ? (
						<div style={{position: 'relative', marginTop: 14, opacity: Math.min(1, g2 * 1.4), transform: `scale(${0.7 + 0.3 * g2}) rotate(-3deg)`, fontFamily: yaziTipleri.baslikItalik, fontWeight: 500, fontSize: 64, color: ALTIN, WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill'}}>
							{METIN.kapanisEspri}
						</div>
					) : null}
				</div>
			) : null}
		</>
	);
};

// Flas ve kar perdesi
const Flas: React.FC<{t: number}> = ({t}) => {
	const anlar = [T.moskova1238, T.hitler, T.donum];
	let f = 0;
	for (const a of anlar) f = Math.max(f, aralik(t, a - 0.02, a + 0.32, 0.02, 0.3));
	// fotograftan haritaya b4'te keskin kesme ve kisa kar flasi (2. saniye karesi beyaz perdeye dusmesin; Kural 13)
	const perde = aralik(t, T.harita - 0.03, T.harita + 0.17, 0.03, 0.14) * 0.7;
	const mevsim = 0.75 * Math.max(aralik(t, T.yaz1610 - 0.1, T.yaz1610 + 0.45, 0.1, 0.35), aralik(t, T.napolyon - 0.4, T.napolyon + 0.2, 0.15, 0.35));
	const o = Math.max(f * 0.85, perde * 0.92, mevsim);
	if (o <= 0.01) return null;
	return <AbsoluteFill style={{background: perde > f ? BUZ : '#FFFFFF', opacity: o}} />;
};

const sarsinti = (t: number): Nokta => {
	const s = Math.max(1 - il(t, T.donum, 0.5), 0) * (t >= T.donum ? 1 : 0) * 16 + (t >= T.hitler ? Math.max(0, 1 - (t - T.hitler) / 0.4) * 10 : 0) + (t >= T.moskova1238 ? Math.max(0, 1 - (t - T.moskova1238) / 0.35) * 8 : 0);
	if (s <= 0.01) return [0, 0];
	return [Math.sin(t * 91) * s, Math.cos(t * 77) * s];
};

const Filigran: React.FC = () => (
	<div style={{position: 'absolute', left: 0, right: 0, top: 1846, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 24, letterSpacing: '0.42em', color: '#F2EAD6', opacity: 0.42, textShadow: '0 2px 8px rgba(0,0,0,0.8)'}}>
		YASAR NIGIZ
	</div>
);

// ---------------------------------------------------------------- ana kompozisyon
export const MoskovaKapisiVideo: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const kamera = kameraAl(t);
	const e = ekranAl(kamera);
	const [sx, sy] = sarsinti(t);
	const zum = 1.012 + 0.008 * nabiz(t);
	const sonus = 1 - il(t, T.sonum, T.bitis - T.sonum) * 0.6;
	const toplar = durumlar(t, e, kamera.olcek);
	const sirali = [...toplar].sort((p, q) => p.y - q.y);
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zum})`, opacity: sonus}}>
				<Harita t={t} kamera={kamera} />
				<Nehirler t={t} kamera={kamera} />
				<Isgal1941 t={t} kamera={kamera} />
				<HaritaUstu t={t} e={e} olcek={kamera.olcek} />
				<KarsiOklar t={t} e={e} />
				<Hitler41Ekleri t={t} e={e} />
				<RusyaSekli t={t} kamera={kamera} />
				<KancaFotografi t={t} />
				<Parilti t={t} />
				{sirali.map((d, i) => (
					<Top key={`${d.tur}-${i}`} d={d} t={t} kimlik={`top-${d.tur}-${i}`} />
				))}
				<Kar t={t} yogunluk={karYogunluk(t)} ruzgar={t > T.gerilim ? 0.8 : 0.15} />
				<Balonlar t={t} toplar={toplar} />
				<GeneralAdi t={t} />
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: sonus}}>
				<KancaBasligi t={t} />
				<UstKart t={t} />
				<Sayac t={t} />
				<OrduSayaci t={t} />
				<Skor t={t} />
				<Kapanis t={t} />
			</AbsoluteFill>
			<Flas t={t} />
			<Filigran />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapak (Kural 17: ilk tasarlanan)
// Karla kapli Kremlin (videonun ilk karesiyle ayni fotograf) onunde General Kis kendinden emin; arkada buz kalibina
// donmus Napolyon (iki koseli sapka) ve 1941 Almanya (migfer) toplari; sag altta kisik gozlu Mogol topu karin icinden
// yaklasir. Buyuk yazi basligi tamamlar (Kural 15): baslik soru sorar, kapak "bir ordu yapti" der.
export const MoskovaKapisiKapak: React.FC = () => {
	const t = 0.1;
	const gen: TopDurumu = {tur: 'general', x: 330, y: 1600, cap: 440, ifade: 'kisik', bakis: [0.15, -0.2], madalya: 2};
	const fr: TopDurumu = {tur: 'fransa', x: 720, y: 1150, cap: 190, ifade: 'iri', bakis: [-0.3, 0.2], ter: 1, buz: 1};
	const de: TopDurumu = {tur: 'almanya', x: 930, y: 1175, cap: 180, ifade: 'iri', bakis: [-0.4, 0.3], ter: 1, buz: 1};
	const mo: TopDurumu = {tur: 'mogol', x: 790, y: 1775, cap: 410, ifade: 'kisik', bakis: [-0.75, -0.2], egim: -5};
	// General Kis'in yaninda Rusya topu (kanal sahibinin istegi: kar taneli top tek basina baska bir ulke sanilabilir)
	const ru: TopDurumu = {tur: 'rusya', x: 150, y: 1838, cap: 250, ifade: 'mutlu', bakis: [0.45, -0.45]};
	return (
		<AbsoluteFill style={{backgroundColor: '#BFD9F0'}}>
			<Img src={staticFile('Videolar/MoskovaKapisi/KremlinKar1.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '66% 50%', transform: 'scale(1.06)', transformOrigin: '60% 60%', filter: 'brightness(1.08) saturate(1.2) contrast(1.04)'}} />
			<Kar t={3.3} yogunluk={0.65} />
			<Top d={fr} t={t} kimlik="kp-fr" />
			<Top d={de} t={t} kimlik="kp-de" />
			<div style={{position: 'absolute', left: 790, top: 1580, width: 1, height: 1}}>
				<div style={{position: 'absolute', left: -320, top: -320, width: 640, height: 640, borderRadius: '50%', background: 'radial-gradient(circle, rgba(44,128,210,0.6) 0%, rgba(44,128,210,0) 68%)'}} />
			</div>
			<Top d={gen} t={t} kimlik="kp-gen" />
			<Top d={ru} t={t} kimlik="kp-ru" />
			<Top d={mo} t={t} kimlik="kp-mo" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}>
				<YerelGolge y={-40} yukseklik={520} opaklik={0.38} />
				<div style={{position: 'relative', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 46, letterSpacing: 7, color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill'}}>{METIN.kapakUst}</div>
				<div style={{position: 'relative', marginTop: 6, fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 196, lineHeight: 0.9, color: '#FFFFFF', WebkitTextStroke: `7px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 34px rgba(44,128,210,0.8), 0 10px 30px rgba(0,0,0,0.45)'}}>
					{METIN.kapak.map((s, i) => (
						<React.Fragment key={i}>
							{i > 0 ? <br /> : null}
							<span style={{color: i === METIN.kapakVurgu ? BUZ_ORTA : undefined}}>{s}</span>
						</React.Fragment>
					))}
				</div>
			</div>
			<Filigran />
		</AbsoluteFill>
	);
};

export const MoskovaKapisiKompozisyonlari: React.FC = () => (
	<>
		<Composition id="MoskovaKapisi" component={MoskovaKapisiVideo} durationInFrames={Math.round(SURE * FPS)} fps={FPS} width={W} height={H} />
		<Still id="MoskovaKapisiKapak" component={MoskovaKapisiKapak} width={W} height={H} />
	</>
);
