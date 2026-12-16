// Kontrol gorunumu: YuzIzle ciktisini (noktalar ve konturlar) referans fotografin ustune cizer.
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {cokgenYol, Nokta} from './Egri';

export type IzlemeVerisi = {
	genislik: number;
	yukseklik: number;
	yuz: {x: number; y: number; w: number; h: number};
	noktalar: Record<string, Nokta[]>;
	konturlar: Record<string, Nokta[]>;
};

const KONTUR_RENK: Record<string, string> = {siluet: '#00E5FF', ten: '#FF3D7F', koyu: '#FFD600'};

export const IzlemeGorunumu: React.FC<{izleme: IzlemeVerisi; referans: string; olcek: number}> = ({izleme, referans, olcek}) => (
	<AbsoluteFill style={{backgroundColor: '#3A3F44'}}>
		<Img src={referans} style={{position: 'absolute', width: izleme.genislik * olcek, height: izleme.yukseklik * olcek}} />
		<svg width={izleme.genislik * olcek} height={izleme.yukseklik * olcek} style={{position: 'absolute'}}>
			<g transform={`scale(${olcek})`}>
				{Object.entries(izleme.konturlar).map(([ad, n]) => (
					<path key={ad} d={cokgenYol(n, true)} fill="none" stroke={KONTUR_RENK[ad] ?? '#fff'} strokeWidth={5} />
				))}
				{Object.entries(izleme.noktalar).map(([ad, n]) =>
					n.map((q, i) => <circle key={ad + i} cx={q[0]} cy={q[1]} r={6} fill="#76FF03" stroke="#000" strokeWidth={1.5} />),
				)}
				{Array.from({length: Math.floor(izleme.yukseklik / 100) + 1}, (_, i) => (
					<g key={'y' + i}>
						<line x1={0} x2={izleme.genislik} y1={i * 100} y2={i * 100} stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
						<text x={6} y={i * 100 - 6} fill="#fff" fontSize={28} fontFamily="Helvetica">{i * 100}</text>
					</g>
				))}
				{Array.from({length: Math.floor(izleme.genislik / 100) + 1}, (_, i) => (
					<g key={'x' + i}>
						<line y1={0} y2={izleme.yukseklik} x1={i * 100} x2={i * 100} stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
						<text y={30} x={i * 100 + 4} fill="#fff" fontSize={28} fontFamily="Helvetica">{i * 100}</text>
					</g>
				))}
			</g>
		</svg>
	</AbsoluteFill>
);
