// Normandiya videosunun harita plani: uydu mozaikleri, kamera anahtarlari, uydu gorunumu, saat gostergesi ve zamanli
// harita ogeleri. Tum anlar anlatim cumlelerine baglidir (Veri.ts). Koordinatlar: Videolar/Uzun/NormandiyaCikarmasi/Veri/
// HaritaNoktalari.json (kaynaklari ve yaklasiklik notlari Arastirma/HaritaVerisi.md), Avrupa 1944 karti (Veri/HaritaUret.py,
// Araclar/TarihiSinirlar.py). Birkac yer konumu (Dieppe, La Roche-Guyon, Herrlingen, Rouen) OpenStreetMap'ten alinmistir.
// Ogelerin olgusal dayanaklari Senaryo.json sahne 'dayanak' alanlarindadir.
import React from 'react';
import {UyduGorunumu, UyduMozaigi} from '../../Ortak/Video/UyduHarita';
import {AskeriSimge, AskeriSimgeTuru, BirlikIsareti} from '../../Ortak/Video/AskeriSimgeler';
import AvrupaGenisNgZ5 from '../../../Public/Ortak/Uydu/AvrupaGenisNgZ5.json';
import AvrupaZ7 from '../../../Public/Ortak/Uydu/AvrupaZ7.json';
import FransaZ8 from '../../../Public/Ortak/Uydu/FransaZ8.json';
import NormandiyaHlsZ11 from '../../../Public/Ortak/Uydu/NormandiyaHlsZ11.json';
import NormandiyaKiyiHlsZ12 from '../../../Public/Ortak/Uydu/NormandiyaKiyiHlsZ12.json';
import HN from '../../../../Videolar/Uzun/NormandiyaCikarmasi/Veri/HaritaNoktalari.json';
import SinirVerisi from '../../../Public/Videolar/NormandiyaCikarmasi/Sinirlar.json';
import AtlantikVerisi from '../../../Public/Videolar/NormandiyaCikarmasi/AtlantikDuvari.json';
import type {KameraAnahtari, LonLat, Oge} from './Harita';
import {GECE_UYDU, GUN_UYDU, R, Y} from './Stil';
import {SB, SS, T, TS, TOPLAM_SN} from './Veri';

export const MOZAIKLER: UyduMozaigi[] = [
	{dosya: 'Ortak/Uydu/AvrupaGenisNgZ5.jpg', ...AvrupaGenisNgZ5},
	{dosya: 'Ortak/Uydu/AvrupaZ7.jpg', ...AvrupaZ7},
	{dosya: 'Ortak/Uydu/FransaZ8.jpg', ...FransaZ8},
	{dosya: 'Ortak/Uydu/NormandiyaHlsZ11.jpg', ...NormandiyaHlsZ11, kenar: 6},
	{dosya: 'Ortak/Uydu/NormandiyaKiyiHlsZ12.jpg', ...NormandiyaKiyiHlsZ12, kenar: 5},
];

// ---------- veri erisimi ----------
type HNokta = {id: string; lonlat: LonLat};
type HPlaj = {id: string; bati: LonLat; dogu: LonLat; merkez: LonLat; sektorler: {ad: string; bati: LonLat; dogu: LonLat; merkez: LonLat; durum?: string}[]};
const V = HN as unknown as {noktalar: HNokta[]; plajlar: HPlaj[]; inisBolgeleri: HNokta[]; cizgiler: {id: string; noktalar: LonLat[]}[]; poligonlar: {id: string; noktalar: LonLat[]}[]; mesafeler: {id: string; km: number}[]};
const bul = <X extends {id: string}>(l: X[], id: string) => {
	const x = l.find((y) => y.id === id);
	if (!x) throw new Error(`Harita verisi yok: ${id}`);
	return x;
};
const N = (id: string) => bul(V.noktalar, id).lonlat;
const DZ = (id: string) => bul(V.inisBolgeleri, id).lonlat;
const CZ = (id: string) => bul(V.cizgiler, id).noktalar;
const PL = (id: string) => bul(V.poligonlar, id).noktalar;
const PJ = (id: string) => bul(V.plajlar, id);
// Plajin kiyi cizgisi: bati ucu, sektor uclari (boylama gore sirali), dogu ucu
const kiyi = (id: string): LonLat[] => {
	const p = PJ(id);
	const ara = p.sektorler.filter((s) => s.bati && s.dogu && (!s.durum || !s.durum.startsWith('planlanan'))).flatMap((s) => [s.bati, s.dogu]);
	const hepsi = [p.bati, ...ara, p.dogu].filter((q) => q[0] >= p.bati[0] - 1e-6 && q[0] <= p.dogu[0] + 1e-6);
	hepsi.sort((a, b) => a[0] - b[0]);
	return hepsi.filter((q, i) => i === 0 || Math.hypot(q[0] - hepsi[i - 1][0], q[1] - hepsi[i - 1][1]) > 0.0008);
};
type Bolge = {id: string; p: number[][][][]};
const SINIR = (SinirVerisi as unknown as {kartlar: {id: string; bolgeler: Bolge[]}[]}).kartlar[0].bolgeler;
const BOLGE = (id: string) => SINIR.find((b) => b.id === id)!.p;
const ATLANTIK = (AtlantikVerisi as unknown as {atlantikDuvari: LonLat[][]}).atlantikDuvari;

// OpenStreetMap yer konumlari (HaritaNoktalari.json'da olmayanlar)
const DIEPPE: LonLat = [1.0786, 49.9229];
const LA_ROCHE_GUYON: LonLat = [1.6328, 49.0819];
const HERRLINGEN: LonLat = [9.8875, 48.4219];
const ROUEN: LonLat = [1.0993, 49.4431];
const TAHRAN: LonLat = [51.389, 35.6892];
const PLAJLAR = ['utah', 'omaha', 'gold', 'juno', 'sword'];
const PLAJ_AD: Record<string, string> = {utah: 'UTAH', omaha: 'OMAHA', gold: 'GOLD', juno: 'JUNO', sword: 'SWORD'};
// Kapak gibi harita disi kullanimlar icin: plaj kiyilari, merkezleri ve nakliye bolgeleri (ta_*)
export const PLAJ_VERISI = PLAJLAR.map((id) => ({id, ad: PLAJ_AD[id], kiyi: kiyi(id), merkez: PJ(id).merkez as LonLat, nakliye: N(`ta_${id}`)}));

// ---------- kamera kutulari: bati, guney, dogu, kuzey ----------
type K4 = [number, number, number, number];
const KUTU = {
	mansGenis: [-6.5, 47.6, 4.5, 52.6] as K4,
	normandiya: [-1.95, 48.95, 0.55, 49.9] as K4,
	avrupa: [-14, 30, 56, 70] as K4,
	atlantik: [-12, 41, 30, 71] as K4,
	normandiyaKiyi: [-1.5, 49.1, -0.05, 49.6] as K4,
	dieppe: [-2.2, 48.9, 3.4, 51.4] as K4,
	mans: [-5.0, 48.5, 3.6, 52.3] as K4,
	plajlar: [-1.42, 49.16, -0.1, 49.56] as K4,
	ingiltereGuney: [-6.2, 49.6, 2.6, 52.6] as K4,
	kent: [-1.6, 49.9, 3.6, 52.6] as K4,
	calaisSeine: [-0.8, 48.6, 3.6, 51.3] as K4,
	atlantikHava: [-30, 40, 14, 62] as K4,
	rommel: [-3.5, 45.6, 13, 52.4] as K4,
	ucusRota: [-4.6, 48.9, 1.8, 52.2] as K4,
	cotentin: [-1.62, 49.28, -1.0, 49.56] as K4,
	smeKablo: [-1.85, 49.28, -1.0, 49.72] as K4,
	doguKanat: [-0.46, 49.15, -0.0, 49.33] as K4,
	karargah: [-3.0, 47.6, 3.6, 50.4] as K4,
	armada: [-2.8, 49.2, 0.9, 50.95] as K4,
	utah: [-1.33, 49.34, -1.1, 49.47] as K4,
	omaha: [-0.99, 49.32, -0.76, 49.44] as K4,
	pdh: [-1.03, 49.36, -0.93, 49.415] as K4,
	goldJuno: [-0.82, 49.17, -0.26, 49.41] as K4,
	swordCaen: [-0.56, 49.1, -0.1, 49.34] as K4,
	panzer: [-1.4, 48.6, 1.3, 49.75] as K4,
	sivil: [-1.75, 48.75, 1.55, 49.85] as K4,
	yaz: [-2.1, 48.15, 2.9, 49.95] as K4,
};

export const KAMERA: KameraAnahtari[] = [
	{t: 0, kutu: KUTU.mansGenis},
	{t: T('S02', 1, 0.2), kutu: KUTU.mansGenis},
	{t: TS('S03', 1), kutu: KUTU.normandiya, gecis: 12},
	// Bolum 1
	{t: SB('S04'), kutu: KUTU.avrupa, gecis: 0.5},
	{t: T('S04', 2, 1), kutu: KUTU.avrupa},
	{t: SB('S05', 0.2), kutu: KUTU.atlantik, gecis: 2.2},
	{t: T('S05', 1, 1.5), kutu: KUTU.atlantik},
	{t: T('S05', 2, 0.2), kutu: KUTU.normandiyaKiyi, gecis: 4},
	{t: SB('S06', 0.4), kutu: KUTU.dieppe, gecis: 2},
	{t: SB('S07'), kutu: KUTU.dieppe},
	{t: SB('S07', 1.5), kutu: KUTU.mans, gecis: 2},
	{t: T('S07', 2, 0.3), kutu: KUTU.mans},
	{t: T('S07', 2, 3.2), kutu: KUTU.plajlar, gecis: 3},
	// Bolum 2
	{t: T('S09', 1, 0.2), kutu: KUTU.ingiltereGuney, gecis: 0.4},
	{t: SB('S10', 1.2), kutu: KUTU.kent, gecis: 2.6},
	{t: SB('S11'), kutu: KUTU.kent},
	{t: SB('S11', 1.8), kutu: KUTU.calaisSeine, gecis: 2.4},
	// Bolum 3
	{t: T('S21', 1, 0.3), kutu: KUTU.atlantikHava, gecis: 0.4},
	{t: T('S22', 1, 0.2), kutu: [-12, 44, 8, 55], gecis: 6},
	{t: TS('S22', 1, 0.6), kutu: KUTU.rommel, gecis: 0.4},
	{t: SS('S24'), kutu: [-1.5, 46.2, 12, 51.6], gecis: 8},
	// Bolum 4
	{t: TS('S28', 0, 0.4), kutu: KUTU.ucusRota, gecis: 0.4},
	{t: SB('S29', 0.5), kutu: KUTU.cotentin, gecis: 3},
	{t: SB('S30', 0.2), kutu: KUTU.smeKablo, gecis: 2.2},
	{t: SB('S31', 0.3), kutu: [-0.34, 49.205, -0.2, 49.28], gecis: 2.6},
	{t: T('S31', 1, 0.1), kutu: [-0.34, 49.205, -0.2, 49.28], gecis: 0.4},
	{t: T('S31', 1, 2.2), kutu: KUTU.doguKanat, gecis: 2},
	{t: SB('S32', 0.4), kutu: KUTU.karargah, gecis: 2.4},
	{t: T('S33', 0, 5.0), kutu: KUTU.armada, gecis: 0.4},
	{t: SS('S33'), kutu: [-2.2, 49.25, 0.4, 50.7], gecis: 10},
	// Bolum 5
	{t: T('S34', 0, 3.6), kutu: KUTU.plajlar, gecis: 0.4},
	{t: T('S34', 1, 0.6), kutu: KUTU.omaha, gecis: 2.6},
	{t: T('S34', 2, 0.0), kutu: KUTU.omaha},
	{t: T('S34', 2, 2.0), kutu: KUTU.plajlar, gecis: 2.5},
	{t: T('S36', 0, 4.2), kutu: KUTU.utah, gecis: 0.4},
	{t: T('S37', 1, 2.5), kutu: KUTU.omaha, gecis: 0.4},
	{t: SS('S38'), kutu: KUTU.omaha},
	{t: T('S39', 1, 0.2), kutu: KUTU.pdh, gecis: 0.4},
	{t: SB('S40', 0.2), kutu: KUTU.goldJuno, gecis: 2.6},
	{t: T('S41', 1, 2.4), kutu: KUTU.swordCaen, gecis: 0.4},
	{t: SB('S42', 0.4), kutu: KUTU.panzer, gecis: 2.6},
	{t: T('S42', 1, 0.6), kutu: [-0.62, 49.12, -0.08, 49.38], gecis: 2},
	// Bolum 6
	{t: SB('S43'), kutu: KUTU.plajlar, gecis: 0.4},
	{t: SB('S45'), kutu: KUTU.sivil, gecis: 0.4},
	{t: SB('S46', 0.6), kutu: KUTU.yaz, gecis: 2.6},
	// Bolum 7
	{t: SB('S53'), kutu: KUTU.plajlar, gecis: 0.4},
	{t: SS('S53'), kutu: KUTU.normandiyaKiyi, gecis: 8},
	{t: TOPLAM_SN, kutu: KUTU.normandiyaKiyi},
];

export const UYDU: {t: number; g: UyduGorunumu}[] = [
	{t: 0, g: GECE_UYDU},
	{t: SB('S04'), g: {...GUN_UYDU, parlaklik: 1.1, doygunluk: 0.72}},
	{t: SB('B3'), g: GECE_UYDU},
	{t: T('S34', 0, 3.6), g: GUN_UYDU},
	{t: SB('S43'), g: GECE_UYDU},
	{t: SB('S45'), g: {...GUN_UYDU, parlaklik: 1.1}},
	{t: SB('S53'), g: GUN_UYDU},
];

// ---------- saat gostergesi (Video.tsx ust katmaninda, harita ve fotograf cekimlerinin uzerinde) ----------
export type SaatAraligi = {bas: number; son: number; tarih: string; dakikaBas?: number; dakikaSon?: number; etiket?: string};
const dk = (s: number, d: number) => s * 60 + d;
export const SAAT: SaatAraligi[] = [
	{bas: T('S21', 2, -0.2), son: TS('S21', 2, 0.6), tarih: '4 JUNE 1944', etiket: 'POSTPONED 24 HOURS'},
	{bas: T('S22', 1, 0), son: TS('S22', 1, 0.8), tarih: '5 JUNE 1944', dakikaBas: dk(4, 15), etiket: 'ABOUT'},
	{bas: SB('S28', 0.3), son: SS('S28', 0.2), tarih: '5 JUNE 1944', dakikaBas: dk(22, 15), dakikaSon: dk(23, 50)},
	{bas: SB('S29', 0.3), son: SS('S30', 0.1), tarih: '6 JUNE 1944', dakikaBas: dk(0, 15), dakikaSon: dk(3, 40)},
	{bas: SB('S31', 0.3), son: SS('S31', 0.1), tarih: '6 JUNE 1944', etiket: 'JUST AFTER MIDNIGHT'},
	{bas: SB('S32', 0.3), son: SS('S32', 0.1), tarih: '6 JUNE 1944', dakikaBas: dk(1, 30), etiket: 'ABOUT'},
	{bas: T('S33', 1, 0), son: SS('S33', 0.1), tarih: '6 JUNE 1944', dakikaBas: dk(3, 0), etiket: 'ABOUT'},
	{bas: SB('S34', 0.3), son: T('S34', 2, -0.3), tarih: '6 JUNE 1944', dakikaBas: dk(5, 50), etiket: 'AMERICAN SECTOR'},
	{bas: T('S34', 2, -0.2), son: SS('S34', 0.3), tarih: '6 JUNE 1944', dakikaBas: dk(6, 30), dakikaSon: dk(7, 55), etiket: 'LANDINGS BEGIN'},
	{bas: T('S42', 0, 2.5), son: TS('S42', 0, 0.8), tarih: '6 JUNE 1944', dakikaBas: dk(16, 0), etiket: 'PANZERS RELEASED'},
	{bas: SB('S43', 0.3), son: SS('S43', 0.1), tarih: '6 JUNE 1944', etiket: 'MIDNIGHT'},
];

// ---------- gorunum kaliplari ----------
const altin = {renk: R.muttefik, kalinlik: 5, parilti: {renk: 'rgba(230,201,119,0.55)', bulaniklik: 6, kalinlik: 10}};
const kirmizi = {renk: R.alman, kalinlik: 5, parilti: {renk: 'rgba(200,50,62,0.55)', bulaniklik: 6, kalinlik: 10}};
const okAltin = {renk: R.muttefik, kalinlik: 9, kontur: 'rgba(10,12,18,0.65)', konturKalinlik: 2};
const okKirmizi = {renk: R.alman, kalinlik: 9, kontur: 'rgba(10,12,18,0.65)', konturKalinlik: 2};

// Ekrana sabit lejant/panel (sol ust)
const panel = (bas: number, son: number, satirlar: {renk?: string; metin: string; kesik?: boolean}[], baslik?: string): Oge => ({
	tur: 'ozel',
	bas,
	son,
	ciz: () => (
		<div style={{position: 'absolute', left: 64, top: 56, padding: '20px 26px', backgroundColor: 'rgba(6,10,18,0.72)', borderLeft: `3px solid ${R.muttefik}`}}>
			{baslik ? <div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 24, letterSpacing: 5, color: R.yaziSoluk, marginBottom: 10}}>{baslik}</div> : null}
			{satirlar.map((s, i) => (
				<div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 6}}>
					{s.renk ? <div style={{width: 26, height: 18, backgroundColor: s.renk, border: s.kesik ? `2px dashed ${R.yazi}` : 'none'}} /> : null}
					<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 26, letterSpacing: 2.5, color: R.yazi}}>{s.metin}</div>
				</div>
			))}
		</div>
	),
});

// Sayi grafigi: n ikon, ilk k tanesi vurgulu (ornegin 47 topun 27'si beton altinda)
// Simgeler askeri silutlerdir (Ortak/Video/AskeriSimgeler): ucak, top vb.; dolu = vurgulu, bos = yalnizca kontur
const sayiGrafigi = (bas: number, son: number, n: number, k: number, ust: string, alt: string, sekil: AskeriSimgeTuru = 'top', sutun = 12, renk: string = R.alman): Oge => ({
	tur: 'ozel',
	bas,
	son,
	ciz: (t) => {
		const boy = sekil === 'ucak' ? 30 : 36;
		const ara = boy + (sekil === 'ucak' ? 4 : 6);
		return (
			<div style={{position: 'absolute', right: 80, bottom: 90, padding: '26px 30px', backgroundColor: 'rgba(6,10,18,0.8)', borderLeft: `3px solid ${R.muttefik}`}}>
				<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: R.yazi, marginBottom: 16}}>{ust}</div>
				<svg width={sutun * ara} height={Math.ceil(n / sutun) * ara}>
					{Array.from({length: n}, (_, i) => {
						const g = Math.max(0, Math.min(1, (t - bas - 0.4 - i * 0.03) / 0.3));
						const x = (i % sutun) * ara + boy / 2;
						const y = Math.floor(i / sutun) * ara + boy / 2;
						const dolu = i < k;
						return <AskeriSimge key={i} tur={sekil} x={x} y={y} boy={boy} renk={dolu ? renk : 'rgba(242,234,214,0.5)'} bos={!dolu} konturKalinlik={1} opaklik={g} />;
					})}
				</svg>
				<div style={{fontFamily: Y.etiket, fontSize: 22, letterSpacing: 3, color: R.yaziSoluk, marginTop: 14}}>{alt}</div>
			</div>
		);
	},
});

// Bulut ortusu (stilize, hava bolumu): SVG fraktal gurultusuyle uretilen dogal bulut dokusu batidan doguya kayar; `acikBas`
// sonrasi Mans uzerinde elips bir aciklik belirir (fırtınadaki kisa ara). Gercek bir hava haritasi degildir; ekranda
// "illustrative" notu yazar.
const bulutlar = (bas: number, son: number, acikBas: number): Oge => ({
	tur: 'ozel',
	bas,
	son,
	giris: 1.6,
	cikis: 1.2,
	ciz: (t, d) => {
		const acik = Math.max(0, Math.min(1, (t - acikBas) / 3.5));
		const kay = (t - bas) * 26;
		const [mx, my] = d(-1.2, 50.1);
		const [kx] = d(3.5, 50.1);
		const rx = Math.max(60, (kx - mx) * 1.1);
		return (
			<>
				<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
					<defs>
						<filter id="bulutDoku" x="0" y="0" width="100%" height="100%">
							<feTurbulence type="fractalNoise" baseFrequency="0.0032 0.0062" numOctaves={5} seed={11} />
							<feColorMatrix type="matrix" values="0 0 0 0 0.94  0 0 0 0 0.95  0 0 0 0 0.97  2.5 0 0 0 -1.12" />
							<feGaussianBlur stdDeviation={2} />
						</filter>
						<filter id="acikB" x="-50%" y="-50%" width="200%" height="200%">
							<feGaussianBlur stdDeviation={Math.max(20, rx * 0.35)} />
						</filter>
						<mask id="acikM" maskUnits="userSpaceOnUse" x={-2000} y={-500} width={6000} height={2200}>
							<rect x={-2000} y={-500} width={6000} height={2200} fill="white" />
							<ellipse cx={mx} cy={my} rx={rx} ry={rx * 0.45} fill="black" opacity={0.92 * acik} filter="url(#acikB)" />
						</mask>
					</defs>
					<g mask="url(#acikM)" opacity={0.7}>
						<rect x={-1400 + (kay % 1400)} y={-60} width={4800} height={1200} filter="url(#bulutDoku)" />
					</g>
				</svg>
				<div style={{position: 'absolute', left: 64, bottom: 46, fontFamily: Y.etiket, fontSize: 20, letterSpacing: 3, color: R.yaziSoluk}}>WEATHER SYSTEM ILLUSTRATIVE</div>
			</>
		);
	},
});

const etiket = (bas: number, son: number | undefined, lonlat: LonLat, metin: string, ek: Partial<Extract<Oge, {tur: 'etiket'}>> = {}): Oge => ({tur: 'etiket', bas, son, lonlat, metin, ...ek});
const isaret = (bas: number, son: number | undefined, lonlat: LonLat, et: string, alt?: string, ek: Partial<Extract<Oge, {tur: 'isaret'}>> = {}): Oge => ({tur: 'isaret', bas, son, lonlat, etiket: et, altEtiket: alt, ...ek});

// Omaha onundeki 29 yuzer tank (741. Tank Taburu, dogu Omaha; plajdan yaklasik 5.5 km acikta): simgesel dizilis
const TANKLAR: LonLat[] = Array.from({length: 29}, (_, i) => [-0.868 + (i % 15) * 0.0046, 49.402 + Math.floor(i / 15) * 0.007] as LonLat);
const SONEN = Array.from({length: 29}, (_, i) => i).filter((i) => i !== 6 && i !== 21);

export const OGELER: Oge[] = (() => {
	const L: Oge[] = [];
	// ===== GIRIS: gece kiyisi =====
	PLAJLAR.forEach((p, i) => L.push({tur: 'cizgi', bas: T('S02', 1, 2.5 + i * 0.25), son: SB('B1'), noktalar: kiyi(p), gorunum: {...altin, kalinlik: 4}, ciz: 1.6}));
	L.push(etiket(T('S02', 1, 2), SB('B1'), [-0.75, 49.08], 'NORMANDY', {buyuk: true, boyut: 64, aralik: 18, renk: R.yazi}));

	// ===== BOLUM 1 =====
	// S04: Avrupa 1944
	L.push({tur: 'bolgeD', bas: SB('S04', 0.2), son: SS('S04', 0.2), p: BOLGE('Tarafsiz'), dolgu: 'rgba(205,205,205,0.2)', kontur: 'rgba(230,230,230,0.35)', konturKalinlik: 1.2, giris: 1.2});
	L.push({tur: 'bolgeD', bas: SB('S04', 0.2), son: SS('S04', 0.2), p: BOLGE('Reich'), dolgu: 'rgba(132,20,34,0.8)', kontur: R.alman, konturKalinlik: 2, giris: 0.8});
	for (const b of ['Isgal', 'IsgalDogu', 'ItalyaKuzey'])
		L.push({tur: 'bolgeD', bas: T('S04', 0, 1.2), son: SS('S04', 0.2), p: BOLGE(b), dolgu: 'rgba(178,30,46,0.52)', kontur: 'rgba(200,50,62,0.9)', konturKalinlik: 1.5, giris: 1.4});
	for (const b of ['Mihver', 'MihverDogu'])
		L.push({tur: 'bolgeD', bas: T('S04', 0, 2.4), son: SS('S04', 0.2), p: BOLGE(b), dolgu: 'rgba(178,30,46,0.22)', kontur: 'rgba(200,50,62,0.8)', konturKalinlik: 1.5, kesikli: [8, 6], giris: 1.2});
	L.push(panel(T('S04', 0, 1.2), SS('S04', 0.2), [
		{renk: 'rgba(132,20,34,0.95)', metin: 'GERMANY'},
		{renk: 'rgba(178,30,46,0.7)', metin: 'GERMAN-OCCUPIED OR CONTROLLED'},
		{renk: 'rgba(178,30,46,0.3)', metin: 'AXIS ALLIES', kesik: true},
		{renk: 'rgba(205,205,205,0.3)', metin: 'NEUTRAL'},
	], 'EUROPE, JUNE 1944 (MODERN BORDERS, APPROX.)'));
	L.push({tur: 'cizgi', bas: T('S04', 1, 0.2), son: SS('S04', 0.2), noktalar: CZ('dogu_cephesi_1944_06_06'), gorunum: {...kirmizi, kalinlik: 6}, ciz: 2.2});
	L.push(etiket(T('S04', 1, 1.5), SS('S04', 0.2), [33.5, 53.5], 'EASTERN FRONT', {boyut: 30, renk: R.alman, aralik: 6}));
	L.push({tur: 'cizgi', bas: T('S04', 1, 0.8), son: SS('S04', 0.2), noktalar: CZ('italya_cephesi_1944_06_06'), gorunum: {...kirmizi, kalinlik: 5}, ciz: 1.2});
	L.push(isaret(T('S04', 2, 0.6), SS('S04', 0.2), TAHRAN, 'TEHRAN', 'NOV - DEC 1943', {yon: 'sol', renk: R.muttefik}));
	L.push({tur: 'ok', bas: T('S04', 2, 3.0), son: SS('S04', 0.2), noktalar: [[-1.4, 51.3], [-1.6, 50.3], [-0.6, 49.2]], gorunum: okAltin, ciz: 1.4});
	L.push(etiket(T('S04', 2, 3.6), SS('S04', 0.2), [-3.2, 50.4], 'MAY 1944', {hiza: 'sag', renk: R.muttefik, boyut: 30}));
	// S05: Atlantik Duvari ve Normandiya
	L.push({tur: 'cizgi', bas: SB('S05', 1.2), son: T('S05', 2, 1.5), noktalar: [], gorunum: kirmizi});
	ATLANTIK.forEach((h) => L.push({tur: 'cizgi', bas: SB('S05', 1.4), son: T('S05', 2, 1.5), noktalar: h, gorunum: {...kirmizi, kalinlik: 4}, ciz: 3.5}));
	L.push(etiket(SB('S05', 3), T('S05', 2, 1), [-7.5, 47.6], 'THE ATLANTIC WALL', {italik: true, boyut: 52, renk: R.yazi, aralik: 1}));
	L.push(sayiGrafigi(T('S05', 2, 3.2), SS('S05', 0.3), 47, 27, 'NORMANDY, END OF APRIL 1944', '27 OF 47 COASTAL GUNS UNDER CONCRETE', 'top', 12, R.alman));
	// S06: Dieppe
	L.push(isaret(SB('S06', 0.8), T('S06', 1, 0.5), DIEPPE, 'DIEPPE', '19 AUGUST 1942', {renk: R.alman, nabiz: true, yon: 'sag'}));
	// S07: Pas-de-Calais ve Normandiya
	L.push({tur: 'bolge', bas: SB('S07', 1.5), son: SS('S07', 0.2), halkalar: [PL('pas_de_calais_hedef')], dolgu: 'rgba(178,30,46,0.45)', kontur: R.alman, konturKalinlik: 2});
	L.push({tur: 'cizgi', bas: SB('S07', 2), son: SS('S07', 0.2), noktalar: CZ('dover_bogazi_en_dar'), gorunum: {...altin, kesikli: [10, 8], parilti: null}, ciz: 1});
	L.push(etiket(SB('S07', 2.6), SS('S07', 0.2), [1.6, 51.55], 'PAS-DE-CALAIS', {renk: R.yazi, boyut: 30}));
	L.push(etiket(SB('S07', 3.0), SS('S07', 0.2), [1.85, 51.2], `${Math.round(bul(V.mesafeler, 'dover_bogazi_en_dar').km)} KM`, {renk: R.muttefik, boyut: 26, hiza: 'sol', dx: 14}));
	L.push(etiket(T('S07', 1, 0.2), SS('S07', 0.2), [-0.2, 48.95], 'NORMANDY', {renk: R.muttefik, boyut: 34, aralik: 8}));
	PLAJLAR.forEach((p, i) => {
		L.push({tur: 'cizgi', bas: T('S07', 2, 0.6 + i * 0.35), son: SS('S07', 0.2), noktalar: kiyi(p), gorunum: altin, ciz: 0.9});
		L.push(etiket(T('S07', 2, 3.6 + i * 0.3), SS('S07', 0.2), [PJ(p).merkez[0], PJ(p).merkez[1] + 0.035], PLAJ_AD[p], {boyut: 26, renk: R.yazi, aralik: 5}));
	});

	// ===== BOLUM 2 =====
	const limanlar = ['falmouth', 'plymouth', 'dartmouth', 'weymouth', 'portland', 'poole', 'southampton', 'portsmouth', 'shoreham', 'newhaven'];
	limanlar.forEach((l, i) => L.push({tur: 'isaret', bas: T('S09', 1, 0.4 + i * 0.12), son: SS('S09', 0.2), lonlat: N(l), renk: R.muttefik, nabiz: true}));
	L.push(etiket(T('S09', 1, 1.0), SS('S09', 0.2), [-2.2, 50.15], 'ASSAULT PORTS', {renk: R.muttefik, boyut: 26}));
	L.push({tur: 'bolge', bas: SB('S10', 0.6), son: SS('S11', 0.2), halkalar: [PL('fusag_bolgesi')], dolgu: 'rgba(230,201,119,0.12)', kontur: R.muttefik, konturKalinlik: 2.5, kesikli: [12, 9]});
	L.push(etiket(SB('S10', 2.2), SS('S10', 0.2), [0.9, 51.75], 'FIRST US ARMY GROUP', {renk: R.muttefik, boyut: 28}));
	L.push(etiket(SB('S10', 2.6), SS('S10', 0.2), [0.9, 51.6], 'MOSTLY IMAGINARY · "UNDER PATTON"', {renk: R.yaziSoluk, boyut: 22}));
	[[[0.9, 51.25], [1.6, 50.9]], [[1.1, 51.5], [2.1, 51.0]], [[0.5, 51.05], [1.55, 50.55]]].forEach((o, i) =>
		L.push({tur: 'ok', bas: SB('S10', 3.2 + i * 0.3), son: SS('S10', 0.2), noktalar: o as LonLat[], gorunum: {...okAltin, kesikli: [12, 8], kalinlik: 7}, ciz: 1.2}),
	);
	L.push({tur: 'bolge', bas: SB('S11', 0.4), son: SS('S11', 0.2), halkalar: [PL('pas_de_calais_hedef')], dolgu: 'rgba(178,30,46,0.52)', kontur: R.alman, konturKalinlik: 2.5});
	L.push(etiket(SB('S11', 1.4), T('S11', 1, 0.5), [2.35, 50.42], 'GERMAN 15TH ARMY', {renk: R.yazi, boyut: 26}));
	L.push(etiket(SB('S11', 1.8), T('S11', 1, 0.5), [2.35, 50.27], 'WAITING', {renk: R.alman, boyut: 22}));
	L.push(isaret(T('S11', 1, 2.5), SS('S11', 0.2), ROUEN, 'SEINE BRIDGES DOWN', 'ROUEN TO MANTES', {renk: R.alman, yon: 'sag'}));

	// ===== BOLUM 3 =====
	L.push(bulutlar(T('S21', 1, 0.3), TS('S22', 1, 0.6), SB('S22', 0.6)));
	L.push(etiket(T('S21', 1, 1.5), SB('S22', 1.0), [-12, 52.5], 'STORM', {italik: true, boyut: 60, renk: R.yazi}));
	L.push(etiket(SB('S22', 2.0), T('S22', 1, 0.2), [-1.5, 50.1], 'A SHORT BREAK', {italik: true, boyut: 48, renk: R.muttefik}));
	L.push(isaret(SB('S24', 0.4), SS('S24', 0.2), LA_ROCHE_GUYON, 'LA ROCHE-GUYON', "ROMMEL'S HEADQUARTERS", {renk: R.alman, yon: 'sol'}));
	L.push({tur: 'ok', bas: T('S24', 1, 1.6), son: SS('S24', 0.2), noktalar: [LA_ROCHE_GUYON, [5.2, 49.3], HERRLINGEN], gorunum: {...okKirmizi, kesikli: [12, 8], kalinlik: 7}, ciz: 3});
	L.push(isaret(T('S24', 1, 4.0), SS('S24', 0.2), HERRLINGEN, 'HERRLINGEN', 'HOME', {renk: R.alman, yon: 'sag'}));

	// ===== BOLUM 4 =====
	// S28: ucus rotalari (sadelestirilmis)
	const kalkis: LonLat[] = [N('greenham_common'), [-2.1, 51.25], [-3.3, 50.85], [-1.6, 51.7]];
	const rotalar = kalkis.map((k) => [k, [-2.45, 50.5], [-2.85, 49.55], [-1.7, 49.4], [-1.3, 49.4]] as LonLat[]);
	L.push({tur: 'akis', bas: TS('S28', 0, 0.4), son: SS('S28', 0.3), rotalar, adet: 140, renk: R.muttefik, sure: 7, boyut: 22, tohum: 'ucak', iz: 0.6, simge: 'ucak', varincaSon: 0.5});
	L.push(isaret(TS('S28', 0, 0.8), SS('S28', 0.2), N('greenham_common'), 'GREENHAM COMMON', undefined, {renk: R.muttefik, yon: 'ust', boyut: 24}));
	L.push(etiket(TS('S28', 0, 1.6), SS('S28', 0.2), [-3.9, 49.15], 'ROUTES SIMPLIFIED', {renk: R.yaziSoluk, boyut: 20, hiza: 'sol'}));
	// S29: inis bolgeleri ve dagilma
	const dzler = ['dz_a', 'dz_c', 'dz_d', 'dz_n', 'dz_o', 'dz_t'];
	dzler.forEach((z, i) => {
		L.push({tur: 'halka', bas: SB('S29', 0.6 + i * 0.15), son: SS('S30', 0.2), lonlat: DZ(z), yaricapKm: 1.2, renk: R.muttefik, etiket: z.replace('dz_', 'DZ ').toUpperCase()});
		L.push({tur: 'sacilim', bas: SB('S29', 1.2), son: SS('S30', 0.2), merkez: DZ(z), yaricapKm: 1.2, uzakKm: 8, uzakOran: 0.45, adet: 30, renk: R.yazi, tohum: z, boyut: 13, dagilBas: T('S29', 0, 2.0), dagilSure: 3.5, simge: 'parasut'});
	});
	// Tumen isaretleri (NATO tarzi: hava indirme piyadesi, XX = tumen). 82.: DZ O, T, N; 101.: DZ A, C, D
	L.push({tur: 'ozel', bas: SB('S29', 0.4), son: SS('S30', 0.2), ciz: (t, d) => {
		const orta = (ids: string[]) => ids.map((z) => d(DZ(z)[0], DZ(z)[1])).reduce((a, b) => [a[0] + b[0] / ids.length, a[1] + b[1] / ids.length], [0, 0]);
		const bati = orta(['dz_o', 'dz_t', 'dz_n']);
		const dogu = orta(['dz_a', 'dz_c', 'dz_d']);
		const birlikler: [number, number, string, string][] = [
			[bati[0] - 240, bati[1] - 30, '82', '82ND AIRBORNE'],
			[dogu[0] + 210, dogu[1] - 290, '101', '101ST AIRBORNE'],
		];
		return (
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{birlikler.map(([x, y, no, ad], i) => {
					const g = Math.max(0, Math.min(1, (t - SB('S29', 0.4) - i * 0.3) / 0.6));
					return (
						<g key={no} opacity={g}>
							<BirlikIsareti x={x} y={y} genislik={74} renk={R.muttefik} kademe="XX" numara={no} havaIndirme yaziTipi={Y.etiket} />
							<text x={x} y={y + 54} textAnchor="middle" fontFamily={Y.etiket} fontWeight={700} fontSize={22} letterSpacing={3} fill={R.yazi} stroke="rgba(0,0,0,0.75)" strokeWidth={4} paintOrder="stroke">{ad}</text>
						</g>
					);
				})}
			</svg>
		);
	}});
	L.push(sayiGrafigi(T('S29', 1, 0.2), TS('S29', 1, 1.2), 81, 10, '81 PLANES · ONE DROP ZONE', 'ONLY 10 FOUND IT', 'ucak', 14, R.muttefik));
	L.push(isaret(T('S30', 0, 3.5), SS('S30', 0.2), N('sainte_mere_eglise'), 'SAINTE-MÈRE-ÉGLISE', 'TAKEN BEFORE DAWN', {renk: R.muttefik, nabiz: true, yon: 'sag'}));
	L.push({tur: 'cizgi', bas: T('S30', 0, 5.5), son: T('S30', 0, 7.8), noktalar: [N('sainte_mere_eglise'), N('cherbourg')], gorunum: {renk: R.alman, kalinlik: 4, kesikli: [8, 6], parilti: null}, ciz: 1});
	L.push(isaret(T('S30', 0, 5.6), SS('S30', 0.2), N('cherbourg'), 'CHERBOURG', 'CABLE CUT', {renk: R.alman, yon: 'sol'}));
	// S31: dogu kanadi
	L.push(isaret(SB('S31', 1.0), SS('S31', 0.2), N('pegasus_bridge'), 'BÉNOUVILLE BRIDGE', undefined, {renk: R.muttefik, yon: 'sol', boyut: 26}));
	L.push(isaret(SB('S31', 1.2), SS('S31', 0.2), N('horsa_bridge'), 'RANVILLE BRIDGE', undefined, {renk: R.muttefik, yon: 'sag', boyut: 26}));
	// Planorler: Stacey'ye gore biri disinda hepsi kopruler yanina indi (biri Dives'e, yedi mil uzaga). Kanal koprusu yaninda
	// uc, nehir koprusu yaninda iki planor; konumlar ve yonler simgeseldir (etiketlerle cakismasin diye kopru ustune/altina)
	L.push({tur: 'simge', bas: SB('S31', 2.0), son: SS('S31', 0.2), noktalar: [[-0.27287, 49.24505], [-0.27092, 49.24714], [-0.27252, 49.23971], [-0.26749, 49.24297], [-0.26714, 49.23752]], renk: R.muttefik, sekil: 'planor', aci: [330, 315, 340, 200, 165], boyut: 36});
	L.push(etiket(T('S31', 1, 0.6), SS('S31', 0.2), [-0.12, 49.2], 'BRIDGES OVER THE DIVES BLOWN', {renk: R.alman, boyut: 24, hiza: 'orta'}));
	L.push({tur: 'ok', bas: T('S31', 1, 1.0), son: SS('S31', 0.2), noktalar: [[-0.03, 49.21], [-0.11, 49.215]], gorunum: {...okKirmizi, kalinlik: 7}, ciz: 0.8});
	// S32: Alman karargahi
	L.push(isaret(SB('S32', 0.6), SS('S32', 0.2), LA_ROCHE_GUYON, 'ARMY GROUP B', 'LA ROCHE-GUYON', {renk: R.alman, nabiz: true, yon: 'sag'}));
	L.push({tur: 'ok', bas: SB('S32', 1.2), son: SS('S32', 0.2), noktalar: [[-1.2, 49.35], [0.2, 49.35], [1.5, 49.12]], gorunum: {...okKirmizi, kesikli: [6, 8], kalinlik: 5}, ciz: 2});
	// S33: armada
	L.push({tur: 'bolge', bas: T('S33', 0, 5.2), son: SS('S33', 0.2), halkalar: [PL('area_z')], dolgu: 'rgba(230,201,119,0.15)', kontur: R.muttefik, konturKalinlik: 2.5});
	L.push(etiket(T('S33', 0, 5.6), SS('S33', 0.2), [N('area_z')[0] + 0.25, N('area_z')[1] + 0.05], 'AREA Z · "PICCADILLY CIRCUS"', {hiza: 'sol', boyut: 26, renk: R.yazi}));
	const kuvvetler = ['rota_force_u', 'rota_force_o', 'rota_force_g', 'rota_force_j', 'rota_force_s', 'rota_force_b', 'rota_force_l'];
	L.push({tur: 'akis', bas: T('S33', 0, 5.0), son: SS('S33', 0.3), rotalar: kuvvetler.map((k) => CZ(k)), adet: 220, renk: R.muttefik, sure: 14, boyut: 19, tohum: 'gemi', iz: 0.25, simge: 'gemi'});
	PLAJLAR.forEach((p) => L.push({tur: 'cizgi', bas: T('S33', 0, 7), son: SS('S33', 0.2), noktalar: kiyi(p), gorunum: {...altin, kalinlik: 3}, ciz: 1}));

	// ===== BOLUM 5 =====
	// S34: bombardiman ve Omaha'daki iskalanmis bombalar
	PLAJLAR.forEach((p) => L.push({tur: 'cizgi', bas: T('S34', 0, 3.6), son: SS('S43', 0.2), noktalar: kiyi(p), gorunum: {...altin, kalinlik: 4}}));
	(['ta_utah', 'ta_omaha', 'ta_gold', 'ta_juno', 'ta_sword'] as const).forEach((ta, i) => {
		const hedef = PJ(PLAJLAR[i]).merkez;
		L.push({tur: 'ok', bas: T('S34', 0, 3.8 + i * 0.2), son: T('S34', 1, 0.4), noktalar: [N(ta), [(N(ta)[0] + hedef[0]) / 2, (N(ta)[1] + hedef[1]) / 2 + 0.02], [hedef[0], hedef[1] + 0.03]], gorunum: {...okAltin, kalinlik: 6}, ciz: 1.2});
	});
	L.push({tur: 'sacilim', bas: T('S34', 1, 3.2), son: T('S34', 2, 2.0), merkez: [-0.865, 49.332], yaricapKm: 1.6, uzakKm: 4.6, uzakOran: 0.4, adet: 110, renk: R.muttefik, tohum: 'bomba', boyut: 15, simge: 'patlama'});
	L.push(etiket(T('S34', 1, 4.0), T('S34', 2, 1.8), [-0.865, 49.3], 'BOMBS FELL INLAND', {renk: R.muttefik, boyut: 26}));
	L.push(etiket(T('S34', 1, 1.4), T('S34', 2, 1.8), [-0.87, 49.392], 'OMAHA', {renk: R.yazi, boyut: 30, aralik: 6}));
	PLAJLAR.forEach((p, i) => L.push(etiket(T('S34', 2, 2.4 + (i > 1 ? 2.4 : 0) + i * 0.2), SS('S34', 0.2), [PJ(p).merkez[0], PJ(p).merkez[1] + 0.035], PLAJ_AD[p], {boyut: 26, renk: i < 2 ? R.bilgi : R.muttefik, aralik: 5})));
	// S36: Utah kaymasi
	L.push({tur: 'halka', bas: T('S36', 0, 4.4), son: SB('S37'), lonlat: CZ('utah_kayma')[0], yaricapKm: 0.45, renk: R.yaziSoluk, etiket: 'PLANNED'});
	L.push({tur: 'ok', bas: T('S36', 0, 5.2), son: SB('S37'), noktalar: CZ('utah_kayma'), gorunum: okAltin, ciz: 1.2});
	L.push(isaret(T('S36', 0, 6.2), SB('S37'), CZ('utah_kayma')[1], 'ACTUAL LANDING', 'MORE THAN A MILE SOUTH', {renk: R.muttefik, yon: 'sol'}));
	L.push(etiket(T('S36', 2, 0.4), SB('S37'), [-1.205, 49.36], '4TH DIVISION LOSSES: 197', {renk: R.yazi, boyut: 26}));
	// S37-S38: Omaha
	L.push(etiket(T('S37', 1, 2.7), SS('S38', 0.2), [-0.87, 49.355], 'OMAHA', {renk: R.yazi, boyut: 34, aralik: 8}));
	L.push({tur: 'simge', bas: T('S37', 2, 0.2), son: TS('S38', 0, 0.4), noktalar: TANKLAR, renk: '#9CCAD6', sekil: 'tank', aci: 180, boyut: 28, sonen: SONEN, sonmeBas: T('S37', 2, 3.0), sonmeAra: 0.06});
	L.push(etiket(T('S37', 2, 0.6), TS('S38', 0, 0.4), [-0.836, 49.424], '29 AMPHIBIOUS TANKS LAUNCHED', {renk: R.bilgi, boyut: 24}));
	L.push(etiket(T('S37', 2, 5.0), TS('S38', 0, 0.4), [-0.836, 49.391], 'TWO REACHED THE SHORE', {renk: R.yazi, boyut: 24}));
	const dogGreen = PJ('omaha').sektorler.find((s) => s.ad.startsWith('Dog Green'));
	if (dogGreen) L.push({tur: 'cizgi', bas: SB('S38', 0.4), son: TS('S38', 0, 0.6), noktalar: [dogGreen.bati, dogGreen.dogu], gorunum: {...kirmizi, kalinlik: 10}, ciz: 0.6});
	L.push({tur: 'cizgi', bas: SB('S38', 0.4), son: TS('S38', 1, 2.4), noktalar: kiyi('omaha'), gorunum: {...kirmizi, kalinlik: 5}});
	[[[-0.925, 49.412], [-0.915, 49.392]], [[-0.878, 49.405], [-0.87, 49.384]], [[-0.84, 49.397], [-0.835, 49.374]]].forEach((o, i) =>
		L.push({tur: 'ok', bas: T('S38', 1, 3.6 + i * 0.3), son: TS('S38', 2, 0.6), noktalar: o as LonLat[], gorunum: {...okAltin, kalinlik: 8}, ciz: 1}),
	);
	L.push({tur: 'simge', bas: T('S38', 1, 3.2), son: TS('S38', 1, 0.6), noktalar: [[-0.925, 49.4135], [-0.878, 49.4065], [-0.84, 49.3985]], renk: R.muttefik, sekil: 'gemi', aci: [100, 95, 100], boyut: 58});
	L.push(etiket(T('S38', 1, 4.2), TS('S38', 1, 0.6), [-0.88, 49.42], 'DESTROYERS CLOSE IN', {renk: R.muttefik, boyut: 24}));
	[-0.9, -0.885, -0.87, -0.855, -0.84, -0.83].forEach((lon, i) => {
		const kiyiN = kiyi('omaha').reduce((a, b) => (Math.abs(b[0] - lon) < Math.abs(a[0] - lon) ? b : a));
		L.push({tur: 'ok', bas: T('S38', 2, 0.6 + i * 0.25), son: SS('S38', 0.2), noktalar: [[lon, kiyiN[1] + 0.001], [lon + 0.002, kiyiN[1] - 0.008]], gorunum: {...okAltin, kalinlik: 5, basBoyu: 14, basGenisligi: 14}, ciz: 0.8});
	});
	L.push({tur: 'bolge', bas: T('S38', 3, 0.2), son: SS('S38', 0.2), halkalar: [PL('gunsonu_omaha')], dolgu: 'rgba(230,201,119,0.3)', kontur: R.muttefik, konturKalinlik: 2.5, giris: 1.5});
	L.push(etiket(T('S38', 3, 1.4), SS('S38', 0.2), [-0.87, 49.335], 'BARELY A MILE DEEP', {renk: R.muttefik, boyut: 26}));
	// S39: Pointe du Hoc
	L.push(isaret(T('S39', 1, 0.4), SS('S39', 0.2), N('pointe_du_hoc'), 'POINTE DU HOC', 'GUN POSITIONS EMPTY', {renk: R.muttefik, yon: 'ust'}));
	L.push({tur: 'ok', bas: T('S39', 1, 2.2), son: SS('S39', 0.2), noktalar: [N('pointe_du_hoc'), [N('pointe_du_hoc')[0] - 0.004, N('pointe_du_hoc')[1] - 0.011], [N('pointe_du_hoc')[0] - 0.006, N('pointe_du_hoc')[1] - 0.0145]], gorunum: {...okAltin, kesikli: [8, 6], kalinlik: 6}, ciz: 1.2});
	L.push(etiket(T('S39', 1, 3.0), SS('S39', 0.2), [N('pointe_du_hoc')[0] - 0.006, N('pointe_du_hoc')[1] - 0.019], 'GUNS FOUND INLAND (APPROX.)', {renk: R.yazi, boyut: 22}));
	// S40: Gold ve Juno
	L.push({tur: 'ok', bas: SB('S40', 0.8), son: SS('S40', 0.2), noktalar: [[PJ('gold').merkez[0], PJ('gold').merkez[1] + 0.01], [-0.66, 49.31], N('bayeux')], gorunum: okAltin, ciz: 2});
	L.push(isaret(SB('S40', 2.4), SS('S40', 0.2), N('bayeux'), 'BAYEUX', 'TAKEN THE NEXT MORNING', {renk: R.yazi, yon: 'sol'}));
	L.push({tur: 'ok', bas: T('S40', 1, 5.5), son: SS('S40', 0.2), noktalar: [[PJ('juno').merkez[0], PJ('juno').merkez[1] + 0.005], [-0.43, 49.29], [-0.46, 49.25]], gorunum: okAltin, ciz: 1.6});
	L.push(etiket(T('S40', 1, 6.0), SS('S40', 0.2), [PJ('juno').merkez[0], PJ('juno').merkez[1] + 0.022], 'JUNO · CANADA', {renk: R.muttefik, boyut: 26}));
	L.push(etiket(T('S40', 1, 6.6), SS('S40', 0.2), [-0.44, 49.235], '1,074 CASUALTIES · 359 KILLED', {renk: R.yazi, boyut: 24}));
	// S41: Sword ve Caen
	L.push({tur: 'ok', bas: T('S41', 1, 2.6), son: SS('S41', 0.2), noktalar: [[PJ('sword').merkez[0], PJ('sword').merkez[1] + 0.005], [-0.29, 49.27], N('pegasus_bridge')], gorunum: okAltin, ciz: 1.6});
	L.push({tur: 'ok', bas: T('S41', 1, 4.0), son: SS('S41', 0.2), noktalar: [[-0.31, 49.27], [-0.34, 49.24], [-0.35, 49.21]], gorunum: okAltin, ciz: 1.4});
	L.push(isaret(T('S41', 1, 5.6), SS('S41', 0.2), N('caen'), 'CAEN', 'STILL GERMAN', {renk: R.alman, nabiz: true, yon: 'sag'}));
	// S42: panzerler
	L.push({tur: 'ozel', bas: SB('S42', 0.6), son: TS('S42', 0, 0.6), ciz: () => (
		<div style={{position: 'absolute', right: 120, top: 300, padding: '22px 28px', backgroundColor: 'rgba(6,10,18,0.8)', borderLeft: `3px solid ${R.alman}`}}>
			<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: R.yazi}}>TWO ARMOURED DIVISIONS</div>
			<div style={{fontFamily: Y.etiket, fontSize: 24, letterSpacing: 3, color: R.alman, marginTop: 6}}>HELD BACK BY HITLER'S HEADQUARTERS</div>
		</div>
	)});
	L.push(isaret(T('S42', 1, 0.2), SS('S42', 0.2), N('caen'), 'CAEN', undefined, {renk: R.alman, yon: 'sag'}));
	L.push({tur: 'ok', bas: T('S42', 1, 0.8), son: SS('S42', 0.2), noktalar: CZ('pz21_kiyiya_ilerleme'), gorunum: okKirmizi, ciz: 1.8});
	L.push({tur: 'cizgi', bas: T('S42', 1, 2.2), son: SS('S42', 0.2), noktalar: CZ('luc_lion_boslugu'), gorunum: {...kirmizi, kalinlik: 6}, ciz: 0.8});
	L.push(etiket(T('S42', 1, 2.6), SS('S42', 0.2), [-0.33, 49.272], '21ST PANZER REACHES THE COAST', {renk: R.alman, boyut: 22}));

	// ===== BOLUM 6 =====
	for (const g of ['gunsonu_utah', 'gunsonu_82_cebi', 'gunsonu_omaha', 'gunsonu_pointe_du_hoc', 'gunsonu_gold_juno', 'gunsonu_sword', 'gunsonu_6_hava_indirme'])
		L.push({tur: 'bolge', bas: SB('S43', 0.6), son: SS('S43', 0.2), halkalar: [PL(g)], dolgu: 'rgba(230,201,119,0.35)', kontur: R.muttefik, konturKalinlik: 2, giris: 1.5});
	L.push({tur: 'halka', bas: T('S43', 1, 0.8), son: SS('S43', 0.2), lonlat: N('caen'), yaricapKm: 2.4, renk: R.alman, etiket: 'CAEN'});
	L.push(etiket(SB('S43', 2.0), SS('S43', 0.2), [-0.75, 49.5], '~156,000 LANDED BY SEA AND AIR', {renk: R.muttefik, boyut: 30}));
	L.push(etiket(T('S43', 1, 2.5), SS('S43', 0.2), [-0.75, 49.47], 'BEACHHEADS NOT YET JOINED', {renk: R.yaziSoluk, boyut: 22}));
	const sivil: [string, LonLat, string][] = [
		['LE HAVRE', N('le_havre'), '1,770'],
		['CAEN', N('caen'), '1,741'],
		['ROUEN', ROUEN, '883'],
		['SAINT-LÔ', N('saint_lo'), '400'],
		['FALAISE', N('falaise'), '350'],
	];
	sivil.forEach(([ad, ll, s], i) => L.push(isaret(SB('S45', 0.8 + i * 0.35), SS('S45', 0.2), ll, ad, `${s} CIVILIANS KILLED`, {renk: R.yazi, yon: i === 3 ? 'sol' : 'sag', boyut: 24})));
	L.push(panel(SB('S45', 0.6), SS('S45', 0.2), [{metin: 'CIVILIAN DEATHS, SELECTED TOWNS'}, {metin: 'ESTIMATES · CHEMINS DE MÉMOIRE'}], 'BATTLE OF NORMANDY 1944'));
	const yaz: [LonLat, string, string, number][] = [
		[N('cherbourg'), 'CHERBOURG', 'END OF JUNE', T('S46', 0, 2.2)],
		[N('caen'), 'CAEN', 'JULY', T('S46', 0, 3.6)],
		[N('falaise'), 'FALAISE', 'AUGUST', T('S46', 0, 5.6)],
		[N('paris'), 'PARIS', '25 AUGUST', T('S46', 0, 8.4)],
	];
	yaz.forEach(([ll, ad, tarih, t0]) => L.push(isaret(t0, SS('S46', 0.2), ll, ad, tarih, {renk: R.muttefik, nabiz: ad === 'PARIS', yon: ad === 'CHERBOURG' ? 'sag' : 'ust'})));
	L.push({tur: 'ok', bas: T('S46', 0, 7.0), son: SS('S46', 0.2), noktalar: [N('falaise'), [1.0, 48.83], [2.12, 48.85]], gorunum: okAltin, ciz: 1.4});

	// ===== BOLUM 7: S53 geri akis =====
	L.push({tur: 'sacilim', bas: T('S53', 1, 2.6), son: SS('S53', 0.3), merkez: [-0.865, 49.332], yaricapKm: 1.6, uzakKm: 4.6, uzakOran: 0.4, adet: 100, renk: R.muttefik, tohum: 'bomba', boyut: 8, simge: 'patlama'});
	L.push({tur: 'simge', bas: T('S53', 1, 3.6), son: SS('S53', 0.3), noktalar: TANKLAR, renk: R.bilgi, sekil: 'tank', aci: 180, boyut: 13, sonen: SONEN, sonmeBas: T('S53', 1, 4.2), sonmeAra: 0.02});
	dzler.forEach((z) => L.push({tur: 'sacilim', bas: T('S53', 1, 4.8), son: SS('S53', 0.3), merkez: DZ(z), yaricapKm: 1.2, uzakKm: 11, uzakOran: 0.55, adet: 26, renk: R.yazi, tohum: z, boyut: 10, simge: 'parasut'}));
	PLAJLAR.forEach((p, i) => {
		const m = PJ(p).merkez;
		L.push({tur: 'ok', bas: T('S53', 2, 0.6 + i * 0.25), son: SS('S53', 0.3), noktalar: [[m[0], m[1] + 0.07], [m[0], m[1] + 0.03], [m[0], m[1] - 0.02]], gorunum: {...okAltin, kalinlik: 11}, ciz: 1.2});
	});
	for (const g of ['gunsonu_utah', 'gunsonu_82_cebi', 'gunsonu_omaha', 'gunsonu_pointe_du_hoc', 'gunsonu_gold_juno', 'gunsonu_sword', 'gunsonu_6_hava_indirme'])
		L.push({tur: 'bolge', bas: T('S53', 2, 2.2), son: SS('S53', 0.3), halkalar: [PL(g)], dolgu: 'rgba(230,201,119,0.4)', kontur: R.muttefik, konturKalinlik: 2.5, giris: 1.8});
	return L.filter((o) => o.tur !== 'cizgi' || o.noktalar.length > 1);
})();
