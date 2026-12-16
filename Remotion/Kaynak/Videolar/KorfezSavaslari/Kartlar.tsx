// Korfez videosunun kartlari (Kural 9: bu videoya ozgu). Hepsi aydinliktir (Kural 14): acik zemin, beyaz kagit, koyu yazi.
// Ana motif BM karar belgesidir (BelgeKarti): numarali paragraflar, BM mavisi serit, sag ustte belge kodu; kilit ifade
// altin fosfor bandiyla soldan saga vurgulanir. Zamanlar saniyedir; t kartin kendi baslangicina gore degil, video
// zamanidir; her kart bas/son alir.
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {yumusak} from '../../Ortak/Video/Anim';
import {k01} from '../../Ortak/Video/Zamanlama';
import {R, Y} from './Stil';

const yum = (v: number) => yumusak(k01(v));
export const pen = (t: number, a: number, b: number, g = 0.5) => Math.min(yum((t - a) / g), yum((b - t) / g));

// ---------------------------------------------------------------- BM karar belgesi
export type BelgeSatiri = {
	no?: string; // paragraf numarasi ("2.")
	metin: string;
	bas: number; // satirin belirdigi an
	vurgu?: {ifade: string; bas: number; renk?: string}; // altin fosforla cizilecek ifade
	bos?: boolean; // 1441'deki gibi: ifadenin olmasi gereken yer bos, soluk kesikli kutu
};

export const BelgeKarti: React.FC<{
	t: number;
	bas: number;
	son: number;
	kod: string; // "S/RES/678 (1990)"
	baslik: string; // "Resolution 678 (1990)"
	tarih: string; // "Adopted by the Security Council on 29 November 1990"
	satirlar: BelgeSatiri[];
	oylama?: {bas: number; ogeler: {etiket: string; sayi: number; renk: string}[]; not?: string};
	damga?: {metin: string; bas: number; renk?: string};
	tarihDamgasi?: {metin: string; bas: number}; // 2003'te 1990 belgesinin ustune basilan tarih
	x?: number;
	y?: number;
	olcek?: number;
	donus?: number;
	zeminYok?: boolean; // ust uste binen kartlarda yalnizca ilk kart zemin cizer
	kurum?: string; // ust serit yazisi (varsayilan BM Guvenlik Konseyi)
}> = ({t, bas, son, kod, baslik, tarih, satirlar, oylama, damga, tarihDamgasi, x = 960, y = 540, olcek = 1, donus = 0, zeminYok, kurum = 'UNITED NATIONS · SECURITY COUNCIL'}) => {
	const g = yum((t - bas) / 0.7);
	const W = 1120;
	return (
		<AbsoluteFill style={{backgroundColor: zeminYok ? undefined : R.zeminAcik, justifyContent: 'flex-start', alignItems: 'center', paddingTop: 96}}>
			<div
				style={{
					position: 'relative',
					width: W,
					transformOrigin: '50% 50%',
					transform: `translate(${x - 960}px, ${y - 540}px) scale(${olcek * (0.97 + 0.03 * g)}) rotate(${donus}deg) translateY(${(1 - g) * 24}px)`,
					opacity: g * pen(t, bas, son + 0.6, 0.6),
					background: R.kagit,
					boxShadow: `0 30px 80px ${R.kagitGolge}, 0 2px 0 rgba(0,0,0,0.04)`,
					padding: '0 0 44px 0',
				}}
			>
				<div style={{height: 14, background: R.bmMavi}} />
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '26px 56px 0 56px'}}>
					<div style={{fontFamily: Y.etiket, fontWeight: 800, fontSize: 22, letterSpacing: 5, color: R.bmMaviKoyu}}>{kurum}</div>
					<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 24, letterSpacing: 2, color: R.belgeSoluk}}>{kod}</div>
				</div>
				<div style={{padding: '18px 56px 0 56px', fontFamily: Y.baslik, fontWeight: 800, fontSize: 52, color: R.belgeYazi}}>{baslik}</div>
				<div style={{padding: '4px 56px 18px 56px', fontFamily: Y.metin, fontStyle: 'italic', fontSize: 25, color: R.belgeSoluk}}>{tarih}</div>
				<div style={{margin: '0 56px', height: 2, background: 'rgba(27,36,48,0.12)'}} />
				<div style={{padding: '20px 56px 0 56px'}}>
					{satirlar.map((s, i) => {
						const o = yum((t - s.bas) / 0.5);
						if (o <= 0) return null;
						return (
							<div key={i} style={{display: 'flex', gap: 18, marginTop: 16, opacity: o, transform: `translateY(${(1 - o) * 8}px)`}}>
								{s.no ? <div style={{fontFamily: Y.metin, fontSize: 35, color: R.belgeSoluk, minWidth: 40}}>{s.no}</div> : null}
								<div style={{fontFamily: Y.metin, fontSize: 35, lineHeight: 1.4, color: R.belgeYazi}}>{vurguluMetin(s, t)}</div>
							</div>
						);
					})}
				</div>
				{oylama ? <Oylama t={t} {...oylama} /> : null}
				{damga ? <BelgeDamgasi t={t} {...damga} /> : null}
				{tarihDamgasi ? <BelgeDamgasi t={t} metin={tarihDamgasi.metin} bas={tarihDamgasi.bas} renk={R.bmMaviKoyu} ust /> : null}
			</div>
		</AbsoluteFill>
	);
};

const vurguluMetin = (s: BelgeSatiri, t: number) => {
	if (!s.vurgu && !s.bos) return s.metin;
	const ifade = s.vurgu?.ifade ?? '';
	const i = ifade ? s.metin.indexOf(ifade) : -1;
	if (s.bos) {
		// ifadenin yerinde soluk kesikli kutu: 'all necessary means' bu kararda yok
		const parcalar = s.metin.split('[ ]');
		const b = yum((t - s.bas - 0.6) / 0.6);
		return (
			<>
				{parcalar[0]}
				<span style={{display: 'inline-block', padding: '0 14px', verticalAlign: 'baseline', margin: '0 6px', border: `3px dashed rgba(168,134,31,${0.25 + 0.6 * b})`, borderRadius: 6, background: `rgba(237,203,107,${0.12 * b})`, color: 'rgba(27,36,48,0.22)', fontStyle: 'italic'}}>all necessary means</span>
				{parcalar[1] ?? ''}
			</>
		);
	}
	if (i < 0) return s.metin;
	const v = yum((t - s.vurgu!.bas) / 0.9);
	return (
		<>
			{s.metin.slice(0, i)}
			<span style={{position: 'relative', fontWeight: 700}}>
				<span style={{position: 'absolute', left: -4, right: -4, top: '18%', bottom: '6%', background: s.vurgu!.renk ?? R.fosfor, transformOrigin: '0 50%', transform: `scaleX(${v})`, borderRadius: 4}} />
				<span style={{position: 'relative'}}>{ifade}</span>
			</span>
			{s.metin.slice(i + ifade.length)}
		</>
	);
};

const Oylama: React.FC<{t: number; bas: number; ogeler: {etiket: string; sayi: number; renk: string}[]; not?: string}> = ({t, bas, ogeler, not}) => {
	const toplam = ogeler.reduce((a, o) => a + o.sayi, 0);
	return (
		<div style={{margin: '30px 56px 0 56px', opacity: yum((t - bas) / 0.5)}}>
			<div style={{display: 'flex', height: 26, borderRadius: 6, overflow: 'hidden', background: 'rgba(27,36,48,0.08)'}}>
				{ogeler.map((o, i) => (
					<div key={i} style={{width: `${(o.sayi / toplam) * 100 * yum((t - bas - i * 0.25) / 0.6)}%`, background: o.renk}} />
				))}
			</div>
			<div style={{display: 'flex', gap: 34, marginTop: 12, fontFamily: Y.etiket, fontWeight: 700, fontSize: 24, letterSpacing: 2, color: R.belgeYazi}}>
				{ogeler.map((o, i) => (
					<div key={i}>
						<span style={{color: o.renk}}>■</span> {o.etiket} {o.sayi}
					</div>
				))}
			</div>
			{not ? <div style={{marginTop: 6, fontFamily: Y.metin, fontStyle: 'italic', fontSize: 22, color: R.belgeSoluk}}>{not}</div> : null}
		</div>
	);
};

const BelgeDamgasi: React.FC<{t: number; metin: string; bas: number; renk?: string; ust?: boolean}> = ({t, metin, bas, renk = '#B3263A', ust}) => {
	const g = k01((t - bas) / 0.35);
	if (g <= 0) return null;
	const s = 1.6 - 0.6 * yumusak(g);
	return (
		<div
			style={{
				position: 'absolute',
				right: ust ? 70 : 90,
				top: ust ? 150 : undefined,
				bottom: ust ? undefined : 110,
				transform: `rotate(${ust ? -4 : -9}deg) scale(${s})`,
				opacity: g,
				border: `6px solid ${renk}`,
				borderRadius: 10,
				padding: '8px 22px',
				fontFamily: Y.etiket,
				fontWeight: 800,
				fontSize: ust ? 40 : 46,
				letterSpacing: 4,
				color: renk,
				background: 'rgba(247,248,250,0.6)',
				mixBlendMode: 'multiply',
			}}
		>
			{metin}
		</div>
	);
};

// ---------------------------------------------------------------- alinti karti
// Solda tam yukseklikte portre, sagda buyuk alinti. Alinti kelimeleri sirayla belirir; kunye altta (isim, rol, tarih).
export const AlintiKarti: React.FC<{
	t: number;
	bas: number;
	son: number;
	alinti: string;
	isim: string;
	alt: string; // rol ve tarih
	portre?: {src: string; g: number; y: number; odak: [number, number]};
	vurgu?: string; // alintida altinla yazilacak parca
	boyut?: number;
}> = ({t, bas, son, alinti, isim, alt, portre, vurgu, boyut = 58}) => {
	const g = yum((t - bas) / 0.6);
	const kelimeler = alinti.split(' ');
	const hiz = Math.max(0.05, Math.min(0.12, (son - bas - 1.2) / Math.max(1, kelimeler.length)));
	const vi = vurgu ? alinti.indexOf(vurgu) : -1;
	let konum = 0;
	return (
		<AbsoluteFill style={{backgroundColor: R.zeminAcik, opacity: pen(t, bas, son + 0.5, 0.5)}}>
			{portre ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: 640, height: 1080, overflow: 'hidden', clipPath: `inset(0 ${(1 - g) * 100}% 0 0)`}}>
					<Img
						src={portre.src}
						style={{
							position: 'absolute',
							height: 1080 * 1.08,
							width: (1080 * 1.08 * portre.g) / portre.y,
							left: 320 - ((1080 * 1.08 * portre.g) / portre.y) * portre.odak[0],
							top: -1080 * 0.04 - 1080 * 0.08 * k01((t - bas) / Math.max(1, son - bas)),
							filter: 'grayscale(0.2) contrast(1.05)',
						}}
					/>
					<div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 10, background: R.bmMavi}} />
				</div>
			) : null}
			<div style={{position: 'absolute', left: portre ? 740 : 220, right: 140, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
				<div style={{fontFamily: Y.baslik, fontWeight: 800, fontSize: 150, lineHeight: 0.6, color: R.bmMavi, opacity: g}}>“</div>
				<div style={{fontFamily: Y.baslik, fontWeight: 700, fontSize: boyut, lineHeight: 1.22, color: R.belgeYazi}}>
					{kelimeler.map((k, i) => {
						const bu = konum;
						konum += k.length + 1;
						const o = yum((t - bas - 0.5 - i * hiz) / 0.35);
						const altin = vi >= 0 && bu >= vi && bu < vi + (vurgu?.length ?? 0);
						return (
							<span key={i} style={{opacity: o, color: altin ? R.altinKoyu : undefined}}>
								{k}{' '}
							</span>
						);
					})}
				</div>
				<div style={{marginTop: 40, opacity: yum((t - bas - 0.9) / 0.6)}}>
					<div style={{width: 90, height: 6, background: R.altin, marginBottom: 18}} />
					<div style={{fontFamily: Y.etiket, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: R.belgeYazi}}>{isim}</div>
					<div style={{fontFamily: Y.etiket, fontWeight: 600, fontSize: 24, letterSpacing: 3, color: R.belgeSoluk, marginTop: 6}}>{alt}</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- bolum karti (harita ustu metin katmani)
// Arka planda harita durur (Plan.tsx'te ayri katman); bu bilesen yalnizca soldaki yerel golge ve metni cizer (Kural 14).
export const BolumMetni: React.FC<{t: number; bas: number; son: number; ust: string; satir: string; yil: string}> = ({t, bas, son, ust, satir, yil}) => {
	const g = yum((t - bas - 0.15) / 0.6);
	const o = pen(t, bas, son, 0.45);
	return (
		<AbsoluteFill style={{opacity: o}}>
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,20,0.7) 0%, rgba(8,12,20,0.42) 34%, rgba(8,12,20,0) 52%)'}} />
			<div style={{position: 'absolute', left: 100, top: 370, width: 760, transform: `translateX(${(1 - g) * -30}px)`, opacity: g}}>
				<div style={{fontFamily: Y.etiket, fontWeight: 800, fontSize: 34, letterSpacing: 8, color: R.altin, textShadow: R.golge}}>{ust}</div>
				<div style={{marginTop: 12, fontFamily: Y.baslik, fontWeight: 800, fontSize: 100, lineHeight: 1.0, color: R.beyaz, textShadow: '0 6px 30px rgba(0,0,0,0.85)'}}>{satir}</div>
				<div style={{marginTop: 24, width: 150, height: 6, background: R.altin}} />
				<div style={{marginTop: 18, fontFamily: Y.etiket, fontWeight: 700, fontSize: 32, letterSpacing: 5, color: R.yaziSoluk, textShadow: R.golge}}>{yil}</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- sayi karti
// Buyuk rakam(lar) ve aciklama; rakam saymaya baslar. Aydinlik zemin.
export const SayiKarti: React.FC<{
	t: number;
	bas: number;
	son: number;
	ogeler: {bas: number; deger: number; onEk?: string; sonEk?: string; satir: string; renk?: string; sure?: number; baslangic?: number}[];
	ust?: string;
	not?: string;
}> = ({t, bas, son, ogeler, ust, not}) => (
	<AbsoluteFill style={{backgroundColor: R.zeminAcik, opacity: pen(t, bas, son + 0.5, 0.5)}}>
		<div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
			{ust ? <div style={{fontFamily: Y.etiket, fontWeight: 800, fontSize: 30, letterSpacing: 7, color: R.bmMaviKoyu, marginBottom: 30, opacity: yum((t - bas) / 0.5)}}>{ust}</div> : null}
			<div style={{display: 'flex', gap: 140}}>
				{ogeler.map((o, i) => {
					const g = yum((t - o.bas) / 0.5);
					const s = o.sure ?? 1.4;
					const d = Math.round((o.baslangic ?? 0) + (o.deger - (o.baslangic ?? 0)) * yumusak(k01((t - o.bas) / s)));
					return (
						<div key={i} style={{opacity: g, textAlign: 'center', transform: `translateY(${(1 - g) * 16}px)`}}>
							<div style={{fontFamily: Y.baslik, fontWeight: 800, fontSize: 170, lineHeight: 1, color: o.renk ?? R.belgeYazi, fontVariantNumeric: 'tabular-nums'}}>
								{o.onEk ?? ''}
								{d.toLocaleString('en-US')}
								{o.sonEk ?? ''}
							</div>
							<div style={{marginTop: 14, fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: R.belgeSoluk, maxWidth: 620}}>{o.satir}</div>
						</div>
					);
				})}
			</div>
			{not ? <div style={{marginTop: 40, fontFamily: Y.metin, fontStyle: 'italic', fontSize: 26, color: R.belgeSoluk, opacity: yum((t - bas - 1) / 0.6)}}>{not}</div> : null}
		</div>
	</AbsoluteFill>
);

// ---------------------------------------------------------------- TBMM oy karti (1 Mart 2003)
export const OyKarti: React.FC<{t: number; bas: number; son: number; cubukBas: number; esikBas: number; sonucBas: number}> = ({t, bas, son, cubukBas, esikBas, sonucBas}) => {
	const olcek = 2.2; // piksel / oy
	const cubuk = (etiket: string, sayi: number, renk: string, i: number) => {
		const g = yumusak(k01((t - cubukBas - i * 0.5) / 1.1));
		return (
			<div key={etiket} style={{display: 'flex', alignItems: 'center', gap: 28, marginTop: 34}}>
				<div style={{width: 260, textAlign: 'right', fontFamily: Y.etiket, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: R.belgeYazi}}>{etiket}</div>
				<div style={{width: sayi * olcek * g, height: 64, background: renk, borderRadius: 6}} />
				<div style={{fontFamily: Y.baslik, fontWeight: 800, fontSize: 60, color: R.belgeYazi, opacity: g, fontVariantNumeric: 'tabular-nums'}}>{Math.round(sayi * g)}</div>
			</div>
		);
	};
	const e = yum((t - esikBas) / 0.6);
	const s = yum((t - sonucBas) / 0.5);
	const sol = 300;
	const esikX = sol + 28 + 267 * olcek;
	return (
		<AbsoluteFill style={{backgroundColor: R.zeminAcik, opacity: pen(t, bas, son + 0.5, 0.5)}}>
			<div style={{position: 'absolute', left: sol, top: 150, fontFamily: Y.etiket, fontWeight: 800, fontSize: 30, letterSpacing: 7, color: R.bmMaviKoyu}}>GRAND NATIONAL ASSEMBLY OF TURKEY · 1 MARCH 2003</div>
			<div style={{position: 'absolute', left: sol, top: 196, fontFamily: Y.baslik, fontWeight: 800, fontSize: 58, color: R.belgeYazi}}>533 members voted</div>
			<div style={{position: 'absolute', left: sol - 260, top: 300}}>
				{cubuk('YES', 264, '#2E7D4F', 0)}
				{cubuk('NO', 250, R.irak, 1)}
				{cubuk('ABSTAIN', 19, '#8A94A3', 2)}
			</div>
			<div style={{position: 'absolute', left: esikX, top: 300, height: 360 * e, width: 5, background: R.altinKoyu}} />
			<div style={{position: 'absolute', left: esikX + 16, top: 286, opacity: e, fontFamily: Y.etiket, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: R.altinKoyu}}>NEEDED: 267</div>
			<div style={{position: 'absolute', left: sol, top: 760, opacity: s, transform: `scale(${1.2 - 0.2 * s})`, transformOrigin: '0 50%', fontFamily: Y.baslik, fontWeight: 800, fontSize: 92, color: R.irak}}>3 VOTES SHORT</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- tarih karti (11 Eylul gibi goruntusuz anlar)
export const TarihKarti: React.FC<{t: number; bas: number; son: number; metin: string; alt?: string}> = ({t, bas, son, metin, alt}) => {
	const g = yum((t - bas) / 0.8);
	return (
		<AbsoluteFill style={{backgroundColor: R.zeminAcik, opacity: pen(t, bas, son + 0.5, 0.6)}}>
			<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: g}}>
				<div style={{fontFamily: Y.baslik, fontWeight: 800, fontSize: 120, letterSpacing: 2, color: R.belgeYazi}}>{metin}</div>
				{alt ? <div style={{marginTop: 18, fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: R.belgeSoluk}}>{alt}</div> : null}
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kunye
export const Kunye: React.FC<{metin: string; opaklik: number}> = ({metin, opaklik}) => (
	<div style={{position: 'absolute', left: 64, bottom: 52, opacity: opaklik, fontFamily: Y.etiket, fontWeight: 700, fontSize: 21, letterSpacing: 3, color: R.yaziSoluk, textShadow: R.golge, maxWidth: 1500}}>{metin}</div>
);
