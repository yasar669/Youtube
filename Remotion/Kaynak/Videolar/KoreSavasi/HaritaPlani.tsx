// Kore videosunun harita plani: mozaikler, kamera anahtarlari, taban gecisleri (kagit, gunduz, gece), cephe hatti
// anahtarlari, 38. paralelin grafit durumu, DMZ ve zamanli harita ogeleri. Tum anlar anlatim cumlelerine baglidir (Veri.ts).
// Koordinatlar: Videolar/Uzun/KoreSavasi/Veri/HaritaNoktalari.json (cephe hatlari West Point ve CMH haritalarindan
// georeferansla, yaklasik; yer konumlari OSM) ve KoreKara.json (Natural Earth). Olgusal dayanaklar Senaryo.json'dadir.
import React from 'react';
import {UyduMozaigi} from '../../Ortak/Video/UyduHarita';
import {AskeriSimge} from '../../Ortak/Video/AskeriSimgeler';
import DoguAsyaNgZ5 from '../../../Public/Ortak/Uydu/DoguAsyaNgZ5.json';
import KoreNgZ7 from '../../../Public/Ortak/Uydu/KoreNgZ7.json';
import KoreNgZ8 from '../../../Public/Ortak/Uydu/KoreNgZ8.json';
import KoreDmzS2Z11 from '../../../Public/Ortak/Uydu/KoreDmzS2Z11.json';
import KoreDmzBatiS2Z12 from '../../../Public/Ortak/Uydu/KoreDmzBatiS2Z12.json';
import InchonSeulS2Z11 from '../../../Public/Ortak/Uydu/InchonSeulS2Z11.json';
import DoguAsyaGeceZ5 from '../../../Public/Ortak/Uydu/DoguAsyaGeceZ5.json';
import KoreGeceZ7 from '../../../Public/Ortak/Uydu/KoreGeceZ7.json';
import KoreGeceZ8 from '../../../Public/Ortak/Uydu/KoreGeceZ8.json';
import {CepheAnahtari, HaritaPlani, KameraAnahtari, KORE_HALKALARI, LonLat, Oge, ParalelDurumu, TabanAnahtari, DMZ_KUZEY} from './Harita';
import {cizgiYolu} from '../../Ortak/Video/HaritaKatmanlari';
import {CEPHE, CEPHE_EK, DENIZDEN, N, NEHIR, NT, PL} from './HaritaVeri';
import {KIS_UYDU, R, SAVAS_UYDU, Y} from './Stil';
import {SB, SS, T, TK, TS, k01} from './Veri';
import {yumusak} from '../../Ortak/Video/Anim';

const yum = (v: number) => yumusak(k01(v));
const pen = (t: number, a: number, b: number, g = 0.6) => Math.min(yum((t - a) / g), yum((b - t) / g));

const M = (dosya: string, veri: unknown, kenar?: number, olcekAraligi?: [number, number]): UyduMozaigi => ({dosya: `Ortak/Uydu/${dosya}.jpg`, ...(veri as UyduMozaigi), ...(kenar ? {kenar} : {}), ...(olcekAraligi ? {olcekAraligi} : {})});
// Sentinel-2 yalnizca yakin planlarda (kamera olcegi ~950 ustu): genis gorunumde Blue Marble ile ton farki birakmasin
const YAKIN: [number, number] = [780, 980];
// Genel gorunum: NASA Blue Marble. Yakin planlar: EOX Sentinel-2 cloudless 2016 (CC BY 4.0, atif zorunlu). Sentinel'in
// butun Kore mozaigi (KoreS2Z9) denizde serit izleri ve kuzeydoguda bozuk veri tasidigi icin kullanilmadi.
const MOZAIKLER = [M('DoguAsyaNgZ5', DoguAsyaNgZ5), M('KoreNgZ7', KoreNgZ7, 4), M('KoreNgZ8', KoreNgZ8, 4), M('InchonSeulS2Z11', InchonSeulS2Z11, 5, YAKIN), M('KoreDmzS2Z11', KoreDmzS2Z11, 5, YAKIN), M('KoreDmzBatiS2Z12', KoreDmzBatiS2Z12, 6, YAKIN)];
const GECE_MOZAIKLERI = [M('DoguAsyaGeceZ5', DoguAsyaGeceZ5), M('KoreGeceZ7', KoreGeceZ7, 4), M('KoreGeceZ8', KoreGeceZ8, 4)];

// ---------- kamera kutulari: bati, guney, dogu, kuzey ----------
type K4 = [number, number, number, number];
// 2026-11-22 revizyonu: kanal sahibi haritalari "karman corman" buldu; yakin planlar izleyicinin yarimadada nerede
// oldugunu kaybettiriyordu. Kutular genisletildi: her kadrajda yarimadanin en az yarisi ve bilinen bir kiyi gorunur.
export const KUTU = {
	doguAsya: [110, 23, 152, 51] as K4,
	kore: [123.2, 33.4, 131.4, 43.1] as K4,
	koreOrta: [123.4, 34.6, 130.9, 41.2] as K4,
	paralel: [123.8, 35.8, 130.4, 40.0] as K4,
	seulKuzey: [124.6, 36.4, 129.6, 39.4] as K4,
	seul: [124.8, 36.4, 129.4, 39.2] as K4,
	guney: [124.6, 33.8, 130.6, 39.2] as K4,
	pusan: [125.0, 33.9, 130.6, 38.4] as K4,
	inchon: [124.6, 36.0, 129.2, 38.8] as K4,
	kuzey: [123.6, 37.3, 130.9, 42.9] as K4,
	kunuri: [123.6, 38.4, 128.8, 41.5] as K4,
	chosin: [124.8, 38.6, 130.0, 41.6] as K4,
	ocak51: [124.6, 35.4, 130.2, 39.2] as K4,
	ortaCephe: [124.6, 36.5, 130.2, 39.7] as K4,
	dmz: [124.6, 36.9, 129.8, 39.3] as K4,
	dmzYakin: [125.4, 37.0, 128.8, 38.9] as K4,
};

// ---------- sabit hatlar ----------
const P38: LonLat[] = CEPHE('1950-06-25');
const C_TEMMUZ = CEPHE('1950-07-05');
const C_PUSAN = DENIZDEN(CEPHE('1950-08-05'));
const C_EYLUL = DENIZDEN(CEPHE('1950-09-15'));
const C_KASIM50 = CEPHE('1950-11-24');
const C_ARALIK = CEPHE('1950-12-15');
const C_OCAK = CEPHE('1951-01-24');
const C_MART = CEPHE('1951-03-31');
const C_HAZIRAN = CEPHE('1951-06-15');
const C_EKIM51 = CEPHE('1951-10-31');
const C_MDL = CEPHE('1953-07-27');

// ---------- zaman anahtarlari ----------
export const harita1Plani = (): HaritaPlani => {
	const kamera: KameraAnahtari[] = [
		{t: 0, kutu: KUTU.kore},
		// Giris: gece yarimadasi; S03 on izleme
		{t: SB('S02'), kutu: KUTU.kore},
		{t: T('S02', 1, 1.5), kutu: KUTU.koreOrta, gecis: 4},
		{t: SB('S03', 0.3), kutu: KUTU.kore, gecis: 2},
		{t: T('S03', 1, 0.5), kutu: KUTU.dmz, gecis: 3.5},
		// Bolum 1: Dogu Asya, sonra kagit harita
		{t: SB('S04', -0.1), kutu: KUTU.doguAsya, gecis: 0.2},
		{t: T('S04', 1, 0.5), kutu: [118, 28, 140, 46], gecis: 3},
		{t: SB('S06', -0.2), kutu: KUTU.kore, gecis: 0.2},
		{t: T('S06', 0, 2.2), kutu: KUTU.seulKuzey, gecis: 3.5},
		{t: TK('S06', 0, 'settled', -0.4), kutu: KUTU.paralel, gecis: 2.2},
		{t: T('S06', 2, 0.3), kutu: KUTU.seulKuzey, gecis: 2.5},
		{t: SB('S07', 0.2), kutu: KUTU.koreOrta, gecis: 2.5},
		{t: SB('S08', 0.2), kutu: KUTU.paralel, gecis: 3},
		// Bolum 2
		{t: T('S09', 1, -0.6), kutu: KUTU.kore, gecis: 0.3},
		{t: SB('S11', -0.1), kutu: KUTU.kore, gecis: 0.3},
		{t: T('S11', 2, 0), kutu: KUTU.kore},
		{t: SB('S12', -0.1), kutu: KUTU.koreOrta, gecis: 0.3},
		{t: T('S12', 1, 0.4), kutu: KUTU.paralel, gecis: 3},
		{t: T('S14', 1, -0.4), kutu: KUTU.koreOrta, gecis: 0.3},
		// Bolum 3
		{t: SB('S15', -0.1), kutu: KUTU.paralel, gecis: 0.3},
		{t: T('S16', 0, 1.0), kutu: KUTU.seul, gecis: 3},
		{t: T('S18', 0, -0.1), kutu: KUTU.guney, gecis: 1.6},
		{t: T('S18', 0, 5.5), kutu: KUTU.pusan, gecis: 4},
		{t: T('S18', 1, 0.5), kutu: KUTU.kore, gecis: 3},
		{t: SB('S19'), kutu: KUTU.guney, gecis: 2.5},
		// Bolum 4
		{t: SB('S20', -0.1), kutu: KUTU.inchon, gecis: 0.3},
		{t: T('S20', 1, 0.5), kutu: KUTU.koreOrta, gecis: 3.5},
		{t: SB('S21', 0.2), kutu: KUTU.paralel, gecis: 2.5},
		{t: T('S23', 1, 0), kutu: KUTU.kuzey, gecis: 4},
		{t: T('S23', 2, 0.5), kutu: KUTU.kore, gecis: 3},
		// Bolum 5
		{t: SB('S24', -0.1), kutu: KUTU.kuzey, gecis: 0.3},
		{t: SB('S25', -0.1), kutu: KUTU.kunuri, gecis: 2.2},
		{t: SB('S26', 0.2), kutu: KUTU.chosin, gecis: 2.5},
		{t: T('S26', 1, 0.5), kutu: KUTU.chosin, gecis: 2.5},
		{t: SB('S27', -0.1), kutu: KUTU.ocak51, gecis: 0.3},
		{t: SB('S28', 0.3), kutu: KUTU.ocak51, gecis: 0.3},
		{t: T('S28', 1, 0), kutu: KUTU.seulKuzey, gecis: 3},
		{t: SB('S29', -0.1), kutu: KUTU.kore, gecis: 0.3},
		{t: T('S29', 1, 1.5), kutu: KUTU.paralel, gecis: 4},
		// Bolum 6
		{t: SB('S30', -0.1), kutu: KUTU.ortaCephe, gecis: 0.3},
		{t: SB('S31', -0.1), kutu: KUTU.ortaCephe, gecis: 0.3},
		{t: TS('S31', 0, 0), kutu: KUTU.ortaCephe, gecis: 6},
		// Bolum 7
		{t: SB('S34', -0.1), kutu: KUTU.dmz, gecis: 0.3},
		{t: T('S34', 1, 0.2), kutu: KUTU.dmzYakin, gecis: 4},
		{t: SB('S37', -0.1), kutu: KUTU.dmzYakin, gecis: 0.3},
		{t: TS('S37', 0, 0), kutu: KUTU.dmz, gecis: 5},
		{t: SB('S38', -0.1), kutu: KUTU.dmz, gecis: 0.3},
		{t: T('S38', 0, 2.5), kutu: KUTU.kore, gecis: 4},
		{t: SB('S39', -0.1), kutu: KUTU.kore, gecis: 0.3},
		{t: SS('S40'), kutu: [123.8, 34.0, 130.8, 42.3], gecis: 14},
	];

	const taban: TabanAnahtari[] = [
		{t: 0, kagit: 0, gece: 0},
		{t: TK('S01', 0, 'night', 1.2), kagit: 0, gece: 1, gecis: 1.8},
		{t: SB('S03', 0.6), kagit: 0, gece: 0, gecis: 2},
		{t: SB('S06', -0.2), kagit: 1, gece: 0, gecis: 0.1},
		{t: SB('S08', 1.2), kagit: 0, gece: 0, gecis: 3},
		{t: T('S38', 0, 1.5), kagit: 0, gece: 1, gecis: 3},
	];

	const cephe: CepheAnahtari[] = [
		{t: 0, cizgi: P38},
		// giris on izlemesi: sarkac
		{t: SB('S03', 1.0), cizgi: P38},
		{t: SB('S03', 2.0), cizgi: C_PUSAN, gecis: 1.0},
		{t: SB('S03', 3.1), cizgi: C_KASIM50, gecis: 1.0},
		{t: SB('S03', 4.2), cizgi: C_OCAK, gecis: 1.0},
		{t: T('S03', 1, 0.3), cizgi: C_MDL, gecis: 1.1},
		{t: SB('B1'), cizgi: P38, gecis: 0.1},
		// 1950 yazi
		{t: T('S15', 1, 0.5), cizgi: P38},
		{t: T('S16', 0, 2.5), cizgi: C_TEMMUZ, gecis: 3.5},
		{t: T('S18', 0, 0.5), cizgi: C_TEMMUZ},
		{t: T('S18', 0, 6.0), cizgi: C_PUSAN, gecis: 5},
		{t: SB('S20'), cizgi: C_EYLUL, gecis: 1.5},
		{t: T('S20', 1, 0.2), cizgi: C_EYLUL},
		{t: T('S20', 1, 4.0), cizgi: P38, gecis: 3.8},
		{t: T('S22', 0, 0.5), cizgi: P38},
		{t: T('S23', 1, 3.0), cizgi: C_KASIM50, gecis: 6},
		{t: T('S24', 1, 3.0), cizgi: C_KASIM50},
		{t: T('S26', 1, 2.0), cizgi: C_ARALIK, gecis: 6},
		{t: T('S27', 0, 3.5), cizgi: C_OCAK, gecis: 3.5},
		{t: T('S28', 0, 1.0), cizgi: C_OCAK},
		{t: T('S28', 1, 1.5), cizgi: C_MART, gecis: 5},
		{t: T('S29', 1, 2.5), cizgi: C_HAZIRAN, gecis: 3},
		{t: T('S30', 2, 0.2), cizgi: C_EKIM51, gecis: 2},
		{t: TS('S31', 0, -0.5), cizgi: C_MDL, gecis: 7},
	];

	// toprak dolgulari ve cephe cizgisinin gorunurlugu
	const toprak = (t: number) => {
		const isgal = pen(t, T('S09', 1, 0.5), SS('S14', 0.3)) * 0.65;
		const onIzleme = pen(t, SB('S03', 1.0), SS('S03', 0.5));
		const savas = pen(t, T('S15', 1, 0), SS('S34', 0.4));
		const son = pen(t, SB('S34', -0.2), SS('S37', 0.2)) * 0.8;
		const o = Math.max(isgal, onIzleme, savas, son);
		return {kuzey: o, guney: o};
	};
	const cepheCizgisi = (t: number) => Math.max(pen(t, SB('S03', 1.0), T('S03', 1, 1.2)), pen(t, T('S15', 1, 0.5), T('S34', 0, 0.5)));

	// 38. paralel: cizilir, silinir, kalinlasarak yeniden cizilir
	const paralel = (t: number): ParalelDurumu => {
		const d = (ciz: number, silinme: number, kalinlik: number, opaklik = 1, kalem = false): ParalelDurumu => ({ciz, silinme, kalinlik, opaklik, kalem});
		// giris: gece haritasina dusen ince cizgi, sonra on izlemede silinir
		if (t < SB('B1')) {
			const c = yum((t - T('S02', 1, 0.6)) / 2.6);
			const s = yum((t - SB('S03', 0.8)) / 1.4);
			return d(c, s, 3, 1, c > 0 && c < 1);
		}
		// 1945: kagit haritada cetvelle cizim; kalinlik 1945'te ince
		if (t < SB('S15')) {
			const c = yum((t - TK('S06', 0, 'settled', 0.2)) / 4.2);
			const kalin = 3.6 + 1.6 * yum((t - SB('S12')) / 3);
			return d(c, 0, kalin, 1, c > 0 && c < 1);
		}
		// birinci silinme: saldiri paraleli gecer
		if (t < SB('S21')) return d(1, yum((t - T('S15', 0, 2.5)) / 3), 5.2);
		// "withdraw to the 38th parallel": daha kalin yeniden cizilir, sonra ikinci silinme
		if (t < SB('S27')) {
			const c = yum((t - T('S21', 0, 0.8)) / 2.6);
			const s = yum((t - T('S22', 0, 1.0)) / 4);
			return d(c, s, 6.5, 1, c > 0 && c < 1);
		}
		// ucuncu silinme: Aralik'ta cephe paralele yaklasir, cizgi yeniden belirir ve Ocak'ta silinir
		if (t < SB('S29')) {
			const c = yum((t - SB('S27', 0.1)) / 1.6);
			const s = yum((t - T('S27', 0, 3.0)) / 2.5);
			return d(c, s, 8, 1, false);
		}
		// "settled close to where it had begun": kesik referans cizgi
		if (t < SB('S30')) return d(yum((t - T('S29', 1, 0.3)) / 1.6), 0, 4, 0.75);
		// muzakere: Komunist taraf paraleli yeniden ister, BM reddeder
		if (t < SB('S31')) {
			const c = yum((t - TK('S30', 1, 'back', 0)) / 1.8);
			const s = yum((t - TK('S30', 1, 'refused', 0)) / 1.5);
			return d(c, s, 5, 1, c > 0 && c < 1);
		}
		// ateskes: eski paralelin soluk izi, karsilastirma icin
		if (t < SB('S38')) return d(yum((t - SB('S34', 0.2)) / 1.5), 0, 3, 0.4 * (1 - yum((t - SS('S37')) / 1)));
		// kapanis: 1945'in ince cizgisi gece goruntusunde bir an belirir ve sessizlikte silinir
		const c = yum((t - T('S39', 0, 0.3)) / 2.2);
		const s = yum((t - SB('S40', 0.2)) / 1.8);
		return d(c, s, 3, 0.9, false);
	};
	const dmz = (t: number) => Math.max(pen(t, T('S03', 1, 1.0), SS('S03', 0.4), 0.8), pen(t, T('S34', 1, 0.3), SS('S37', 0.5), 1.0));
	const mdl = (t: number) => {
		if (t < SB('B1')) return pen(t, T('S03', 1, 0.2), SS('S03', 0.3), 0.01) * yum((t - T('S03', 1, 0.2)) / 1.4);
		if (t < SB('S34')) return 0;
		return yum((t - T('S34', 0, 0.3)) / 3.5);
	};
	const uydu = (t: number) => (t >= SB('B3') && t < SB('S34') ? SAVAS_UYDU : KIS_UYDU);

	return {mozaikler: MOZAIKLER, geceMozaikleri: GECE_MOZAIKLERI, kamera, taban, cephe, toprak, cepheCizgisi, paralel, dmz, mdl, uydu, ogeler: ogeler()};
};

// ---------- zamanli ogeler ----------
const OK_KUZEY = {renk: R.kuzey, kalinlik: 8, kontur: 'rgba(0,0,0,0.55)', konturKalinlik: 1.5};
const OK_CIN = {renk: R.cin, kalinlik: 9, kontur: 'rgba(0,0,0,0.55)', konturKalinlik: 1.5};
const OK_GUNEY = {renk: R.guney, kalinlik: 8, kontur: 'rgba(0,0,0,0.55)', konturKalinlik: 1.5};
const etiket = (bas: number, son: number, lonlat: LonLat, metin: string, ek: Partial<Extract<Oge, {tur: 'etiket'}>> = {}): Oge => ({tur: 'etiket', bas, son, lonlat, metin, ...ek});
const isaret = (bas: number, son: number, lonlat: LonLat, et: string, ek: Partial<Extract<Oge, {tur: 'isaret'}>> = {}): Oge => ({tur: 'isaret', bas, son, lonlat, etiket: et, ...ek});

// Paralel boyunca catisma parlamalari (1949) ve topcu atesi (25 Haziran 1950): batidan doguya yayilir
const paralelParlamalari = (bas: number, sure: number, adet: number, renk: string, tohum: number, yogun = false): Oge => ({
	tur: 'ozel',
	bas,
	son: bas + sure + 1.2,
	giris: 0.2,
	cikis: 0.8,
	ciz: (t, d, olcek) => {
		const parcalar: React.ReactNode[] = [];
		for (let i = 0; i < adet; i++) {
			const r1 = Math.sin((i + 1) * 12.9898 * tohum) * 43758.5453;
			const u = r1 - Math.floor(r1);
			const r2 = Math.sin((i + 3) * 78.233 * tohum) * 12345.678;
			const v = r2 - Math.floor(r2);
			const lon = 125.2 + u * 3.5;
			const lat = 38 + (v - 0.5) * (yogun ? 0.08 : 0.16);
			const an = bas + (yogun ? u * sure * 0.9 : v * sure);
			const yas = t - an;
			if (yas < 0) continue;
			const parla = yogun ? Math.exp(-yas * 2.2) : 1 - k01((yas - 0.4) / 2.5) * 0.65;
			const [x, y] = d(lon, lat);
			const rr = (yogun ? 7 + 20 * Math.exp(-yas * 3) : 4.5) * olcek;
			parcalar.push(<circle key={i} cx={x} cy={y} r={rr} fill={renk} opacity={Math.max(0.15, parla)} />);
		}
		return (
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 0 6px rgba(255,240,220,0.5))'}}>
				{parcalar}
			</svg>
		);
	},
});

// Gizlenerek ilerleyen Cin birlikleri: Yalu'dan guneye suzulen soluk noktalar (gece yuruyusu)
const cinSizmasi = (bas: number, son: number): Oge => ({
	tur: 'ozel',
	bas,
	son,
	giris: 1.0,
	cikis: 1.0,
	ciz: (t, d, olcek) => {
		const p: React.ReactNode[] = [];
		for (let i = 0; i < 70; i++) {
			const r1 = Math.sin((i + 1) * 91.17) * 43758.5453;
			const u = r1 - Math.floor(r1);
			const r2 = Math.sin((i + 7) * 33.31) * 2345.678;
			const v = r2 - Math.floor(r2);
			const ilerle = k01((t - bas - v * 2) / 9);
			const lon = 124.9 + u * 2.6 + 0.2 * Math.sin(i);
			const lat = 40.65 - 0.25 * Math.abs(u - 0.5) - ilerle * (0.5 + 0.35 * v);
			const [x, y] = d(lon, lat);
			const yanip = 0.35 + 0.35 * Math.sin(t * 2.3 + i);
			p.push(<circle key={i} cx={x} cy={y} r={3.6 * olcek} fill={R.cin} stroke="#FFFFFF" strokeWidth={1.3 * olcek} opacity={Math.min(1, yanip + 0.3)} />);
		}
		return (
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{p}
			</svg>
		);
	},
});

// Kuzeyden guneye enerji hatlari ve 14 Mayis 1948'de sonmeleri (stilize)
const enerjiHatlari = (bas: number, son: number, kesinti: number): Oge => ({
	tur: 'ozel',
	bas,
	son,
	ciz: (t, d, olcek) => {
		const hatlar: LonLat[][] = [
			[[127.0, 39.6], [126.9, 38.6], [126.95, 37.6]],
			[[127.6, 39.9], [127.7, 38.7], [127.9, 37.6]],
			[[126.2, 39.4], [126.4, 38.5], [126.7, 37.5]],
		];
		const o = 1 - yum((t - kesinti) / 1.2);
		return (
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				{hatlar.map((h, i) => {
					const yol = 'M' + h.map((q) => d(q[0], q[1]).map((v) => v.toFixed(1)).join(',')).join('L');
					const akis = ((t * 120 + i * 40) % 60) - 60;
					return (
						<g key={i}>
							<path d={yol} fill="none" stroke={R.altin} strokeOpacity={0.15 + 0.15 * o} strokeWidth={2 * olcek} />
							<path d={yol} fill="none" stroke={R.altin} strokeOpacity={0.9 * o} strokeWidth={3.5 * olcek} strokeDasharray="14 46" strokeDashoffset={-akis} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 6px rgba(230,201,119,0.8))'}} />
						</g>
					);
				})}
			</svg>
		);
	},
});

// Sonen isiklar (sivil bedel, stilize): Guney'de dagilmis kucuk isiklar teker teker soner
const sonenIsiklar = (bas: number, son: number): Oge => ({
	tur: 'ozel',
	bas,
	son,
	giris: 1.0,
	cikis: 1.0,
	ciz: (t, d, olcek) => {
		const p: React.ReactNode[] = [];
		for (let i = 0; i < 90; i++) {
			const r1 = Math.sin((i + 2) * 45.123) * 43758.5453;
			const u = r1 - Math.floor(r1);
			const r2 = Math.sin((i + 5) * 17.77) * 9876.543;
			const v = r2 - Math.floor(r2);
			const lon = 126.4 + u * 2.9;
			const lat = 34.8 + v * 2.9;
			const sonme = bas + 1.5 + ((i * 7) % 90) / 90 * (son - bas - 3);
			const o = 1 - yum((t - sonme) / 0.8);
			const [x, y] = d(lon, lat);
			p.push(<circle key={i} cx={x} cy={y} r={2.6 * olcek} fill="#F6EBC8" opacity={0.85 * o} style={{filter: 'drop-shadow(0 0 4px rgba(246,235,200,0.9))'}} />);
		}
		return (
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				{p}
			</svg>
		);
	},
});

// Kuzey ve Guney ayri devlet iddialari: iki taraf da butun yarimadayi tarar (S11)
const ikiIddia = (bas: number, son: number): Oge => ({
	tur: 'ozel',
	bas,
	son,
	giris: 1.2,
	ciz: (t, d) => {
		const yol = KORE_HALKALARI.map((h) => cizgiYolu(h, d, true)).join('');
		const k = yum((t - bas) / 2);
		return (
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<defs>
					<pattern id="iddiaK" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
						<line x1="0" y1="0" x2="0" y2="16" stroke={R.kuzey} strokeWidth="4" strokeOpacity="0.6" />
					</pattern>
					<pattern id="iddiaG" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
						<line x1="0" y1="0" x2="0" y2="16" stroke={R.guney} strokeWidth="4" strokeOpacity="0.6" />
					</pattern>
				</defs>
				<path d={yol} fill="url(#iddiaG)" opacity={k} />
				<path d={yol} fill="url(#iddiaK)" opacity={k} />
			</svg>
		);
	},
});

const ogeler = (): Oge[] => {
	const L: Oge[] = [];
	const SEUL = N('seoul');
	const PY = N('pyongyang');

	// ---------- GIRIS ----------
	L.push(etiket(T('S01', 1, 0.2), SS('S02', 0.2), [128.3, 36.1], 'SOUTH KOREA', {boyut: 34, aralik: 8}));
	L.push(etiket(TK('S01', 1, 'north', 0), SS('S02', 0.2), [127.0, 40.4], 'NORTH KOREA', {boyut: 34, aralik: 8}));
	L.push(etiket(T('S03', 1, 0.6), SS('S03', 0.2), [128.1, 38.95], 'DEMILITARIZED ZONE', {boyut: 24, aralik: 6, renk: R.grafit}));

	// ---------- BOLUM 1 ----------
	L.push(etiket(SB('S04', 0.4), SS('S04', 0.4), [127.6, 39.0], 'KOREA', {boyut: 40, aralik: 12}));
	L.push(etiket(SB('S04', 0.9), SS('S04', 0.4), [127.6, 38.2], 'JAPANESE COLONY', {boyut: 20, aralik: 5, renk: R.yaziSoluk}));
	L.push(etiket(SB('S04', 0.6), SS('S04', 0.4), [137.5, 36.3], 'JAPAN', {boyut: 34, aralik: 10}));
	L.push(etiket(SB('S04', 0.6), SS('S04', 0.4), [125.0, 44.6], 'MANCHURIA', {boyut: 28, aralik: 10, renk: R.yaziSoluk}));
	L.push(etiket(SB('S04', 0.6), SS('S04', 0.4), [134.0, 47.5], 'SOVIET UNION', {boyut: 28, aralik: 10, renk: R.yaziSoluk}));
	L.push({tur: 'ok', bas: T('S04', 1, 0.2), son: SS('S04', 0.4), ciz: 2.5, noktalar: [[131.2, 43.6], [130.4, 42.5], [129.8, 41.8]], gorunum: {...OK_KUZEY, kalinlik: 7}});
	L.push(etiket(T('S04', 1, 1.2), SS('S04', 0.4), [132.4, 42.2], '9 AUGUST', {boyut: 22, aralik: 4, renk: R.kuzey}));
	L.push(isaret(T('S04', 1, 3.0), SS('S04', 0.4), [127.8, 26.4], 'Okinawa', {renk: R.guney, altEtiket: 'NEAREST US TROOPS', yon: 'sag'}));
	L.push({tur: 'cizgi', bas: T('S04', 1, 3.6), son: SS('S04', 0.4), ciz: 1.8, noktalar: [[127.8, 26.6], [127.2, 30.5], [126.6, 34.3]], gorunum: {renk: R.guney, kalinlik: 3, kesikli: [10, 9], opaklik: 0.9}});
	L.push(etiket(T('S04', 1, 4.6), SS('S04', 0.4), [129.4, 30.2], 'ABOUT 600 MILES', {boyut: 22, aralik: 4, renk: R.guney}));
	// kagit harita (S06-S08): Seul, Han nehri, paralelin iki yani
	L.push({tur: 'cizgi', bas: T('S06', 0, 2.5), son: TK('S06', 0, 'settled', 0.5), ciz: 1.5, noktalar: NEHIR('han'), gorunum: {renk: '#4E7C8C', kalinlik: 4, opaklik: 0.9}});
	L.push(etiket(T('S06', 0, 3.4), TK('S06', 0, 'settled', 0.5), [127.25, 37.62], 'Han River', {boyut: 24, aralik: 2, italik: true, kagit: true}));
	L.push(isaret(T('S06', 0, 2.2), SS('S07', 0.2), SEUL, 'Seoul', {renk: R.kagitMurekkep, yon: 'alt', boyut: 30}));
	L.push(etiket(T('S07', 0, 4.0), SS('S07', 0.3), [127.0, 39.4], 'TO THE SOVIETS', {boyut: 34, aralik: 10, kagit: true}));
	L.push(etiket(T('S07', 0, 5.0), SS('S07', 0.3), [127.6, 36.6], 'TO THE AMERICANS', {boyut: 34, aralik: 10, kagit: true}));
	L.push(etiket(T('S08', 0, 0.3), TS('S08', 0, 0.8), [126.2, 38.45], '12 RIVERS  ·  6 RAILWAY LINES', {boyut: 26, aralik: 6, renk: R.grafit}));

	// ---------- BOLUM 2 ----------
	L.push(etiket(T('S09', 1, 0.6), SS('S09', 0.3), [127.1, 39.8], 'SOVIET ZONE', {boyut: 30, aralik: 10}));
	L.push(etiket(T('S09', 1, 0.9), SS('S09', 0.3), [127.9, 36.2], 'AMERICAN ZONE', {boyut: 30, aralik: 10}));
	L.push(isaret(T('S11', 1, 0.2), SS('S11', 0.3), SEUL, 'Seoul', {renk: R.guney, altEtiket: 'REPUBLIC OF KOREA · 15 AUG 1948', yon: 'sag'}));
	L.push(isaret(TK('S11', 1, 'ninth', 0), SS('S11', 0.3), PY, 'Pyongyang', {renk: R.kuzey, altEtiket: 'DPRK · 9 SEP 1948', yon: 'sag'}));
	L.push(ikiIddia(T('S11', 2, 0.3), SS('S11', 0.4)));
	L.push(enerjiHatlari(SB('S12', 0.1), T('S12', 1, 0.6), TK('S12', 0, 'switched', 0)));
	L.push(etiket(TK('S12', 0, 'switched', 0.8), T('S12', 1, 0.4), [126.0, 37.0], '~60% OF THE SOUTH\'S ELECTRICITY', {boyut: 24, aralik: 4, renk: R.altin}));
	L.push(paralelParlamalari(T('S12', 1, 0.6), TS('S12', 1, 0) - T('S12', 1, 0.6), 70, '#F2E2C2', 3));
	L.push(etiket(T('S12', 1, 3.0), SS('S12', 0.4), [127.15, 38.55], '400+ CLASHES IN SIX MONTHS · 1949', {boyut: 26, aralik: 5, renk: R.yazi}));
	// S14: kuzeyde tank siluetleri birikir
	L.push({tur: 'simge', bas: T('S14', 1, 0.2), son: SS('S14', 0.4), sekil: 'tank', renk: R.kuzey, boyut: 24, aci: -90, noktalar: [[126.0, 38.6], [126.5, 38.7], [127.0, 38.55], [127.5, 38.65], [128.0, 38.6], [126.3, 38.95], [126.9, 38.95], [127.6, 38.95]]});

	// ---------- BOLUM 3 ----------
	L.push(paralelParlamalari(SB('S15', 0.3), 5.5, 46, '#FFE9C4', 7, true));
	L.push({tur: 'ok', bas: T('S15', 0, 3.0), son: T('S16', 0, 1.5), ciz: 3, noktalar: [[125.4, 38.3], [125.5, 37.95], [125.6, 37.7]], gorunum: OK_KUZEY});
	L.push({tur: 'ok', bas: T('S15', 0, 3.4), son: T('S16', 0, 1.5), ciz: 3, noktalar: [[126.6, 38.4], [126.75, 37.95], [126.95, 37.65]], gorunum: OK_KUZEY});
	L.push({tur: 'ok', bas: T('S15', 0, 3.8), son: T('S16', 0, 1.5), ciz: 3, noktalar: [[127.35, 38.45], [127.25, 38.0], [127.15, 37.75]], gorunum: OK_KUZEY});
	L.push({tur: 'ok', bas: T('S15', 0, 4.2), son: T('S16', 0, 1.5), ciz: 3, noktalar: [[128.0, 38.45], [127.85, 38.0], [127.75, 37.75]], gorunum: OK_KUZEY});
	L.push({tur: 'ok', bas: T('S15', 0, 4.6), son: T('S16', 0, 1.5), ciz: 3, noktalar: [[128.75, 38.4], [128.85, 38.0], [129.0, 37.7]], gorunum: OK_KUZEY});
	L.push({tur: 'simge', bas: T('S15', 1, 0.2), son: T('S16', 0, 1.5), sekil: 'tank', renk: R.kuzey, boyut: 26, aci: 100, noktalar: [[126.8, 38.25], [127.0, 38.3], [127.2, 38.2]], hareket: {hedefler: [[126.95, 37.75], [127.1, 37.8], [127.3, 37.72]], bas: T('S15', 1, 0.2), sure: 5}});
	L.push(isaret(SB('S16', 0), SS('S17', 0.3), N('kaesong'), 'Kaesong', {renk: R.kuzey, yon: 'sol', altEtiket: 'FELL 25 JUNE'}));
	L.push(isaret(TK('S16', 0, 'seoul', -0.4), SS('S16', 0.6), SEUL, 'Seoul', {renk: R.kuzey, nabiz: true, altEtiket: 'FELL 28 JUNE', yon: 'sag'}));
	L.push(isaret(T('S18', 0, 6.5), SS('S18', 0.3), N('busan'), 'Pusan', {renk: R.guney, yon: 'sag'}));
	L.push(etiket(T('S18', 0, 7.5), SS('S18', 0.3), [127.9, 35.55], 'PUSAN PERIMETER', {boyut: 28, aralik: 8, renk: R.guney}));
	L.push(etiket(T('S18', 0, 8.3), SS('S18', 0.3), [127.9, 35.35], '~160 × 80 KM', {boyut: 22, aralik: 5, renk: R.yaziSoluk}));
	L.push(sonenIsiklar(SB('S19', 0.2), SS('S19', 0.4)));

	// ---------- BOLUM 4 ----------
	L.push({tur: 'simge', bas: SB('S20', 0.2), son: T('S20', 1, 1.0), sekil: 'gemi', renk: R.guney, boyut: 30, aci: 80, noktalar: [[125.2, 37.2], [125.3, 37.35], [125.1, 37.45], [125.4, 37.55], [125.25, 37.05]], hareket: {hedefler: [[126.25, 37.4], [126.3, 37.47], [126.2, 37.52], [126.35, 37.55], [126.2, 37.35]], bas: SB('S20', 0.4), sure: 5}});
	L.push({tur: 'ok', bas: T('S20', 0, 3.5), son: T('S20', 1, 3.5), ciz: 2, noktalar: [[126.15, 37.47], [126.45, 37.48], [126.6, 37.47]], gorunum: OK_GUNEY});
	L.push({tur: 'bolge', bas: T('S20', 0, 5.0), son: T('S20', 1, 4.0), halkalar: PL('incheonKoprubasi_1950_09_15'), dolgu: 'rgba(143,188,224,0.55)', kontur: R.guney, konturKalinlik: 2});
	L.push(isaret(T('S20', 0, 4.8), T('S20', 1, 1.5), N('incheon'), 'Inchon', {renk: R.guney, yon: 'sol', altEtiket: '15 SEPTEMBER'}));
	L.push({tur: 'ok', bas: T('S20', 1, 0.3), son: SS('S20', 0.3), ciz: 2.5, noktalar: [[126.65, 37.47], [126.85, 37.55], [126.98, 37.57]], gorunum: OK_GUNEY});
	L.push({tur: 'ok', bas: T('S20', 1, 0.6), son: SS('S20', 0.3), ciz: 3.5, noktalar: [[128.6, 35.9], [128.0, 36.6], [127.5, 37.2]], gorunum: OK_GUNEY});
	L.push(isaret(TK('S20', 1, 'seoul', -0.4), SS('S20', 0.4), SEUL, 'Seoul', {renk: R.guney, nabiz: true, altEtiket: 'RETAKEN 28 SEPTEMBER', yon: 'sag'}));
	L.push({tur: 'ok', bas: SB('S22', 0.3), son: SS('S22', 0.3), ciz: 2.5, noktalar: CEPHE_EK('1950-10-01', 'rok3Tumeni_30Eylul_2Ekim').map((q, i) => (i === 0 ? [q[0], q[1] - 0.35] : [q[0], q[1] + 0.25])) as LonLat[], gorunum: OK_GUNEY});
	L.push(etiket(SB('S22', 1.2), SS('S22', 0.3), [129.35, 38.0], '1 OCTOBER', {boyut: 22, aralik: 4, renk: R.guney}));
	L.push({tur: 'ok', bas: TK('S22', 0, 'evening', 0), son: SS('S22', 0.3), ciz: 2.5, noktalar: [[126.7, 37.7], [126.6, 38.05], [126.45, 38.4]], gorunum: OK_GUNEY});
	L.push(isaret(T('S23', 1, 0.3), SS('S23', 0.3), PY, 'Pyongyang', {renk: R.guney, altEtiket: 'ENTERED 19 OCTOBER', yon: 'sag'}));
	L.push(isaret(TK('S23', 1, 'week', 0.4), SS('S23', 0.3), N('chosan'), 'Yalu River', {renk: R.guney, altEtiket: 'CHOSAN · 26 OCTOBER', yon: 'sag'}));
	L.push({tur: 'cizgi', bas: T('S23', 1, 1.0), son: SS('S24', 0.2), ciz: 2.5, noktalar: NEHIR('yalu'), gorunum: {renk: '#9FC4D8', kalinlik: 3, opaklik: 0.85}});

	// ---------- BOLUM 5 ----------
	L.push(cinSizmasi(SB('S24', 0.2), T('S24', 1, 1.5)));
	L.push(etiket(T('S24', 0, 1.0), T('S24', 1, 1.0), [126.2, 41.1], 'CHINESE TROOPS CROSS THE YALU · MID-OCTOBER', {boyut: 22, aralik: 4, renk: R.yazi}));
	for (const [i, h] of ([[[125.3, 40.6], [125.6, 40.1], [125.95, 39.75]], [[126.4, 40.7], [126.3, 40.2], [126.1, 39.8]], [[127.0, 40.9], [127.2, 40.6], [127.25, 40.42]], [[128.0, 41.2], [127.7, 40.8], [127.4, 40.5]]] as LonLat[][]).entries()) {
		L.push({tur: 'ok', bas: T('S24', 1, 2.5 + i * 0.35), son: SS('S24', 0.3), ciz: 2.2, noktalar: h, gorunum: OK_CIN});
	}
	// Kunu-ri: Turk Tugayi
	L.push(isaret(SB('S25', 0.4), SS('S25', 0.3), NT('kunuri'), 'Kunu-ri', {renk: R.altin, yon: 'sol'}));
	L.push({tur: 'birlik', bas: SB('S25', 1.2), son: SS('S25', 0.3), lonlat: [125.95, 39.62], renk: R.guney, kademe: 'X', numara: 'TUR', hareket: {hedef: [126.3, 39.68], bas: SB('S25', 1.6), sure: 3}});
	L.push(etiket(SB('S25', 2.0), SS('S25', 0.3), [126.3, 39.48], 'TURKISH BRIGADE', {boyut: 24, aralik: 6, renk: R.guney}));
	L.push({tur: 'ok', bas: TK('S25', 0, 'hit', 0), son: SS('S25', 0.3), ciz: 2, noktalar: [[126.9, 40.1], [126.65, 39.85], [126.42, 39.72]], gorunum: OK_CIN});
	L.push({tur: 'ok', bas: TK('S25', 0, 'hit', 0.4), son: SS('S25', 0.3), ciz: 2, noktalar: [[126.8, 39.45], [126.6, 39.58], [126.42, 39.66]], gorunum: OK_CIN});
	L.push({tur: 'ok', bas: TK('S25', 0, 'slow', 0), son: SS('S25', 0.3), ciz: 2.5, noktalar: [[125.92, 39.68], [125.85, 39.45], [125.8, 39.2]], gorunum: {...OK_GUNEY, kalinlik: 6, kesikli: [12, 8]}});
	L.push(etiket(TK('S25', 0, 'slow', 0.6), SS('S25', 0.3), [125.45, 39.3], 'US 2ND DIVISION', {boyut: 20, aralik: 4, renk: R.guney}));
	// Chosin ve Hungnam
	L.push(isaret(SB('S26', 0.6), T('S26', 1, 0.3), N('chosin'), 'Chosin Reservoir', {renk: R.altin, yon: 'sag'}));
	L.push({tur: 'ok', bas: T('S26', 0, 2.0), son: SS('S26', 0.2), ciz: 4, noktalar: [N('hagaru'), [127.42, 40.15], [127.55, 39.98], N('hungnam')], gorunum: {...OK_GUNEY, kalinlik: 6}});
	L.push({tur: 'bolge', bas: T('S26', 1, 0), son: SS('S26', 0.2), halkalar: PL('hungnamKoprubasi_1950_12_15'), dolgu: 'rgba(143,188,224,0.45)', kontur: R.guney, konturKalinlik: 2});
	L.push(isaret(T('S26', 1, 0.2), SS('S26', 0.2), N('hungnam'), 'Hungnam', {renk: R.guney, yon: 'sag', altEtiket: 'EVACUATED BY 24 DECEMBER'}));
	L.push({tur: 'simge', bas: T('S26', 1, 0.6), son: SS('S26', 0.2), sekil: 'gemi', renk: R.guney, boyut: 28, aci: 120, noktalar: [[127.75, 39.78], [127.85, 39.82], [127.8, 39.72]], hareket: {hedefler: [[128.6, 39.3], [128.8, 39.45], [128.5, 39.15]], bas: T('S26', 1, 1.2), sure: 7}});
	L.push(isaret(TK('S27', 0, 'abandoned', 0), SS('S27', 0.4), SEUL, 'Seoul', {renk: R.cin, nabiz: true, altEtiket: 'ABANDONED 4 JANUARY 1951', yon: 'sag'}));
	for (const [i, h] of ([[[126.8, 38.0], [126.9, 37.6], [127.0, 37.2]], [[127.6, 38.0], [127.7, 37.6], [127.85, 37.35]]] as LonLat[][]).entries()) {
		L.push({tur: 'ok', bas: T('S27', 0, 1.0 + i * 0.4), son: SS('S27', 0.3), ciz: 2.5, noktalar: h, gorunum: OK_CIN});
	}
	for (const [i, h] of ([[[126.9, 36.95], [126.95, 37.3], [126.98, 37.5]], [[127.5, 37.0], [127.5, 37.4], [127.5, 37.7]], [[128.2, 37.1], [128.1, 37.5], [128.0, 37.8]]] as LonLat[][]).entries()) {
		L.push({tur: 'ok', bas: T('S28', 0, 2.0 + i * 0.4), son: SS('S28', 0.3), ciz: 3, noktalar: h, gorunum: OK_GUNEY});
	}
	L.push(isaret(TK('S28', 1, 'raised', -0.3), SS('S28', 0.4), SEUL, 'Seoul', {renk: R.guney, nabiz: true, altEtiket: 'RETAKEN · MID-MARCH 1951', yon: 'sag'}));

	// ---------- BOLUM 6 ----------
	L.push(isaret(SB('S30', 0.4), SS('S30', 0.3), N('kaesong'), 'Kaesong', {renk: R.altin, yon: 'sol', altEtiket: 'TALKS OPEN · 10 JULY 1951'}));
	L.push(etiket(TK('S30', 1, 'back', 0.6), TK('S30', 1, 'refused', 1.2), [127.6, 37.85], 'COMMUNIST PROPOSAL: THE 38TH PARALLEL', {boyut: 22, aralik: 4, renk: R.yazi}));
	L.push(etiket(T('S30', 2, 0.3), SS('S30', 0.3), [127.9, 38.75], 'THE LINE OF CONTACT', {boyut: 22, aralik: 4, renk: R.guney}));
	L.push(etiket(T('S30', 2, 0.6), SS('S30', 0.3), [127.6, 37.62], '27 NOVEMBER 1951', {boyut: 24, aralik: 5, renk: R.altin}));
	L.push(etiket(T('S31', 1, 0.2), SS('S31', 0.3), [127.35, 38.95], 'MAY 1953 · TURKISH BRIGADE · CARSON · ELKO · VEGAS', {boyut: 22, aralik: 5, renk: R.guney}));

	// ---------- BOLUM 7 ----------
	L.push(isaret(T('S34', 0, 2.5), SS('S34', 0.3), N('kaesong'), 'Kaesong', {renk: R.kuzey, yon: 'sol', altEtiket: 'NOW IN THE NORTH'}));
	L.push(isaret(TK('S34', 0, 'sokcho', 0), SS('S34', 0.3), N('sokcho'), 'Sokcho', {renk: R.guney, yon: 'sag', altEtiket: 'NOW IN THE SOUTH'}));
	L.push(etiket(TK('S34', 0, 'line', 0.4), T('S34', 1, 0.2), [128.95, 38.0], '38TH PARALLEL', {boyut: 22, aralik: 5, renk: R.grafit, hiza: 'sol', dx: 12}));
	L.push(isaret(T('S34', 1, 1.5), SS('S34', 0.3), N('panmunjom'), 'Panmunjom', {renk: R.altin, yon: 'alt', boyut: 24}));
	L.push(etiket(T('S34', 1, 2.5), SS('S34', 0.3), [126.95, 38.06], 'DMZ · 4 KM', {boyut: 22, aralik: 5, renk: R.grafit}));
	// S37: Kuzey tarafinda yeni tahkimat (stilize): DMZ kuzey kenarina paralel kesik crimson hat ve mayin isaretleri
	L.push({tur: 'cizgi', bas: TK('S37', 0, 'mines', -0.5), son: SS('S37', 0.3), ciz: 4, noktalar: DMZ_KUZEY.map((q) => [q[0], q[1] + 0.012] as LonLat), gorunum: {renk: '#FFFFFF', kalinlik: 3, kesikli: [8, 6]}});
	L.push(etiket(TK('S37', 0, 'according', 0), SS('S37', 0.3), [126.9, 38.12], 'NEW FORTIFICATIONS SINCE 2024 · PER SOUTH KOREA\'S MILITARY', {boyut: 20, aralik: 4, renk: R.yazi}));
	return L;
};

// Tarih gostergesi (sol ust): harita sahnelerinde o anki tarih
export const TARIHLER: {bas: number; son: number; metin: string}[] = [];
export const tarihleriKur = () => {
	if (TARIHLER.length) return TARIHLER;
	const e = (bas: number, son: number, metin: string) => TARIHLER.push({bas, son, metin});
	e(SB('S04', 0.3), SS('S04'), 'AUGUST 1945');
	e(SB('S06', 0.3), SS('S08'), '10–11 AUGUST 1945');
	e(T('S09', 1, -0.6), SS('S09'), 'SEPTEMBER 1945');
	e(SB('S11'), SS('S11'), '1948');
	e(SB('S12'), T('S12', 1), 'MAY 1948');
	e(T('S12', 1), SS('S12'), '1949');
	e(T('S14', 1, -0.4), SS('S14'), 'JUNE 1950');
	e(SB('S15'), T('S16', 0, 2), '25 JUNE 1950');
	e(T('S16', 0, 2), SS('S16'), '28 JUNE 1950');
	e(T('S18', 0), T('S18', 0, 4), 'JULY 1950');
	e(T('S18', 0, 4), SS('S19'), 'AUGUST 1950');
	e(SB('S20'), T('S20', 1, 2), '15 SEPTEMBER 1950');
	e(T('S20', 1, 2), SS('S21'), 'LATE SEPTEMBER 1950');
	e(SB('S22'), T('S23', 1), 'OCTOBER 1950');
	e(T('S23', 1), SS('S24'), 'NOVEMBER 1950');
	e(SB('S25'), SS('S25'), 'LATE NOVEMBER 1950');
	e(SB('S26'), SS('S26'), 'DECEMBER 1950');
	e(SB('S27'), SS('S27'), 'JANUARY 1951');
	e(SB('S28'), SS('S28'), 'MARCH 1951');
	e(SB('S29'), SS('S29'), 'JUNE 1951');
	e(SB('S30'), SS('S30'), 'JULY – NOVEMBER 1951');
	e(SB('S31'), SS('S31'), '1951 – 1953');
	e(SB('S34'), SS('S34'), '27 JULY 1953');
	e(SB('S37'), SS('S37'), 'TODAY');
	return TARIHLER;
};
void AskeriSimge;
void Y;
