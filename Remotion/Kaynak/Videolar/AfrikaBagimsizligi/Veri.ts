// Afrika'nin bagimsizligi uzun videosu: veri erisimi (sinirlar, harita ekleri, tarihe gore dolgular, anlatim zamanlamasi).
// Dolgu durumlari Videolar/Uzun/AfrikaBagimsizligi/Veri/DurumlarUret.py ile uretilir (kaynaklar Arastirma/ klasorunde).
import {SinirBolgesi, SinirKarti} from '../../Ortak/Video/BayrakDolgu';
import {UyduMozaigi} from '../../Ortak/Video/UyduHarita';
import SinirVerisi from '../../../Public/Videolar/AfrikaBagimsizligi/Sinirlar.json';
import EkVerisi from '../../../Public/Videolar/AfrikaBagimsizligi/Ekler.json';
import DurumVerisi from '../../../Public/Videolar/AfrikaBagimsizligi/Durumlar.json';
import AfrikaZ6 from '../../../Public/Ortak/Uydu/AfrikaZ6.json';
import AvrupaAfrikaZ5 from '../../../Public/Ortak/Uydu/AvrupaAfrikaZ5.json';
import DunyaZ4 from '../../../Public/Ortak/Uydu/DunyaZ4.json';
import zamanlama from '../../../../Videolar/Uzun/AfrikaBagimsizligi/Ses/Zamanlama.json';

export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const MOZAIKLER: UyduMozaigi[] = [
	{dosya: 'Ortak/Uydu/DunyaZ4.jpg', ...DunyaZ4},
	{dosya: 'Ortak/Uydu/AvrupaAfrikaZ5.jpg', ...AvrupaAfrikaZ5},
	{dosya: 'Ortak/Uydu/AfrikaZ6.jpg', ...AfrikaZ6},
];

const KARTLAR = (SinirVerisi as unknown as {kartlar: SinirKarti[]}).kartlar;
export const kart = (id: 'Ulkeler' | 'Y1914' | 'Y1880') => KARTLAR.find((k) => k.id === id)!;
export const ULKELER = kart('Ulkeler');
export const Y1914 = kart('Y1914');
export const Y1880 = kart('Y1880');
export const bolge = (id: string): SinirBolgesi => {
	const b = ULKELER.bolgeler.find((x) => x.id === id);
	if (!b) throw new Error(`Bolge yok: ${id}`);
	return b;
};

export type Ekler = {
	ortakSinirlar: {a: string; b: string; uzunluk: number; cizgiler: number[][][]}[];
	duzParcalar: {a: string; b: string; tur: string; uzunluk: number; cizgi: number[][]}[];
	nehirler: {ad: string; cizgi: number[][]}[];
	cizgiler: {id: string; cizgi: number[][]}[];
	kiyi: number[][][];
};
export const EKLER = EkVerisi as unknown as Ekler;
export const ortakSinir = (a: string, b: string) =>
	EKLER.ortakSinirlar.filter((o) => (o.a === a && o.b === b) || (o.a === b && o.b === a)).flatMap((o) => o.cizgiler);

export type Dolgu =
	| {tur: 'bayrak'; dosya: string; oran: number; ad?: string}
	| {tur: 'azinlik'; etiket: string}
	| {tur: 'notr'; etiket: string}
	| {tur: 'afrika'};
type Durumlar = {
	bolgeler: Record<string, {bas: string; dolgu: Dolgu; etiket?: boolean}[]>;
	kart1914: Record<string, Dolgu>;
	kart1880: Record<string, Dolgu>;
	sayac: [string, number][];
};
export const DURUMLAR = DurumVerisi as unknown as Durumlar;

// Tarihler kesirli yil olarak tasinir (1957.18 = 6 Mart 1957 civari)
export const yilKesri = (iso: string) => {
	const [y, a = 1, g = 1] = iso.split('-').map(Number);
	const bas = Date.UTC(y, 0, 1);
	const son = Date.UTC(y + 1, 0, 1);
	return y + (Date.UTC(y, a - 1, g) - bas) / (son - bas);
};

const ONBELLEK: Record<string, {t: number; dolgu: Dolgu; etiket: boolean}[]> = {};
const olaylar = (id: string) => {
	if (!ONBELLEK[id]) ONBELLEK[id] = (DURUMLAR.bolgeler[id] ?? []).map((e) => ({t: yilKesri(e.bas), dolgu: e.dolgu, etiket: !!e.etiket}));
	return ONBELLEK[id];
};

// Bolgenin verilen tarihteki dolgusu ve o dolgunun basladigi an (gecis animasyonu icin)
export const dolguBul = (id: string, yil: number): {dolgu: Dolgu | null; bas: number; onceki: Dolgu | null; etiket: boolean} => {
	const o = olaylar(id);
	let i = -1;
	for (let j = 0; j < o.length; j++) if (o[j].t <= yil) i = j;
	if (i < 0) return {dolgu: null, bas: -Infinity, onceki: null, etiket: false};
	return {dolgu: o[i].dolgu, bas: o[i].t, onceki: i > 0 ? o[i - 1].dolgu : null, etiket: o[i].etiket};
};

const SAYAC = DURUMLAR.sayac.map(([t, v]) => ({t: yilKesri(t), v}));
export const bagimsizSayisi = (yil: number) => SAYAC.reduce((s, e) => (e.t <= yil ? s + e.v : s), 0);

// Anlatim zamanlamasi: sahne ve cumle baslangiclari (saniye)
type ZSahne = {id: string; bas: number; son: number; cumleler: {metin: string; bas: number; son: number}[]};
export const ZAMANLAMA = zamanlama as unknown as {toplam: number; sahneler: ZSahne[]};
export const sahne = (id: string) => {
	const s = ZAMANLAMA.sahneler.find((x) => x.id === id);
	if (!s) throw new Error(`Sahne yok: ${id}`);
	return s;
};
// T('S12', 2, 0.3): S12 sahnesinin ucuncu cumlesinin baslangicindan 0.3 sn sonra
export const T = (id: string, cumle = 0, ofset = 0) => {
	const s = sahne(id);
	if (cumle < 0) return s.son + ofset;
	if (s.cumleler.length === 0) return s.bas + ofset;
	const c = s.cumleler[Math.min(cumle, s.cumleler.length - 1)];
	return c.bas + ofset;
};
// Cumlenin bitisi
export const TS = (id: string, cumle: number, ofset = 0) => sahne(id).cumleler[cumle].son + ofset;
export const TOPLAM_SN = ZAMANLAMA.toplam;
