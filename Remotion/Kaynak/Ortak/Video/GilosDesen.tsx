// Ortak giyos (guilloche) desenleri (Kural 9): banknot ve senet gravurlerindeki ic ice gecen dalgali cizgiler.
// Rozet: r(t) = R + A sin(n t + faz_k) + B sin(m t); serit: duz bir bant boyunca faz kaydirilmis sinus dalgalari.
// Her iki desen de SVG <g> olarak doner; renk, kalinlik, opaklik ve donus disaridan verilir.
import React from 'react';

const yol = (noktalar: [number, number][], kapali: boolean) =>
	noktalar.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join('') + (kapali ? 'Z' : '');

export type GilosRozetAyari = {
	yaricap: number;
	genlik: number; // ana dalganin genligi
	dalga: number; // tur basina ana dalga sayisi
	ikinciGenlik?: number;
	ikinciDalga?: number;
	cizgi: number; // ic ice gecen egri sayisi
	kalinlik: number;
	renk: string;
	opaklik?: number;
	donus?: number; // derece
	cozunurluk?: number; // egri basina nokta
	yaricapKaydir?: number; // her egride yaricapa eklenen miktar (bant genisligi)
};

export const gilosRozetYollari = (a: GilosRozetAyari) => {
	const N = a.cozunurluk ?? 720;
	const yollar: string[] = [];
	for (let k = 0; k < a.cizgi; k++) {
		const faz = (k / a.cizgi) * Math.PI * 2;
		const R = a.yaricap + (a.yaricapKaydir ?? 0) * (k / Math.max(1, a.cizgi - 1) - 0.5);
		const n: [number, number][] = [];
		for (let i = 0; i < N; i++) {
			const t = (i / N) * Math.PI * 2;
			const r = R + a.genlik * Math.sin(a.dalga * t + faz) + (a.ikinciGenlik ?? 0) * Math.sin((a.ikinciDalga ?? 0) * t);
			n.push([r * Math.cos(t), r * Math.sin(t)]);
		}
		yollar.push(yol(n, true));
	}
	return yollar;
};

export const GilosRozet: React.FC<GilosRozetAyari & {x?: number; y?: number}> = ({x = 0, y = 0, ...a}) => {
	const yollar = React.useMemo(() => gilosRozetYollari(a), [a.yaricap, a.genlik, a.dalga, a.ikinciGenlik, a.ikinciDalga, a.cizgi, a.cozunurluk, a.yaricapKaydir]);
	return (
		<g transform={`translate(${x} ${y}) rotate(${a.donus ?? 0})`} opacity={a.opaklik ?? 1} fill="none" stroke={a.renk} strokeWidth={a.kalinlik}>
			{yollar.map((d, i) => (
				<path key={i} d={d} />
			))}
		</g>
	);
};

export type GilosSeritAyari = {
	uzunluk: number;
	genlik: number;
	dalgaBoyu: number;
	cizgi: number;
	kalinlik: number;
	renk: string;
	opaklik?: number;
	kayma?: number; // dalgalarin serit boyunca kaymasi (animasyon icin)
};

// Yatay serit: (0,0)'dan (uzunluk,0)'a; dikey kullanim icin disaridan dondurulur
export const GilosSerit: React.FC<GilosSeritAyari & {transform?: string}> = ({transform, ...a}) => {
	const yollar = React.useMemo(() => {
		const out: string[] = [];
		const adim = Math.max(2, a.dalgaBoyu / 24);
		for (let k = 0; k < a.cizgi; k++) {
			const faz = (k / a.cizgi) * Math.PI;
			const n: [number, number][] = [];
			for (let x = 0; x <= a.uzunluk + 0.01; x += adim) {
				const t = ((x + (a.kayma ?? 0)) / a.dalgaBoyu) * Math.PI * 2;
				n.push([x, a.genlik * Math.sin(t + faz) * Math.cos(t * 0.5 - faz * 0.5)]);
			}
			out.push(yol(n, false));
		}
		return out;
	}, [a.uzunluk, a.genlik, a.dalgaBoyu, a.cizgi, a.kayma]);
	return (
		<g transform={transform} opacity={a.opaklik ?? 1} fill="none" stroke={a.renk} strokeWidth={a.kalinlik}>
			{yollar.map((d, i) => (
				<path key={i} d={d} />
			))}
		</g>
	);
};
