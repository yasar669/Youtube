// Kore videosu: bolum kartlari, baslik karti, Seul sayaci ve tipografik kartlar (bu videoya ozgu tasarim, Kural 9).
// Bolum kartlarinin solunda yarimadanin silueti durur; 38. paralel her kartta o bolumdeki halindedir: ince kalem cizgisi,
// iki yanda renklenen yarilar, silinmis iz, yeniden cizilen kalin cizgi ve sonunda tas gibi serit.
import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {k01} from './Veri';
import {yumusak} from '../../Ortak/Video/Anim';
import {cizgiYolu} from '../../Ortak/Video/HaritaKatmanlari';
import {lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {GrafitCizgi} from './Grafit';
import {DMZ_GUNEY, DMZ_KUZEY, KORE_HALKALARI, LonLat, MDL, PARALEL_38} from './Harita';
import {R, Y} from './Stil';

const yum = (v: number) => yumusak(k01(v));

// Kart zemini ve yazilari (2026-11-22 revizyonu, CLAUDE.md Kural 14: video karanlik tasarlanmaz). Siyah zemin yerine acik
// celik grisi zemin ve koyu murekkep yazi; 1945 kagit haritasi motifiyle uyumlu. Harita ustundeki tarih gostergesi ve Seul
// sayaci beyaz kalir (R).
export const K = {zemin: '#DFE4E9', yazi: '#1E2228', yaziSoluk: 'rgba(30, 34, 40, 0.62)', altin: '#9C7614', kalem: '#3E434B'};

// Kucuk yarimada projeksiyonu: Kore kutusunu verilen ekran alanina sigdirir (Web Mercator)
const yarimadaDonusumu = (sol: number, ust: number, gen: number, yuk: number) => {
	const [x0, y0] = lonLatDunya(124.1, 43.05);
	const [x1, y1] = lonLatDunya(130.95, 33.1);
	const o = Math.min(gen / (x1 - x0), yuk / (y1 - y0));
	const ox = sol + (gen - (x1 - x0) * o) / 2;
	const oy = ust + (yuk - (y1 - y0) * o) / 2;
	return (lon: number, lat: number): [number, number] => {
		const [x, y] = lonLatDunya(lon, lat);
		return [ox + (x - x0) * o, oy + (y - y0) * o];
	};
};

export type CizgiHali = 'ince' | 'iki' | 'kuzeyYayilir' | 'guneyYayilir' | 'cinGelir' | 'tepeler' | 'tas';

// Yarimada silueti ve 38. paralelin bolumdeki hali
const Yarimada: React.FC<{hal: CizgiHali; t: number; sol: number; ust: number; gen: number; yuk: number}> = ({hal, t, sol, ust, gen, yuk}) => {
	const d = yarimadaDonusumu(sol, ust, gen, yuk);
	const yol = KORE_HALKALARI.map((h) => cizgiYolu(h, d, true)).join('');
	const cizgi = (p: LonLat[]) => p.map((q) => d(q[0], q[1]));
	const ilk = yum((t - 0.1) / 1.2);
	const hareket = yum((t - 0.6) / 1.6);
	// renkli dolgu: bolum hikayesine gore kuzeyin veya guneyin yayildigi sinir enlemi
	const sinir = {ince: 38, iki: 38, kuzeyYayilir: 38 - 2.9 * hareket, guneyYayilir: 38 + 2.9 * hareket, cinGelir: 40.5 - 3.4 * hareket, tepeler: 38, tas: 38}[hal];
	const renkli = hal !== 'ince';
	const [, sy] = d(127, sinir);
	const paralelCiz = hal === 'ince' ? yum((t - 0.5) / 1.6) : 1;
	const silinme = hal === 'kuzeyYayilir' || hal === 'guneyYayilir' || hal === 'cinGelir' ? yum((t - 0.9) / 1.2) : 0;
	return (
		<AbsoluteFill style={{opacity: ilk}}>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<defs>
					<clipPath id={`yk${hal}`}>
						<path d={yol} />
					</clipPath>
				</defs>
				<path d={yol} fill="rgba(255,255,255,0.6)" stroke="rgba(30,34,40,0.55)" strokeWidth={1.4} />
				{renkli && (hal === 'tepeler' || hal === 'tas') ? (
					// 1951 sonrasi: ayrim ateskes hattini izler (bati ucu Han agzindan denize, dogu ucu kiyidan denize uzatilir)
					<g clipPath={`url(#yk${hal})`} opacity={0.9}>
						<path d={cizgiYolu([[123.5, 37.72], ...MDL, [131, 38.62], [131, 44], [123.5, 44]], d, true)} fill={R.kuzeyDolgu} />
						<path d={cizgiYolu([[123.5, 37.72], ...MDL, [131, 38.62], [131, 32], [123.5, 32]], d, true)} fill={R.guneyDolgu} />
					</g>
				) : renkli ? (
					<g clipPath={`url(#yk${hal})`} opacity={0.9}>
						<rect x={0} y={0} width={1920} height={sy} fill={hal === 'cinGelir' ? 'rgba(224,87,106,0.30)' : R.kuzeyDolgu} />
						<rect x={0} y={sy} width={1920} height={1080 - sy} fill={R.guneyDolgu} />
					</g>
				) : null}
				{hal === 'tas' ? <path d={cizgiYolu([...DMZ_KUZEY, ...DMZ_GUNEY.slice().reverse()], d, true)} fill="rgba(8,11,17,0.92)" stroke="rgba(216,220,226,0.5)" strokeWidth={1} opacity={yum((t - 0.8) / 1)} /> : null}
			</svg>
			{hal === 'tas' ? (
				<GrafitCizgi noktalar={cizgi(MDL)} kalinlik={9} ciz={yum((t - 0.5) / 1.6)} tohum={71} parilti={0} renk={K.kalem} />
			) : hal === 'tepeler' ? (
				<GrafitCizgi noktalar={cizgi(MDL)} kalinlik={4} ciz={yum((t - 0.5) / 1.6)} tohum={72} parilti={0} renk={K.kalem} kesikli={[2, 0]} />
			) : (
				<GrafitCizgi noktalar={cizgi(PARALEL_38)} kalinlik={hal === 'ince' ? 3 : 4} ciz={paralelCiz} silinme={silinme} kalem={hal === 'ince' && paralelCiz < 1} tohum={70} parilti={0} renk={K.kalem} />
			)}
		</AbsoluteFill>
	);
};

// Bolum karti: solda yarimada, sagda ust etiket, baslik ve yil. `t` kartin basindan itibaren saniye.
export const BolumKarti: React.FC<{ust: string; satir: string; yil: string; hal: CizgiHali; t: number; sure: number}> = ({ust, satir, yil, hal, t, sure}) => {
	const o = Math.min(yum(t / 0.7), yum((sure - t) / 0.6));
	const baslikX = interpolate(yum((t - 0.25) / 1.0), [0, 1], [30, 0]);
	const cizgi = yum((t - 0.35) / 1.1);
	return (
		<AbsoluteFill style={{backgroundColor: K.zemin, overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 70% at 30% 50%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)'}} />
			<AbsoluteFill style={{opacity: o}}>
				<Yarimada hal={hal} t={t} sol={150} ust={110} gen={620} yuk={860} />
				<div style={{position: 'absolute', left: 860, top: 392, fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 12, color: K.altin, opacity: yum((t - 0.15) / 0.6)}}>{ust}</div>
				<div
					style={{
						position: 'absolute',
						left: 856,
						top: 440,
						width: 960,
						fontFamily: Y.baslik,
						fontWeight: 800,
						fontSize: 132,
						lineHeight: 1,
						color: K.yazi,
						transform: `translateX(${baslikX}px)`,
						opacity: yum((t - 0.25) / 0.8),
						textShadow: 'none',
					}}
				>
					{satir}
				</div>
				<div style={{position: 'absolute', left: 860, top: 610, width: 420 * cizgi, height: 2, background: K.kalem, opacity: 0.55}} />
				<div style={{position: 'absolute', left: 860, top: 634, fontFamily: Y.etiket, fontSize: 28, letterSpacing: 8, color: K.yaziSoluk, opacity: yum((t - 0.5) / 0.7)}}>{yil}</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// Seul sayaci: sag ustte, Seul'un kac kez el degistirdigi. Her el degistirmede bir isaret dolar ve rengini alir.
export const SeulSayaci: React.FC<{gecisler: {t: number; taraf: 'kuzey' | 'guney'}[]; t: number; opaklik: number}> = ({gecisler, t, opaklik}) => {
	if (opaklik <= 0.001) return null;
	const sayi = gecisler.filter((g) => t >= g.t).length;
	const son = gecisler.filter((g) => t >= g.t).slice(-1)[0];
	const vurgu = son ? 1 - yum((t - son.t) / 1.2) : 0;
	return (
		<div style={{position: 'absolute', right: 70, top: 64, opacity: opaklik, textAlign: 'right'}}>
			<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 22, letterSpacing: 6, color: R.yaziSoluk, textShadow: R.golge}}>SEOUL CHANGED HANDS</div>
			<div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 14, marginTop: 10}}>
				{gecisler.map((g, i) => {
					const dolu = t >= g.t;
					const renk = g.taraf === 'kuzey' ? R.kuzey : R.guney;
					const buyu = dolu ? 1 + 0.35 * (i === sayi - 1 ? vurgu : 0) : 1;
					return (
						<div
							key={i}
							style={{
								width: 22,
								height: 22,
								borderRadius: 11,
								border: `2px solid ${dolu ? renk : 'rgba(216,220,226,0.45)'}`,
								background: dolu ? renk : 'transparent',
								transform: `scale(${buyu})`,
								boxShadow: dolu ? `0 0 ${10 + 18 * vurgu}px ${renk}` : 'none',
							}}
						/>
					);
				})}
				<div style={{fontFamily: Y.baslik, fontWeight: 800, fontSize: 64, lineHeight: 1, color: R.yazi, minWidth: 44, textShadow: R.golge, marginLeft: 6}}>{sayi}</div>
			</div>
		</div>
	);
};

// ---------- baslik karti ----------
// Giristen sonra: kalem cizgisi soldan saga cizilir, ustunde baslik belirir.
export const BaslikKarti: React.FC<{t: number; sure: number}> = ({t, sure}) => {
	const o = Math.min(yum(t / 0.6), yum((sure - t) / 0.6));
	const cizgi: [number, number][] = [[360, 600], [1560, 600]];
	return (
		<AbsoluteFill style={{backgroundColor: K.zemin, opacity: o}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 50% at 50% 52%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 368, textAlign: 'center', fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 14, color: K.altin, opacity: yum((t - 0.2) / 0.7)}}>KOREA · 1945 – 1953</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontFamily: Y.baslik, fontWeight: 800, fontSize: 150, lineHeight: 1, color: K.yazi, opacity: yum((t - 0.4) / 0.8), textShadow: 'none'}}>The Line</div>
			<GrafitCizgi noktalar={cizgi} kalinlik={5} ciz={yum((t - 0.5) / 1.6)} kalem={t < 2.1} tohum={91} parilti={0.5} />
		</AbsoluteFill>
	);
};

// ---------- alinti karti ----------
// Koyu zemin, solda istege bagli portre, sagda alinti ve kunye. Alinti kelime kelime belirmez; satir satir yumusak gelir.
export const AlintiKarti: React.FC<{t: number; sure: number; alinti: string; kunye: string; portre?: {src: string; g: number; y: number; odak: [number, number]}; portreKunye?: string; vurgu?: string}> = ({t, sure, alinti, kunye, portre, portreKunye, vurgu = K.altin}) => {
	const o = Math.min(yum(t / 0.6), yum((sure - t) / 0.6));
	const sol = portre ? 780 : 260;
	return (
		<AbsoluteFill style={{backgroundColor: K.zemin, opacity: o, overflow: 'hidden'}}>
			{portre ? (
				<div style={{position: 'absolute', left: 150, top: 170, width: 520, height: 700, overflow: 'hidden', boxShadow: '0 24px 60px rgba(30,34,40,0.35)'}}>
					<img
						src={portre.src}
						style={{
							position: 'absolute',
							width: portre.g / portre.y > 520 / 700 ? (700 * portre.g) / portre.y : 520,
							height: portre.g / portre.y > 520 / 700 ? 700 : (520 * portre.y) / portre.g,
							left: portre.g / portre.y > 520 / 700 ? 260 - ((700 * portre.g) / portre.y) * portre.odak[0] : 0,
							top: portre.g / portre.y > 520 / 700 ? 0 : 350 - ((520 * portre.y) / portre.g) * portre.odak[1],
							filter: 'grayscale(1) contrast(1.12) brightness(0.95)',
							transform: `scale(${1.02 + 0.05 * k01(t / Math.max(1, sure))})`,
						}}
					/>
				</div>
			) : null}
			{portre && portreKunye ? <div style={{position: 'absolute', left: 150, top: 890, fontFamily: Y.etiket, fontSize: 19, letterSpacing: 4, color: 'rgba(30,34,40,0.55)'}}>{portreKunye}</div> : null}
			<div style={{position: 'absolute', left: sol, top: 0, bottom: 0, width: 1920 - sol - 170, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
				<div style={{fontFamily: Y.baslik, fontSize: 132, lineHeight: 0.6, color: vurgu, opacity: yum((t - 0.1) / 0.6)}}>“</div>
				<div style={{fontFamily: Y.baslikItalik, fontSize: portre ? 58 : 66, lineHeight: 1.22, color: K.yazi, opacity: yum((t - 0.3) / 0.9), transform: `translateY(${(1 - yum((t - 0.3) / 0.9)) * 18}px)`}}>{alinti}</div>
				<div style={{marginTop: 34, width: 120, height: 2, background: vurgu, opacity: 0.8 * yum((t - 0.8) / 0.6)}} />
				<div style={{marginTop: 22, fontFamily: Y.etiket, fontWeight: 700, fontSize: 26, letterSpacing: 6, color: K.yaziSoluk, opacity: yum((t - 0.9) / 0.7)}}>{kunye}</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------- daktilo belge karti (1945-1953 belge cagrisimi; metin kaynaktan birebir veya ozet oldugu belirtilerek) ----------
export const DaktiloKarti: React.FC<{t: number; sure: number; ust: string; satirlar: string[]; alt?: string; damga?: string}> = ({t, sure, ust, satirlar, alt, damga}) => {
	const o = Math.min(yum(t / 0.5), yum((sure - t) / 0.6));
	const harf = Math.max(0, (t - 0.5) * 38);
	let kalan = harf;
	return (
		<AbsoluteFill style={{backgroundColor: K.zemin, opacity: o, overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 430, top: 120, width: 1060, height: 840, background: '#E9E2CF', boxShadow: '0 30px 70px rgba(30,34,40,0.32)', transform: 'rotate(-0.8deg)', padding: '86px 96px', boxSizing: 'border-box'}}>
				<div style={{fontFamily: Y.daktilo, fontSize: 30, letterSpacing: 2, color: '#2A2824', borderBottom: '2px solid rgba(42,40,36,0.5)', paddingBottom: 18}}>{ust}</div>
				<div style={{marginTop: 34}}>
					{satirlar.map((s, i) => {
						const goster = Math.max(0, Math.min(s.length, Math.floor(kalan)));
						kalan -= s.length + 6;
						return (
							<div key={i} style={{fontFamily: Y.daktilo, fontSize: 34, lineHeight: 1.45, color: '#22201C', minHeight: 50, marginBottom: 10}}>
								{s.slice(0, goster)}
							</div>
						);
					})}
				</div>
				{alt ? <div style={{position: 'absolute', left: 96, bottom: 70, fontFamily: Y.etiket, fontSize: 22, letterSpacing: 4, color: 'rgba(42,40,36,0.65)'}}>{alt}</div> : null}
				{damga ? (
					<div style={{position: 'absolute', right: 80, top: 70, fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: 'rgba(160,30,40,0.75)', border: '4px solid rgba(160,30,40,0.7)', padding: '6px 18px', transform: 'rotate(6deg)', opacity: yum((t - 1.2) / 0.3)}}>{damga}</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

// ---------- rakam karti: buyuk rakam, alt satir ve tahmin notu ----------
export const RakamKarti: React.FC<{t: number; sure: number; ogeler: {bas: number; rakam: string; satir: string; renk?: string}[]; not?: string}> = ({t, sure, ogeler, not}) => {
	const o = Math.min(yum(t / 0.5), yum((sure - t) / 0.6));
	return (
		<AbsoluteFill style={{backgroundColor: K.zemin, opacity: o}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 120}}>
				{ogeler.map((x, i) => {
					const g = yum((t - x.bas) / 0.7);
					return (
						<div key={i} style={{textAlign: 'center', opacity: g, transform: `translateY(${(1 - g) * 22}px)`, maxWidth: 560}}>
							<div style={{fontFamily: Y.baslik, fontWeight: 800, fontSize: 132, lineHeight: 1, color: x.renk ?? K.yazi}}>{x.rakam}</div>
							<div style={{marginTop: 18, fontFamily: Y.etiket, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: K.yaziSoluk, lineHeight: 1.35, whiteSpace: 'pre-line'}}>{x.satir}</div>
						</div>
					);
				})}
			</div>
			{not ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center', fontFamily: Y.metin, fontSize: 24, color: 'rgba(30,34,40,0.55)', letterSpacing: 1}}>{not}</div> : null}
		</AbsoluteFill>
	);
};

// ---------- esir paneli: 170.000'i temsil eden nokta izgarasi; geri donmek isteyen ~70.000 vurgulanir ----------
export const EsirPaneli: React.FC<{t: number; sure: number; vurguBas: number; altBas: number}> = ({t, sure, vurguBas, altBas}) => {
	const o = Math.min(yum(t / 0.5), yum((sure - t) / 0.6));
	const sutun = 34;
	const satir = 10; // 340 nokta, her biri 500 kisi: 170.000
	const donen = 140; // ~70.000
	const noktalar: React.ReactNode[] = [];
	for (let i = 0; i < sutun * satir; i++) {
		const x = 360 + (i % sutun) * 36;
		const y = 330 + Math.floor(i / sutun) * 36;
		const vurgu = i < donen ? yum((t - vurguBas - i * 0.004) / 0.5) : 0;
		const gir = yum((t - 0.2 - i * 0.003) / 0.4);
		noktalar.push(<circle key={i} cx={x} cy={y} r={11} fill={vurgu > 0 ? `rgba(168,124,24,${0.3 + 0.7 * vurgu})` : 'rgba(30,34,40,0.2)'} opacity={gir} />);
	}
	return (
		<AbsoluteFill style={{backgroundColor: K.zemin, opacity: o}}>
			<div style={{position: 'absolute', left: 340, top: 200, fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: K.yaziSoluk}}>PRISONERS AND CIVILIAN INTERNEES HELD BY THE UN · APRIL 1952</div>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				{noktalar}
			</svg>
			<div style={{position: 'absolute', left: 340, top: 720, fontFamily: Y.baslik, fontWeight: 800, fontSize: 64, color: K.yazi, opacity: yum((t - 0.6) / 0.6)}}>
				170,000+ <span style={{fontFamily: Y.etiket, fontSize: 28, letterSpacing: 5, color: K.yaziSoluk}}> HELD</span>
				<span style={{marginLeft: 80, color: K.altin, opacity: yum((t - vurguBas) / 0.6)}}>~70,000</span>
				<span style={{fontFamily: Y.etiket, fontSize: 28, letterSpacing: 5, color: K.yaziSoluk, opacity: yum((t - vurguBas) / 0.6)}}> WANTED TO GO BACK</span>
			</div>
			<div style={{position: 'absolute', left: 340, top: 830, fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: K.yazi, opacity: yum((t - altBas) / 0.6)}}>
				US ARMY ESTIMATE: +15 MONTHS OF WAR · ~125,000 UN CASUALTIES
			</div>
		</AbsoluteFill>
	);
};

// ---------- tarih gostergesi (sol ust) ----------
export const TarihGostergesi: React.FC<{metin: string; opaklik: number}> = ({metin, opaklik}) =>
	opaklik <= 0.001 ? null : (
		<div style={{position: 'absolute', left: 70, top: 62, opacity: opaklik}}>
			<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: R.yazi, textShadow: R.golge}}>{metin}</div>
			<div style={{marginTop: 10, width: 90, height: 2, background: R.grafit, opacity: 0.7}} />
		</div>
	);
