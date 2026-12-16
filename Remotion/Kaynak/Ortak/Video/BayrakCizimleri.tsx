// Kanalin kendi cizdigi tarihi amblemler (Kural 9 ortak altyapi). Resmi bir bayragi olmayan devletler icin countryball ve
// harita dolgularinda kullanilir; tarihi bir bayrak iddiasi tasimaz:
//   RomaAmblemi : altin defne celengi icinde SPQR ve aquila (Roma lejyon sancaklarinin bilinen motifleri)
//   MogolAmblemi: alev, gunes ve hilal (Mogolistan'da 2006'daki 800. yil kutlamalarinda kullanilan modern tasarimlarin
//                 motifi; FOTW "mn-early"). Mogol Imparatorlugu'nun ulusal bayragi yoktu.
// Bilesenler satir ici SVG'dir (top icinde keskin cizilir); harita dolgusu icin ayni cizim Still olarak PNG'ye alinir
// (Public/Ortak/Bayrak/RomaAmblemi.png, MogolAmblemi.png; npx remotion still CizimRomaAmblemi ...).
import React from 'react';
import {AbsoluteFill, Still} from 'remotion';
import {yaziTipleri} from './Kimlik';

// Altin: sari-altin tonlar (Kural 12: turuncuya kaymaz)
const ALTIN_DURAKLARI = [
	[0, '#FFF6C8'],
	[0.3, '#F6D66A'],
	[0.62, '#D9AE34'],
	[1, '#9C7518'],
] as const;

const AltinGradyan: React.FC<{id: string; aci?: 'dikey' | 'capraz'}> = ({id, aci = 'dikey'}) => (
	<linearGradient id={id} x1="0" y1="0" x2={aci === 'capraz' ? '1' : '0'} y2="1">
		{ALTIN_DURAKLARI.map(([o, r]) => (
			<stop key={o} offset={o} stopColor={r} />
		))}
	</linearGradient>
);

type AmblemAyar = {boyut: number; kimlik?: string; cizgi?: string};

// Defne celengi yapragi: taban noktasindan yon dogrultusunda uzanan badem bicimi
const yaprak = (x: number, y: number, aciDerece: number, uzunluk: number, genislik: number) => {
	const a = (aciDerece * Math.PI) / 180;
	const ux = Math.cos(a);
	const uy = Math.sin(a);
	const nx = -uy;
	const ny = ux;
	const p = (s: number, n: number) => `${(x + ux * s + nx * n).toFixed(1)},${(y + uy * s + ny * n).toFixed(1)}`;
	return `M${p(0, 0)} C${p(uzunluk * 0.25, genislik)} ${p(uzunluk * 0.7, genislik * 0.95)} ${p(uzunluk, 0)} C${p(uzunluk * 0.7, -genislik * 0.95)} ${p(uzunluk * 0.25, -genislik)} ${p(0, 0)}Z`;
};

const Celenk: React.FC<{cx: number; cy: number; R: number; dolgu: string; cizgi: string}> = ({cx, cy, R, dolgu, cizgi}) => {
	const yapraklar: React.ReactNode[] = [];
	const meyveler: React.ReactNode[] = [];
	// iki dal: sol dal 100 -> 255 derece, sag dal 80 -> -75 derece (SVG'de y asagi; 90 alt, 270 ust)
	for (const yon of [-1, 1]) {
		const bas = yon < 0 ? 100 : 80;
		const bitis = yon < 0 ? 255 : -75;
		const adim = 12.5;
		const n = Math.round(Math.abs(bitis - bas) / adim);
		for (let i = 0; i <= n; i++) {
			const th = bas + ((bitis - bas) * i) / n;
			const r = (th * Math.PI) / 180;
			const px = cx + R * Math.cos(r);
			const py = cy + R * Math.sin(r);
			// dal ucuna dogru teget
			const tx = yon < 0 ? -Math.sin(r) : Math.sin(r);
			const ty = yon < 0 ? Math.cos(r) : -Math.cos(r);
			const teget = (Math.atan2(ty, tx) * 180) / Math.PI;
			const k = 1 - (i / n) * 0.32;
			const L = 118 * k;
			const G = 30 * k;
			const dis = yon < 0 ? teget - 38 : teget + 38;
			const ic = yon < 0 ? teget + 38 : teget - 38;
			yapraklar.push(<path key={`${yon}d${i}`} d={yaprak(px, py, dis, L, G)} />);
			if (i < n) yapraklar.push(<path key={`${yon}i${i}`} d={yaprak(px, py, ic, L * 0.92, G * 0.92)} />);
			if (i === n) yapraklar.push(<path key={`${yon}u`} d={yaprak(px, py, teget, L * 0.95, G * 0.9)} />);
			if (i % 2 === 1 && i < n - 1) {
				const a = ((dis + (yon < 0 ? -18 : 18)) * Math.PI) / 180;
				meyveler.push(<circle key={`${yon}m${i}`} cx={px + Math.cos(a) * 46 * k} cy={py + Math.sin(a) * 46 * k} r={13 * k} />);
			}
		}
	}
	const dal = (bas: number, bitis: number) => {
		const p = (th: number) => [cx + R * Math.cos((th * Math.PI) / 180), cy + R * Math.sin((th * Math.PI) / 180)];
		const [x0, y0] = p(bas);
		const [x1, y1] = p(bitis);
		const buyuk = Math.abs(bitis - bas) > 180 ? 1 : 0;
		const yon = bitis > bas ? 1 : 0;
		return `M${x0.toFixed(1)},${y0.toFixed(1)} A${R},${R} 0 ${buyuk} ${yon} ${x1.toFixed(1)},${y1.toFixed(1)}`;
	};
	return (
		<g>
			<path d={dal(100, 258)} fill="none" stroke={cizgi} strokeWidth={24} strokeLinecap="round" />
			<path d={dal(80, -78)} fill="none" stroke={cizgi} strokeWidth={24} strokeLinecap="round" />
			<path d={dal(100, 258)} fill="none" stroke={dolgu} strokeWidth={13} strokeLinecap="round" />
			<path d={dal(80, -78)} fill="none" stroke={dolgu} strokeWidth={13} strokeLinecap="round" />
			<g fill={dolgu} stroke={cizgi} strokeWidth={6} strokeLinejoin="round">
				{yapraklar}
				{meyveler}
			</g>
			{/* altta dallarin kesistigi kurdele dugumu */}
			<g fill={dolgu} stroke={cizgi} strokeWidth={6} strokeLinejoin="round">
				<path d={`M${cx - 70},${cy + R + 52} L${cx - 8},${cy + R - 6} L${cx + 8},${cy + R + 10} L${cx - 40},${cy + R + 70} Z`} />
				<path d={`M${cx + 70},${cy + R + 52} L${cx + 8},${cy + R - 6} L${cx - 8},${cy + R + 10} L${cx + 40},${cy + R + 70} Z`} />
				<ellipse cx={cx} cy={cy + R} rx={30} ry={24} />
			</g>
		</g>
	);
};

// Aquila: kanatlari yukari acik (V), basi saga donuk sade kartal (lejyon sancagi motifi)
const Kartal: React.FC<{cx: number; cy: number; s: number; dolgu: string; cizgi: string}> = ({cx, cy, s, dolgu, cizgi}) => {
	const kanat = (yon: number) => {
		const X = (v: number) => (cx + yon * v * s).toFixed(1);
		const Y = (v: number) => (cy + v * s).toFixed(1);
		// ust kenar omuzdan kanat ucuna, alt kenar tuy uclariyla geri doner
		const uc: [number, number] = [178, -150];
		const ic: [number, number] = [52, 38];
		let d = `M${X(26)},${Y(-22)} C${X(70)},${Y(-70)} ${X(120)},${Y(-120)} ${X(uc[0])},${Y(uc[1])}`;
		const n = 6;
		for (let i = 1; i <= n; i++) {
			const u0 = (i - 1) / n;
			const u1 = i / n;
			const px = uc[0] + (ic[0] - uc[0]) * u1;
			const py = uc[1] + (ic[1] - uc[1]) * u1;
			const qx = uc[0] + (ic[0] - uc[0]) * ((u0 + u1) / 2) + 34;
			const qy = uc[1] + (ic[1] - uc[1]) * ((u0 + u1) / 2) + 26;
			d += ` Q${X(qx)},${Y(qy)} ${X(px)},${Y(py)}`;
		}
		d += ` L${X(20)},${Y(30)} Z`;
		return d;
	};
	const tuyCizgileri = (yon: number) =>
		[0.22, 0.4, 0.58, 0.76].map((u) => {
			const x0 = 178 + (52 - 178) * u;
			const y0 = -150 + (38 + 150) * u;
			return `M${(cx + yon * x0 * s).toFixed(1)},${(cy + y0 * s).toFixed(1)} L${(cx + yon * (x0 - 58) * s).toFixed(1)},${(cy + (y0 - 46) * s).toFixed(1)}`;
		});
	return (
		<g fill={dolgu} stroke={cizgi} strokeWidth={5 * s} strokeLinejoin="round" strokeLinecap="round">
			<path d={kanat(-1)} />
			<path d={kanat(1)} />
			{[...tuyCizgileri(-1), ...tuyCizgileri(1)].map((d, i) => (
				<path key={i} d={d} fill="none" strokeWidth={4 * s} />
			))}
			{/* kuyruk */}
			<path d={`M${cx - 30 * s},${cy + 66 * s} L${cx - 48 * s},${cy + 124 * s} L${cx - 14 * s},${cy + 112 * s} L${cx},${cy + 132 * s} L${cx + 14 * s},${cy + 112 * s} L${cx + 48 * s},${cy + 124 * s} L${cx + 30 * s},${cy + 66 * s} Z`} />
			{/* govde */}
			<path d={`M${cx},${cy - 40 * s} C${cx + 52 * s},${cy - 30 * s} ${cx + 50 * s},${cy + 60 * s} ${cx},${cy + 92 * s} C${cx - 50 * s},${cy + 60 * s} ${cx - 52 * s},${cy - 30 * s} ${cx},${cy - 40 * s} Z`} />
			{/* boyun, bas ve kancali gaga (saga donuk) */}
			<path d={`M${cx - 16 * s},${cy - 30 * s} C${cx - 22 * s},${cy - 62 * s} ${cx - 4 * s},${cy - 92 * s} ${cx + 22 * s},${cy - 92 * s} C${cx + 44 * s},${cy - 92 * s} ${cx + 56 * s},${cy - 84 * s} ${cx + 74 * s},${cy - 76 * s} C${cx + 64 * s},${cy - 70 * s} ${cx + 62 * s},${cy - 58 * s} ${cx + 66 * s},${cy - 50 * s} C${cx + 50 * s},${cy - 54 * s} ${cx + 38 * s},${cy - 56 * s} ${cx + 26 * s},${cy - 52 * s} C${cx + 22 * s},${cy - 40 * s} ${cx + 18 * s},${cy - 32 * s} ${cx + 16 * s},${cy - 26 * s} Z`} />
			<circle cx={cx + 30 * s} cy={cy - 76 * s} r={6 * s} fill={cizgi} stroke="none" />
			{/* ayaklarin tuttugu yildirim demeti */}
			<path d={`M${cx - 72 * s},${cy + 96 * s} L${cx + 72 * s},${cy + 96 * s} L${cx + 62 * s},${cy + 110 * s} L${cx - 62 * s},${cy + 110 * s} Z`} />
		</g>
	);
};

export const RomaAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'roma', cizgi = '#4A0A0E'}) => {
	const g = `${kimlik}-altin`;
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} />
			</defs>
			<g style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.45))'}}>
				<Celenk cx={500} cy={515} R={405} dolgu={`url(#${g})`} cizgi={cizgi} />
				<Kartal cx={500} cy={268} s={0.88} dolgu={`url(#${g})`} cizgi={cizgi} />
				{/* SPQR ve ust/alt cubuklar */}
				<g fill={`url(#${g})`} stroke={cizgi} strokeWidth={6} strokeLinejoin="round">
					<path d="M258,402 L742,402 L756,412 L742,422 L258,422 L244,412 Z" />
					<path d="M258,690 L742,690 L756,700 L742,710 L258,710 L244,700 Z" />
				</g>
				<text
					x={500}
					y={655}
					textAnchor="middle"
					fontFamily={yaziTipleri.baslik}
					fontWeight={800}
					fontSize={238}
					letterSpacing={8}
					fill={`url(#${g})`}
					stroke={cizgi}
					strokeWidth={8}
					paintOrder="stroke"
				>
					SPQR
				</text>
			</g>
		</svg>
	);
};

export const MogolAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'mogol', cizgi = '#0B2A55'}) => {
	const g = `${kimlik}-altin`;
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} />
			</defs>
			<g fill={`url(#${g})`} stroke={cizgi} strokeWidth={10} strokeLinejoin="round" style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.4))'}}>
				{/* uc dilli alev */}
				<path d="M500,52 C536,112 584,166 562,246 C594,222 604,184 596,136 C648,186 672,262 636,322 C604,366 396,366 364,322 C328,262 352,186 404,136 C396,184 406,222 438,246 C416,166 464,112 500,52 Z" />
				{/* gunes */}
				<circle cx={500} cy={462} r={98} />
				{/* hilal (agzi yukari) */}
				<path d="M360,616.1 A150,150 0 1 0 640,616.1 A140,140 0 0 1 360,616.1 Z" />
			</g>
		</svg>
	);
};

// Babur: semse (gunes rozeti). Babur el yazmalarinin (Cihangir Albumu semseleri) bilinen motifi; zumrut yesil zemin icin.
// 32 isin (uzun/kisa), boncuklu halka ve ortada iki kareden sekiz kollu yildiz.
export const BaburAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'babur', cizgi = '#06331F'}) => {
	const g = `${kimlik}-altin`;
	const isinlar: string[] = [];
	for (let i = 0; i < 32; i++) {
		const a = (i / 32) * Math.PI * 2 - Math.PI / 2;
		const R = i % 2 === 0 ? 470 : 380;
		const yari = (Math.PI / 32) * (i % 2 === 0 ? 0.62 : 0.5);
		const p = (r: number, aa: number) => `${(500 + r * Math.cos(aa)).toFixed(1)},${(500 + r * Math.sin(aa)).toFixed(1)}`;
		isinlar.push(`M${p(232, a - yari)} Q${p(300, a - yari * 0.6)} ${p(R, a)} Q${p(300, a + yari * 0.6)} ${p(232, a + yari)} Z`);
	}
	const kare = (don: number) => {
		const k = [0, 1, 2, 3].map((i) => {
			const a = don + (i * Math.PI) / 2 - Math.PI / 4;
			return `${(500 + 150 * Math.cos(a)).toFixed(1)},${(500 + 150 * Math.sin(a)).toFixed(1)}`;
		});
		return `M${k.join(' L')} Z`;
	};
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} aci="capraz" />
			</defs>
			<g fill={`url(#${g})`} stroke={cizgi} strokeWidth={9} strokeLinejoin="round" style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.4))'}}>
				{isinlar.map((d, i) => (
					<path key={i} d={d} />
				))}
				<circle cx={500} cy={500} r={236} />
				<circle cx={500} cy={500} r={196} fill="none" strokeWidth={7} />
				{Array.from({length: 24}, (_, i) => {
					const a = (i / 24) * Math.PI * 2;
					return <circle key={i} cx={500 + 216 * Math.cos(a)} cy={500 + 216 * Math.sin(a)} r={9} fill={cizgi} stroke="none" />;
				})}
				<path d={kare(0)} />
				<path d={kare(Math.PI / 4)} />
				<circle cx={500} cy={500} r={62} />
				<circle cx={500} cy={500} r={26} fill={cizgi} stroke="none" />
			</g>
		</svg>
	);
};

// Qing: kirmizi alev incisi ve Qing saray giysilerinin alt kenarindaki capraz serit dalga (lishui) ile dalga tepeleri.
// Imparatorluk sarisi zemin icin; ejderha bayragi (1862/1889) 1820'de yoktu, kullanilmaz.
export const QingAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'qing', cizgi = '#3A1A00'}) => {
	const g = `${kimlik}-altin`;
	const k = `${kimlik}-kirmizi`;
	const dalga = `${kimlik}-dalga`;
	// alevler: incinin etrafinda esit aralikli, ayni yone kivrilan dilimler (donen alev)
	const alev = (aci: number, uzun: number) => {
		const a = (aci * Math.PI) / 180;
		const p = (r: number, da: number) => `${(500 + r * Math.cos(a + da)).toFixed(1)},${(400 + r * Math.sin(a + da)).toFixed(1)}`;
		return `M${p(140, -0.2)} C${p(200, -0.22)} ${p(uzun - 30, -0.05)} ${p(uzun, 0.18)} C${p(uzun - 60, 0.1)} ${p(190, 0.2)} ${p(140, 0.2)} Z`;
	};
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} />
				<radialGradient id={k} cx="0.38" cy="0.34" r="0.75">
					<stop offset={0} stopColor="#FF6B6B" />
					<stop offset={0.5} stopColor="#D41F2F" />
					<stop offset={1} stopColor="#8C0E1A" />
				</radialGradient>
				<clipPath id={dalga}>
					<path d="M120,700 Q500,610 880,700 L880,900 Q500,990 120,900 Z" />
				</clipPath>
			</defs>
			<g style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.4))'}} strokeLinejoin="round">
				{/* lishui: capraz renkli seritler (mavi, beyaz, yesil), ustte dalga tepeleri */}
				<g clipPath={`url(#${dalga})`}>
					<rect x={100} y={600} width={800} height={400} fill="#1F4FA8" />
					{Array.from({length: 22}, (_, i) => (
						<path key={i} d={`M${60 + i * 44},1000 L${260 + i * 44},600`} stroke={['#FFFFFF', '#2FA36B', '#7FC2FF'][i % 3]} strokeWidth={14} />
					))}
				</g>
				<path d="M120,700 Q500,610 880,700 L880,900 Q500,990 120,900 Z" fill="none" stroke={cizgi} strokeWidth={10} />
				<g fill="#FFFFFF" stroke="#1F4FA8" strokeWidth={9}>
					{[220, 360, 500, 640, 780].map((x, i) => (
						<path key={i} d={`M${x - 70},${700 - (i === 2 ? 22 : 8)} C${x - 60},${630 - (i === 2 ? 22 : 8)} ${x + 40},${610 - (i === 2 ? 22 : 8)} ${x + 52},${662 - (i === 2 ? 22 : 8)} C${x + 20},${646 - (i === 2 ? 22 : 8)} ${x - 6},${668 - (i === 2 ? 22 : 8)} ${x + 10},${690 - (i === 2 ? 22 : 8)} Z`} />
					))}
				</g>
				{/* alevler ve inci */}
				<g fill={`url(#${g})`} stroke={cizgi} strokeWidth={8}>
					{Array.from({length: 12}, (_, i) => (
						<path key={i} d={alev(i * 30 - 90, i % 2 === 0 ? 290 : 240)} />
					))}
				</g>
				<circle cx={500} cy={400} r={140} fill={`url(#${k})`} stroke={cizgi} strokeWidth={10} />
				{/* incinin ic halkasi (yuz gibi okunmasin diye kapali, merkezsiz) */}
				<circle cx={500} cy={400} r={96} fill="none" stroke="#FFD27A" strokeWidth={8} opacity={0.55} />
				<ellipse cx={452} cy={330} rx={40} ry={24} fill="#FFFFFF" opacity={0.55} transform="rotate(-30 452 330)" />
			</g>
		</svg>
	);
};

// Mali: altin tac ve altin kulce (Katalan Atlasi'ndaki Mansa Musa tasvirinin motifleri; atlas gorseli kullanilmaz).
// Mor zemin icin.
export const MaliAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'mali', cizgi = '#22093F'}) => {
	const g = `${kimlik}-altin`;
	const p = `${kimlik}-parilti`;
	// kulce: kose kose duzensiz bir tas; dort yuzu acik, orta ve koyu altin tonlariyla boyanir (isik sol ustten)
	const yuzler: [string, string][] = [
		['M300,640 L390,548 L520,530 L470,640 Z', '#FFF3B5'],
		['M520,530 L650,556 L720,640 L600,680 L470,640 Z', '#F2CC55'],
		['M300,640 L470,640 L600,680 L560,800 L380,790 L310,720 Z', '#D9AA2E'],
		['M600,680 L720,640 L712,730 L640,800 L560,800 Z', '#9C7518'],
	];
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} aci="capraz" />
				<radialGradient id={p}>
					<stop offset={0} stopColor="#FFFFFF" stopOpacity={1} />
					<stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
				</radialGradient>
			</defs>
			<g fill={`url(#${g})`} stroke={cizgi} strokeWidth={10} strokeLinejoin="round" style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.42))'}}>
				{/* tac: bant ve uc zambakli tepe */}
				<path d="M250,440 L268,250 L360,340 L430,190 L500,300 L570,190 L640,340 L732,250 L750,440 Z" />
				<path d="M236,430 L764,430 L776,486 L224,486 Z" />
				{[268, 430, 570, 732].map((x, i) => (
					<circle key={i} cx={x} cy={i === 0 || i === 3 ? 238 : 176} r={26} />
				))}
				<g fill="#C8253A" stroke={cizgi} strokeWidth={7}>
					<circle cx={500} cy={458} r={18} />
					<circle cx={380} cy={458} r={13} fill="#2E8BD8" />
					<circle cx={620} cy={458} r={13} fill="#2E8BD8" />
				</g>
			</g>
			{/* kulce */}
			<g stroke={cizgi} strokeWidth={9} strokeLinejoin="round" style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.42))'}}>
				{yuzler.map(([d, renk], i) => (
					<path key={i} d={d} fill={renk} />
				))}
			</g>
			{/* parilti */}
			{[
				[640, 580, 70],
				[400, 650, 46],
				[560, 300, 40],
			].map(([x, y, r], i) => (
				<g key={i}>
					<circle cx={x} cy={y} r={r * 0.8} fill={`url(#${p})`} opacity={0.8} />
					<path d={`M${x},${y - r} L${x + r * 0.16},${y - r * 0.16} L${x + r},${y} L${x + r * 0.16},${y + r * 0.16} L${x},${y + r} L${x - r * 0.16},${y + r * 0.16} L${x - r},${y} L${x - r * 0.16},${y - r * 0.16} Z`} fill="#FFFFFF" />
				</g>
			))}
		</svg>
	);
};

// Harezmsahlar (1077-1231): altin sekiz koseli yildiz (iki kesisen kare; Orta Asya ve Iran cini ve tugla suslemelerinin girih
// motifi) ve ortasinda kucuk yildiz rozeti. Harezm'in bilinen bir bayragi yoktur; tarihi bir bayrak iddiasi tasimaz.
// Koyu kizil zemin icin (Mogol Imparatorlugu Shorts'u, 2026-12-03).
export const HarezmAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'harezm', cizgi = '#3E0710'}) => {
	const g = `${kimlik}-altin`;
	const kare = (r: number, aci: number) =>
		'M' +
		[0, 1, 2, 3]
			.map((i) => {
				const a = ((aci + i * 90) * Math.PI) / 180;
				return `${(500 + r * Math.cos(a)).toFixed(1)},${(500 + r * Math.sin(a)).toFixed(1)}`;
			})
			.join(' L') +
		' Z';
	const yildiz = (r1: number, r2: number, n: number) =>
		'M' +
		Array.from({length: n * 2}, (_, i) => {
			const a = ((i * 180) / n - 90) * (Math.PI / 180);
			const r = i % 2 === 0 ? r1 : r2;
			return `${(500 + r * Math.cos(a)).toFixed(1)},${(500 + r * Math.sin(a)).toFixed(1)}`;
		}).join(' L') +
		' Z';
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} aci="capraz" />
			</defs>
			<g fill={`url(#${g})`} stroke={cizgi} strokeWidth={12} strokeLinejoin="round" style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.42))'}}>
				<path d={kare(330, 0) + kare(330, 45)} fillRule="nonzero" />
			</g>
			<circle cx={500} cy={500} r={150} fill={cizgi} opacity={0.92} />
			<path d={yildiz(122, 52, 8)} fill={`url(#${g})`} stroke={cizgi} strokeWidth={8} strokeLinejoin="round" />
		</svg>
	);
};

// Bayragi bilinmeyen orta cag devletleri icin kanalin basit amblemleri (Mogol Imparatorlugu Shorts'u, 2026-12-03). Harita
// dolgusunda tekrar eden desen olarak kullanilir (Araclar/AmblemDeseni.py); tarihi bir bayrak ya da arma iddiasi tasimaz:
//   JinAmblemi       : delikli altin sikke (hanedanin adi "Jin", altin demektir)
//   SongAmblemi      : bes yaprakli erik cicegi (Song resim sanatinin sevilen motifi)
//   XiXiaAmblemi     : ic ice elmaslar (geometrik rozet)
//   KaraHitayAmblemi : isinli gunes (Hitay hukumdarlarinin dogan gunese donuk torenleri)
//   RusAmblemi       : uc disli tamga (Kiev prenslerinin sikke ve muhurlerindeki Rurik tamgasi motifi)
//   AbbasiAmblemi    : on iki yaprakli madalyon (siyah zemin icin)
const altinCizim = (g: string, cizgi: string, kalinlik = 12) => ({fill: `url(#${g})`, stroke: cizgi, strokeWidth: kalinlik, strokeLinejoin: 'round' as const});

export const JinAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'jin', cizgi = '#123A1C'}) => {
	const g = `${kimlik}-altin`;
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} aci="capraz" />
			</defs>
			<g style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.4))'}}>
				<path d="M500,120 A380,380 0 1 1 499.9,120 Z M420,420 L580,420 L580,580 L420,580 Z" fillRule="evenodd" {...altinCizim(g, cizgi)} />
				<circle cx={500} cy={500} r={318} fill="none" stroke={cizgi} strokeWidth={10} />
				{[
					[500, 255],
					[745, 500],
					[500, 745],
					[255, 500],
				].map(([x, y], i) => (
					<circle key={i} cx={x} cy={y} r={36} fill={cizgi} />
				))}
			</g>
		</svg>
	);
};

export const SongAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'song', cizgi = '#3E0F2C'}) => {
	const g = `${kimlik}-altin`;
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} aci="capraz" />
			</defs>
			<g style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.4))'}}>
				{[0, 1, 2, 3, 4].map((i) => {
					const a = ((-90 + i * 72) * Math.PI) / 180;
					return <circle key={i} cx={500 + 205 * Math.cos(a)} cy={500 + 205 * Math.sin(a)} r={168} {...altinCizim(g, cizgi)} />;
				})}
				<circle cx={500} cy={500} r={110} fill={cizgi} />
				{Array.from({length: 10}, (_, i) => {
					const a = ((i * 36 - 90) * Math.PI) / 180;
					return (
						<g key={i}>
							<line x1={500} y1={500} x2={500 + 92 * Math.cos(a)} y2={500 + 92 * Math.sin(a)} stroke="#F6D66A" strokeWidth={8} />
							<circle cx={500 + 92 * Math.cos(a)} cy={500 + 92 * Math.sin(a)} r={14} fill="#F6D66A" />
						</g>
					);
				})}
			</g>
		</svg>
	);
};

export const XiXiaAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'xixia', cizgi = '#2E1B08'}) => {
	const g = `${kimlik}-altin`;
	const elmas = (r: number) => `M500,${500 - r} L${500 + r},500 L500,${500 + r} L${500 - r},500 Z`;
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} aci="capraz" />
			</defs>
			<g style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.4))'}}>
				<path d={elmas(400) + ' ' + elmas(270)} fillRule="evenodd" {...altinCizim(g, cizgi)} />
				<path d={elmas(170)} {...altinCizim(g, cizgi)} />
				<path d={elmas(70)} fill={cizgi} />
			</g>
		</svg>
	);
};

export const KaraHitayAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'karaHitay', cizgi = '#1E1648'}) => {
	const g = `${kimlik}-altin`;
	const isinlar =
		'M' +
		Array.from({length: 32}, (_, i) => {
			const a = ((i * 360) / 32 - 90) * (Math.PI / 180);
			const r = i % 2 === 0 ? 420 : 250;
			return `${(500 + r * Math.cos(a)).toFixed(1)},${(500 + r * Math.sin(a)).toFixed(1)}`;
		}).join(' L') +
		' Z';
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} aci="capraz" />
			</defs>
			<g style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.4))'}}>
				<path d={isinlar} {...altinCizim(g, cizgi)} />
				<circle cx={500} cy={500} r={215} {...altinCizim(g, cizgi)} />
				<circle cx={500} cy={500} r={150} fill="none" stroke={cizgi} strokeWidth={10} />
			</g>
		</svg>
	);
};

export const RusAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'rus', cizgi = '#06332D'}) => {
	const g = `${kimlik}-altin`;
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} aci="capraz" />
			</defs>
			<g style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.4))'}}>
				<path
					d="M500,110 L556,270 L532,270 L532,690 L622,690 L622,330 L582,370 L676,150 L740,370 L700,340 L700,770 L300,770 L300,340 L260,370 L324,150 L418,370 L378,330 L378,690 L468,690 L468,270 L444,270 Z M462,770 L538,770 L538,900 L500,930 L462,900 Z"
					{...altinCizim(g, cizgi)}
				/>
			</g>
		</svg>
	);
};

export const AbbasiAmblemi: React.FC<AmblemAyar> = ({boyut, kimlik = 'abbasi', cizgi = '#141418'}) => {
	const g = `${kimlik}-altin`;
	return (
		<svg width={boyut} height={boyut} viewBox="0 0 1000 1000" style={{overflow: 'visible'}}>
			<defs>
				<AltinGradyan id={g} aci="capraz" />
			</defs>
			<g style={{filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.4))'}}>
				{Array.from({length: 12}, (_, i) => (
					<ellipse key={i} cx={500} cy={265} rx={62} ry={150} transform={`rotate(${i * 30} 500 500)`} {...altinCizim(g, cizgi, 10)} />
				))}
				<circle cx={500} cy={500} r={150} {...altinCizim(g, cizgi)} />
				<circle cx={500} cy={500} r={70} fill={cizgi} />
			</g>
		</svg>
	);
};

const CizimStill: React.FC<{id: string; A: React.FC<AmblemAyar>}> = ({id, A}) => (
	<Still
		id={id}
		component={() => (
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
				<A boyut={1100} />
			</AbsoluteFill>
		)}
		width={1200}
		height={1200}
	/>
);

// PNG uretimi icin seffaf zeminli Still'ler (harita dolgusundaki amblemler)
export const BayrakCizimKompozisyonlari: React.FC = () => (
	<>
		<CizimStill id="CizimRomaAmblemi" A={RomaAmblemi} />
		<CizimStill id="CizimMogolAmblemi" A={MogolAmblemi} />
		<CizimStill id="CizimBaburAmblemi" A={BaburAmblemi} />
		<CizimStill id="CizimQingAmblemi" A={QingAmblemi} />
		<CizimStill id="CizimMaliAmblemi" A={MaliAmblemi} />
		<CizimStill id="CizimHarezmAmblemi" A={HarezmAmblemi} />
		<CizimStill id="CizimJinAmblemi" A={JinAmblemi} />
		<CizimStill id="CizimSongAmblemi" A={SongAmblemi} />
		<CizimStill id="CizimXiXiaAmblemi" A={XiXiaAmblemi} />
		<CizimStill id="CizimKaraHitayAmblemi" A={KaraHitayAmblemi} />
		<CizimStill id="CizimRusAmblemi" A={RusAmblemi} />
		<CizimStill id="CizimAbbasiAmblemi" A={AbbasiAmblemi} />
	</>
);
