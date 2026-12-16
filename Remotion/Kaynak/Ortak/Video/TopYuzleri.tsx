// Ulke toplarinin (UlkeTopu) yuzune, bayrak zemininin ustune cizilen tarihi amblemler: ortak bilesen (Kural 9). UlkeTopu'nun
// `icerik` alanina verilir; topun D x D kutusuna gore cizilir.
import React from 'react';
import {Img, staticFile} from 'remotion';

// Nazi Almanyasi ulusal bayragi (15 Eylul 1935 - Mayis 1945): duz kirmizi zemin (#DD0000) uzerinde gozlerin altinda beyaz
// daire ve 45 derece donuk siyah gamali hac (Public/Ortak/Bayrak/HakenkreuzDiski.svg ile ayni cizim). Yalnizca tarih
// anlatiminda (egitim ve belgesel baglami) kullanilir; kanal sahibinin karari 2026-11-24.
const GAMALI_HAC = 'M2,0 H5 V1 H3 V2 H5 V5 H4 V3 H3 V5 H0 V4 H2 V3 H0 V0 H1 V2 H2 Z';
export const NaziAlmanyaYuzu: React.FC<{cap: number}> = ({cap}) => {
	const D = cap;
	const cx = D * 0.5;
	const cy = D * 0.765;
	const r = D * 0.185;
	// 1936 yonetmeligi: hac yuksekligin 1/2'si, daire capi 3/4'u -> kosegen yarisi dairenin %94'u
	const k = (r * 0.943 * Math.SQRT2) / 5;
	return (
		<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0}}>
			<circle cx={cx} cy={cy} r={r} fill="#FFFFFF" />
			<g transform={`translate(${cx.toFixed(2)} ${cy.toFixed(2)}) rotate(45) scale(${k.toFixed(4)}) translate(-2.5 -2.5)`}>
				<path d={GAMALI_HAC} fill="#000000" />
			</g>
		</svg>
	);
};

// Sovyetler Birligi (1936 bayragi): duz kirmizi zemin (#C20A0A) uzerinde sol ustte, bayraktaki kanton konumunda orak-cekic
// ve kenarli yildiz (Public/Ortak/Bayrak/SovyetAmblem1936.png, 263 x 346 oraninda).
export const SovyetYuzu: React.FC<{cap: number}> = ({cap}) => (
	<Img src={staticFile('Ortak/Bayrak/SovyetAmblem1936.png')} style={{position: 'absolute', left: cap * 0.19, top: cap * 0.1, width: cap * 0.2, height: cap * 0.2 * (346 / 263), maxWidth: 'none'}} />
);

// Polonya-Litvanya Birligi (1569-1795) donem simgesi: kirmizi-beyaz-kirmizi seritler (Public/Ortak/Bayrak/
// PolonyaLitvanya1610Seritler.svg) ve gozlerin altinda altin kenarli kirmizi kalkanda sadelestirilmis tacli Beyaz Kartal.
// Birligin resmi ulusal bayragi yoktu; bu kanalin sadelestirilmis cizimidir (Vasa donemi kraliyet sancaklarinin duzeni).
export const PolonyaLitvanyaYuzu: React.FC<{cap: number}> = ({cap}) => {
	const D = cap;
	const g = D * 0.34;
	return (
		<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0}}>
			<g transform={`translate(${(D / 2 - g / 2).toFixed(1)} ${(D * 0.56).toFixed(1)}) scale(${(g / 100).toFixed(4)})`}>
				<path d="M6,4 H94 V58 Q94,84 50,100 Q6,84 6,58 Z" fill="#C8102E" stroke="#F2D27A" strokeWidth={7} strokeLinejoin="round" />
				<g fill="#FFFFFF" stroke="#7A0A1C" strokeWidth={1.4} strokeLinejoin="round">
					{/* kanatlar */}
					<path d="M44,36 L18,22 L14,30 L20,33 L11,38 L19,42 L12,48 L22,51 L17,57 L30,57 L44,52 Z" />
					<path d="M56,36 L82,22 L86,30 L80,33 L89,38 L81,42 L88,48 L78,51 L83,57 L70,57 L56,52 Z" />
					{/* govde, kuyruk, bas */}
					<ellipse cx={50} cy={46} rx={8} ry={15} />
					<path d="M44,58 L38,76 L50,71 L62,76 L56,58 Z" />
					<circle cx={50} cy={27} r={6} />
				</g>
				{/* tac */}
				<path d="M43,20 L44,13 L47,17 L50,11 L53,17 L56,13 L57,20 Z" fill="#F2D27A" stroke="#7A5A12" strokeWidth={1.2} strokeLinejoin="round" />
			</g>
		</svg>
	);
};
