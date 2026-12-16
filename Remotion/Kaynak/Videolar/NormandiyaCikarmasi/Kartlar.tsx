// Normandiya videosu: bolum kartlari, baslik karti, saat gostergesi ve tipografik grafikler (bu videoya ozgu tasarim).
import React from 'react';
import {AbsoluteFill, Img, interpolate, random} from 'remotion';
import {yumusak} from '../../Ortak/Video/Anim';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {foto} from './Veri';
import {R, Y} from './Stil';

const k01 = (v: number) => Math.max(0, Math.min(1, v));
const yum = (v: number) => yumusak(k01(v));

// Bolum karti: karanlik zeminde notun el yazisi cok soluk bir doku olarak durur; ince altin cizgi soldan saga cizilir,
// ust satir (PART ...) ve baslik sirayla belirir. `t` kartin basindan itibaren saniye, `sure` kartin toplam suresi.
export const BolumKarti: React.FC<{ust: string; satir: string; yil: string; t: number; sure: number; doku: [number, number]}> = ({ust, satir, yil, t, sure, doku}) => {
	const giris = yum(t / 0.9);
	const cikis = yum((sure - t) / 0.7);
	const o = Math.min(giris, cikis);
	const cizgi = yum((t - 0.15) / 1.1);
	const baslikY = interpolate(yum((t - 0.2) / 0.9), [0, 1], [26, 0]);
	const not = foto('Not');
	return (
		<AbsoluteFill style={{backgroundColor: R.zemin, overflow: 'hidden'}}>
			<Img
				src={not.src}
				style={{
					position: 'absolute',
					width: 2600,
					left: 960 - 2600 * doku[0],
					top: 540 - ((2600 * not.y) / not.g) * doku[1] + t * 6,
					opacity: 0.06 * o,
					filter: 'grayscale(1) invert(1) blur(1.5px)',
					transform: 'rotate(-4deg)',
				}}
			/>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(6,10,18,0) 0%, rgba(6,10,18,0.9) 100%)'}} />
			<AbsoluteFill style={{opacity: o}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 14, color: R.muttefik, opacity: yum((t - 0.1) / 0.6)}}>
					{ust}
				</div>
				<div
					style={{
						position: 'absolute',
						left: 0,
						right: 0,
						top: 432,
						textAlign: 'center',
						fontFamily: Y.baslik,
						fontWeight: 800,
						fontSize: 148,
						lineHeight: 1,
						color: R.yazi,
						transform: `translateY(${baslikY}px)`,
						opacity: yum((t - 0.2) / 0.8),
						textShadow: '0 6px 40px rgba(0,0,0,0.6)',
					}}
				>
					{satir}
				</div>
				<div style={{position: 'absolute', left: 960 - 260 * cizgi, width: 520 * cizgi, top: 618, height: 2, backgroundColor: R.muttefik, opacity: 0.8}} />
				<div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: Y.etiket, fontSize: 28, letterSpacing: 8, color: R.yaziSoluk, opacity: yum((t - 0.5) / 0.7)}}>
					{yil}
				</div>
			</AbsoluteFill>
			<FilmGreni yogunluk={0.18} tohum={7} />
		</AbsoluteFill>
	);
};

// Baslik karti: D-DAY ve alt baslik; harf araligi yavasca daralir
export const BaslikKarti: React.FC<{t: number; sure: number}> = ({t, sure}) => {
	const o = Math.min(yum(t / 0.8), yum((sure - t) / 0.8));
	const aralik = interpolate(yum(t / (sure * 0.9)), [0, 1], [70, 36]);
	return (
		<AbsoluteFill style={{opacity: o}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontFamily: Y.baslik, fontWeight: 800, fontSize: 200, letterSpacing: aralik, color: R.yazi, textShadow: '0 8px 50px rgba(0,0,0,0.8)', paddingLeft: aralik}}>
				D-DAY
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', fontFamily: Y.baslikItalik, fontStyle: 'italic', fontSize: 52, color: R.muttefik, opacity: yum((t - 0.6) / 0.8), textShadow: R.golge}}>
				The Note in His Wallet
			</div>
		</AbsoluteFill>
	);
};

// Saat ve tarih gostergesi (sag ust): askeri saat, dakikalar akar
export const SaatGostergesi: React.FC<{tarih: string; dakika: number | null; opaklik: number; etiket?: string}> = ({tarih, dakika, opaklik, etiket}) => {
	if (opaklik <= 0) return null;
	const d = dakika === null ? null : ((Math.floor(dakika) % 1440) + 1440) % 1440;
	const saat = d === null ? '' : `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`;
	return (
		<div style={{position: 'absolute', right: 64, top: 52, textAlign: 'right', opacity: opaklik, textShadow: R.golge}}>
			<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 25, letterSpacing: 6, color: R.yaziSoluk}}>{tarih}</div>
			{saat ? <div style={{fontFamily: Y.baslik, fontWeight: 700, fontSize: 64, lineHeight: 1.05, color: R.yazi, fontVariantNumeric: 'tabular-nums'}}>{saat}</div> : null}
			{etiket ? <div style={{fontFamily: Y.etiket, fontSize: 22, letterSpacing: 4, color: R.muttefik, marginTop: 2}}>{etiket}</div> : null}
		</div>
	);
};

// Haziran 1944 takvim seridi: kosullarin (ay isigi, safakta yukselen gelgit) bulustugu 5-6-7 Haziran ve sonraki pencere 19 Haziran
export const TakvimSeridi: React.FC<{t: number; bas: number; vurgu: number; ondokuz: number; opaklik: number}> = ({t, bas, vurgu, ondokuz, opaklik}) => {
	if (opaklik <= 0) return null;
	const gunler = Array.from({length: 21}, (_, i) => i + 1);
	const kutu = 70;
	const ara = 12;
	const toplam = gunler.length * kutu + (gunler.length - 1) * ara;
	const x0 = 960 - toplam / 2;
	return (
		<AbsoluteFill style={{opacity: opaklik}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 12, color: R.yaziSoluk}}>JUNE 1944</div>
			{gunler.map((g, i) => {
				const gir = yum((t - bas - i * 0.035) / 0.4);
				const uygun = g >= 5 && g <= 7;
				const v = uygun ? vurgu : g === 19 ? ondokuz : 0;
				const renk = uygun ? R.muttefik : g === 19 ? R.bilgi : R.yazi;
				return (
					<div
						key={g}
						style={{
							position: 'absolute',
							left: x0 + i * (kutu + ara),
							top: 400 - (uygun ? 16 * vurgu : 0),
							width: kutu,
							height: kutu + (uygun ? 32 * vurgu : 0),
							border: `2px solid ${v > 0 ? renk : 'rgba(242,234,214,0.25)'}`,
							backgroundColor: v > 0 ? `rgba(${uygun ? '230,201,119' : '106,154,168'}, ${0.22 * v})` : 'rgba(255,255,255,0.03)',
							opacity: gir * (v > 0 ? 1 : 1 - 0.55 * Math.max(vurgu, ondokuz)),
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontFamily: Y.baslik,
							fontWeight: 700,
							fontSize: 34,
							color: v > 0 ? renk : R.yazi,
							boxShadow: v > 0 ? `0 0 ${30 * v}px rgba(${uygun ? '230,201,119' : '106,154,168'}, ${0.45 * v})` : undefined,
						}}
					>
						{g}
					</div>
				);
			})}
			<div style={{position: 'absolute', left: x0 + 4 * (kutu + ara), width: 3 * kutu + 2 * ara, top: 530, textAlign: 'center', opacity: vurgu}}>
				<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: R.muttefik, lineHeight: 1.5}}>MOONLIGHT</div>
				<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: R.muttefik, lineHeight: 1.5}}>RISING TIDE</div>
				<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: R.muttefik, lineHeight: 1.5}}>FIRST LIGHT</div>
			</div>
			<div style={{position: 'absolute', left: x0 + 18 * (kutu + ara) - 60, width: kutu + 120, top: 530, textAlign: 'center', opacity: ondokuz, fontFamily: Y.etiket, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: R.bilgi, lineHeight: 1.4}}>
				NEXT
				<br />
				CHANCE
			</div>
		</AbsoluteFill>
	);
};

// Sade rakam paneli (kayiplar): sayac yok, her satir sakin bicimde belirir; tahmin olanlar acikca yazilir
export type RakamSatiri = {rakam: string; aciklama: string; not?: string; bas: number};
export const RakamPaneli: React.FC<{t: number; satirlar: RakamSatiri[]; opaklik: number; baslik?: string}> = ({t, satirlar, opaklik, baslik}) => {
	if (opaklik <= 0) return null;
	return (
		<AbsoluteFill style={{opacity: opaklik}}>
			{baslik ? (
				<div style={{position: 'absolute', left: 260, top: 196, fontFamily: Y.etiket, fontWeight: 700, fontSize: 28, letterSpacing: 10, color: R.yaziSoluk}}>{baslik}</div>
			) : null}
			{satirlar.map((s, i) => {
				const o = yum((t - s.bas) / 0.7);
				return (
					<div key={i} style={{position: 'absolute', left: 260, top: 270 + i * 205, opacity: o, transform: `translateX(${(1 - o) * -20}px)`}}>
						<div style={{display: 'flex', alignItems: 'baseline', gap: 34}}>
							<div style={{fontFamily: Y.baslik, fontWeight: 800, fontSize: 112, color: i === 1 ? R.yazi : R.muttefik, minWidth: 600, fontVariantNumeric: 'lining-nums'}}>{s.rakam}</div>
							<div style={{fontFamily: Y.metin, fontSize: 38, color: R.yazi, maxWidth: 820, lineHeight: 1.25}}>{s.aciklama}</div>
						</div>
						{s.not ? <div style={{marginLeft: 634, marginTop: -6, fontFamily: Y.etiket, fontSize: 22, letterSpacing: 3, color: R.yaziSoluk}}>{s.not}</div> : null}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// Mezarlik izgarasi: Colleville'deki 9,389 defin, sembolik kucuk beyaz isaretler olarak satir satir belirir
export const MezarIzgarasi: React.FC<{t: number; bas: number; sure: number; opaklik: number; adet?: number}> = ({t, bas, sure, opaklik, adet = 9389}) => {
	if (opaklik <= 0) return null;
	const sutun = 140;
	const satir = Math.ceil(adet / sutun);
	const ara = 13.2;
	const x0 = 960 - ((sutun - 1) * ara) / 2;
	const y0 = 540 - ((satir - 1) * ara) / 2 + 70;
	const ilerleme = k01((t - bas) / sure);
	const gorunen = Math.floor(adet * yumusak(ilerleme));
	const noktalar: React.ReactNode[] = [];
	for (let i = 0; i < gorunen; i++) {
		const c = i % sutun;
		const r = Math.floor(i / sutun);
		const titre = random(`m${i}`) * 0.6;
		noktalar.push(<rect key={i} x={x0 + c * ara - 2.2} y={y0 + r * ara - 4.2} width={4.4} height={8.4} fill="#F2EAD6" opacity={0.55 + titre * 0.5} />);
	}
	return (
		<AbsoluteFill style={{opacity: opaklik}}>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				{noktalar}
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontFamily: Y.baslik, fontWeight: 800, fontSize: 64, color: R.yazi, opacity: yum((t - bas - 0.4) / 0.8), textShadow: R.golge}}>
				9,389
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', fontFamily: Y.etiket, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: R.yaziSoluk, opacity: yum((t - bas - 0.8) / 0.8)}}>
				NORMANDY AMERICAN CEMETERY, COLLEVILLE-SUR-MER
			</div>
		</AbsoluteFill>
	);
};
