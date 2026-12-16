// Kanal profil resmi (800x800, YouTube daireye kirpar). Zemin, halkalar ve portre stili disaridan verilir.
// Zemin ve ust katman CSS arka plan degeridir (duz renk veya gradyan).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PortreStili} from '../Ortak/PortreStilleri';
import {StilizePortre, YuzKutusu} from '../Ortak/StilizePortre';
import {CizgiKarakter, CizgiKarakterProps} from '../Ortak/CizgiKarakter';

export type Halka = {yaricap: number; kalinlik: number; renk: string};

export type ProfilResmiProps = {
	zemin: string;
	icZemin?: string;
	icYaricap: number; // portrenin alt kisminin kirpildigi daire (tuval genisligine oran)
	tasma: boolean; // portrenin ust kismi dairenin disina tasar
	halkalar: Halka[];
	boncukHalka?: {yaricap: number; adet: number; boyut: number; renk: string}; // antik sikke kenari
	karakter?: Omit<CizgiKarakterProps, 'genislik' | 'yukseklik'>;
	portre?: {
		kaynak: string;
		yuz: YuzKutusu;
		yuzGenislikOrani: number;
		merkezX: number;
		merkezY: number;
		stil: PortreStili;
		filtre?: string; // CSS filtresi (ornegin zemine dusen yumusak golge)
	};
	ustKatman?: string; // portrenin ustunde, daire icinde (ornegin kenarlari karartan vinyet)
};

const BOYUT = 800;

export const ProfilResmi: React.FC<ProfilResmiProps> = ({zemin, icZemin, icYaricap, tasma, halkalar, boncukHalka, portre, karakter, ustKatman}) => {
	const m = BOYUT / 2;
	const r = icYaricap * BOYUT;
	return (
		<AbsoluteFill style={{background: zemin}}>
			<svg width={BOYUT} height={BOYUT} style={{position: 'absolute', inset: 0}}>
				<defs>
					<clipPath id="PortreKirp" clipPathUnits="userSpaceOnUse">
						<circle cx={m} cy={m} r={r} />
						{tasma ? <rect x={0} y={0} width={BOYUT} height={m} /> : null}
					</clipPath>
				</defs>
				{icZemin ? <circle cx={m} cy={m} r={r} fill={icZemin} /> : null}
				{boncukHalka
					? Array.from({length: boncukHalka.adet}, (_, i) => {
							const a = (i / boncukHalka.adet) * Math.PI * 2;
							const br = boncukHalka.yaricap * BOYUT;
							return <circle key={i} cx={m + Math.cos(a) * br} cy={m + Math.sin(a) * br} r={boncukHalka.boyut} fill={boncukHalka.renk} />;
						})
					: null}
				{halkalar.map((h, i) => (
					<circle key={i} cx={m} cy={m} r={h.yaricap * BOYUT} fill="none" stroke={h.renk} strokeWidth={h.kalinlik} />
				))}
			</svg>
			<div style={{position: 'absolute', inset: 0, clipPath: 'url(#PortreKirp)'}}>
				{portre ? (
					<StilizePortre {...portre} genislik={BOYUT} yukseklik={BOYUT} style={portre.filtre ? {filter: portre.filtre} : undefined} />
				) : null}
				{karakter ? <CizgiKarakter {...karakter} genislik={BOYUT} yukseklik={BOYUT} /> : null}
			</div>
			{/* Ust katman tum tuvale yayilir; daire kenarinda zeminle portre arasinda cizgi olusmaz */}
			{ustKatman ? <AbsoluteFill style={{background: ustKatman}} /> : null}
		</AbsoluteFill>
	);
};
