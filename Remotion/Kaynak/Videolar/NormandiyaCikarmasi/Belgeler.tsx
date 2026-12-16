// Normandiya videosu: belge sahneleri. Arsiv taramasi (not, gunluk emir) karanlik bir zeminde kagit olarak durur;
// kamera belge uzerinde gezinir, anlatilan satir aydinlanir, digerleri kararir; duzeltmeler cerceveyle isaretlenir.
// Koordinatlar belgenin kendi orani cinsindendir (0-1, sol-ust koseden).
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {anahtarKareYorumla, yumusak} from '../../Ortak/Video/Anim';
import {Foto} from './Veri';
import {R, Y} from './Stil';

export type Kutu = [number, number, number, number];
export type BelgeKamera = {t: number; cx: number; cy: number; boy: number}; // boy: belgenin ekrandaki yuksekligi (px)
export type Vurgu = {kutular: Kutu[]; bas: number; son: number};
export type Cerceve = {kutu: Kutu; renk: string; bas: number; son: number; etiket?: string; etiketYonu?: 'ust' | 'alt'};

// Notun taramasindaki bolgeler (EisenhowerBasarisizlikNotu1944, 2414x3938 tam cozunurlukten olculdu)
export const NOT = {
	cumle1: [[0, 0.02, 1, 0.288], [0, 0.288, 0.455, 0.392]] as Kutu[],
	cumle2: [[0.448, 0.282, 1, 0.392], [0, 0.392, 1, 0.546]] as Kutu[],
	cumle3: [[0, 0.546, 1, 0.706], [0, 0.706, 0.4, 0.765]] as Kutu[],
	cumle4: [[0.4, 0.702, 1, 0.765], [0, 0.757, 1, 0.875]] as Kutu[],
	tumu: [[0, 0.02, 1, 0.875]] as Kutu[],
	haveBeen: [0.378, 0.24, 0.67, 0.27] as Kutu,
	withdrawnCizik: [0.068, 0.305, 0.42, 0.338] as Kutu,
	iHaveWithdrawn: [0.085, 0.218, 0.56, 0.25] as Kutu,
	theTroops: [0.04, 0.253, 0.378, 0.284] as Kutu,
	devotion: [0.41, 0.638, 0.93, 0.694] as Kutu,
	bravery: [0.045, 0.66, 0.3, 0.714] as Kutu,
	mineAlone: [0.055, 0.828, 0.565, 0.874] as Kutu,
	tarih: [0.56, 0.882, 0.88, 0.97] as Kutu,
	imza: [0.235, 0.888, 0.505, 0.925] as Kutu,
};

// Basili Order of the Day (EisenhowerGunlukEmir1944, 2400x3574)
export const EMIR = {
	hitap: [0.11, 0.285, 0.89, 0.322] as Kutu,
	crusade: [0.13, 0.322, 0.85, 0.378] as Kutu,
	guven: [0.13, 0.748, 0.81, 0.787] as Kutu,
	devotion: [0.59, 0.749, 0.8, 0.772] as Kutu,
	imza: [0.46, 0.885, 0.86, 0.955] as Kutu,
};

const kameraBul = (t: number, k: BelgeKamera[]) =>
	anahtarKareYorumla(
		t * 1000,
		k.map((a) => ({kare: a.t * 1000, deger: [a.cx, a.cy, Math.log(a.boy)]})),
		yumusak,
	);

const opak = (t: number, bas: number, son: number, g = 0.5) => Math.max(0, Math.min(1, (t - bas) / g, (son - t) / g));

export const BelgeSahnesi: React.FC<{
	foto: Foto;
	t: number;
	kameralar: BelgeKamera[];
	vurgular?: Vurgu[];
	cerceveler?: Cerceve[];
	karartma?: number; // vurgu disinin en fazla karartmasi (0-1)
	donus?: number;
	bulaniklik?: number; // tum belgeyi bulaniklastir (okunmasin istenen giris sahneleri)
	isik?: number; // 0-1 masa isigi
}> = ({foto, t, kameralar, vurgular = [], cerceveler = [], karartma = 0.68, donus = -0.8, bulaniklik = 0, isik = 1}) => {
	const [cx, cy, logBoy] = kameraBul(t, kameralar);
	const boy = Math.exp(logBoy);
	const gen = (boy * foto.g) / foto.y;
	const sol = 960 - cx * gen;
	const ust = 540 - cy * boy;
	// aktif vurgularin toplam etkisi
	const aktif = vurgular.map((v) => ({v, o: opak(t, v.bas, v.son)})).filter((x) => x.o > 0.001);
	const kararma = aktif.length ? karartma * Math.max(...aktif.map((x) => x.o)) : 0;
	const kutuPx = (k: Kutu) => ({x: k[0] * gen, y: k[1] * boy, w: (k[2] - k[0]) * gen, h: (k[3] - k[1]) * boy});
	const maskeId = `belgeMaske${Math.round(foto.g)}`;
	return (
		<AbsoluteFill style={{backgroundColor: R.zemin, overflow: 'hidden'}}>
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 60% 70% at 50% 46%, rgba(70, 82, 104, ${0.34 * isik}) 0%, rgba(10, 14, 22, 0) 70%)`,
				}}
			/>
			<div
				style={{
					position: 'absolute',
					left: sol,
					top: ust,
					width: gen,
					height: boy,
					transform: `rotate(${donus}deg)`,
					transformOrigin: `${cx * 100}% ${cy * 100}%`,
					boxShadow: '0 30px 80px rgba(0,0,0,0.75), 0 6px 18px rgba(0,0,0,0.6)',
					filter: bulaniklik > 0 ? `blur(${bulaniklik}px)` : undefined,
				}}
			>
				<Img src={foto.src} style={{width: gen, height: boy, display: 'block'}} />
				{kararma > 0 ? (
					<svg width={gen} height={boy} style={{position: 'absolute', inset: 0}}>
						<defs>
							<filter id={`${maskeId}B`} x="-10%" y="-10%" width="120%" height="120%">
								<feGaussianBlur stdDeviation={boy * 0.008} />
							</filter>
							<mask id={maskeId}>
								<rect x={0} y={0} width={gen} height={boy} fill="white" />
								<g filter={`url(#${maskeId}B)`}>
									{aktif.flatMap(({v, o}, i) =>
										v.kutular.map((k, j) => {
											const p = kutuPx(k);
											return <rect key={`${i}-${j}`} x={p.x} y={p.y} width={p.w} height={p.h} fill="black" fillOpacity={o} />;
										}),
									)}
								</g>
							</mask>
						</defs>
						<rect x={0} y={0} width={gen} height={boy} fill="rgb(6,9,16)" fillOpacity={kararma} mask={`url(#${maskeId})`} />
					</svg>
				) : null}
				{cerceveler.map((c, i) => {
					const o = opak(t, c.bas, c.son, 0.35);
					if (o <= 0) return null;
					const p = kutuPx(c.kutu);
					const ciz = Math.min(1, Math.max(0, (t - c.bas) / 0.7));
					const cevre = 2 * (p.w + p.h);
					return (
						<div key={i} style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, opacity: o}}>
							<svg width={p.w} height={p.h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
								<rect
									x={-6}
									y={-4}
									width={p.w + 12}
									height={p.h + 8}
									rx={8}
									fill="none"
									stroke={c.renk}
									strokeWidth={Math.max(3, boy * 0.0028)}
									strokeDasharray={`${cevre * ciz} ${cevre + 40}`}
								/>
							</svg>
							{c.etiket ? (
								<div
									style={{
										position: 'absolute',
										left: 0,
										[c.etiketYonu === 'alt' ? 'top' : 'bottom']: p.h + 14,
										fontFamily: Y.etiket,
										fontWeight: 700,
										fontSize: Math.max(22, boy * 0.016),
										letterSpacing: 3,
										color: c.renk,
										whiteSpace: 'nowrap',
										backgroundColor: 'rgba(8, 11, 18, 0.88)',
										padding: '6px 14px 4px',
										borderRadius: 6,
										opacity: Math.min(1, ciz * 1.5),
									}}
								>
									{c.etiket}
								</div>
							) : null}
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

// Belge kunyesi: sol altta kucuk kaynak satiri
export const Kunye: React.FC<{metin: string; opaklik: number}> = ({metin, opaklik}) =>
	opaklik <= 0 ? null : (
		<div
			style={{
				position: 'absolute',
				left: 64,
				bottom: 46,
				fontFamily: Y.etiket,
				fontSize: 22,
				letterSpacing: 2.5,
				color: R.yaziSoluk,
				opacity: opaklik,
				textShadow: R.golge,
			}}
		>
			{metin}
		</div>
	);

// Basari bildirisi: gercek belge taklidi degil, metni dogrulanmis bildirinin stilize tipografik karti.
// Ilk satir (Combined Chiefs'in ekledigi "Under the command of General Eisenhower") ayrica vurgulanabilir.
export const BildiriKarti: React.FC<{opaklik: number; vurgu?: number; olcek?: number; x?: number; y?: number; donus?: number; bulaniklik?: number}> = ({
	opaklik,
	vurgu = 0,
	olcek = 1,
	x = 960,
	y = 540,
	donus = 1.2,
	bulaniklik = 0,
}) =>
	opaklik <= 0 ? null : (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: 760,
				transform: `translate(-50%, -50%) scale(${olcek}) rotate(${donus}deg)`,
				background: '#EEE6D2',
				color: '#1E1C19',
				padding: '58px 64px 64px',
				boxShadow: '0 30px 80px rgba(0,0,0,0.75)',
				opacity: opaklik,
				filter: bulaniklik > 0 ? `blur(${bulaniklik}px)` : undefined,
				fontFamily: Y.daktilo,
			}}
		>
			<div style={{fontSize: 22, letterSpacing: 3, color: '#3A3530', marginBottom: 28}}>COMMUNIQUE No. 1 (approved wording)</div>
			<div style={{fontSize: 33, lineHeight: 1.42}}>
				<span
					style={{
						backgroundColor: `rgba(201, 162, 58, ${0.55 * vurgu})`,
						boxShadow: vurgu > 0 ? `0 0 0 6px rgba(201, 162, 58, ${0.55 * vurgu})` : undefined,
					}}
				>
					Under the command of General Eisenhower,
				</span>{' '}
				Allied naval forces, supported by strong air forces, began landing Allied armies this morning on the northern coast of France.
			</div>
		</div>
	);
