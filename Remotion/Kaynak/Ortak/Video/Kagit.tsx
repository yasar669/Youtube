// Kagit zemin: duz renk uzerine ince lif dokusu ve kenar kararmasi. Tum video sahnelerinin ortak zemini.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {renkler} from './Kimlik';

export type KagitProps = {
	renk?: string;
	dokuOpaklik?: number; // 0..1, lif dokusunun gucu
	vinyet?: number; // 0..1, kenar kararmasi
	tohum?: number; // dokunun deseni (sahneler arasi titresimi onlemek icin sabit tutulur)
	children?: React.ReactNode;
};

export const Kagit: React.FC<KagitProps> = ({renk = renkler.kagit, dokuOpaklik = 0.5, vinyet = 0.35, tohum = 7, children}) => {
	const id = `kagitDoku${tohum}`;
	return (
		<AbsoluteFill style={{backgroundColor: renk}}>
			{children}
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', pointerEvents: 'none'}}>
				<filter id={id}>
					<feTurbulence type="fractalNoise" baseFrequency="0.85 0.6" numOctaves={3} seed={tohum} result="g" />
					<feColorMatrix
						in="g"
						type="matrix"
						values={`0 0 0 0 0.55  0 0 0 0 0.47  0 0 0 0 0.36  0 0 0 ${0.16 * dokuOpaklik} 0`}
					/>
				</filter>
				<rect width="100%" height="100%" filter={`url(#${id})`} />
			</svg>
			{vinyet > 0 ? (
				<AbsoluteFill
					style={{
						background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 58%, rgba(60,40,15,${0.42 * vinyet}) 100%)`,
						pointerEvents: 'none',
					}}
				/>
			) : null}
		</AbsoluteFill>
	);
};
