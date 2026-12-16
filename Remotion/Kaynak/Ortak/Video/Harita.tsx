// Ortak harita bileseni (Kural 9): Araclar/HaritaVerisi.py ciktisini cizer. Gorunum disaridan ayarlanir.
// Kara ve nehirler sabit bir projeksiyonda bir kez hesaplanir, kamera (merkez + zum) donusumle uygulanir.
// Bolgeler, rotalar, yerler ve yazilar her karede ekran uzayinda cizilir; boylece yazi ve cizgi kalinliklari sabit kalir.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoMercator} from 'd3-geo';
import {renkler, yaziTipleri} from './Kimlik';
import {AnahtarKare, anahtarKareYorumla, gorunurluk, ilerleme} from './Anim';

export type HaritaVerisi = {
	kutu: number[];
	kara: number[][][];
	nehirler: {ad: string; cizgiler: number[][][]}[];
	yerler: {ad: string; lon: number; lat: number}[];
};

export type HaritaYeri = {
	ad: string; // veri.yerler icindeki ad; lon/lat verilirse veri gerekmez
	etiket?: string;
	lon?: number;
	lat?: number;
	bas: number;
	bitis?: number;
	tur?: 'baskent' | 'kent' | 'nokta';
	yon?: 'sag' | 'sol' | 'ust' | 'alt';
	vurgu?: boolean;
};
export type HaritaBolgesi = {
	poligon: number[][];
	bas: number;
	sure?: number;
	bitis?: number;
	renk?: string;
	opaklik?: number;
	cizgi?: string;
	desen?: 'duz' | 'tarama'; // tarama: oyma baski tarzi capraz cizgiler
	denizeTasar?: boolean; // varsayilan olarak bolge karayla sinirlanir
	anakara?: boolean; // bolge yalnizca en buyuk kara parcasiyla sinirlanir; adalar bolgeye girmez
};
export type HaritaRotasi = {
	noktalar: number[][];
	bas: number;
	sure: number;
	bitis?: number;
	renk?: string;
	kalinlik?: number;
	kesikli?: boolean;
	ok?: boolean;
};
export type HaritaYazisi = {
	metin: string;
	lon: number;
	lat: number;
	bas: number;
	bitis?: number;
	boyut?: number;
	renk?: string;
	aralik?: number;
	italik?: boolean;
	aci?: number;
};

export type HaritaRenkleri = {deniz: string; tarama: string; kara: string; kiyi: string; kiyiHale: string; nehir: string; etiket: string};

export type HaritaProps = {
	veri: HaritaVerisi;
	kamera: AnahtarKare<number[]>[]; // deger: [boylam, enlem, zum]; zum 1 tum kutuyu sigdirir
	nehirler?: string[];
	yerler?: HaritaYeri[];
	bolgeler?: HaritaBolgesi[];
	rotalar?: HaritaRotasi[];
	yazilar?: HaritaYazisi[];
	renk?: Partial<HaritaRenkleri>;
	denizTarama?: boolean;
	taramaAralik?: number; // ekranda piksel
	kiyiHaleKalinlik?: number; // ekranda piksel; 0 haleyi kapatir
	kiyiHaleOpaklik?: number;
	// Videoya ozgu cizimler icin ayni kamerayla ekran uzayi: kara ve kiyinin ustune, yazi ve yerlerin altina cizilir
	ustKatman?: (h: {ekran: (lon: number, lat: number) => [number, number]; zum: number}) => React.ReactNode;
};

const varsayilanRenk: HaritaRenkleri = {
	deniz: renkler.kagit,
	tarama: renkler.petrolAcik,
	kara: renkler.kum,
	kiyi: renkler.murekkep,
	kiyiHale: renkler.petrol,
	nehir: renkler.petrol,
	etiket: renkler.murekkep,
};

const yolYaz = (noktalar: number[][], kapali: boolean) =>
	noktalar.length ? 'M' + noktalar.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L') + (kapali ? 'Z' : '') : '';

// Catmull-Rom egrisi: rotalari yumusak cizer
const egriYaz = (p: number[][]) => {
	if (p.length < 3) return yolYaz(p, false);
	let d = `M${p[0][0]},${p[0][1]}`;
	for (let i = 0; i < p.length - 1; i++) {
		const a = p[i - 1] ?? p[i];
		const b = p[i];
		const c = p[i + 1];
		const e = p[i + 2] ?? c;
		const k1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
		const k2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
		d += `C${k1[0]},${k1[1]} ${k2[0]},${k2[1]} ${c[0]},${c[1]}`;
	}
	return d;
};

// Kapali Catmull-Rom egrisi: bolge sinirlarini yumusak cizer (yaklasik sinirlarin kose izlenimi vermemesi icin)
const kapaliEgriYaz = (p: number[][]) => {
	const n = p.length;
	if (n < 3) return yolYaz(p, true);
	let d = `M${p[0][0]},${p[0][1]}`;
	for (let i = 0; i < n; i++) {
		const a = p[(i - 1 + n) % n];
		const b = p[i];
		const c = p[(i + 1) % n];
		const e = p[(i + 2) % n];
		d += `C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`;
	}
	return d + 'Z';
};

export const Harita: React.FC<HaritaProps> = ({
	veri,
	kamera,
	nehirler = [],
	yerler = [],
	bolgeler = [],
	rotalar = [],
	yazilar = [],
	renk,
	denizTarama = true,
	taramaAralik = 9,
	kiyiHaleKalinlik = 9,
	kiyiHaleOpaklik = 0.28,
	ustKatman,
}) => {
	const kare = useCurrentFrame();
	const {width: W, height: H} = useVideoConfig();
	const r = {...varsayilanRenk, ...renk};

	const {proj, karaYolu, nehirYolu, anakaraYolu} = useMemo(() => {
		const [x0, y0, x1, y1] = veri.kutu;
		const p = geoMercator().fitExtent(
			[
				[0, 0],
				[W, H],
			],
			{type: 'MultiPoint', coordinates: [[x0, y0], [x1, y1], [x0, y1], [x1, y0]]},
		);
		const projekte = (n: number[][]) => n.map((q) => p([q[0], q[1]]) as [number, number]);
		const kara = veri.kara.map((h) => yolYaz(projekte(h), true)).join('');
		const nehir = veri.nehirler
			.filter((n) => nehirler.includes(n.ad))
			.flatMap((n) => n.cizgiler.map((c) => yolYaz(projekte(c), false)))
			.join('');
		// Anakara: alani en buyuk kara poligonu (boylam-enlem duzleminde ayakkabi bagi formulu)
		const alan = (h: number[][]) => Math.abs(h.reduce((t, q, i) => t + q[0] * h[(i + 1) % h.length][1] - h[(i + 1) % h.length][0] * q[1], 0)) / 2;
		const anakara = veri.kara.reduce((enBuyuk, h) => (alan(h) > alan(enBuyuk) ? h : enBuyuk), veri.kara[0]);
		return {proj: p, karaYolu: kara, nehirYolu: nehir, anakaraYolu: yolYaz(projekte(anakara), true)};
	}, [veri, W, H, nehirler]);

	// Kamera: zum logaritmik yorumlanir (yakinlasma esit hizda hissedilir)
	const kameraLog = useMemo(() => kamera.map((k) => ({kare: k.kare, deger: [k.deger[0], k.deger[1], Math.log(k.deger[2])]})), [kamera]);
	const [klon, klat, kzLog] = anahtarKareYorumla(kare, kameraLog);
	const z = Math.exp(kzLog);
	const c = proj([klon, klat]) as [number, number];
	const ekran = (lon: number, lat: number): [number, number] => {
		const q = proj([lon, lat]) as [number, number];
		return [(q[0] - c[0]) * z + W / 2, (q[1] - c[1]) * z + H / 2];
	};
	const donusum = `translate(${W / 2 - c[0] * z} ${H / 2 - c[1] * z}) scale(${z})`;

	const yerBul = (y: HaritaYeri): [number, number] | null => {
		if (y.lon !== undefined && y.lat !== undefined) return [y.lon, y.lat];
		const v = veri.yerler.find((q) => q.ad === y.ad);
		return v ? [v.lon, v.lat] : null;
	};

	return (
		<AbsoluteFill>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<pattern id="denizTarama" patternUnits="userSpaceOnUse" width={W} height={taramaAralik / z}>
						<line x1={-W} x2={W * 4} y1={taramaAralik / z / 2} y2={taramaAralik / z / 2} stroke={r.tarama} strokeWidth={1.1 / z} opacity={0.55} />
					</pattern>
					<clipPath id="karaKlip">
						<path d={karaYolu} transform={donusum} />
					</clipPath>
					{bolgeler.some((b) => b.anakara) ? (
						<clipPath id="anakaraKlip">
							<path d={anakaraYolu} transform={donusum} />
						</clipPath>
					) : null}
					{bolgeler.map((b, i) => (
						<pattern key={`d${i}`} id={`bolgeTarama${i}`} patternUnits="userSpaceOnUse" width={12} height={12} patternTransform="rotate(-35)">
							<rect width={12} height={12} fill={b.renk ?? renkler.elektron} fillOpacity={0.22} />
							<line x1={0} y1={6} x2={12} y2={6} stroke={b.renk ?? renkler.elektron} strokeWidth={3.2} strokeOpacity={0.85} />
						</pattern>
					))}
				</defs>
				<rect width={W} height={H} fill={r.deniz} />
				<g transform={donusum}>
					{denizTarama ? <rect x={-W * 2} y={-H * 2} width={W * 6} height={H * 6} fill="url(#denizTarama)" /> : null}
					{kiyiHaleKalinlik > 0 ? (
						<path d={karaYolu} fill="none" stroke={r.kiyiHale} strokeOpacity={kiyiHaleOpaklik} strokeWidth={kiyiHaleKalinlik} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
					) : null}
					<path d={karaYolu} fill={r.kara} stroke={r.kiyi} strokeWidth={1.8} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
					{nehirYolu ? <path d={nehirYolu} fill="none" stroke={r.nehir} strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinecap="round" /> : null}
				</g>

				{bolgeler.map((b, i) => {
					const t = ilerleme(kare, b.bas, b.sure ?? 30);
					const g = gorunurluk(kare, b.bas, b.sure ?? 30, b.bitis);
					if (g <= 0) return null;
					const d = kapaliEgriYaz(b.poligon.map((q) => ekran(q[0], q[1])));
					const dolgu = b.desen === 'tarama' ? `url(#bolgeTarama${i})` : b.renk ?? renkler.elektron;
					return (
						<g key={`b${i}`} opacity={g} clipPath={b.denizeTasar ? undefined : b.anakara ? 'url(#anakaraKlip)' : 'url(#karaKlip)'}>
							<path d={d} fill={dolgu} fillOpacity={(b.opaklik ?? (b.desen === 'tarama' ? 1 : 0.35)) * t} stroke="none" />
							<path d={d} fill="none" stroke={b.cizgi ?? renkler.crimson} strokeWidth={3} strokeDasharray="10 7" strokeLinejoin="round" />
						</g>
					);
				})}

				{rotalar.map((ro, i) => {
					const t = ilerleme(kare, ro.bas, ro.sure);
					const g = gorunurluk(kare, ro.bas, 1, ro.bitis);
					if (t <= 0 || g <= 0) return null;
					const nokta = ro.noktalar.map((q) => ekran(q[0], q[1]));
					const d = egriYaz(nokta);
					const son = nokta[nokta.length - 1];
					const once = nokta[nokta.length - 2] ?? nokta[0];
					const aci = (Math.atan2(son[1] - once[1], son[0] - once[0]) * 180) / Math.PI;
					const kalinlik = ro.kalinlik ?? 4;
					return (
						<g key={`r${i}`} opacity={g}>
							<mask id={`rotaMaske${i}`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
								<path d={d} fill="none" stroke="white" strokeWidth={kalinlik * 4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} strokeLinecap="round" />
							</mask>
							<path
								d={d}
								fill="none"
								stroke={ro.renk ?? renkler.crimson}
								strokeWidth={kalinlik}
								strokeLinecap="round"
								strokeDasharray={ro.kesikli ? `${kalinlik * 3} ${kalinlik * 2.2}` : undefined}
								mask={`url(#rotaMaske${i})`}
							/>
							{ro.ok !== false && t > 0.98 ? (
								<polygon points="0,-9 18,0 0,9" fill={ro.renk ?? renkler.crimson} transform={`translate(${son[0]} ${son[1]}) rotate(${aci})`} />
							) : null}
						</g>
					);
				})}
			</svg>

			{ustKatman ? <AbsoluteFill>{ustKatman({ekran, zum: z})}</AbsoluteFill> : null}

			{yazilar.map((y, i) => {
				const g = gorunurluk(kare, y.bas, 18, y.bitis);
				if (g <= 0) return null;
				const [x, yy] = ekran(y.lon, y.lat);
				return (
					<div
						key={`y${i}`}
						style={{
							position: 'absolute',
							left: x,
							top: yy,
							transform: `translate(-50%, -50%) rotate(${y.aci ?? 0}deg)`,
							opacity: g,
							fontFamily: y.italik ? yaziTipleri.baslikItalik : yaziTipleri.etiket,
							fontStyle: y.italik ? 'italic' : 'normal',
							fontSize: y.boyut ?? 34,
							fontWeight: 700,
							letterSpacing: `${y.aralik ?? 0.32}em`,
							color: y.renk ?? r.etiket,
							whiteSpace: 'nowrap',
						}}
					>
						{y.metin}
					</div>
				);
			})}

			{yerler.map((y, i) => {
				const konum = yerBul(y);
				const g = gorunurluk(kare, y.bas, 12, y.bitis);
				if (!konum || g <= 0) return null;
				const [x, yy] = ekran(konum[0], konum[1]);
				const tur = y.tur ?? 'kent';
				const buyume = 0.6 + 0.4 * ilerleme(kare, y.bas, 14);
				const boyut = tur === 'baskent' ? 15 : tur === 'kent' ? 11 : 8;
				const yon = y.yon ?? 'sag';
				const etiketKonum: React.CSSProperties =
					yon === 'sag'
						? {left: x + boyut + 10, top: yy, transform: 'translateY(-50%)'}
						: yon === 'sol'
							? {left: x - boyut - 10, top: yy, transform: 'translate(-100%, -50%)'}
							: yon === 'ust'
								? {left: x, top: yy - boyut - 8, transform: 'translate(-50%, -100%)'}
								: {left: x, top: yy + boyut + 8, transform: 'translate(-50%, 0)'};
				return (
					<React.Fragment key={`k${i}`}>
						<svg width={boyut * 3} height={boyut * 3} style={{position: 'absolute', left: x - boyut * 1.5, top: yy - boyut * 1.5, opacity: g, overflow: 'visible'}}>
							<g transform={`translate(${boyut * 1.5} ${boyut * 1.5}) scale(${buyume})`}>
								{tur === 'baskent' ? <circle r={boyut} fill={renkler.kagit} stroke={renkler.murekkep} strokeWidth={3} /> : null}
								<circle r={tur === 'baskent' ? boyut * 0.5 : boyut / 2} fill={y.vurgu ? renkler.crimson : renkler.murekkep} />
							</g>
						</svg>
						<div
							style={{
								position: 'absolute',
								...etiketKonum,
								opacity: g,
								fontFamily: yaziTipleri.etiket,
								fontWeight: 700,
								fontSize: tur === 'baskent' ? 40 : 32,
								letterSpacing: '0.06em',
								color: r.etiket,
								whiteSpace: 'nowrap',
								textShadow: `0 0 6px ${renkler.kagit}, 0 0 3px ${renkler.kagit}, 0 0 12px ${renkler.kagit}`,
							}}
						>
							{y.etiket ?? y.ad}
						</div>
					</React.Fragment>
				);
			})}
		</AbsoluteFill>
	);
};
