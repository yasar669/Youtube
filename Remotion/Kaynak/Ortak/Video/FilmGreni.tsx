// Ortak film greni (Kural 9): arsiv goruntusu hissi icin her karede degisen ince gren, isteğe bagli titreme ve cizik.
// Gorunum (yogunluk, olcek, renk, karisim) disaridan verilir.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

export const FilmGreni: React.FC<{
	yogunluk?: number; // 0..1
	olcek?: number; // gren tanesi (baseFrequency); buyudukce incelir
	donmus?: boolean; // true ise gren degismez (donma sahneleri)
	cizik?: number; // 0..1, dikey film cizikleri
	tohum?: number;
}> = ({yogunluk = 0.5, olcek = 0.9, donmus = false, cizik = 0, tohum = 1}) => {
	const f = useCurrentFrame();
	const s = donmus ? tohum : (tohum * 131 + f * 7) % 997;
	const id = `gren${tohum}`;
	// cizikler: sozde rastgele konum ve omur (her 9 karede degisir)
	const cizikler: React.ReactNode[] = [];
	if (cizik > 0) {
		const blok = Math.floor(f / 9);
		for (let k = 0; k < 3; k++) {
			const r = Math.sin((blok + 1) * (k + 3) * 12.9898) * 43758.5453;
			const u = r - Math.floor(r);
			if (u > 0.55) continue;
			cizikler.push(
				<div key={k} style={{position: 'absolute', top: 0, bottom: 0, left: `${(u * 1.8 * 100) % 100}%`, width: 1.5, background: 'rgba(255,255,255,0.5)', opacity: cizik * (0.4 + u)}} />,
			);
		}
	}
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: yogunluk}}>
				<filter id={id}>
					<feTurbulence type="fractalNoise" baseFrequency={olcek} numOctaves={2} seed={s} result="g" />
					<feColorMatrix in="g" type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter={`url(#${id})`} />
			</svg>
			{cizikler}
		</AbsoluteFill>
	);
};
