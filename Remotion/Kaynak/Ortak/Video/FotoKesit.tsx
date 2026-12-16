// Ortak fotograf kesiti (Kural 9): bir fotografi, afisi veya grafigi tam ekrana yerlestirir.
//   kapla  : ekrani doldurur; odak noktasi ekranin ortasina gelir, gorsel ekrandan buyukse kenarlar disari tasmaz.
//            zum 1'in altindaysa gorselin tamami kuculur ve bos kalan alan zemin rengiyle dolar (genis panoramalar icin).
//   sigdir : gorselin tamami gorunur; arkada ayni gorselin bulanik ve karartilmis kopyasi ekrani doldurur.
// Odak anahtar degerleri [ilerleme 0-1, fx, fy, zum] ile yavas itme, kaydirma ve geri cekilme yapilir; vurus zumu,
// sarsinti, donme ve renk filtresi disaridan verilir. Gorunum tamamen parametreyle kurulur, her video kendi dilini verir.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';
import {yumusak} from './Anim';

export type FotoYerlesim = 'kapla' | 'sigdir';
export type FotoEki = {zum?: number; x?: number; y?: number; donme?: number};

// [ilerleme, fx, fy, zum] anahtar degerleri arasinda yumusak gecis -> [fx, fy, zum]
export const odakYorumla = (odak: number[][], u: number, easing = yumusak): number[] => {
	if (u <= odak[0][0]) return odak[0].slice(1);
	for (let i = 0; i < odak.length - 1; i++) {
		const [u0, ...a] = odak[i];
		const [u1, ...b] = odak[i + 1];
		if (u <= u1) {
			const k = easing(Math.max(0, Math.min(1, (u - u0) / Math.max(1e-6, u1 - u0))));
			return a.map((v, j) => v + (b[j] - v) * k);
		}
	}
	return odak[odak.length - 1].slice(1);
};

export const FotoKesit: React.FC<{
	dosya: string; // Public altindaki yol
	iw: number; // gorselin dogal boyutu
	ih: number;
	yerlesim?: FotoYerlesim;
	odak: number[]; // [fx, fy, zum]
	ek?: FotoEki;
	filtre?: string;
	zemin?: string;
	arkaPlan?: {bulaniklik: number; parlaklik: number}; // yalnizca sigdir
}> = ({dosya, iw, ih, yerlesim = 'kapla', odak, ek = {}, filtre, zemin = '#000', arkaPlan = {bulaniklik: 42, parlaklik: 0.42}}) => {
	const {width: W, height: H} = useVideoConfig();
	const [fx, fy, z0] = odak;
	const z = z0 * (ek.zum ?? 1);
	const kapla = yerlesim === 'kapla';
	const s = (kapla ? Math.max(W / iw, H / ih) : Math.min(W / iw, H / ih)) * z;
	const gw = iw * s;
	const gh = ih * s;
	let left = kapla ? W / 2 - fx * gw : (W - gw) / 2;
	let top = kapla ? H / 2 - fy * gh : (H - gh) / 2;
	if (kapla) {
		left = gw >= W ? Math.min(0, Math.max(W - gw, left)) : (W - gw) / 2;
		top = gh >= H ? Math.min(0, Math.max(H - gh, top)) : (H - gh) / 2;
	}
	const src = staticFile(dosya);
	const kapak = Math.max(W / iw, H / ih) * 1.12;
	return (
		<AbsoluteFill style={{background: zemin, overflow: 'hidden'}}>
			{!kapla ? (
				<Img src={src} style={{position: 'absolute', left: (W - iw * kapak) / 2, top: (H - ih * kapak) / 2, width: iw * kapak, height: ih * kapak,
					maxWidth: 'none', filter: `blur(${arkaPlan.bulaniklik}px) brightness(${arkaPlan.parlaklik}) saturate(0.9)`}} />
			) : null}
			<AbsoluteFill style={{transform: ek.donme ? `rotate(${ek.donme}deg)` : undefined, transformOrigin: '50% 50%'}}>
				<Img src={src} style={{position: 'absolute', left: left + (ek.x ?? 0), top: top + (ek.y ?? 0), width: gw, height: gh, maxWidth: 'none', filter: filtre,
					boxShadow: kapla ? undefined : '0 24px 60px rgba(0,0,0,0.55)'}} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
