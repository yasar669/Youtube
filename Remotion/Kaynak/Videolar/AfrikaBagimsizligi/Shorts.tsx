// Afrika videosunun kapanisindan uretilen Shorts (9:16, 1080x1920, 40 sn): "The colours changed. The lines stayed."
// Anlatim uzun videonun S27 sahnesidir (kanal sesi). Harita ayni bilesendir (Harita.tsx) ama kendi planiyla calisir:
// 1950'nin somurge renklerinden baslar, "Libya" ve "Namibia" kelimelerinde o ulkeler bayragina doner, "fifty-four" ile
// bugune ulasir; "Yet look closely" ile bayraklar soner ve yalnizca cizgiler kalir. Zamanlar kelime zamanlarina baglidir
// (Videolar/Shorts/AfrikaCizgiler/Ses/Kelimeler.json, Araclar/KelimeZamanla.py). Ses ayrica birlestirilir (Kural 3, 6).
// Yerlesim Shorts arayuzune gore: ust ~140 px ve alt ~420 px ile sag kenar arayuz ogelerine birakilir.
import React from 'react';
import {AbsoluteFill, Composition, Easing, interpolate, useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {YilSayaci} from '../../Ortak/Video/YilSayaci';
import {KelimeAltyazi, ZamanliKelime, obeklereBol} from '../../Ortak/Video/KelimeAltyazi';
import {AfrikaHaritasi, HaritaPlani, tarihAl} from './Harita';
import {K} from './Plan';
import {FPS, bagimsizSayisi} from './Veri';
import kelimeVerisi from '../../../../Videolar/Shorts/AfrikaCizgiler/Ses/Kelimeler.json';

const KW = 1080;
const KH = 1920;
const SURE = 40.0;
const KELIMELER = (kelimeVerisi as unknown as {kelimeler: ZamanliKelime[]}).kelimeler;
const kelime = (k: string, kacinci = 1) => KELIMELER.filter((w) => w.k.replace(/[^A-Za-z-]/g, '') === k)[kacinci - 1];

const LIBYA = kelime('Libya').bas;
const NAMIBIA = kelime('Namibia').bas;
const BUGUN = kelime('today').bas;
const ELLIDORT = kelime('fifty-four').bas;
const YET = kelime('Yet').bas;
const SON_KELIME = KELIMELER[KELIMELER.length - 1].son;

const ALTIN = '#E9C46A';
const KREM = '#F4EFE2';
const GOLGE = '0 3px 18px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.9)';
const ODAK: [number, number] = [540, 880];

const SHORTS_PLANI: HaritaPlani = {
	tarih: [
		{t: 0, v: 1950.55},
		{t: LIBYA - 0.25, v: 1951.6},
		{t: LIBYA + 0.3, v: 1952.05},
		{t: NAMIBIA + 0.35, v: 1990.3},
		{t: BUGUN, v: 1990.3},
		{t: ELLIDORT + 0.2, v: 2026.86},
	],
	kamera: [
		{t: 0, kutu: K.afrika, odak: ODAK, alan: [860, 960]},
		// 1990 bekleyisinde yavas yakinlasma (Bati ve Orta Afrika), "today" ile tum kitaya geri acilma
		{t: kelime('For').bas, kutu: K.afrika, odak: [560, 960], alan: [1060, 1180], gecis: 7},
		{t: BUGUN - 0.2, kutu: K.afrika, odak: ODAK, alan: [860, 960], gecis: 1.6},
		{t: YET, kutu: K.afrika, odak: ODAK, alan: [900, 1000], gecis: 9},
	],
	mod: [{t: 0, mod: 'Ulkeler'}],
	bayrak: [
		{t: 0, v: 0.92},
		{t: YET + 0.2, v: 0.92},
		{t: YET + 3.8, v: 0},
	],
	uydu: [
		{t: 0, v: 0.8},
		{t: YET + 0.2, v: 0.8},
		{t: YET + 4.3, v: 0.12},
	],
	sinir: [
		{t: 0, v: 0.55},
		{t: YET + 0.2, v: 0.55},
		{t: YET + 3.0, v: 1},
	],
	vurgular: [],
	cizimler: [],
	isaretler: [
		{bas: LIBYA - 0.1, bit: NAMIBIA - 0.1, lon: 13.19, lat: 32.89, etiket: 'Libya', alt: '24 DECEMBER 1951', yon: 'sag'},
		{bas: NAMIBIA, bit: kelime('colonial').bas + 1.6, lon: 17.08, lat: -22.56, etiket: 'Namibia', alt: '21 MARCH 1990', yon: 'sol'},
	],
	etiketAraliklari: [],
	manda: null,
	alan: [860, 960],
	odak: ODAK,
	isaretBoyutu: 44,
};

const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const gecis = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...kenet, easing: Easing.bezier(0.45, 0, 0.2, 1)});

// Ust blok 1: yil ve bagimsiz devlet sayaci (bayraklar sonene kadar)
const Gosterge: React.FC<{t: number}> = ({t}) => {
	const o = 1 - gecis(t, YET, YET + 0.6);
	if (o <= 0) return null;
	const yil = tarihAl(t, SHORTS_PLANI);
	const hiz = (tarihAl(t + 1 / FPS, SHORTS_PLANI) - yil) * FPS;
	return (
		<div style={{position: 'absolute', left: 0, top: 150, width: KW, textAlign: 'center', opacity: o, textShadow: GOLGE}}>
			<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 9, color: ALTIN}}>AFRICA</div>
			<YilSayaci deger={Math.floor(yil + 1e-6)} basamak={4} boyut={150} hiz={hiz} stil={{fontFamily: yaziTipleri.baslik, fontWeight: 800, color: KREM, textShadow: GOLGE, lineHeight: 1}} />
			<div style={{marginTop: 4, fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: ALTIN}}>
				INDEPENDENT STATES <span style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 52, letterSpacing: 0, color: KREM, marginLeft: 10}}>{bagimsizSayisi(yil)}</span>
			</div>
		</div>
	);
};

// Ust blok 2: ana fikir
const Baslik: React.FC<{t: number}> = ({t}) => {
	const g1 = gecis(t, YET + 0.5, YET + 1.3);
	const g2 = gecis(t, kelime('lines').bas, kelime('lines').bas + 0.9);
	if (g1 <= 0) return null;
	return (
		<div style={{position: 'absolute', left: 0, top: 190, width: KW, textAlign: 'center', textShadow: GOLGE}}>
			<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 700, fontSize: 54, color: KREM, opacity: g1, transform: `translateY(${(1 - g1) * 14}px)`}}>The colours changed.</div>
			<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 88, color: ALTIN, lineHeight: 1.1, opacity: g2, transform: `translateY(${(1 - g2) * 18}px)`}}>The lines stayed.</div>
		</div>
	);
};

// Kapanis cagrisi: tam video (Shorts'taki ilgili video baglantisi)
const Cagri: React.FC<{t: number}> = ({t}) => {
	const g = gecis(t, SON_KELIME + 0.5, SON_KELIME + 1.2);
	if (g <= 0) return null;
	return (
		<div style={{position: 'absolute', left: 90, top: 1370, width: KW - 180, textAlign: 'center', opacity: g, transform: `translateY(${(1 - g) * 16}px)`, textShadow: GOLGE}}>
			<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: ALTIN}}>THE FULL STORY</div>
			<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 700, fontSize: 50, color: KREM, lineHeight: 1.15}}>Watch the 12-minute video, linked below</div>
		</div>
	);
};

const OBEKLER = obeklereBol(KELIMELER, 22, 4);
const ALTYAZI = {
	yaziTipi: yaziTipleri.metin,
	agirlik: 700,
	boyut: 64,
	renk: KREM,
	vurguRengi: ALTIN,
	golge: '0 3px 14px rgba(0,0,0,1), 0 0 5px rgba(0,0,0,1), 0 0 2px rgba(0,0,0,1)',
	genislik: 880,
	merkezX: 540,
	merkezY: 1440,
	girisSn: 0.12,
	buyuklesme: 0.05,
};

export const AfrikaShorts: React.FC = () => {
	const kare = useCurrentFrame();
	const t = kare / FPS;
	const altyaziOpaklik = 1 - gecis(t, SON_KELIME + 0.3, SON_KELIME + 0.7);
	return (
		<AbsoluteFill style={{backgroundColor: '#04060B'}}>
			<AfrikaHaritasi plan={SHORTS_PLANI} />
			{/* ust ve alt yazilar icin hafif karartma */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,6,11,0.72) 0%, rgba(4,6,11,0) 24%, rgba(4,6,11,0) 64%, rgba(4,6,11,0.7) 82%, rgba(4,6,11,0.85) 100%)'}} />
			<Gosterge t={t} />
			<Baslik t={t} />
			<KelimeAltyazi obekler={OBEKLER} t={t} gorunum={ALTYAZI} opaklik={altyaziOpaklik} />
			<Cagri t={t} />
			<FilmGreni yogunluk={0.05} olcek={1.1} />
			<div style={{position: 'absolute', left: 0, top: 96, width: KW, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 22, letterSpacing: 6, color: renkler.kagit, opacity: 0.4, textShadow: '0 1px 6px rgba(0,0,0,0.8)'}}>
				YASAR NIGIZ
			</div>
		</AbsoluteFill>
	);
};

export const AfrikaShortsKompozisyonu: React.FC = () => (
	<Composition id="AfrikaShorts" component={AfrikaShorts} durationInFrames={Math.round(SURE * FPS)} fps={FPS} width={KW} height={KH} />
);

