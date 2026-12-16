// AskeriSimgeler: haritalarda ve sayi panellerinde askeri ogeleri nokta veya geometrik sekil yerine taninir silutlerle
// cizer (ortak bilesen, Kural 9). Silutler ustten gorunumdur (harita mantigi); burun/on taraf -y yonundedir, `aci` derece
// cinsinden saat yonunde dondurur (0 = kuzey/yukari). Boyut `boy` piksel cinsinden simgenin uzun kenaridir.
// Renk, kontur ve opaklik disaridan verilir; ayni simgeler her videoda farkli bir gorunumle kullanilabilir.
// NATO tarzi birlik isareti (APP-6 sadelestirilmis): cerceve, piyade carpisi, hava indirme yayi, kademe isareti.
import React from 'react';

export type AskeriSimgeTuru = 'ucak' | 'planor' | 'gemi' | 'tank' | 'parasut' | 'top' | 'patlama' | 'atli';

// Birim kare icinde (-0.5..0.5) yollar
const UCAK =
	// govde (sivri burun, ince kuyruk)
	'M0,-0.46 C0.045,-0.44 0.055,-0.36 0.055,-0.25 L0.05,0.3 L0.025,0.44 L-0.025,0.44 L-0.05,0.3 L-0.055,-0.25 C-0.055,-0.36 -0.045,-0.44 0,-0.46 Z ' +
	// kanatlar (uclara dogru daralan)
	'M-0.5,-0.06 L0.5,-0.06 L0.48,0.02 L0.06,0.06 L-0.06,0.06 L-0.48,0.02 Z ' +
	// motorlar
	'M-0.2,-0.2 L-0.14,-0.2 L-0.13,0.03 L-0.21,0.03 Z M0.14,-0.2 L0.2,-0.2 L0.21,0.03 L0.13,0.03 Z ' +
	// yatay kuyruk
	'M-0.17,0.36 L0.17,0.36 L0.16,0.42 L-0.16,0.42 Z';

const PLANOR =
	'M0,-0.48 C0.04,-0.46 0.05,-0.38 0.05,-0.28 L0.04,0.34 L0.02,0.46 L-0.02,0.46 L-0.04,0.34 L-0.05,-0.28 C-0.05,-0.38 -0.04,-0.46 0,-0.48 Z ' +
	'M-0.5,-0.2 L0.5,-0.2 L0.49,-0.13 L0.05,-0.1 L-0.05,-0.1 L-0.49,-0.13 Z ' +
	'M-0.15,0.37 L0.15,0.37 L0.14,0.43 L-0.14,0.43 Z';

const GEMI_GOVDE = 'M0,-0.5 C0.11,-0.36 0.14,-0.18 0.14,0.05 L0.13,0.4 L0.09,0.5 L-0.09,0.5 L-0.13,0.4 L-0.14,0.05 C-0.14,-0.18 -0.11,-0.36 0,-0.5 Z';
const GEMI_UST = 'M-0.065,-0.08 L0.065,-0.08 L0.065,0.22 L-0.065,0.22 Z';

const TANK_PALET = 'M-0.36,-0.32 L-0.2,-0.32 L-0.2,0.48 L-0.36,0.48 Z M0.2,-0.32 L0.36,-0.32 L0.36,0.48 L0.2,0.48 Z';
const TANK_GOVDE = 'M-0.24,-0.27 L0.24,-0.27 L0.24,0.44 L-0.24,0.44 Z';
const TANK_NAMLU = 'M-0.035,-0.62 L0.035,-0.62 L0.035,-0.05 L-0.035,-0.05 Z';

// Paraşüt: kubbe (alt kenari dalgali), ipler, asker
const PARASUT_KUBBE = 'M-0.5,-0.08 A0.5,0.42 0 0 1 0.5,-0.08 Q0.375,-0.17 0.25,-0.08 Q0.125,-0.17 0,-0.08 Q-0.125,-0.17 -0.25,-0.08 Q-0.375,-0.17 -0.5,-0.08 Z';
const PARASUT_IP = 'M-0.48,-0.08 L0,0.28 M-0.2,-0.11 L0,0.28 M0.2,-0.11 L0,0.28 M0.48,-0.08 L0,0.28';

// Top (yandan): namlu, kalkan, tekerlek
const TOP_NAMLU = 'M-0.08,-0.06 L0.5,-0.24 L0.52,-0.17 L-0.04,0.04 Z';
const TOP_KALKAN = 'M-0.2,-0.14 L0.06,-0.2 L0.08,0.16 L-0.22,0.16 Z';
const TOP_AYAK = 'M-0.16,0.08 L-0.5,0.32 L-0.47,0.37 L-0.1,0.16 Z';

// Atli okcu (yandan, sola dortnala; Mogol Imparatorlugu Shorts'u, 2026-12-03): at, sivri baslikli binici ve gerilmis kompozit
// yay. Yandan cizim haritada ustten gorunumden daha taninir oldugu icin bu simge `aci` yerine `aynala` ile yon degistirir.
const ATLI_AT =
	'M0.26,0.0 C0.25,-0.07 0.12,-0.1 -0.1,-0.09 L-0.2,-0.19 L-0.33,-0.25 L-0.45,-0.19 L-0.44,-0.14 L-0.31,-0.12 L-0.21,0.0 ' +
	'C-0.18,0.08 -0.1,0.11 0.0,0.11 L0.17,0.1 C0.25,0.09 0.27,0.05 0.26,0.0 Z ' +
	// bacaklar (dortnala: on bacaklar ileri, arka bacaklar geri uzanir)
	'M-0.17,0.04 L-0.37,0.19 L-0.35,0.22 L-0.13,0.08 Z M-0.11,0.08 L-0.25,0.31 L-0.21,0.32 L-0.06,0.1 Z ' +
	'M0.14,0.06 L0.37,0.23 L0.39,0.2 L0.2,0.03 Z M0.09,0.09 L0.21,0.34 L0.17,0.35 L0.03,0.1 Z ' +
	// kuyruk ve yele
	'M0.24,-0.02 C0.35,-0.03 0.43,0.04 0.48,0.13 C0.39,0.09 0.32,0.07 0.23,0.04 Z M-0.2,-0.2 L-0.12,-0.12 L-0.16,-0.1 L-0.24,-0.18 Z';
const ATLI_BINICI =
	'M-0.05,-0.08 C-0.07,-0.18 -0.05,-0.28 -0.01,-0.31 L0.06,-0.29 C0.08,-0.2 0.09,-0.12 0.09,-0.08 Z ' +
	'M-0.06,-0.37 A0.055,0.055 0 1 1 0.05,-0.37 A0.055,0.055 0 1 1 -0.06,-0.37 Z M-0.06,-0.39 L0.0,-0.5 L0.06,-0.39 Z ' +
	// kompozit yay (uclari geri kivrik) ve kirisi ceken kol
	'M-0.13,-0.48 C-0.18,-0.47 -0.23,-0.38 -0.22,-0.32 C-0.23,-0.26 -0.18,-0.18 -0.13,-0.17 L-0.12,-0.2 C-0.17,-0.22 -0.2,-0.28 -0.19,-0.32 ' +
	'C-0.2,-0.37 -0.17,-0.43 -0.12,-0.45 Z M-0.02,-0.29 L-0.14,-0.34 L-0.13,-0.31 L-0.02,-0.26 Z';
const ATLI_KIRIS = 'M-0.125,-0.465 L0.02,-0.32 L-0.125,-0.185 M0.02,-0.32 L-0.3,-0.32';

const PATLAMA = (() => {
	const p: string[] = [];
	for (let i = 0; i < 16; i++) {
		const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
		const r = i % 2 === 0 ? 0.5 : 0.2;
		p.push(`${(Math.cos(a) * r).toFixed(3)},${(Math.sin(a) * r).toFixed(3)}`);
	}
	return 'M' + p.join(' L') + ' Z';
})();

export type AskeriSimgeAyar = {
	tur: AskeriSimgeTuru;
	x: number;
	y: number;
	boy: number;
	aci?: number;
	renk: string;
	kontur?: string; // simgeyi zeminden ayiran ince kenar
	konturKalinlik?: number; // piksel
	opaklik?: number;
	bos?: boolean; // yalnizca kontur (sayi panellerinde "kayip/eksik" anlami)
	aynala?: boolean; // yatay aynalama (yandan cizilen simgeler icin: 'atli' sola bakar, aynalaninca saga)
};

// Tek simge: SVG <g> olarak; bir <svg> icine yerlestirilir
export const AskeriSimge: React.FC<AskeriSimgeAyar> = ({tur, x, y, boy, aci = 0, renk, kontur = 'rgba(0,0,0,0.65)', konturKalinlik = 1.2, opaklik = 1, bos = false, aynala = false}) => {
	if (opaklik <= 0.001 || boy <= 0) return null;
	const sw = konturKalinlik / boy; // olcek icinde sabit piksel kalinligi
	const dolgu = bos ? 'none' : renk;
	const cizgi = bos ? renk : kontur;
	const cizgiK = bos ? Math.max(sw, 1.6 / boy) : sw;
	const ortak = {fill: dolgu, stroke: cizgi, strokeWidth: cizgiK, strokeLinejoin: 'round' as const};
	let icerik: React.ReactNode;
	switch (tur) {
		case 'ucak':
			icerik = <path d={UCAK} {...ortak} />;
			break;
		case 'planor':
			icerik = <path d={PLANOR} {...ortak} />;
			break;
		case 'gemi':
			icerik = (
				<>
					<path d={GEMI_GOVDE} {...ortak} />
					{bos ? null : <path d={GEMI_UST} fill={kontur} opacity={0.55} />}
				</>
			);
			break;
		case 'tank':
			icerik = (
				<>
					<path d={TANK_PALET} {...ortak} fill={bos ? 'none' : kontur} />
					<path d={TANK_GOVDE} {...ortak} />
					<path d={TANK_NAMLU} {...ortak} />
					<circle cx={0} cy={0.06} r={0.17} {...ortak} />
				</>
			);
			break;
		case 'parasut':
			icerik = (
				<>
					<path d={PARASUT_IP} fill="none" stroke={renk} strokeWidth={Math.max(sw * 0.8, 0.9 / boy)} opacity={0.85} />
					<path d={PARASUT_KUBBE} {...ortak} />
					<circle cx={0} cy={0.33} r={0.075} fill={renk} />
					<path d="M0,0.36 L0,0.5" stroke={renk} strokeWidth={0.1} strokeLinecap="round" />
				</>
			);
			break;
		case 'top':
			icerik = (
				<>
					<path d={TOP_AYAK} {...ortak} />
					<path d={TOP_NAMLU} {...ortak} />
					<path d={TOP_KALKAN} {...ortak} />
					<circle cx={-0.08} cy={0.28} r={0.17} {...ortak} />
				</>
			);
			break;
		case 'patlama':
			icerik = <path d={PATLAMA} {...ortak} />;
			break;
		case 'atli':
			icerik = (
				<>
					<path d={ATLI_KIRIS} fill="none" stroke={renk} strokeWidth={Math.max(sw, 1 / boy)} opacity={0.9} />
					<path d={ATLI_AT} {...ortak} />
					<path d={ATLI_BINICI} {...ortak} />
				</>
			);
			break;
	}
	return (
		<g transform={`translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${aci.toFixed(1)}) scale(${aynala ? -boy : boy},${boy})`} opacity={opaklik}>
			{icerik}
		</g>
	);
};

// NATO tarzi birlik isareti (sadelestirilmis APP-6): dikdortgen cerceve, piyade icin capraz, hava indirme icin altta yay,
// ustte kademe (XX = tumen), solda birlik numarasi. Dost birlik dikdortgen; dusman birlik eskenar dortgen.
export type BirlikIsaretiAyar = {
	x: number; // cercevenin merkezi
	y: number;
	genislik?: number;
	renk: string;
	zemin?: string;
	kademe?: string; // 'XX' tumen, 'III' alay, 'II' tabur
	numara?: string;
	piyade?: boolean;
	havaIndirme?: boolean;
	zirhli?: boolean;
	dusman?: boolean;
	opaklik?: number;
	yaziTipi?: string;
};

export const BirlikIsareti: React.FC<BirlikIsaretiAyar> = ({x, y, genislik = 64, renk, zemin = 'rgba(6,10,18,0.78)', kademe = 'XX', numara, piyade = true, havaIndirme = false, zirhli = false, dusman = false, opaklik = 1, yaziTipi}) => {
	if (opaklik <= 0.001) return null;
	const g = genislik;
	const h = g * 0.64;
	const sw = Math.max(2.5, g * 0.05);
	const sol = x - g / 2;
	const ust = y - h / 2;
	const cerceve = dusman ? (
		<path d={`M${x},${y - h * 0.78} L${x + g * 0.62},${y} L${x},${y + h * 0.78} L${x - g * 0.62},${y} Z`} fill={zemin} stroke={renk} strokeWidth={sw} strokeLinejoin="round" />
	) : (
		<rect x={sol} y={ust} width={g} height={h} fill={zemin} stroke={renk} strokeWidth={sw} />
	);
	return (
		<g opacity={opaklik}>
			{cerceve}
			{piyade && !dusman ? (
				<path d={`M${sol},${ust} L${sol + g},${ust + h} M${sol + g},${ust} L${sol},${ust + h}`} stroke={renk} strokeWidth={sw * 0.8} />
			) : null}
			{zirhli ? <ellipse cx={x} cy={y} rx={g * 0.3} ry={h * 0.24} fill="none" stroke={renk} strokeWidth={sw * 0.8} /> : null}
			{havaIndirme ? (
				<path d={`M${x - g * 0.26},${ust + h - sw * 0.6} Q${x - g * 0.13},${ust + h * 0.66} ${x},${ust + h - sw * 0.6} Q${x + g * 0.13},${ust + h * 0.66} ${x + g * 0.26},${ust + h - sw * 0.6}`} fill={zemin} stroke={renk} strokeWidth={sw * 0.8} />
			) : null}
			{kademe ? (
				<text x={x} y={ust - g * 0.08} textAnchor="middle" fontFamily={yaziTipi} fontWeight={800} fontSize={g * 0.3} letterSpacing={g * 0.02} fill={renk} stroke="rgba(0,0,0,0.7)" strokeWidth={g * 0.03} paintOrder="stroke">
					{kademe}
				</text>
			) : null}
			{numara ? (
				<text x={sol - g * 0.12} y={y + g * 0.11} textAnchor="end" fontFamily={yaziTipi} fontWeight={800} fontSize={g * 0.34} fill={renk} stroke="rgba(0,0,0,0.75)" strokeWidth={g * 0.035} paintOrder="stroke">
					{numara}
				</text>
			) : null}
		</g>
	);
};
