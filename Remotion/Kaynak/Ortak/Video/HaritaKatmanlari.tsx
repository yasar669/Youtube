// Ortak harita ek katmanlari (Kural 9): UyduHarita kamerasiyla hizali cizgi, sinir ve isaret katmanlari.
// Koordinatlar Web Mercator dunya birimidir (Araclar/TarihiSinirlar.py ve Araclar/HaritaEkleri.py ciktilari).
// Gorunum (renk, kalinlik, parilti, cizim ilerlemesi) disaridan verilir; her videoda farkli bir dille kullanilabilir.
import React from 'react';
import {AbsoluteFill} from 'remotion';

type Donustur = (x: number, y: number) => [number, number];

export const cizgiYolu = (noktalar: number[][], donustur: Donustur, kapali = false) =>
	noktalar.length === 0
		? ''
		: 'M' + noktalar.map((q) => donustur(q[0], q[1]).map((v) => v.toFixed(1)).join(',')).join('L') + (kapali ? 'Z' : '');

// Ekran uzayinda bir cizginin uzunlugu (cizim ilerlemesi icin)
export const cizgiUzunlugu = (noktalar: number[][], donustur: Donustur) => {
	let u = 0;
	for (let i = 1; i < noktalar.length; i++) {
		const [ax, ay] = donustur(noktalar[i - 1][0], noktalar[i - 1][1]);
		const [bx, by] = donustur(noktalar[i][0], noktalar[i][1]);
		u += Math.hypot(bx - ax, by - ay);
	}
	return u;
};

export type CizgiGorunumu = {
	renk: string;
	kalinlik: number;
	opaklik?: number;
	parilti?: {renk: string; bulaniklik: number; kalinlik: number} | null;
	kesikli?: number[]; // ornegin [10, 8]
};

// Bir veya daha cok cizgi; ilerleme 0-1 her cizgiyi bastan sona cizer (stroke-dasharray ile)
export const HaritaCizgisi: React.FC<{
	cizgiler: number[][][];
	donustur: Donustur;
	gorunum: CizgiGorunumu;
	ilerleme?: number;
	kapali?: boolean;
}> = ({cizgiler, donustur, gorunum, ilerleme = 1, kapali = false}) => {
	if (ilerleme <= 0 || (gorunum.opaklik ?? 1) <= 0) return null;
	const yollar = cizgiler.map((c) => ({d: cizgiYolu(c, donustur, kapali), u: ilerleme < 1 ? cizgiUzunlugu(c, donustur) : 0}));
	const cizim = (renk: string, kalinlik: number, ek?: React.SVGProps<SVGPathElement>) =>
		yollar.map((y, i) => (
			<path
				key={i}
				d={y.d}
				fill="none"
				stroke={renk}
				strokeWidth={kalinlik}
				strokeLinejoin="round"
				strokeLinecap="round"
				strokeDasharray={ilerleme < 1 ? `${y.u * ilerleme} ${y.u + 10}` : gorunum.kesikli?.join(' ')}
				{...ek}
			/>
		));
	return (
		<AbsoluteFill style={{opacity: gorunum.opaklik ?? 1}}>
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{gorunum.parilti ? <g style={{filter: `blur(${gorunum.parilti.bulaniklik}px)`}}>{cizim(gorunum.parilti.renk, gorunum.parilti.kalinlik)}</g> : null}
				{cizim(gorunum.renk, gorunum.kalinlik)}
			</svg>
		</AbsoluteFill>
	);
};

// Bolge sinirlarini (TarihiSinirlar poligonlari) tek katmanda cizer; opaklik bolge bazinda verilebilir
export const BolgeSinirlari: React.FC<{
	bolgeler: {p: number[][][][]; opaklik?: number}[];
	donustur: Donustur;
	gorunum: CizgiGorunumu;
}> = ({bolgeler, donustur, gorunum}) => {
	const yol = (b: {p: number[][][][]}) =>
		b.p
			.flatMap((poligon) => poligon)
			.map((halka) => cizgiYolu(halka, donustur, true))
			.join('');
	const gruplar = bolgeler.filter((b) => (b.opaklik ?? 1) > 0);
	if (gruplar.length === 0) return null;
	return (
		<AbsoluteFill style={{opacity: gorunum.opaklik ?? 1}}>
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{gorunum.parilti ? (
					<g style={{filter: `blur(${gorunum.parilti.bulaniklik}px)`}}>
						{gruplar.map((b, i) => (
							<path key={i} d={yol(b)} fill="none" stroke={gorunum.parilti!.renk} strokeWidth={gorunum.parilti!.kalinlik} strokeOpacity={b.opaklik ?? 1} strokeLinejoin="round" />
						))}
					</g>
				) : null}
				{gruplar.map((b, i) => (
					<path key={i} d={yol(b)} fill="none" stroke={gorunum.renk} strokeWidth={gorunum.kalinlik} strokeOpacity={b.opaklik ?? 1} strokeLinejoin="round" />
				))}
			</svg>
		</AbsoluteFill>
	);
};

// Konum isareti: nabiz atan nokta ve etiket
export const HaritaIsareti: React.FC<{
	x: number; // ekran pikseli
	y: number;
	etiket?: string;
	altEtiket?: string;
	gorunurluk: number; // 0-1
	nabiz?: number; // 0-1 dongu evresi
	renk: string;
	yaziRengi: string;
	yaziTipi: string;
	etiketTipi?: string;
	boyut?: number;
	etiketYonu?: 'sag' | 'sol' | 'ust' | 'alt';
}> = ({x, y, etiket, altEtiket, gorunurluk, nabiz = 0, renk, yaziRengi, yaziTipi, etiketTipi, boyut = 30, etiketYonu = 'sag'}) => {
	if (gorunurluk <= 0) return null;
	const r = 7 * gorunurluk;
	const halka = 7 + 26 * nabiz;
	const yon = {
		sag: {left: x + 18, top: y - boyut * 0.62},
		sol: {right: undefined as number | undefined, left: x - 18, top: y - boyut * 0.62, transform: 'translateX(-100%)', textAlign: 'right' as const},
		ust: {left: x, top: y - boyut * 2.1, transform: 'translateX(-50%)', textAlign: 'center' as const},
		alt: {left: x, top: y + 16, transform: 'translateX(-50%)', textAlign: 'center' as const},
	}[etiketYonu];
	return (
		<AbsoluteFill style={{opacity: gorunurluk}}>
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<circle cx={x} cy={y} r={halka} fill="none" stroke={renk} strokeWidth={2} opacity={1 - nabiz} />
				<circle cx={x} cy={y} r={r} fill={renk} stroke="rgba(0,0,0,0.6)" strokeWidth={1.5} />
			</svg>
			{etiket ? (
				<div style={{position: 'absolute', ...yon, whiteSpace: 'nowrap', textShadow: '0 2px 10px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,0.9)'}}>
					<div style={{fontFamily: yaziTipi, fontSize: boyut, color: yaziRengi, lineHeight: 1.1}}>{etiket}</div>
					{altEtiket ? <div style={{fontFamily: etiketTipi ?? yaziTipi, fontSize: boyut * 0.62, color: yaziRengi, opacity: 0.8, letterSpacing: 2}}>{altEtiket}</div> : null}
				</div>
			) : null}
		</AbsoluteFill>
	);
};

// Ekran uzayindaki bir kirik cizgiyi Catmull-Rom egrisiyle yumusatir (her parca `adim` noktaya bolunur)
export const yumusatEgri = (p: [number, number][], adim = 16): [number, number][] => {
	if (p.length < 3) return p;
	const s: [number, number][] = [];
	for (let i = 0; i < p.length - 1; i++) {
		const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
		for (let k = 0; k < adim; k++) {
			const t = k / adim, t2 = t * t, t3 = t2 * t;
			s.push([
				0.5 * (2 * b[0] + (-a[0] + c[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (-a[0] + 3 * b[0] - 3 * c[0] + d[0]) * t3),
				0.5 * (2 * b[1] + (-a[1] + c[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (-a[1] + 3 * b[1] - 3 * c[1] + d[1]) * t3),
			]);
		}
	}
	s.push(p[p.length - 1]);
	return s;
};

// Kirik cizgiyi bastan itibaren `oran` (0-1) uzunlugunda keser
export const egriKes = (p: [number, number][], oran: number): [number, number][] => {
	const u: number[] = [0];
	for (let i = 1; i < p.length; i++) u.push(u[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
	const hedef = u[u.length - 1] * Math.max(0, Math.min(1, oran));
	const s: [number, number][] = [p[0]];
	for (let i = 1; i < p.length; i++) {
		if (u[i] >= hedef) {
			const t = (hedef - u[i - 1]) / Math.max(1e-6, u[i] - u[i - 1]);
			s.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]);
			return s;
		}
		s.push(p[i]);
	}
	return s;
};

export type OkGorunumu = {
	renk: string;
	kalinlik: number; // govde kalinligi (piksel)
	basBoyu?: number; // ok basinin boyu (piksel)
	basGenisligi?: number;
	opaklik?: number;
	kontur?: string; // govde ve basin cevresinde ince koyu kontur (uydu uzerinde okunurluk)
	konturKalinlik?: number;
	parilti?: {renk: string; bulaniklik: number; kalinlik: number} | null;
	kesikli?: number[];
};

// Hareket oku (Kural 9 ortak bileseni): dunya biriminde nokta dizisi yumusatilip ekrana cizilir; ilerleme 0-1 oku
// kuyruktan uca dogru cizer ve ok basi cizilen ucta ilerler. Renk, kalinlik, kesiklilik ve parilti disaridan verilir.
export const HaritaOku: React.FC<{
	noktalar: number[][];
	donustur: Donustur;
	gorunum: OkGorunumu;
	ilerleme?: number;
	yumusak?: boolean;
}> = ({noktalar, donustur, gorunum: g, ilerleme = 1, yumusak = true}) => {
	if (ilerleme <= 0.001 || (g.opaklik ?? 1) <= 0 || noktalar.length < 2) return null;
	const ekran = noktalar.map((q) => donustur(q[0], q[1]));
	const egri = egriKes(yumusak ? yumusatEgri(ekran) : ekran, ilerleme);
	if (egri.length < 2) return null;
	const basBoyu = g.basBoyu ?? g.kalinlik * 3.2;
	const basGen = g.basGenisligi ?? g.kalinlik * 3.4;
	const uc = egri[egri.length - 1];
	// yon: uctan basBoyu kadar geride kalan noktaya gore
	let geri = egri[0];
	for (let i = egri.length - 2; i >= 0; i--) {
		if (Math.hypot(uc[0] - egri[i][0], uc[1] - egri[i][1]) >= basBoyu * 0.8) {
			geri = egri[i];
			break;
		}
	}
	const yx = uc[0] - geri[0], yy = uc[1] - geri[1];
	const yu = Math.max(1e-6, Math.hypot(yx, yy));
	const ux = yx / yu, uy = yy / yu;
	const kok: [number, number] = [uc[0] - ux * basBoyu, uc[1] - uy * basBoyu];
	const govde = egriKes(egri, Math.max(0, 1 - (basBoyu * 0.7) / Math.max(1, egri.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - egri[i - 1][0], q[1] - egri[i - 1][1]) : 0), 0))));
	const d = 'M' + govde.map((q) => q.map((v) => v.toFixed(1)).join(',')).join('L');
	const bas = `M${uc[0].toFixed(1)},${uc[1].toFixed(1)}L${(kok[0] - uy * basGen * 0.5).toFixed(1)},${(kok[1] + ux * basGen * 0.5).toFixed(1)}L${(kok[0] + uy * basGen * 0.5).toFixed(1)},${(kok[1] - ux * basGen * 0.5).toFixed(1)}Z`;
	const ciz = (renk: string, ek: number) => (
		<>
			<path d={d} fill="none" stroke={renk} strokeWidth={g.kalinlik + ek} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={g.kesikli?.join(' ')} />
			<path d={bas} fill={renk} stroke={renk} strokeWidth={ek} strokeLinejoin="round" />
		</>
	);
	return (
		<AbsoluteFill style={{opacity: g.opaklik ?? 1}}>
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{g.parilti ? <g style={{filter: `blur(${g.parilti.bulaniklik}px)`}}>{ciz(g.parilti.renk, g.parilti.kalinlik)}</g> : null}
				{g.kontur ? ciz(g.kontur, (g.konturKalinlik ?? 2) * 2) : null}
				{ciz(g.renk, 0)}
			</svg>
		</AbsoluteFill>
	);
};
