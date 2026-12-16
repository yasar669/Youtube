// En Zengin Imparatorluk (Shorts, 1080x1920, 60 fps). Imparatorluklar dunya ekonomisindeki tahmini paylariyla (Maddison)
// yarisir: haritadaki topraklarinin altinda ortak bir taban cizgisinden yukselen altin para kuleleri, tepelerinde ulke
// toplari (Roma ~%24 -> Babur Hindistan'i %24, "SAME?!" -> Qing Cin %33). Kirilmada kamera Afrika'ya doner: Mali
// Imparatorlugu, 1324. Sayac sayamaz ("???"), kervan Sahra'yi gecip Kahire'ye altin dokerek ilerler, el-Omeri'ye gore
// altinin degeri duser ve 12 yil toparlanmaz; sonunda Mansa Musa'nin parasi biter ve borc ister (birincil kaynaklarda
// Kahireli tuccarlardan). Karakterler ortak UlkeTopu, topraklar BayrakDolgu (kanalin kendi amblemleriyle); video
// anlatimsizdir, muzik gomuludur. Zamanlama: Plan.ts. Olgular: Videolar/Shorts/EnZenginImparatorluk/Arastirma/Kaynaklar.md
import React from 'react';
import {AbsoluteFill, Composition, Easing, Still, interpolate, random, useCurrentFrame} from 'remotion';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, BayrakDolguGorunumu, SinirBolgesi} from '../../Ortak/Video/BayrakDolgu';
import {BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {GozIfadesi, TopZemini, UlkeTopu} from '../../Ortak/Video/UlkeTopu';
import {BaburAmblemi, MaliAmblemi, QingAmblemi, RomaAmblemi} from '../../Ortak/Video/BayrakCizimleri';
import SinirVerisi from '../../../Public/Videolar/EnZenginImparatorluk/Sinirlar.json';
import DunyaTamNgZ3 from '../../../Public/Ortak/Uydu/DunyaTamNgZ3.json';
import AfroAsyaNgZ5 from '../../../Public/Ortak/Uydu/AfroAsyaNgZ5.json';
import MaliNgZ7 from '../../../Public/Ortak/Uydu/MaliNgZ7.json';
import KahireNgZ7 from '../../../Public/Ortak/Uydu/KahireNgZ7.json';
import {FAZ, FPS, H, PAY, SURE, T, VURUS, W} from './Plan';

// Altin: sari-altin tonlar (Kural 12: turuncuya/amber'e kaymaz)
const ALTIN = '#F1D36E';
const ALTIN_KOYU = '#9C7518';
const KONTUR = '#1A1406';
const OKYANUS = '#24507E';

// ---------------------------------------------------------------- yardimcilar
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const il = (t: number, a: number, s: number, e: (x: number) => number = yumusak) => (s <= 0 ? (t >= a ? 1 : 0) : interpolate(t, [a, a + s], [0, 1], {...kenet, easing: e}));
const karis = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------------------------------------------------------------- harita
const M = (dosya: string, veri: unknown, ek: Partial<UyduMozaigi> = {}): UyduMozaigi => ({dosya: `Ortak/Uydu/${dosya}.jpg`, ...(veri as UyduMozaigi), ...ek});
const MOZAIKLER: UyduMozaigi[] = [
	M('DunyaTamNgZ3', DunyaTamNgZ3),
	M('AfroAsyaNgZ5', AfroAsyaNgZ5, {kenar: 2}),
	M('MaliNgZ7', MaliNgZ7, {kenar: 5, olcekAraligi: [24, 40]}),
	M('KahireNgZ7', KahireNgZ7, {kenar: 5, olcekAraligi: [24, 40]}),
];
// gunesli, sicak ve parlak (Kural 14): ciddi hava karanlikla degil renkle verilir
const GORUNUM = {parlaklik: 1.22, kontrast: 1.06, doygunluk: 1.32, tonDondur: -4, golgeKaldirma: 'rgb(30, 74, 118)'};

type VeriKarti = {id: string; bolgeler: SinirBolgesi[]};
const KARTLAR = (SinirVerisi as unknown as {kartlar: VeriKarti[]}).kartlar;
const B = (kart: string, id: string): SinirBolgesi => {
	const k = KARTLAR.find((x) => x.id === kart);
	const r = k?.bolgeler.find((x) => x.id === id);
	if (!r) throw new Error(`bolge yok: ${kart}/${id}`);
	return r;
};
const ROMA = B('ROMA', 'roma');
const BABUR = B('BABUR', 'babur');
const QING = B('QING', 'qing');
const MALI = B('MALI', 'mali');

const kam = (lon: number, lat: number, olcek: number): Kamera => {
	const [x, y] = lonLatDunya(lon, lat);
	return {x, y, olcek};
};
const ODAK: [number, number] = [540, 800];
const K_ROMA = kam(19, 37, 24);
const K_ROMA2 = kam(20, 37, 25.5);
const K_IKI = kam(47, 31, 14.6);
const K_IKI2 = kam(48, 31, 15.2);
const K_UC = kam(58, 33, 11.0);
const K_UC2 = kam(57, 32, 11.4);
const K_AFRIKA = kam(13, 21, 18.5);
const K_AFRIKA2 = kam(13.5, 21.5, 19.5);
const K_KAHIRE = kam(26, 24, 26);
const K_KAHIRE2 = kam(26.5, 24, 27.5);
const K_SON = kam(14, 22, 17);

// kulelerin bagli oldugu noktalar (lon, lat): Roma sehri, Delhi, Qing topraklarinin ic noktasi
const LL_ROMA: [number, number] = [12.5, 41.9];
const LL_BABUR: [number, number] = [77.2, 28.6];
const dunyaLonLat = (x: number, y: number): [number, number] => [(x / 256) * 360 - 180, (Math.atan(Math.sinh(Math.PI - (2 * Math.PI * y) / 256)) * 180) / Math.PI];
const LL_QING = dunyaLonLat(QING.merkez[0], QING.merkez[1]);
const LL_MALI = dunyaLonLat(MALI.merkez[0], MALI.merkez[1]);
const LL_KAHIRE: [number, number] = [31.24, 30.04];
const LL_MEKKE: [number, number] = [39.83, 21.42];

// Harita 80 K ile 50 G enlemleri arasinda kalir; disarisi okyanus rengine yumusakca gecer (Antarktika'nin beyazi alt
// kenarda gorunmesin)
const enlemMaskesi = (kamera: Kamera, odak: [number, number]) => {
	const d = ekranDonusumu(kamera, odak);
	const yUst = d(...lonLatDunya(0, 80))[1];
	const yAlt = d(...lonLatDunya(0, -50))[1];
	const m = `linear-gradient(180deg, rgba(0,0,0,0) ${yUst.toFixed(0)}px, #000 ${(yUst + 60).toFixed(0)}px, #000 ${(yAlt - 90).toFixed(0)}px, rgba(0,0,0,0) ${yAlt.toFixed(0)}px)`;
	return {maskImage: m, WebkitMaskImage: m} as React.CSSProperties;
};

const kameraAl = (t: number): Kamera => {
	if (t < T.kamera1) return kameraYorumla(K_ROMA, K_ROMA2, il(t, 0, T.kamera1, Easing.linear));
	if (t < T.baburIner) return kameraYorumla(K_ROMA2, K_IKI, il(t, T.kamera1, T.baburIner - T.kamera1));
	if (t < T.kamera2) return kameraYorumla(K_IKI, K_IKI2, il(t, T.baburIner, T.kamera2 - T.baburIner, Easing.linear));
	if (t < T.qingBasla) return kameraYorumla(K_IKI2, K_UC, il(t, T.kamera2, T.qingBasla - T.kamera2));
	if (t < T.kirilma) return kameraYorumla(K_UC, K_UC2, il(t, T.qingBasla, T.kirilma - T.qingBasla, Easing.linear));
	if (t < T.maliIner) return kameraYorumla(K_UC2, K_AFRIKA, il(t, T.kirilma, T.maliIner - T.kirilma - 0.15, Easing.bezier(0.55, 0, 0.2, 1)));
	if (t < T.kervan) return kameraYorumla(K_AFRIKA, K_AFRIKA2, il(t, T.maliIner, T.kervan - T.maliIner, Easing.linear));
	if (t < T.kahire) return kameraYorumla(K_AFRIKA2, K_KAHIRE, il(t, T.kervan, T.kahire - T.kervan));
	if (t < T.son) return kameraYorumla(K_KAHIRE, K_KAHIRE2, il(t, T.kahire, T.son - T.kahire, Easing.linear));
	return kameraYorumla(K_KAHIRE2, K_SON, il(t, T.son, 1.2));
};

const sarsinti = (t: number): [number, number] => {
	let dx = 0;
	let dy = 0;
	for (const [an, guc] of [
		[T.baburIner, 12],
		[T.qingZirve, 18],
		[T.maliIner, 24],
		[T.vurus, 22],
	] as [number, number][]) {
		const d = t - an;
		if (d < 0 || d > 0.6) continue;
		const g = guc * Math.exp(-d * 8);
		dx += g * (random(`sx${an}${Math.round(d * 60)}`) - 0.5) * 2;
		dy += g * (random(`sy${an}${Math.round(d * 60)}`) - 0.5) * 2;
	}
	return [dx, dy];
};

// guclu bolumde vurus nabzi (0-1)
const bolumGucu = (t: number) => (t < T.kirilma ? 0.75 : t < T.maliIner ? 0.15 : t < T.bosluk ? 1 : t < T.vurus ? 0 : t < T.son ? 1 : 0.4);
const vurusNabzi = (t: number) => {
	const f = (((t - FAZ) % VURUS) + VURUS) % VURUS;
	return bolumGucu(t) * Math.exp(-f * 12);
};

// ---------------------------------------------------------------- bolge dolgulari
const RENK = {roma: '#B3162A', babur: '#127A4F', qing: '#F2CC2A', mali: '#5A2E9E'};
const amblem = (dosya: string, boyut: number) => ({dosya: `Ortak/Bayrak/${dosya}.png`, oran: 1, boyut, enAz: 30, enCok: 340});
const DOLGU: Record<string, BayrakTanimi> = {
	roma: {ad: 'Rome (channel emblem)', zemin: {tur: 'duz', renk: RENK.roma}, amblem: amblem('RomaAmblemi', 2.0)},
	babur: {ad: 'Mughal (channel emblem)', zemin: {tur: 'duz', renk: RENK.babur}, amblem: amblem('BaburAmblemi', 1.5)},
	qing: {ad: 'Qing (channel emblem)', zemin: {tur: 'duz', renk: RENK.qing}, amblem: amblem('QingAmblemi', 1.2)},
	mali: {ad: 'Mali (channel emblem)', zemin: {tur: 'duz', renk: RENK.mali}, amblem: amblem('MaliAmblemi', 1.5)},
};
const NEON = {renk: '#FFFFFF', kalinlik: 8, bulaniklik: 7, opaklik: 0.9};
const DOLGU_GORUNUM: BayrakDolguGorunumu = {
	kenarRenk: '#FFFFFF',
	kenarKalinlik: 2.6,
	kenarOpaklik: 1,
	golge: {renk: 'rgba(0,0,0,0.35)', bulaniklik: 10, kayma: 6},
	icGolge: 0.1,
	isikGucu: 0.45,
	kenarParlama: NEON,
};
const parlama = (t: number, an: number) => (t >= an && t < an + 0.7 ? 0.6 * Math.exp(-(t - an) * 7) : 0);
const isikBandi = (t: number, an: number) => (t >= an && t < an + 1.1 ? (t - an) / 1.1 : undefined);

const Topraklar: React.FC<{t: number; kamera: Kamera; kapak?: boolean}> = ({t, kamera, kapak}) => {
	const d = ekranDonusumu(kamera, ODAK);
	const nabiz = vurusNabzi(t);
	const gorunum: BayrakDolguGorunumu = {...DOLGU_GORUNUM, kenarParlama: {...NEON, opaklik: 0.62 + 0.38 * nabiz, kalinlik: NEON.kalinlik + 5 * nabiz}};
	const kumas = {guc: 0.12, faz: t * 0.4, dalgaBoyu: 14};
	// kirilmada eski imparatorluklarin topraklari tamamen kalkar: 1324 haritasinda Roma, Babur ve Qing yoktur
	const dev = kapak ? 1 : 1 - il(t, T.kirilma, 0.6);
	const dolgu = (bolge: SinirBolgesi, bayrak: BayrakTanimi, opaklik: number, acilma: number, an: number) =>
		opaklik > 0.001 && acilma > 0.001 ? (
			<BayrakDolgu key={bolge.id} bolge={bolge} bayrak={bayrak} donustur={d} olcek={kamera.olcek} opaklik={opaklik} acilma={acilma} gorunum={gorunum} kumas={kumas} beyazlama={parlama(t, an)} isik={isikBandi(t, an)} />
		) : null;
	return (
		<AbsoluteFill>
			{dolgu(ROMA, DOLGU.roma, 0.93 * dev, 1, T.romaSayac)}
			{dolgu(BABUR, DOLGU.babur, 0.93 * dev, kapak ? 1 : il(t, T.baburIner - 0.1, 0.7, Easing.out(Easing.cubic)), T.baburIner)}
			{dolgu(QING, DOLGU.qing, 0.93 * dev, kapak ? 1 : il(t, T.qingBasla, 1.0, Easing.out(Easing.cubic)), T.qingBasla)}
			{dolgu(MALI, DOLGU.mali, 0.95, kapak ? 1 : il(t, T.maliIner - 0.05, 0.6, Easing.out(Easing.cubic)), T.maliIner)}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- altin para ve kuleler
// tek bir altin para (yandan egik): kenar halkasi, kabartma ve parlama
const Para: React.FC<{x: number; y: number; r: number; don?: number; egim?: number; opaklik?: number; kimlik: string}> = ({x, y, r, don = 0, egim = 0.55, opaklik = 1, kimlik}) => {
	const ry = r * Math.max(0.12, Math.abs(Math.cos(don)) * egim + 0.08);
	return (
		<g opacity={opaklik} transform={`rotate(${(Math.sin(don * 0.7) * 30).toFixed(1)} ${x} ${y})`}>
			<ellipse cx={x} cy={y + r * 0.1} rx={r} ry={ry} fill={ALTIN_KOYU} />
			<ellipse cx={x} cy={y} rx={r} ry={ry} fill={`url(#${kimlik})`} stroke={KONTUR} strokeWidth={Math.max(1.2, r * 0.08)} />
			<ellipse cx={x} cy={y} rx={r * 0.7} ry={ry * 0.7} fill="none" stroke="#B8861E" strokeWidth={Math.max(1, r * 0.07)} />
		</g>
	);
};
const ParaTanimi: React.FC<{kimlik: string}> = ({kimlik}) => (
	<linearGradient id={kimlik} x1="0" y1="0" x2="1" y2="1">
		<stop offset={0} stopColor="#FFF8D2" />
		<stop offset={0.35} stopColor="#F6DA72" />
		<stop offset={0.7} stopColor="#D9AE34" />
		<stop offset={1} stopColor="#A47D1C" />
	</linearGradient>
);

const KULE_GENISLIK = 150;
const KULE_RY = 24;
const TABAN = 1660;
const YUZDE_PIKSEL = 27; // %1 = 27 piksel (ortak taban: kuleler dogrudan karsilastirilir)

// ust uste para kulesi: silindir govde, para sirti cizgileri, ust yuz, beyaz neon kontur ve yukari kayan parilti
const Kule: React.FC<{x: number; yukseklik: number; t: number; kimlik: string; nabiz: number; taban?: number}> = ({x, yukseklik, t, kimlik, nabiz, taban = TABAN}) => {
	if (yukseklik <= 1) return null;
	const w = KULE_GENISLIK;
	const ust = taban - yukseklik;
	const sol = x - w / 2;
	const sirtlar: string[] = [];
	for (let y = taban - 14; y > ust + 8; y -= 15) sirtlar.push(`M${sol},${y} Q${x},${y + KULE_RY * 1.6} ${sol + w},${y}`);
	const parilti = ((t * 0.55 + random(kimlik)) % 1) * (yukseklik + 200) - 100;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<defs>
				<linearGradient id={`${kimlik}-g`} x1="0" y1="0" x2="1" y2="0">
					<stop offset={0} stopColor="#8C6914" />
					<stop offset={0.22} stopColor="#E7C24E" />
					<stop offset={0.42} stopColor="#FFF4C4" />
					<stop offset={0.6} stopColor="#F1D36E" />
					<stop offset={1} stopColor="#7E5E12" />
				</linearGradient>
				<radialGradient id={`${kimlik}-u`} cx="0.42" cy="0.4" r="0.7">
					<stop offset={0} stopColor="#FFFBE6" />
					<stop offset={0.6} stopColor="#F3D774" />
					<stop offset={1} stopColor="#C99A26" />
				</radialGradient>
				<clipPath id={`${kimlik}-k`}>
					<path d={`M${sol},${ust} L${sol},${taban} Q${x},${taban + KULE_RY * 1.9} ${sol + w},${taban} L${sol + w},${ust} Z`} />
				</clipPath>
			</defs>
			{/* neon hale */}
			<path
				d={`M${sol},${ust} L${sol},${taban} Q${x},${taban + KULE_RY * 1.9} ${sol + w},${taban} L${sol + w},${ust} Q${x},${ust - KULE_RY * 1.9} ${sol},${ust} Z`}
				fill="none"
				stroke="#FFFFFF"
				strokeWidth={12 + 8 * nabiz}
				opacity={0.55 + 0.35 * nabiz}
				style={{filter: 'blur(8px)'}}
			/>
			<g clipPath={`url(#${kimlik}-k)`}>
				<rect x={sol} y={ust} width={w} height={yukseklik + KULE_RY * 2} fill={`url(#${kimlik}-g)`} />
				{sirtlar.map((d, i) => (
					<g key={i}>
						<path d={d} fill="none" stroke="rgba(110,76,8,0.75)" strokeWidth={3} />
						<path d={d} transform="translate(0 3)" fill="none" stroke="rgba(255,250,215,0.55)" strokeWidth={1.6} />
					</g>
				))}
				<rect x={sol} y={taban - parilti - 60} width={w} height={60} fill="url(#kule-parilti)" opacity={0.75} />
			</g>
			<path d={`M${sol},${ust} L${sol},${taban} Q${x},${taban + KULE_RY * 1.9} ${sol + w},${taban} L${sol + w},${ust}`} fill="none" stroke={KONTUR} strokeWidth={3.5} />
			<ellipse cx={x} cy={ust} rx={w / 2} ry={KULE_RY} fill={`url(#${kimlik}-u)`} stroke={KONTUR} strokeWidth={3.5} />
			<ellipse cx={x} cy={ust} rx={w / 2 - 14} ry={KULE_RY - 7} fill="none" stroke="#B8861E" strokeWidth={3} />
		</svg>
	);
};
const KuleTanimlari: React.FC = () => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			<linearGradient id="kule-parilti" x1="0" y1="0" x2="0" y2="1">
				<stop offset={0} stopColor="#FFFFFF" stopOpacity={0} />
				<stop offset={0.5} stopColor="#FFFFFF" stopOpacity={0.9} />
				<stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
			</linearGradient>
		</defs>
	</svg>
);

// ---------------------------------------------------------------- karakterler
const TopAmblemi: React.FC<{cap: number; A: React.FC<{boyut: number; kimlik?: string}>; kimlik: string; olcu?: number; merkez?: number}> = ({cap, A, kimlik, olcu = 0.5, merkez = 0.71}) => {
	const o = cap * olcu;
	return (
		<div style={{position: 'absolute', left: cap / 2 - o / 2, top: cap * merkez - o / 2, width: o, height: o}}>
			<A boyut={o} kimlik={kimlik} />
		</div>
	);
};
const ZEMIN: Record<string, TopZemini> = {
	roma: {tur: 'duz', renk: RENK.roma},
	babur: {tur: 'duz', renk: RENK.babur},
	qing: {tur: 'duz', renk: RENK.qing},
	mali: {tur: 'duz', renk: RENK.mali},
};
type TopTuru = 'roma' | 'babur' | 'qing' | 'mali';
const AMBLEM: Record<TopTuru, {A: React.FC<{boyut: number; kimlik?: string}>; olcu: number; merkez: number}> = {
	roma: {A: RomaAmblemi, olcu: 0.5, merkez: 0.71},
	babur: {A: BaburAmblemi, olcu: 0.46, merkez: 0.72},
	qing: {A: QingAmblemi, olcu: 0.46, merkez: 0.72},
	mali: {A: MaliAmblemi, olcu: 0.5, merkez: 0.71},
};
const Top: React.FC<{tur: TopTuru; x: number; y: number; cap: number; ifade: GozIfadesi; bakis?: [number, number]; ter?: number; kirpma?: number; ezilme?: number; egim?: number; kimlik: string; golge?: boolean}> = ({
	tur,
	x,
	y,
	cap,
	ifade,
	bakis,
	ter,
	kirpma = 0,
	ezilme = 0,
	egim = 0,
	kimlik,
	golge = false,
}) => {
	const a = AMBLEM[tur];
	return (
		<UlkeTopu
			x={x}
			y={y}
			cap={cap}
			zemin={ZEMIN[tur]}
			icerik={<TopAmblemi cap={cap} A={a.A} kimlik={kimlik} olcu={a.olcu} merkez={a.merkez} />}
			ifade={ifade}
			bakis={bakis}
			ter={ter}
			kirpma={kirpma}
			ezilme={ezilme}
			egim={egim}
			golge={golge}
		/>
	);
};

const kirp = (t: number, tohum: number) => {
	const per = 2.7 + tohum * 0.6;
	const f = (t + tohum * 1.7) % per;
	return f < 0.15 ? Math.sin((f / 0.15) * Math.PI) : 0;
};
const vurusEzilme = (t: number) => {
	const f = (((t - FAZ) % VURUS) + VURUS) % VURUS;
	return 0.05 * bolumGucu(t) * Math.exp(-f * 18);
};
// yukaridan dusus ve yere degince yaylanma
const inis = (t: number, an: number, sure = 0.34): {dy: number; ez: number; gorunur: boolean} => {
	if (t < an - sure) return {dy: -2400, ez: 0, gorunur: false};
	if (t < an) {
		const u = (t - (an - sure)) / sure;
		return {dy: -1500 * (1 - u * u), ez: -0.14 * u, gorunur: true};
	}
	const d = t - an;
	return {dy: 0, ez: 0.3 * Math.exp(-d * 8) * Math.cos(d * 26), gorunur: true};
};
type Ruh = {ifade: GozIfadesi; bakis: [number, number]; ter?: number};
const ruhAl = (t: number, tablo: [number, Ruh][]): Ruh => {
	let r = tablo[0][1];
	for (const [an, x] of tablo) if (t >= an) r = x;
	return r;
};

// konusma balonu: krem zemin, altin cerceve (bu videonun dili)
const Balon: React.FC<{x: number; y: number; genislik: number; ilerleme: number; kuyruk?: number; boyut?: number; children: React.ReactNode}> = ({x, y, genislik, ilerleme, kuyruk = 0.3, boyut = 46, children}) => {
	if (ilerleme <= 0) return null;
	const s = interpolate(ilerleme, [0, 0.7, 1], [0.2, 1.08, 1], kenet);
	return (
		<div style={{position: 'absolute', left: x - genislik * kuyruk, top: y, width: genislik, transform: `translateY(-100%) scale(${s})`, transformOrigin: `${kuyruk * 100}% 100%`, opacity: Math.min(1, ilerleme * 2)}}>
			<div
				style={{
					position: 'relative',
					marginBottom: 30,
					padding: '20px 28px',
					borderRadius: 30,
					background: '#FFFDF3',
					border: `6px solid ${ALTIN}`,
					boxShadow: `0 0 0 3px ${KONTUR}, 0 12px 30px rgba(0,0,0,0.4)`,
					fontFamily: yaziTipleri.metin,
					fontWeight: 700,
					fontSize: boyut,
					lineHeight: 1.12,
					color: KONTUR,
					textAlign: 'center',
				}}
			>
				{children}
				<svg width={60} height={42} style={{position: 'absolute', left: genislik * kuyruk - 30, bottom: -38, overflow: 'visible'}}>
					<path d="M8,0 L30,34 L46,0" fill="#FFFDF3" stroke={ALTIN} strokeWidth={6} strokeLinejoin="round" />
					<rect x={4} y={-10} width={46} height={11} fill="#FFFDF3" />
				</svg>
			</div>
		</div>
	);
};

// kule tepesindeki etiket: buyuk yuzde ve altinda ad satiri
const Yuzde: React.FC<{x: number; y: number; yazi: string; etiket: string; opaklik: number; etiketOpaklik?: number; olcek?: number; vurgu?: number}> = ({x, y, yazi, etiket, opaklik, etiketOpaklik = 1, olcek = 1, vurgu = 0}) =>
	opaklik <= 0 ? null : (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) scale(${olcek})`, transformOrigin: '50% 100%', textAlign: 'center', opacity: opaklik, whiteSpace: 'nowrap'}}>
			<div
				style={{
					fontFamily: yaziTipleri.metin,
					fontWeight: 700,
					fontSize: 82,
					lineHeight: 1,
					color: '#FFFFFF',
					WebkitTextStroke: `3px ${KONTUR}`,
					paintOrder: 'stroke fill',
					textShadow: `0 6px 18px rgba(0,0,0,0.55), 0 0 ${18 + 40 * vurgu}px rgba(241,211,110,${(0.5 + 0.5 * vurgu).toFixed(2)})`,
				}}
			>
				{yazi}
			</div>
			{/* yuzdenin ne oldugu rakamin hemen altinda (kanal sahibinin 2026-11-23 istegi) */}
			<div
				style={{
					marginTop: 2,
					fontFamily: yaziTipleri.metin,
					fontWeight: 700,
					fontSize: 29,
					lineHeight: 1.1,
					color: ALTIN,
					WebkitTextStroke: `2px ${KONTUR}`,
					paintOrder: 'stroke fill',
					textShadow: '0 3px 10px rgba(0,0,0,0.7)',
				}}
			>
				of the world economy
			</div>
			<div
				style={{
					display: 'inline-block',
					marginTop: 6,
					padding: '4px 14px',
					borderRadius: 20,
					background: 'rgba(12,14,22,0.72)',
					border: '2px solid rgba(255,255,255,0.85)',
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: 24,
					letterSpacing: 1.5,
					color: '#FFFFFF',
					opacity: etiketOpaklik,
				}}
			>
				{etiket}
			</div>
		</div>
	);

// ---------------------------------------------------------------- ilk bolum: yaris
const Yaris: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	const d = ekranDonusumu(kamera, ODAK);
	const ekranX = (ll: [number, number]) => d(...lonLatDunya(...ll))[0];
	const nabiz = vurusNabzi(t);
	// kirilmada kuleler cokup asagi kayar
	const cokus = il(t, T.kirilma - 0.05, 0.55, Easing.in(Easing.cubic));
	if (cokus >= 1) return null;
	const kayma = cokus * 1300;
	const yuk = (yuzde: number, u: number) => yuzde * YUZDE_PIKSEL * u;
	// Roma: ilk vurusta tam, sayi tirmanir
	const romaU = 0.75 + 0.25 * il(t, T.romaSayac, 1.0, Easing.out(Easing.cubic));
	const baburU = il(t, T.baburIner + 0.05, 1.0, Easing.out(Easing.cubic));
	const qingU = il(t, T.qingBasla + 0.2, T.qingZirve - T.qingBasla - 0.2, Easing.bezier(0.3, 0.1, 0.4, 1));
	const romaH = yuk(PAY.roma.deger, romaU);
	const baburH = yuk(PAY.babur.deger, baburU);
	const qingH = yuk(PAY.qing.deger, qingU);
	const xR = ekranX(LL_ROMA);
	const xB = ekranX(LL_BABUR);
	const xQ = ekranX(LL_QING);
	const taban = TABAN + kayma;
	const ez = (tohum: number) => vurusEzilme(t) + 0.012 * Math.sin(t * 4.2 + tohum);
	const gozBati = t >= T.parilti ? 1 : 0;
	const romaR = ruhAl(t, [
		[0, {ifade: 'kisik', bakis: [0.3, -0.2]}],
		[T.baburIner, {ifade: 'iri', bakis: [1, -0.2]}],
		[T.ayni, {ifade: 'kisik', bakis: [1, 0]}],
		[T.qingBasla + 1.2, {ifade: 'iri', bakis: [1, -0.6], ter: 0.8}],
		[T.parilti, {ifade: 'iri', bakis: [-1, -0.2], ter: 0.8}],
	]);
	const baburR = ruhAl(t, [
		[0, {ifade: 'kisik', bakis: [-0.8, -0.1]}],
		[T.ayni + 0.27, {ifade: 'kisik', bakis: [-1, 0]}],
		[T.qingBasla + 1.4, {ifade: 'iri', bakis: [1, -0.8], ter: 0.9}],
		[T.parilti, {ifade: 'iri', bakis: [-1, -0.2], ter: 0.9}],
	]);
	const qingR = ruhAl(t, [
		[0, {ifade: 'normal', bakis: [-0.6, 0.3]}],
		[T.qingZirve, {ifade: 'kisik', bakis: [-0.8, 0.5]}],
		[T.parilti, {ifade: 'iri', bakis: [-1, -0.1]}],
	]);
	const bI = inis(t, T.baburIner);
	const sayi = (hedef: number, u: number, isaret = '') => `${isaret}${Math.round(hedef * u)}%`;
	const romaYazi = romaU >= 0.999 ? PAY.roma.yazi : sayi(24, romaU);
	const baburYazi = baburU >= 0.999 ? PAY.babur.yazi : sayi(24, baburU);
	const qingYazi = qingU >= 0.999 ? PAY.qing.yazi : sayi(32.9, qingU);
	const vurgu = (an: number) => (t >= an && t < an + 0.6 ? Math.exp(-(t - an) * 5) : 0);
	const capR = 172;
	const capB = 172;
	const capQ = 196;
	return (
		<AbsoluteFill style={{opacity: 1 - il(t, T.kirilma + 0.3, 0.3)}}>
			<Kule x={xR} yukseklik={romaH} t={t} kimlik="kR" nabiz={nabiz} taban={taban} />
			{t >= T.baburIner - 0.05 ? <Kule x={xB} yukseklik={baburH} t={t} kimlik="kB" nabiz={nabiz} taban={taban} /> : null}
			{t >= T.qingBasla ? <Kule x={xQ} yukseklik={qingH} t={t} kimlik="kQ" nabiz={nabiz} taban={taban} /> : null}
			{/* toplar kulelerin tepesinde */}
			<Top tur="roma" x={xR} y={taban - romaH + 4} cap={capR} ifade={romaR.ifade} bakis={t >= T.kirilma - 0.6 ? [-1, -0.2] : romaR.bakis} ter={romaR.ter} kirpma={kirp(t, 0)} ezilme={ez(0)} kimlik="tR" />
			{bI.gorunur ? (
				<Top tur="babur" x={xB} y={taban - baburH + 4 + bI.dy} cap={capB} ifade={baburR.ifade} bakis={baburR.bakis} ter={baburR.ter} kirpma={kirp(t, 1)} ezilme={bI.ez + ez(1)} kimlik="tB" />
			) : null}
			{t >= T.qingBasla - 0.3 ? (
				<Top
					tur="qing"
					x={xQ}
					y={taban - qingH + 4 + inis(t, T.qingBasla + 0.05).dy}
					cap={capQ}
					ifade={qingR.ifade}
					bakis={qingR.bakis}
					kirpma={kirp(t, 2)}
					ezilme={inis(t, T.qingBasla + 0.05).ez + ez(2)}
					kimlik="tQ"
				/>
			) : null}
			{/* yuzde etiketleri */}
			<Yuzde x={Math.max(xR, 168)} y={taban - romaH - capR - 20} yazi={romaYazi} etiket={PAY.roma.etiket} opaklik={1} vurgu={vurgu(T.romaSayac + 1.0)} />
			{t >= T.baburIner ? <Yuzde x={xB - 42} y={taban - baburH - capB - 20} yazi={baburYazi} etiket={PAY.babur.etiket} opaklik={il(t, T.baburIner, 0.2)} vurgu={vurgu(T.baburIner + 1.05)} /> : null}
			{t >= T.qingBasla + 0.2 ? (
				<Yuzde
					x={Math.min(xQ + 24, 905)}
					y={taban - qingH - capQ - 20}
					yazi={qingYazi}
					etiket={PAY.qing.etiket}
					etiketOpaklik={il(t, T.qingZirve - 0.3, 0.3)}
					opaklik={il(t, T.qingBasla + 0.2, 0.2)}
					olcek={1 + 0.18 * vurgu(T.qingZirve)}
					vurgu={vurgu(T.qingZirve)}
				/>
			) : null}
			{/* balonlar */}
			<Balon x={xR + 30} y={taban - romaH - capR - 170} genislik={330} kuyruk={0.2} ilerleme={il(t, T.romaBalon, 0.3) * (1 - il(t, T.baburIner - 0.4, 0.3))}>
				Richest ever?
				<br />
				<span style={{color: RENK.roma}}>Obviously me.</span>
			</Balon>
			<Balon x={xR + 30} y={taban - romaH - capR - 170} genislik={250} kuyruk={0.2} boyut={58} ilerleme={il(t, T.ayni, 0.25) * (1 - il(t, T.qingBasla - 0.2, 0.3))}>
				SAME?!
			</Balon>
			<Balon x={xQ - 30} y={taban - qingH - capQ - 186} genislik={420} kuyruk={0.75} ilerleme={il(t, T.qingBalon, 0.3) * (1 - il(t, T.parilti, 0.3))}>
				Anyone richer?
			</Balon>
			{/* "bir de bunu gorun": batidan gelen isik, herkes sola bakar */}
			{gozBati ? (
				<div
					style={{
						position: 'absolute',
						left: -520,
						top: 560,
						width: 760,
						height: 760,
						borderRadius: '50%',
						background: 'radial-gradient(circle, rgba(255,244,190,0.95) 0%, rgba(241,211,110,0.55) 30%, rgba(241,211,110,0) 70%)',
						opacity: il(t, T.parilti, 1.2) * (0.5 + 0.2 * Math.sin(t * 9)),
						mixBlendMode: 'screen',
					}}
				/>
			) : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- ikinci bolum: Mali
// Mali'den Kahire'ye kervan yolu (yaklasik; ara duraklar adlandirilmaz): ikinci derece bezier, boylam-enlem
const YOL_KONTROL: [number, number] = [9, 30.5];
const yolNoktasi = (u: number): [number, number] => {
	const a = LL_MALI;
	const c = YOL_KONTROL;
	const e = LL_KAHIRE;
	const v = 1 - u;
	return [v * v * a[0] + 2 * v * u * c[0] + u * u * e[0], v * v * a[1] + 2 * v * u * c[1] + u * u * e[1]];
};
const kervanIlerleme = (t: number) => il(t, T.kervan, T.kahire - T.kervan, Easing.bezier(0.4, 0, 0.3, 1));

// deve silueti (kervan): 100x80 kutuda, sirtinda altin yuk
const Deve: React.FC<{x: number; y: number; s: number; yon: number; adim: number}> = ({x, y, s, yon, adim}) => {
	const bacak = Math.sin(adim) * 6;
	return (
		<g transform={`translate(${x} ${y}) scale(${yon * s} ${s}) translate(-50 -70)`}>
			<path
				d={`M12,46 C10,36 18,28 30,28 C36,14 50,12 56,24 C60,30 64,30 68,26 C72,14 78,6 86,6 C92,6 96,10 98,14 L94,17 C91,15 88,15 86,17 C84,26 82,36 78,42 C76,46 74,50 72,54 L${74 + bacak},70 L${69 + bacak},70 L66,54 L42,54 L${38 - bacak},70 L${33 - bacak},70 L32,54 C24,54 18,52 14,48 L10,60 L8,58 Z`}
				fill="#3A2412"
				stroke="#FFF3C8"
				strokeWidth={2.5}
				strokeLinejoin="round"
			/>
			<rect x={34} y={20} width={22} height={14} rx={4} fill={ALTIN} stroke={KONTUR} strokeWidth={2} />
		</g>
	);
};

const Mali: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	if (t < T.kirilma) return null;
	const d = ekranDonusumu(kamera, ODAK);
	const ek = (ll: [number, number]) => d(...lonLatDunya(...ll));
	// kirilma boyunca Bati Afrika'da nabiz gibi atan altin isik (kamera oraya donerken bir sey parliyor)
	const [ix, iy] = ek(LL_MALI);
	const isik = il(t, T.kirilma + 0.25, 0.4) * (1 - il(t, T.maliIner + 0.1, 0.4));
	const isikR = 150 + 60 * Math.sin((t - T.kirilma) * 9);
	const u = kervanIlerleme(t);
	// yol: cizilmis kisim (altin iz) ve kalan kisim (kesik cizgi)
	const N = 60;
	const noktalar = Array.from({length: N + 1}, (_, i) => ek(yolNoktasi(i / N)));
	const yol = `M${noktalar.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')}`;
	let uzunluk = 0;
	for (let i = 1; i < noktalar.length; i++) uzunluk += Math.hypot(noktalar[i][0] - noktalar[i - 1][0], noktalar[i][1] - noktalar[i - 1][1]);
	const [kx, ky] = ek(LL_KAHIRE);
	const [mx, my] = ek(LL_MEKKE);
	const [tx, ty] = ek(yolNoktasi(u));
	const [tx2, ty2] = ek(yolNoktasi(Math.min(1, u + 0.01)));
	const yon = tx2 >= tx ? 1 : -1;
	const varis = il(t, T.kahire, 0.3);
	const yolGorunur = il(t, T.soru, 0.5);
	const nabiz = vurusNabzi(t);
	// Mali topu: inis, sonra kervanin onunde yuvarlanir
	const mI = inis(t, T.maliIner, 0.3);
	const [baslangicX, baslangicY] = ek(LL_MALI);
	const cap = 150;
	const topX = t < T.kervan ? baslangicX : tx;
	const topY = (t < T.kervan ? baslangicY : ty) + 22;
	const yuvarlanma = t >= T.kervan ? (u * uzunluk * 360) / (Math.PI * cap) : 0;
	const parasiz = il(t, T.bitti, 0.4);
	const maliR = ruhAl(t, [
		[0, {ifade: 'mutlu', bakis: [0.4, -0.3]}],
		[T.soru, {ifade: 'mutlu', bakis: [0.6, -0.4]}],
		[T.kervan, {ifade: 'normal', bakis: [1, -0.3]}],
		[T.kahire, {ifade: 'mutlu', bakis: [0, -0.4]}],
		[T.bitti, {ifade: 'iri', bakis: [0, 0.6], ter: 1}],
		[T.borcBalon, {ifade: 'normal', bakis: [1, 0.4], ter: 0.6}],
		[T.son, {ifade: 'kisik', bakis: [1, 0.3]}],
	]);
	// yol boyunca dusen paralar (kervan gectikce birakilir)
	const paralar = Array.from({length: 46}, (_, i) => {
		const pu = (i + random(`pu${i}`)) / 46;
		if (pu > u) return null;
		const [px, py] = ek(yolNoktasi(pu));
		const yas = Math.max(0, t - (T.kervan + (pu / Math.max(u, 0.001)) * (t - T.kervan)));
		const sac = (random(`ps${i}`) - 0.5) * 70;
		return <Para key={i} x={px + sac} y={py + (random(`py${i}`) - 0.5) * 40} r={9 + random(`pr${i}`) * 7} don={t * 3 + i} kimlik="paraG" opaklik={(1 - 0.5 * parasiz) * Math.min(1, 0.4 + yas)} />;
	});
	// Kahire'de altin patlamasi ve yagmuru
	const yagmur = t >= T.kahire
		? Array.from({length: 40}, (_, i) => {
				const an = T.kahire + random(`ya${i}`) * 2.2;
				const dt = t - an;
				if (dt < 0 || dt > 1.6) return null;
				const aci = random(`yac${i}`) * Math.PI * 2;
				const hiz = 160 + random(`yh${i}`) * 320;
				return <Para key={i} x={kx + Math.cos(aci) * hiz * dt} y={ky + Math.sin(aci) * hiz * dt * 0.6 + 380 * dt * dt} r={10 + random(`yr${i}`) * 9} don={dt * 9 + i} kimlik="paraG" opaklik={1 - dt / 1.6} />;
			})
		: null;
	const halka = varis > 0 ? 70 + 14 * Math.sin(t * 6) : 0;
	return (
		<AbsoluteFill>
			{isik > 0 ? (
				<div
					style={{
						position: 'absolute',
						left: ix - isikR * 2,
						top: iy - isikR * 2,
						width: isikR * 4,
						height: isikR * 4,
						borderRadius: '50%',
						background: 'radial-gradient(circle, rgba(255,250,210,1) 0%, rgba(241,211,110,0.75) 22%, rgba(241,211,110,0) 60%)',
						opacity: isik,
						mixBlendMode: 'screen',
					}}
				/>
			) : null}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<defs>
					<ParaTanimi kimlik="paraG" />
				</defs>
				{/* yol */}
				<path d={yol} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="14 14" opacity={0.75 * yolGorunur} />
				<path d={yol} fill="none" stroke={ALTIN} strokeWidth={30 + 10 * nabiz} strokeLinecap="round" strokeDasharray={`${uzunluk * u} ${uzunluk * 2}`} opacity={0.55} style={{filter: 'blur(10px)'}} />
				<path d={yol} fill="none" stroke="#FFF2B0" strokeWidth={11} strokeLinecap="round" strokeDasharray={`${uzunluk * u} ${uzunluk * 2}`} />
				{/* Kahire -> Mekke devami (soluk) */}
				{varis > 0 ? (
					<path d={`M${kx},${ky} Q${(kx + mx) / 2 + 40},${(ky + my) / 2 - 30} ${mx},${my}`} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="10 12" opacity={0.7 * varis} />
				) : null}
				{paralar}
				{/* Kahire halkasi */}
				{varis > 0 ? (
					<>
						<circle cx={kx} cy={ky} r={halka} fill="none" stroke={ALTIN} strokeWidth={18} opacity={0.45 * varis} style={{filter: 'blur(8px)'}} />
						<circle cx={kx} cy={ky} r={halka} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={varis} />
					</>
				) : null}
				{/* deve kervani (topun arkasinda) */}
				{t >= T.kervan && t < T.bitti
					? [0.05, 0.1, 0.15, 0.2].map((geri, i) => {
							const pu = Math.max(0, u - geri);
							const [cx, cy] = ek(yolNoktasi(pu));
							return <Deve key={i} x={cx} y={cy + 22} s={0.95} yon={yon} adim={t * 11 + i} />;
						})
					: null}
				{yagmur}
			</svg>
			{/* yer adlari */}
			{yolGorunur > 0 ? <YerAdi x={kx} y={ky - halka - 54} metin="CAIRO" opaklik={yolGorunur} /> : null}
			{varis > 0 ? <YerAdi x={mx} y={my + 30} metin="MECCA" opaklik={0.9 * varis} kucuk /> : null}
			{/* Mali topu */}
			{mI.gorunur ? (
				<Top
					tur="mali"
					x={topX}
					y={topY + mI.dy}
					cap={cap}
					ifade={maliR.ifade}
					bakis={maliR.bakis}
					ter={maliR.ter}
					kirpma={kirp(t, 3)}
					ezilme={mI.ez + vurusEzilme(t)}
					egim={t < T.kahire ? yuvarlanma * yon : 0}
					kimlik="tM"
				/>
			) : null}
			{mI.gorunur && t < T.kervan ? <YerAdi x={baslangicX} y={baslangicY + 40} metin="MALI EMPIRE" opaklik={il(t, T.maliIner + 0.2, 0.3)} /> : null}
		</AbsoluteFill>
	);
};

const YerAdi: React.FC<{x: number; y: number; metin: string; opaklik: number; kucuk?: boolean}> = ({x, y, metin, opaklik, kucuk}) =>
	opaklik <= 0 ? null : (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: 'translate(-50%, 0)',
				padding: kucuk ? '3px 12px' : '5px 16px',
				borderRadius: 24,
				background: 'rgba(12,14,22,0.75)',
				border: '2px solid rgba(255,255,255,0.9)',
				color: '#FFFFFF',
				fontFamily: yaziTipleri.etiket,
				fontWeight: 700,
				fontSize: kucuk ? 24 : 30,
				letterSpacing: 2,
				whiteSpace: 'nowrap',
				opacity: opaklik,
			}}
		>
			{metin}
		</div>
	);

// seyirci devler: kirilmadan sonra altta, Mali'ye bakar
const Seyirciler: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	if (t < T.kirilma + 0.2) return null;
	const giris = il(t, T.maliIner - 0.6, 0.5, Easing.out(Easing.back(1.6)));
	const d = ekranDonusumu(kamera, ODAK);
	const [mx] = d(...lonLatDunya(...(t < T.kervan ? LL_MALI : yolNoktasi(kervanIlerleme(t)))));
	const bak = (x: number): [number, number] => [Math.max(-1, Math.min(1, (mx - x) / 380)), -0.7];
	// borc isteyince devler altinlarini arkalarina saklar ve geri cekilir
	const geri = il(t, T.borcBalon + 0.6, 0.4);
	const ruh = (tohum: number): Ruh =>
		ruhAl(t, [
			[0, {ifade: 'iri', bakis: [-1, -0.7]}],
			[T.vurus, {ifade: 'iri', bakis: [-1, -0.7], ter: 1}],
			[T.bitti, {ifade: 'normal', bakis: [-1, -0.7]}],
			[T.borcBalon + 0.6, {ifade: 'kisik', bakis: [-1, -0.2]}],
			[T.son, {ifade: tohum === 1 ? 'kapali' : 'kisik', bakis: [-1, 0]}],
		]);
	const sok = (an: number) => (t >= an ? 50 * Math.exp(-(t - an) * 7) * Math.abs(Math.cos((t - an) * 14)) : 0);
	const liste: {tur: TopTuru; x: number; cap: number; tohum: number}[] = [
		{tur: 'roma', x: 600, cap: 210, tohum: 0},
		{tur: 'babur', x: 790, cap: 210, tohum: 1},
		{tur: 'qing', x: 985, cap: 240, tohum: 2},
	];
	return (
		<AbsoluteFill>
			{liste.map(({tur, x, cap, tohum}) => {
				const r = ruh(tohum);
				const xx = x + 160 * geri;
				return (
					<Top
						key={tur}
						tur={tur}
						x={xx}
						y={1700 + (1 - giris) * 500 - sok(T.vurus + tohum * 0.03)}
						cap={cap}
						ifade={r.ifade}
						bakis={r.ifade === 'kisik' || r.ifade === 'kapali' ? r.bakis : bak(xx)}
						ter={r.ter}
						kirpma={kirp(t, tohum + 5)}
						ezilme={vurusEzilme(t) + 0.012 * Math.sin(t * 4.2 + tohum)}
						kimlik={`s${tur}`}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- ust yazilar
const UstGolge: React.FC<{yukseklik: number; opaklik: number}> = ({yukseklik, opaklik}) =>
	opaklik <= 0 ? null : (
		<div style={{position: 'absolute', left: 0, top: 0, width: W, height: yukseklik, opacity: opaklik, background: 'linear-gradient(180deg, rgba(8,10,18,0.62) 0%, rgba(8,10,18,0.38) 55%, rgba(8,10,18,0) 100%)'}} />
	);

const Ust: React.FC<{t: number}> = ({t}) => {
	const kanca = 1 - il(t, T.kirilma, 0.25);
	const kirilma = il(t, T.kirilma, 0.2, Easing.out(Easing.back(2))) * (1 - il(t, T.maliIner - 0.1, 0.2));
	const sayac = il(t, T.maliIner + 0.1, 0.25) * (1 - il(t, T.kahire - 0.3, 0.3));
	const soru = il(t, T.soru, 0.2, Easing.out(Easing.back(2.4)));
	// sayac tasar: %100'den imkansiz %999'a firlar (payin %100'u gecemeyecegi acik bir saka; hicbir kare gercek bir pay
	// gibi okunmaz), sonra "???"
	const donen = Math.floor(t * 30);
	const tasma = il(t, T.maliIner + 0.1, T.soru - T.maliIner - 0.15, Easing.in(Easing.quad));
	const rastgele = `${Math.round(100 * Math.pow(9.99, tasma))}%`;
	return (
		<AbsoluteFill>
			<UstGolge yukseklik={560} opaklik={Math.max(kanca, sayac, kirilma)} />
			{kanca > 0 ? (
				<>
					<div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 84, lineHeight: 1, color: '#FFFFFF', textShadow: '0 5px 20px rgba(0,0,0,0.75)', opacity: kanca}}>
						RICHEST EMPIRE EVER?
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: ALTIN, textShadow: '0 3px 12px rgba(0,0,0,0.85)', opacity: kanca * (1 - il(t, T.qingBalon - 0.25, 0.2))}}>
						SHARE OF THE WORLD ECONOMY · ESTIMATES
					</div>
				</>
			) : null}
			{kirilma > 0 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', transform: `scale(${kirilma})`}}>
					<div style={{fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 70, color: '#FFFFFF', textShadow: '0 5px 20px rgba(0,0,0,0.8)'}}>AND THEN…</div>
					<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 150, lineHeight: 1, color: ALTIN, WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 8px 30px rgba(0,0,0,0.7)'}}>1324</div>
				</div>
			) : null}
			{sayac > 0 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', opacity: sayac}}>
					<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: 5, color: ALTIN, textShadow: '0 3px 12px rgba(0,0,0,0.85)'}}>MALI EMPIRE · 1324</div>
					<div
						style={{
							fontFamily: yaziTipleri.metin,
							fontWeight: 700,
							fontSize: 150,
							lineHeight: 1.05,
							fontVariantNumeric: 'tabular-nums',
							color: soru > 0 ? '#FFFFFF' : 'rgba(255,255,255,0.8)',
							WebkitTextStroke: `3px ${KONTUR}`,
							paintOrder: 'stroke fill',
							textShadow: `0 6px 24px rgba(0,0,0,0.7)${soru > 0 ? `, 0 0 ${30 * soru}px rgba(241,211,110,0.95)` : ''}`,
							transform: `scale(${soru > 0 ? 1 + 0.4 * (1 - soru) : 1}) rotate(${soru > 0 ? 0 : (random(`sr${donen}`) - 0.5) * 6}deg)`,
						}}
					>
						{soru > 0 ? '???' : rastgele}
					</div>
					{soru > 0 ? (
						<div style={{display: 'inline-block', marginTop: 4, padding: '6px 20px', borderRadius: 26, background: 'rgba(12,14,22,0.74)', fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 38, color: '#FFFFFF', opacity: il(t, T.soru + 0.25, 0.25)}}>
							Historians can’t even estimate it
						</div>
					) : null}
				</div>
			) : null}
		</AbsoluteFill>
	);
};

// Kahire bolumu: olgu yazilari ve altin fiyati grafigi
const Kahire: React.FC<{t: number}> = ({t}) => {
	if (t < T.kahire - 0.1) return null;
	const resmi = il(t, T.kahire + 0.1, 0.25) * (1 - il(t, T.vurus - 0.1, 0.2));
	const grafik = il(t, T.grafik, 0.35, Easing.out(Easing.back(1.4))) * (1 - il(t, T.bitti - 0.2, 0.3));
	const dusus = il(t, T.cokus, 0.18, Easing.in(Easing.quad));
	const buyuk = il(t, T.vurus, 0.22, Easing.out(Easing.back(2.2))) * (1 - il(t, T.bitti - 0.2, 0.3));
	const bitti = il(t, T.bitti, 0.25) * (1 - il(t, T.tuccar - 0.2, 0.25));
	const tuccar = il(t, T.tuccar, 0.25) * (1 - il(t, T.son - 0.15, 0.2));
	// grafik: x 0 = 1324 oncesi, 1 = 12 yil sonra; once 25'in ustunde duz, coküste 22'ye iner ve oyle kalir
	const gx = 150;
	const gy = 1010;
	const gw = 780;
	const gh = 380;
	const pY = (v: number) => gy + 120 + ((26 - v) / 5) * (gh - 170);
	const pX = (u: number) => gx + 70 + u * (gw - 130);
	const sonra = il(t, T.vurus, 1.4, Easing.out(Easing.cubic));
	const once = `M${pX(0)},${pY(25.6)} L${pX(0.28)},${pY(25.5)}`;
	const dikey = `L${pX(0.3)},${pY(karis(25.5, 22, dusus))}`;
	const duz = dusus >= 1 ? `L${pX(0.3 + 0.62 * sonra)},${pY(22)}` : '';
	return (
		<AbsoluteFill>
			<UstGolge yukseklik={520} opaklik={Math.max(resmi, buyuk, bitti, tuccar)} />
			{resmi > 0 ? <UstYazi ust={140} opaklik={resmi} buyukluk={64} satir={['Gold for every', 'official in Cairo']} /> : null}
			{buyuk > 0 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', transform: `scale(${buyuk})`}}>
					<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 96, lineHeight: 0.98, color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 6px 26px rgba(0,0,0,0.75)'}}>
						STILL CHEAP
						<br />
						<span style={{color: ALTIN}}>12 YEARS LATER</span>
					</div>
					<div style={{marginTop: 10, fontFamily: yaziTipleri.baslikItalik, fontSize: 34, color: '#FFFFFF', textShadow: '0 2px 10px rgba(0,0,0,0.9)'}}>according to al-Umari, c. 1337</div>
				</div>
			) : null}
			{bitti > 0 ? <UstYazi ust={150} opaklik={bitti} buyukluk={70} satir={['Then he ran out', 'of money…']} /> : null}
			{tuccar > 0 ? <UstYazi ust={130} opaklik={tuccar} buyukluk={56} satir={['True story: he borrowed', 'from Cairo’s merchants,', 'at a very high rate']} alt="al-Umari · Ibn Khaldun" /> : null}
			{grafik > 0 ? (
				<div style={{position: 'absolute', left: gx, top: gy, width: gw, height: gh, transform: `scale(${grafik})`, transformOrigin: '50% 0%', opacity: Math.min(1, grafik * 1.5)}}>
					<div style={{position: 'absolute', inset: 0, borderRadius: 30, background: '#FFFCF0', border: `6px solid ${ALTIN}`, boxShadow: `0 0 0 3px ${KONTUR}, 0 16px 40px rgba(0,0,0,0.4)`}} />
					<div style={{position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: 3, color: KONTUR}}>GOLD PRICE IN CAIRO</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: yaziTipleri.metin, fontWeight: 500, fontSize: 26, color: '#5A4B2A'}}>one mithqal of gold, in silver dirhams</div>
				</div>
			) : null}
			{grafik > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: Math.min(1, grafik * 1.5)}}>
					<g transform={`translate(${W / 2} ${gy}) scale(${grafik}) translate(${-W / 2} ${-gy})`}>
						{[26, 24, 22].map((v) => (
							<g key={v}>
								<line x1={pX(0)} x2={pX(1)} y1={pY(v)} y2={pY(v)} stroke="#D8CBA4" strokeWidth={2} strokeDasharray="6 8" />
								<text x={pX(0) - 16} y={pY(v) + 9} textAnchor="end" fontFamily={yaziTipleri.metin} fontWeight={700} fontSize={26} fill="#5A4B2A">
									{v}
								</text>
							</g>
						))}
						<path d={`${once} ${dikey} ${duz}`} fill="none" stroke={RENK.roma} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
						<circle cx={pX(0.28)} cy={pY(25.5)} r={9} fill={RENK.roma} />
						<text x={pX(0.1)} y={pY(25.5) - 22} textAnchor="middle" fontFamily={yaziTipleri.metin} fontWeight={700} fontSize={34} fill={KONTUR}>
							25+
						</text>
						{dusus > 0.6 ? (
							<text x={pX(0.62)} y={pY(22) - 22} textAnchor="middle" fontFamily={yaziTipleri.metin} fontWeight={700} fontSize={40} fill={RENK.roma} opacity={il(t, T.cokus + 0.1, 0.15)}>
								22
							</text>
						) : null}
						<text x={pX(0.29)} y={gy + gh - 26} textAnchor="middle" fontFamily={yaziTipleri.etiket} fontWeight={700} fontSize={26} fill="#5A4B2A">
							1324
						</text>
						<text x={pX(0.92)} y={gy + gh - 26} textAnchor="middle" fontFamily={yaziTipleri.etiket} fontWeight={700} fontSize={26} fill="#5A4B2A" opacity={sonra}>
							+12 YEARS
						</text>
					</g>
				</svg>
			) : null}
		</AbsoluteFill>
	);
};

const UstYazi: React.FC<{ust: number; opaklik: number; buyukluk: number; satir: string[]; alt?: string}> = ({ust, opaklik, buyukluk, satir, alt}) => (
	<div style={{position: 'absolute', left: 40, right: 40, top: ust, textAlign: 'center', opacity: opaklik, transform: `translateY(${(1 - opaklik) * 20}px)`}}>
		{satir.map((s, i) => (
			<div key={i} style={{fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: buyukluk, lineHeight: 1.1, color: '#FFFFFF', textShadow: '0 4px 16px rgba(0,0,0,0.8)'}}>
				{s}
			</div>
		))}
		{alt ? <div style={{marginTop: 10, fontFamily: yaziTipleri.baslikItalik, fontSize: 32, color: ALTIN, textShadow: '0 2px 10px rgba(0,0,0,0.9)'}}>{alt}</div> : null}
	</div>
);

// borc balonu (Mali topunun ustunde)
const BorcBalonu: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	const d = ekranDonusumu(kamera, ODAK);
	const [kx, ky] = d(...lonLatDunya(...LL_KAHIRE));
	const ilerleme = il(t, T.borcBalon, 0.3) * (1 - il(t, T.tuccar - 0.25, 0.2));
	return (
		<Balon x={kx - 10} y={ky - 150} genislik={460} kuyruk={0.4} boyut={50} ilerleme={ilerleme}>
			…can I borrow some?
		</Balon>
	);
};

// kapanis karti: kapaktaki yazi ("TOO RICH TO COUNT") ve alt satir
const Son: React.FC<{t: number}> = ({t}) => {
	const u = il(t, T.son, 0.3, Easing.out(Easing.back(1.8)));
	if (u <= 0) return null;
	return (
		<AbsoluteFill>
			<UstGolge yukseklik={640} opaklik={Math.min(1, u)} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', transform: `scale(${u})`}}>
				<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 138, lineHeight: 0.96, color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 8px 30px rgba(0,0,0,0.75)'}}>
					TOO RICH
					<br />
					<span style={{color: ALTIN}}>TO COUNT</span>
				</div>
				<div style={{marginTop: 16, fontFamily: yaziTipleri.baslikItalik, fontSize: 44, color: '#FFFFFF', textShadow: '0 2px 12px rgba(0,0,0,0.9)', opacity: il(t, T.son + 0.5, 0.3)}}>…until the trip home</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- efektler
const FLASLAR: [number, number][] = [
	[T.romaSayac, 0.28],
	[T.baburIner, 0.3],
	[T.qingZirve, 0.45],
	[T.maliIner, 0.6],
	[T.kahire, 0.3],
	[T.vurus, 0.5],
	[T.son, 0.25],
];
const Flas: React.FC<{t: number}> = ({t}) => {
	const o = FLASLAR.reduce((a, [an, g]) => a + (t >= an && t < an + 0.6 ? g * Math.exp(-(t - an) * 9) : 0), 0);
	return o > 0.004 ? <AbsoluteFill style={{background: '#FFFBEA', opacity: Math.min(0.7, o)}} /> : null;
};

// altin para patlamalari: kuleler tamamlaninca ve Mali iniste
const PATLAMALAR = (t: number, kamera: Kamera): {an: number; x: number; y: number; n: number}[] => {
	const d = ekranDonusumu(kamera, ODAK);
	const [mx, my] = d(...lonLatDunya(...LL_MALI));
	const [rx] = d(...lonLatDunya(...LL_ROMA));
	const [bx] = d(...lonLatDunya(...LL_BABUR));
	const [qx] = d(...lonLatDunya(...LL_QING));
	return [
		// ilk kare: Roma kulesinden fiskiran paralar (video hareketle acilir; Kural 13)
		{an: -0.45, x: rx, y: TABAN - PAY.roma.deger * YUZDE_PIKSEL * 0.75 - 160, n: 26},
		{an: T.romaSayac + 1.0, x: rx, y: TABAN - PAY.roma.deger * YUZDE_PIKSEL - 170, n: 18},
		{an: T.baburIner + 1.05, x: bx, y: TABAN - PAY.babur.deger * YUZDE_PIKSEL - 170, n: 18},
		{an: T.qingZirve, x: qx, y: TABAN - PAY.qing.deger * YUZDE_PIKSEL - 190, n: 30},
		{an: T.maliIner, x: mx, y: my, n: 40},
	].filter((p) => t >= p.an && t < p.an + 1.3);
};
const Patlama: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
		<defs>
			<ParaTanimi kimlik="paraP" />
		</defs>
		{PATLAMALAR(t, kamera).flatMap(({an, x, y, n}) => {
			const dt = t - an;
			return Array.from({length: n}, (_, i) => {
				const aci = -Math.PI / 2 + (random(`pa${an}${i}`) - 0.5) * Math.PI * 1.5;
				const hiz = 380 + random(`ph${an}${i}`) * 700;
				return <Para key={`${an}-${i}`} x={x + Math.cos(aci) * hiz * dt} y={y + Math.sin(aci) * hiz * dt + 900 * dt * dt} r={12 + random(`pr${an}${i}`) * 10} don={dt * 10 + i} kimlik="paraP" opaklik={1 - dt / 1.3} />;
			});
		})}
	</svg>
);

const Filigran: React.FC = () => (
	<div style={{position: 'absolute', left: 0, right: 0, top: 1846, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 24, letterSpacing: '0.42em', color: '#F2EAD6', opacity: 0.42, textShadow: '0 2px 8px rgba(0,0,0,0.8)'}}>
		YASAR NIGIZ
	</div>
);

export const EnZenginVideo: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const kamera = kameraAl(t);
	const [sx, sy] = sarsinti(t);
	const zum = 1.02 + 0.012 * vurusNabzi(t) + (t >= T.bosluk && t < T.vurus ? 0.03 * il(t, T.bosluk, T.vurus - T.bosluk) : 0);
	const sonus = 1 - il(t, SURE - 0.45, 0.45);
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<KuleTanimlari />
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zum})`, opacity: sonus}}>
				<AbsoluteFill style={enlemMaskesi(kamera, ODAK)}>
					<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={GORUNUM} />
					<Topraklar t={t} kamera={kamera} />
				</AbsoluteFill>
				<Mali t={t} kamera={kamera} />
				<Yaris t={t} kamera={kamera} />
				<Seyirciler t={t} kamera={kamera} />
				<BorcBalonu t={t} kamera={kamera} />
				<Patlama t={t} kamera={kamera} />
			</AbsoluteFill>
			<Ust t={t} />
			<Kahire t={t} />
			<Son t={t} />
			<Flas t={t} />
			<Filigran />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapak (Kural 17: ilk tasarlanan)
// Afrika haritasinda Mali'den Kahire'ye parlayan altin iz; onde para yigininin ustunde Mali topu ve "???"; sagda
// kulelerinin tepesindeki devler (ROMA ~24%, MUGHAL 24%, QING 33%) sasirmis bakar. Yazi: "TOO RICH TO COUNT" (Kural 15).
export const EnZenginKapak: React.FC = () => {
	const kamera = kam(12.5, 18.5, 19.5);
	const odak: [number, number] = [540, 930];
	const d = ekranDonusumu(kamera, odak);
	const ek = (ll: [number, number]) => d(...lonLatDunya(...ll));
	const N = 60;
	const noktalar = Array.from({length: N + 1}, (_, i) => ek(yolNoktasi(i / N)));
	const yol = `M${noktalar.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')}`;
	const [kx, ky] = ek(LL_KAHIRE);
	const yigin = Array.from({length: 70}, (_, i) => {
		const a = random(`ky${i}`) * Math.PI;
		const r = Math.sqrt(random(`kr${i}`));
		return {x: 330 + Math.cos(a) * 250 * r, y: 1770 - Math.sin(a) * 150 * r, r: 22 + random(`kb${i}`) * 10, don: random(`kd${i}`) * 6};
	}).sort((p, q) => p.y - q.y);
	const yolParalari = Array.from({length: 22}, (_, i) => {
		const [px, py] = ek(yolNoktasi(0.08 + (i / 22) * 0.86));
		return {x: px + (random(`yx${i}`) - 0.5) * 60, y: py + (random(`yy${i}`) - 0.5) * 40, r: 10 + random(`yr${i}`) * 7, don: i * 1.3};
	});
	const kapakKule = (x: number, yuzde: number, kimlik: string) => <Kule x={x} yukseklik={yuzde * 14} t={0.3} kimlik={kimlik} nabiz={0.6} taban={1940} />;
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<KuleTanimlari />
			<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={odak} gorunum={{...GORUNUM, parlaklik: 1.25, doygunluk: 1.36}} />
			<AbsoluteFill>
				<BayrakDolgu bolge={MALI} bayrak={DOLGU.mali} donustur={d} olcek={kamera.olcek} opaklik={0.96} gorunum={{...DOLGU_GORUNUM, kenarParlama: {...NEON, kalinlik: 12, opaklik: 1}}} kumas={{guc: 0.12, faz: 0.3, dalgaBoyu: 14}} />
			</AbsoluteFill>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<defs>
					<ParaTanimi kimlik="paraK" />
				</defs>
				<path d={yol} fill="none" stroke={ALTIN} strokeWidth={64} strokeLinecap="round" opacity={0.65} style={{filter: 'blur(16px)'}} />
				<path d={yol} fill="none" stroke="#FFF2B0" strokeWidth={18} strokeLinecap="round" />
				{yolParalari.map((p, i) => (
					<Para key={i} {...p} kimlik="paraK" />
				))}
				<circle cx={kx} cy={ky} r={78} fill="none" stroke={ALTIN} strokeWidth={22} opacity={0.5} style={{filter: 'blur(9px)'}} />
				<circle cx={kx} cy={ky} r={78} fill="none" stroke="#FFFFFF" strokeWidth={7} />
			</svg>
			<YerAdi x={kx} y={ky - 140} metin="CAIRO · 1324" opaklik={1} />
			<YerAdi x={ek(LL_MALI)[0] - 20} y={ek(LL_MALI)[1] + 56} metin="MALI EMPIRE" opaklik={1} />
			{/* yazinin arkasinda yerel golge */}
			<UstGolge yukseklik={620} opaklik={1} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 118, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 44, letterSpacing: 7, color: ALTIN, textShadow: '0 3px 12px rgba(0,0,0,0.85)'}}>
				RICHEST EMPIRE EVER?
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 178, textAlign: 'center', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 168, lineHeight: 0.94, color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 8px 34px rgba(0,0,0,0.85)'}}>
				TOO RICH
				<br />
				<span style={{color: ALTIN}}>TO COUNT</span>
			</div>
			{/* sagda devler kulelerinde */}
			{kapakKule(780, 24, 'kkR')}
			{kapakKule(1000, 33, 'kkQ')}
			<Top tur="roma" x={780} y={1940 - 24 * 14 + 4} cap={190} ifade="iri" bakis={[-1, -0.3]} ter={1} kimlik="kpR" />
			<Top tur="qing" x={1000} y={1940 - 33 * 14 + 4} cap={210} ifade="iri" bakis={[-1, -0.2]} ter={1} kimlik="kpQ" />
			<div style={{position: 'absolute', left: 780, top: 1940 - 24 * 14 - 190 - 8, transform: 'translate(-50%, -100%)', fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 64, color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill'}}>~24%</div>
			<div style={{position: 'absolute', left: 990, top: 1940 - 33 * 14 - 210 - 8, transform: 'translate(-50%, -100%)', fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 64, color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill'}}>33%</div>
			{/* onde para yigini ve Mali topu */}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<defs>
					<ParaTanimi kimlik="paraY" />
				</defs>
				<ellipse cx={330} cy={1790} rx={300} ry={60} fill={ALTIN} opacity={0.5} style={{filter: 'blur(20px)'}} />
				{yigin.map((p, i) => (
					<Para key={i} x={p.x} y={p.y} r={p.r} don={p.don} kimlik="paraY" />
				))}
			</svg>
			<Top tur="mali" x={330} y={1660} cap={420} ifade="mutlu" bakis={[0.3, -0.3]} kimlik="kpM" />
			<div style={{position: 'absolute', left: 360, top: 1262, transform: 'translate(-50%, -100%) rotate(-6deg)', fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 112, color: ALTIN, WebkitTextStroke: `4px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 30px rgba(241,211,110,0.9)'}}>???</div>
			<Filigran />
		</AbsoluteFill>
	);
};

export const EnZenginKompozisyonlari: React.FC = () => (
	<>
		<Composition id="EnZenginImparatorluk" component={EnZenginVideo} durationInFrames={Math.round(SURE * FPS)} fps={FPS} width={W} height={H} />
		<Still id="EnZenginKapak" component={EnZenginKapak} width={W} height={H} />
	</>
);
