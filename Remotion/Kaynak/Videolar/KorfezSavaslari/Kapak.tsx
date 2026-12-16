// Korfez Savaslari uzun videosunun kapagi (1280x720; CLAUDE.md Kural 14 ve 15). Kapak Afrika kapaginin dilindedir: sade
// zemin uzerinde tek kahraman oge, icinde canli bayrak renkleri ve neon beyaz sinir. Kahraman oge Irak ve Kuveyt'tir:
// ikisi de kendi bayragiyla dolu (Irak'in 1991-2004 bayragi, iki savasin bayragi). Haritada iki ok hikayeyi tek bakista
// soyler: 1991 oku Kuveyt'i kurtarip Irak'in guneyinde durur, 2003 oku Bagdat'a kadar gider. YouTube basligi 1991'i
// ("The Gulf War That Stopped Short of Baghdad"), kapaktaki buyuk yazi 2003'u ("12 YEARS LATER") soyler; ikisi tek mesajdir.
// Sag alt kose (sure etiketi) bos kalir.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {KapakMetni, KapakMetniAyar} from '../../Ortak/Video/KapakMetni';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {BayrakDolgu} from '../../Ortak/Video/BayrakDolgu';
import {BolgeSinirlari} from '../../Ortak/Video/HaritaKatmanlari';
import {UyduTaban, ekranDonusumu, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BAYRAK_IRAK, BAYRAK_KUVEYT, MOZAIKLER, ULKELER, bolge} from './Veri';

const KW = 1280;
const KH = 720;
const ALTIN = '#EDCB6B';

type Nokta = [number, number];

// Ekran pikselinde yumusak egri (Catmull-Rom -> kubik Bezier) ve ucundaki yon
const egri = (p: Nokta[]) => {
	let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
	for (let i = 0; i < p.length - 1; i++) {
		const a = p[Math.max(0, i - 1)];
		const b = p[i];
		const c = p[i + 1];
		const e = p[Math.min(p.length - 1, i + 2)];
		const c1: Nokta = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
		const c2: Nokta = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
		d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
	}
	const s = p[p.length - 1];
	const o = p[p.length - 2];
	const e2 = p[Math.max(0, p.length - 3)];
	const c2: Nokta = [s[0] - (s[0] - e2[0]) / 6, s[1] - (s[1] - e2[1]) / 6];
	const yon = Math.atan2(s[1] - (c2[1] + o[1]) / 2, s[0] - (c2[0] + o[0]) / 2);
	return {d, uc: s, yon};
};

const Ok: React.FC<{noktalar: Nokta[]; renk: string; kalinlik: number; bitis: 'ok' | 'dur'; parilti: string}> = ({noktalar, renk, kalinlik, bitis, parilti}) => {
	// ok basi govdenin icine gomulsun diye son noktadan biraz geri cekilmis govde
	const {d, uc, yon} = egri(noktalar);
	const c = Math.cos(yon);
	const s = Math.sin(yon);
	const L = kalinlik * 2.3;
	const G = kalinlik * 1.55;
	const bas = `M${uc[0] + c * L * 0.35},${uc[1] + s * L * 0.35} L${uc[0] - c * L + -s * G},${uc[1] - s * L + c * G} L${uc[0] - c * L - -s * G},${uc[1] - s * L - c * G} Z`;
	const durX = -s * kalinlik * 1.9;
	const durY = c * kalinlik * 1.9;
	const dur = `M${uc[0] + durX},${uc[1] + durY} L${uc[0] - durX},${uc[1] - durY}`;
	const govde = (
		<>
			<path d={d} fill="none" stroke={renk} strokeWidth={kalinlik} strokeLinecap="round" strokeLinejoin="round" />
			{bitis === 'ok' ? <path d={bas} fill={renk} strokeLinejoin="round" /> : <path d={dur} stroke={renk} strokeWidth={kalinlik * 0.9} strokeLinecap="round" />}
		</>
	);
	return (
		<g>
			{/* koyu alt kontur: ok bayragin beyaz ve kirmizi bantlari uzerinde ayni netlikte okunur */}
			<g style={{filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.75))'}}>
				<path d={d} fill="none" stroke="#0B0F16" strokeWidth={kalinlik + 7} strokeLinecap="round" strokeLinejoin="round" />
				{bitis === 'ok' ? <path d={bas} fill="#0B0F16" stroke="#0B0F16" strokeWidth={7} strokeLinejoin="round" /> : <path d={dur} stroke="#0B0F16" strokeWidth={kalinlik * 0.9 + 7} strokeLinecap="round" />}
			</g>
			<g style={{filter: `drop-shadow(0 0 10px ${parilti})`}}>{govde}</g>
		</g>
	);
};

const Rozet: React.FC<{x: number; y: number; metin: string; renk: string; yazi: string}> = ({x, y, metin, renk, yazi}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			top: y,
			transform: 'translate(-50%, -50%)',
			padding: '3px 14px 4px',
			borderRadius: 8,
			background: renk,
			color: yazi,
			fontFamily: yaziTipleri.etiket,
			fontWeight: 800,
			fontSize: 34,
			letterSpacing: 1,
			boxShadow: '0 4px 14px rgba(0,0,0,0.6), 0 0 0 3px #0B0F16',
		}}
	>
		{metin}
	</div>
);

export type KorfezKapakAyar = {metin: KapakMetniAyar; kutu?: [number, number, number, number]; odak?: Nokta};

export const KorfezKapak: React.FC<KorfezKapakAyar> = ({metin, kutu = [38.6, 27.75, 48.7, 37.5], odak = [905, 350]}) => {
	const [x0, y0] = lonLatDunya(kutu[0], kutu[3]);
	const [x1, y1] = lonLatDunya(kutu[2], kutu[1]);
	const k = kutuyaSigdir([x0, y0, x1, y1], 640, 660);
	const donustur = ekranDonusumu(k, odak);
	const ll = (lon: number, lat: number): Nokta => {
		const [x, y] = lonLatDunya(lon, lat);
		return donustur(x, y);
	};
	const irak = bolge('IRQ');
	const kuveyt = bolge('KWT');
	const ih = irak.kutu[3] - irak.kutu[1];
	const imx = lonLatDunya(43.2, 33)[0];
	const irakCerceve: [number, number, number, number] = [imx - 0.75 * ih, irak.kutu[1], imx + 0.75 * ih, irak.kutu[3]];
	const kh = kuveyt.kutu[3] - kuveyt.kutu[1];
	const kuveytCerceve: [number, number, number, number] = [kuveyt.kutu[0], kuveyt.kutu[1], kuveyt.kutu[0] + 2 * kh, kuveyt.kutu[3]];
	// 1991: Suudi Arabistan'dan kuzeye, Kuveyt'in batisindan Irak'a girer ve Firat'in guneyinde durur (sol kroşe)
	const ok1991: Nokta[] = [ll(45.55, 28.05), ll(46.1, 29.25), ll(46.55, 30.45)];
	// 2003: Kuveyt'ten Nasiriye, Necef ve Kerbela uzerinden Bagdat'a
	const ok2003: Nokta[] = [ll(47.75, 29.95), ll(46.45, 31.0), ll(45.0, 31.95), ll(44.42, 32.6), ll(44.38, 33.13)];
	const bagdat = ll(44.37, 33.31);
	const maske = 'linear-gradient(100deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.55) 30%, #000 52%)';
	return (
		<AbsoluteFill style={{backgroundColor: '#0A1220', overflow: 'hidden'}}>
			<AbsoluteFill style={{maskImage: maske, WebkitMaskImage: maske}}>
				<UyduTaban mozaikler={MOZAIKLER} kamera={k} odak={odak} gorunum={{parlaklik: 0.92, kontrast: 1.06, doygunluk: 0.72, vinyet: 0.22}} />
			</AbsoluteFill>
			<BolgeSinirlari
				bolgeler={ULKELER.bolgeler.filter((b) => b.id !== 'IRQ' && b.id !== 'KWT')}
				donustur={donustur}
				gorunum={{renk: '#FFFFFF', kalinlik: 1.4, opaklik: 0.5}}
			/>
			<BayrakDolgu bolge={irak} bayrak={BAYRAK_IRAK} donustur={donustur} olcek={k.olcek} cerceve={irakCerceve} gorunum={{kenarKalinlik: 0, golge: {renk: 'rgba(0,0,0,0.6)', bulaniklik: 22, kayma: 10}, icGolge: 0.16, isikGucu: 0.12}} />
			<BayrakDolgu bolge={kuveyt} bayrak={BAYRAK_KUVEYT} donustur={donustur} olcek={k.olcek} cerceve={kuveytCerceve} gorunum={{kenarKalinlik: 0, golge: null, icGolge: 0.12, isikGucu: 0.12}} />
			<BolgeSinirlari
				bolgeler={[irak, kuveyt]}
				donustur={donustur}
				gorunum={{renk: '#FFFFFF', kalinlik: 3.4, opaklik: 1, parilti: {renk: 'rgba(255,255,255,0.85)', bulaniklik: 8, kalinlik: 11}}}
			/>
			<svg width={KW} height={KH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<Ok noktalar={ok1991} renk="#FFFFFF" kalinlik={15} bitis="dur" parilti="rgba(255,255,255,0.7)" />
				<Ok noktalar={ok2003} renk={ALTIN} kalinlik={19} bitis="ok" parilti="rgba(237,203,107,0.85)" />
				{/* Bagdat */}
				<circle cx={bagdat[0]} cy={bagdat[1]} r={19} fill="rgba(11,15,22,0.55)" stroke="#0B0F16" strokeWidth={9} />
				<circle cx={bagdat[0]} cy={bagdat[1]} r={19} fill="none" stroke="#FFFFFF" strokeWidth={4.5} style={{filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.9))'}} />
				<circle cx={bagdat[0]} cy={bagdat[1]} r={7.5} fill="#FFFFFF" />
			</svg>
			<div style={{position: 'absolute', left: bagdat[0] - 30, top: bagdat[1] - 112, fontFamily: yaziTipleri.etiket, fontWeight: 800, fontSize: 36, letterSpacing: 3, color: '#FFFFFF', textShadow: '0 2px 10px rgba(0,0,0,0.95), 0 0 3px #000'}}>
				BAGHDAD
			</div>
			<Rozet x={ok1991[0][0] - 64} y={ok1991[0][1] - 52} metin="1991" renk="#FFFFFF" yazi="#0B0F16" />
			<Rozet x={ok2003[1][0] + 70} y={ok2003[1][1] + 6} metin="2003" renk={ALTIN} yazi="#0B0F16" />
			{/* yalnizca yazinin arkasinda yerel golge (Kural 14) */}
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,20,0.72) 0%, rgba(8,12,20,0.45) 36%, rgba(8,12,20,0) 52%)'}} />
			<KapakMetni {...metin} altin={ALTIN} />
		</AbsoluteFill>
	);
};

export const KAPAK = {genislik: KW, yukseklik: KH};
