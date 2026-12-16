// Kore videosunun ana motifi: kursun kalem cizgisi (bu videoya ozgu, Kural 9).
// 1945'te bir dergi haritasina cetvelle cizilen 38. paralel, ekranda grafit dokulu bir cizgi olarak durur. Cizgi cizilir
// (kalem ucu ilerler), cephe onu gectiginde silinir (bulanik bir grafit izi kalir) ve sonra daha kalin yeniden cizilir.
// Tum koordinatlar ekran pikselidir; harita donusumu cagiran tarafta yapilir.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {egriKes} from '../../Ortak/Video/HaritaKatmanlari';
import {R} from './Stil';

export type GrafitAyar = {
	noktalar: [number, number][]; // ekran pikseli, cizim yonunde sirali
	kalinlik: number;
	ciz?: number; // 0-1 cizim ilerlemesi (kalem ucu bu oranda)
	silinme?: number; // 0-1: cizgi bulaniklasip solar, geride grafit izi kalir
	renk?: string;
	opaklik?: number;
	kalem?: boolean; // cizim surerken kalem ucu gosterilsin mi
	tohum?: number; // doku deseni (sahneler arasi titresmesin diye sabit)
	kesikli?: number[];
	parilti?: number; // 0-1 soguk beyaz hale (uydu uzerinde okunurluk)
};

const yol = (p: [number, number][]) => (p.length < 2 ? '' : 'M' + p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('L'));

// Kalem ucu: ince altigen govde, acik ahsap koni ve grafit uc. Uc tam olarak (x, y) noktasindadir.
const KalemUcu: React.FC<{x: number; y: number; aci: number; boy: number}> = ({x, y, aci, boy}) => {
	const g = boy * 0.16;
	return (
		<g transform={`translate(${x},${y}) rotate(${aci}) `} style={{filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.55))'}}>
			{/* uc yukari-sola dogru egik durur: govde ucun arkasinda */}
			<polygon points={`0,0 ${-boy * 0.14},${-g * 0.5} ${-boy * 0.14},${g * 0.5}`} fill="#2A2C30" />
			<polygon points={`${-boy * 0.14},${-g * 0.5} ${-boy * 0.3},${-g} ${-boy * 0.3},${g} ${-boy * 0.14},${g * 0.5}`} fill="#D9C7A4" />
			<rect x={-boy} y={-g} width={boy * 0.7} height={g * 2} fill="#3B4A5C" />
			<rect x={-boy} y={-g} width={boy * 0.7} height={g * 0.62} fill="#4E6075" />
			<rect x={-boy - boy * 0.08} y={-g} width={boy * 0.08} height={g * 2} fill="#A9ADB0" />
		</g>
	);
};

export const GrafitCizgi: React.FC<GrafitAyar> = ({noktalar, kalinlik, ciz = 1, silinme = 0, renk = R.grafit, opaklik = 1, kalem = false, tohum = 1, kesikli, parilti = 0.5}) => {
	if (noktalar.length < 2 || ciz <= 0.001 || opaklik <= 0.001) return null;
	const kesik = ciz < 1 ? egriKes(noktalar, ciz) : noktalar;
	const d = yol(kesik);
	const id = `grafit${tohum}`;
	const canli = 1 - silinme; // silinmemis kisim
	const uc = kesik[kesik.length - 1];
	const once = kesik.length > 1 ? kesik[kesik.length - 2] : kesik[0];
	const aci = (Math.atan2(uc[1] - once[1], uc[0] - once[0]) * 180) / Math.PI;
	return (
		<AbsoluteFill style={{opacity: opaklik, pointerEvents: 'none'}}>
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<defs>
					{/* filtre alani ekran uzayinda verilir: yatay bir cizginin sinir kutusu sifir yukseklikte oldugundan
					    nesne kutusuna bagli alan cizgiyi tamamen keserdi */}
					<filter id={id} filterUnits="userSpaceOnUse" x={-400} y={-400} width={2720} height={1880}>
						<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={tohum} result="n" />
						<feDisplacementMap in="SourceGraphic" in2="n" scale={Math.max(1.2, kalinlik * 0.55)} xChannelSelector="R" yChannelSelector="G" result="d" />
						<feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves={1} seed={tohum + 7} result="g" />
						<feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.25" result="delik" />
						<feComposite in="d" in2="delik" operator="in" />
					</filter>
					<filter id={`${id}leke`} filterUnits="userSpaceOnUse" x={-400} y={-400} width={2720} height={1880}>
						<feGaussianBlur stdDeviation={kalinlik * 1.6 + 3} />
					</filter>
				</defs>
				{/* soguk hale: uydu uzerinde cizgiyi zeminden ayirir */}
				{parilti > 0 && canli > 0 ? (
					<path d={d} fill="none" stroke="rgba(200,220,240,1)" strokeOpacity={0.12 * parilti * canli} strokeWidth={kalinlik * 2.4} strokeLinecap="round" strokeLinejoin="round" style={{filter: `blur(${kalinlik * 0.8 + 1.5}px)`}} />
				) : null}
				{/* silinme lekesi yalnizca silinme sirasinda gorunur ve kaybolur; ekranda kalici bulanik serit birakmaz
				    (2026-11-22 revizyonu). Yerine ince kesikli bir referans cizgisi kalir. */}
				{silinme > 0 && silinme < 1 ? (
					<path d={d} fill="none" stroke={renk} strokeOpacity={0.28 * Math.sin(Math.PI * silinme)} strokeWidth={kalinlik * (1 + 1.6 * silinme)} strokeLinecap="round" filter={`url(#${id}leke)`} />
				) : null}
				{silinme > 0 ? <path d={d} fill="none" stroke={renk} strokeOpacity={0.5 * Math.min(1, silinme * 1.4)} strokeWidth={Math.max(1.2, kalinlik * 0.3)} strokeDasharray="10 9" strokeLinecap="round" /> : null}
				{canli > 0 ? (
					<g opacity={canli}>
						<path d={d} fill="none" stroke={renk} strokeWidth={kalinlik} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={kesikli?.join(' ')} filter={`url(#${id})`} />
						{/* ikinci, ince ve kaymis iz: el cizimi cift gecis */}
						<path d={d} fill="none" stroke={renk} strokeOpacity={0.45} strokeWidth={Math.max(0.8, kalinlik * 0.35)} strokeLinecap="round" strokeDasharray={kesikli?.join(' ')} transform={`translate(0.8,${-kalinlik * 0.25})`} />
					</g>
				) : null}
				{kalem && ciz < 1 ? <KalemUcu x={uc[0]} y={uc[1]} aci={aci + 205} boy={150} /> : null}
			</svg>
		</AbsoluteFill>
	);
};
