// Ulke topu (countryball) karakteri: ortak bilesen (Kural 9). Bayrakla ya da duz renkle dolu bir kure, ustte yumusak
// parlama, altta golge ve kanalin kapak dilindeki beyaz neon kontur. Gozler turun bilinen gozbebeksiz bicimindedir; duygu
// goz seklinden verilir (normal, kisik, iri, mutlu, kapali). Agiz yoktur. Konum (x, y) topun yere degdigi alt orta
// noktadir; ezilme bu noktaya gore uygulanir. Gorunum (kontur, golge, goz olcusu) disaridan ayarlanir.
// Bayrak resimleri Remotion <Img> ile yuklenir (SVG <image> render sirasinda beklenmedigi icin kullanilmaz).
import React from 'react';
import {Img, staticFile} from 'remotion';

export type TopZemini =
	| {tur: 'duz'; renk: string}
	// resim: bayrak dosyasi (Public altinda). oran = genislik / yukseklik. olcek = bayrak yuksekliginin top capina orani.
	// odak = bayragin topun merkezine oturacak noktasi (0-1, bayrak genislik ve yuksekligine gore).
	| {tur: 'resim'; dosya: string; oran: number; olcek?: number; odak?: [number, number]; renk?: string};

export type GozIfadesi = 'normal' | 'kisik' | 'iri' | 'mutlu' | 'kapali';

export type UlkeTopuAyar = {
	x: number; // yere degme noktasi (alt orta), ekran pikseli
	y: number;
	cap: number; // top capi (piksel)
	zemin: TopZemini;
	ifade?: GozIfadesi;
	bakis?: [number, number]; // -1..1; gozlerin yonu
	kirpma?: number; // 0 acik, 1 kapali (goz kirpma)
	ezilme?: number; // + yere basilmis (yatay genis), - havada uzamis
	egim?: number; // derece
	opaklik?: number;
	ter?: number; // 0-1 ter damlasi
	golge?: boolean; // yere dusen golge
	kontur?: {renk?: string; kalinlik?: number; parlama?: number}; // parlama: piksel cinsinden isik halesi
	gozOlcegi?: number;
	icerik?: React.ReactNode; // topun icine, bayragin ustune cizilecek ek oge (yazi, amblem); top kutusuna gore konumlanir
};

const SIYAH = '#141414';

const Goz: React.FC<{cx: number; cy: number; r: number; ifade: GozIfadesi; kirpma: number; sol: boolean; cizgi: number}> = ({cx, cy, r, ifade, kirpma, sol, cizgi}) => {
	const rx = ifade === 'iri' ? r * 1.2 : r;
	const ry = ifade === 'iri' ? r * 1.42 : r * 1.17;
	if (ifade === 'mutlu') {
		return (
			<path
				d={`M${cx - rx},${cy + ry * 0.25} Q${cx},${cy - ry * 1.15} ${cx + rx},${cy + ry * 0.25}`}
				fill="none"
				stroke={SIYAH}
				strokeWidth={cizgi * 1.35}
				strokeLinecap="round"
			/>
		);
	}
	if (ifade === 'kapali' || kirpma >= 0.98) {
		return <path d={`M${cx - rx},${cy + ry * 0.15} L${cx + rx},${cy + ry * 0.15}`} stroke={SIYAH} strokeWidth={cizgi * 1.3} strokeLinecap="round" />;
	}
	const sy = 1 - kirpma;
	if (ifade === 'kisik') {
		// ust kapak burna dogru inen bir cizgiyle kesilir (supheli / ofkeli bakis)
		const dis = sol ? -1 : 1;
		const yDis = cy - ry * 0.35;
		const yIc = cy + ry * 0.2;
		const xDis = cx + dis * rx * 1.3;
		const xIc = cx - dis * rx * 1.3;
		const id = `kisik-${sol ? 's' : 'g'}-${Math.round(cx)}-${Math.round(cy)}`;
		return (
			<g transform={`translate(0 ${cy * (1 - sy)}) scale(1 ${sy})`}>
				<clipPath id={id}>
					<polygon points={`${xDis},${yDis} ${xIc},${yIc} ${xIc},${cy + ry * 2} ${xDis},${cy + ry * 2}`} />
				</clipPath>
				<ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" stroke={SIYAH} strokeWidth={cizgi} clipPath={`url(#${id})`} />
				<line
					x1={cx + dis * rx * 1.08}
					y1={yDis + (yIc - yDis) * 0.08}
					x2={cx - dis * rx * 1.02}
					y2={yIc - (yIc - yDis) * 0.06}
					stroke={SIYAH}
					strokeWidth={cizgi * 1.25}
					strokeLinecap="round"
				/>
			</g>
		);
	}
	return <ellipse cx={cx} cy={cy} rx={rx} ry={ry * sy} fill="#FFFFFF" stroke={SIYAH} strokeWidth={cizgi} />;
};

export const UlkeTopu: React.FC<UlkeTopuAyar> = ({
	x,
	y,
	cap,
	zemin,
	ifade = 'normal',
	bakis = [0, 0],
	kirpma = 0,
	ezilme = 0,
	egim = 0,
	opaklik = 1,
	ter = 0,
	golge = true,
	kontur = {},
	gozOlcegi = 1,
	icerik,
}) => {
	if (opaklik <= 0 || cap <= 0.5) return null;
	const D = cap;
	const {renk: konturRenk = '#FFFFFF', kalinlik = Math.max(2.5, D * 0.02), parlama = Math.max(6, D * 0.07)} = kontur;
	const sx = 1 + ezilme;
	const sy = 1 - ezilme;
	// bayrak yerlesimi
	let bayrak: React.ReactNode = null;
	let zeminRenk = '#888888';
	if (zemin.tur === 'duz') {
		zeminRenk = zemin.renk;
	} else {
		zeminRenk = zemin.renk ?? '#888888';
		const h = D * (zemin.olcek ?? 1);
		const w = h * zemin.oran;
		const [fx, fy] = zemin.odak ?? [0.5, 0.5];
		bayrak = (
			<Img
				src={staticFile(zemin.dosya)}
				style={{position: 'absolute', left: D / 2 - fx * w, top: D / 2 - fy * h, width: w, height: h, maxWidth: 'none'}}
			/>
		);
	}
	// gozler
	// gozbebegi olmadigi icin bakis yonu gozlerin top uzerindeki konumuyla verilir (turun gelenegi)
	const r = D * 0.104 * gozOlcegi;
	const gy = D * 0.41 + bakis[1] * D * 0.1;
	const gx = bakis[0] * D * 0.14;
	const cizgi = Math.max(1.6, D * 0.026);
	return (
		<div style={{position: 'absolute', left: x - D / 2, top: y - D, width: D, height: D, opacity: opaklik, pointerEvents: 'none'}}>
			{golge ? (
				<div
					style={{
						position: 'absolute',
						left: D * 0.1,
						top: D * 0.9,
						width: D * 0.8,
						height: D * 0.17,
						borderRadius: '50%',
						background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.22) 55%, rgba(0,0,0,0) 72%)',
						transform: `scaleX(${1 + ezilme * 0.6})`,
					}}
				/>
			) : null}
			<div style={{position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotate(${egim}deg) scale(${sx}, ${sy})`}}>
				<div
					style={{
						position: 'absolute',
						inset: 0,
						borderRadius: '50%',
						overflow: 'hidden',
						background: zeminRenk,
						boxShadow: `0 0 0 ${kalinlik}px ${konturRenk}, 0 0 ${parlama}px ${parlama * 0.25}px rgba(255,255,255,0.6), 0 ${D * 0.05}px ${D * 0.12}px rgba(0,0,0,0.45)`,
					}}
				>
					{bayrak}
					{icerik}
					{/* hacim: sol ustte parlama, sag altta golge */}
					<div
						style={{
							position: 'absolute',
							inset: 0,
							background:
								'radial-gradient(circle at 31% 24%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.16) 17%, rgba(255,255,255,0) 38%), radial-gradient(circle at 62% 70%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.3) 100%)',
						}}
					/>
				</div>
				<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<Goz cx={D * 0.35 + gx} cy={gy} r={r} ifade={ifade} kirpma={kirpma} sol cizgi={cizgi} />
					<Goz cx={D * 0.65 + gx} cy={gy} r={r} ifade={ifade} kirpma={kirpma} sol={false} cizgi={cizgi} />
					{ter > 0 ? (
						<path
							d={`M${D * 0.9},${D * 0.14} C${D * 0.96},${D * 0.24} ${D * 0.98},${D * 0.3} ${D * 0.9},${D * 0.32} C${D * 0.82},${D * 0.3} ${D * 0.84},${D * 0.24} ${D * 0.9},${D * 0.14} Z`}
							fill="#8FD3FF"
							stroke="#FFFFFF"
							strokeWidth={Math.max(1.5, D * 0.012)}
							opacity={ter}
						/>
					) : null}
				</svg>
			</div>
		</div>
	);
};
