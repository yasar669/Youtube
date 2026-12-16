// Ortak dogruluk damgasi (Kural 9, Kural 10): tahmin, tartismali veya efsane olan bilgiyi ekranda isaretler.
// Murekkep damgasi gibi buyukten kuculerek iner. Tum videolarda ayni sozcukler kullanilir: ESTIMATE, DEBATED, LEGEND.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from './Kimlik';
import {ilerleme} from './Anim';

export type DamgaProps = {
	metin: 'ESTIMATE' | 'DEBATED' | 'LEGEND' | string;
	bas: number;
	bitis?: number;
	x: number; // ekran pikseli (damganin merkezi)
	y: number;
	aci?: number;
	boyut?: number;
	renk?: string;
};

export const Damga: React.FC<DamgaProps> = ({metin, bas, bitis, x, y, aci = -7, boyut = 32, renk = renkler.crimson}) => {
	const kare = useCurrentFrame();
	const t = ilerleme(kare, bas, 9);
	const cikis = bitis === undefined ? 0 : ilerleme(kare, bitis - 10, 10);
	if (t <= 0 || cikis >= 1) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(-50%, -50%) rotate(${aci}deg) scale(${1.7 - 0.7 * t})`,
				opacity: t * (1 - cikis),
				border: `${Math.max(3, boyut / 9)}px solid ${renk}`,
				color: renk,
				fontFamily: yaziTipleri.etiket,
				fontWeight: 700,
				fontSize: boyut,
				letterSpacing: '0.18em',
				padding: `${boyut * 0.18}px ${boyut * 0.5}px`,
				whiteSpace: 'nowrap',
				mixBlendMode: 'multiply',
			}}
		>
			{metin}
		</div>
	);
};
