// Afrika videosunun harita zaman plani: tarih, harita karti, kamera, vurgular, cizimler ve isaretler.
// Tum anlar anlatim cumlelerine baglidir: T('S12', 2, 0.3) = S12'nin ucuncu cumlesinin basindan 0.3 sn sonra.
// Tarihler: Arastirma/Bulgular.md ve Arastirma/BagimsizlikTablosu.md (Senaryo.json'daki dayanak numaralari).
import {T, TS, TOPLAM_SN} from './Veri';

export type Mod = 'Ulkeler' | 'Y1914' | 'Y1880';
export type Kutu = [number, number, number, number]; // bati, guney, dogu, kuzey (derece)

// Kamera kutulari
export const K = {
	afrika: [-19, -36, 53, 38] as Kutu,
	afrikaGenis: [-24, -38, 58, 40] as Kutu,
	avrupaAfrika: [-16, -2, 38, 60] as Kutu,
	berlin: [3, 44, 24, 57] as Kutu,
	kongoNijer: [-12, -14, 32, 20] as Kutu,
	batiAfrika: [-19, 1, 12, 22] as Kutu,
	gine: [-17, 6, -6, 15] as Kutu,
	doguAfrika: [27, -9, 44, 5] as Kutu,
	sahra: [-17, 10, 38, 34] as Kutu,
	kuzey: [-14, 12, 38, 38] as Kutu,
	guney: [8, -36, 42, -12] as Kutu,
	kongo: [8, -16, 34, 8] as Kutu,
	cezayir: [-10, 18, 14, 38] as Kutu,
	kenya: [30, -7, 45, 6] as Kutu,
	boynuz: [28, -4, 52, 19] as Kutu,
	ortaBati: [-2, -8, 32, 20] as Kutu,
	liberya: [-22, -2, 6, 16] as Kutu,
};

// Harita alani: solda bilgi sutunu icin pay birakilir
export const ODAK_SAG: [number, number] = [1120, 548];
export const ODAK_ORTA: [number, number] = [960, 540];

export type KameraAnahtari = {t: number; kutu: Kutu; odak?: [number, number]; gecis?: number; alan?: [number, number]};
export type DegerAnahtari = {t: number; v: number; gecis?: number};
export type ModAnahtari = {t: number; mod: Mod; gecis?: number};

const SON = TOPLAM_SN;

// ---------- Tarih (kesirli yil) ----------
// Anahtarlar arasinda yumusak gecis; 'gecis' verilmezse bir sonraki anahtara kadar surer.
export const TARIH: DegerAnahtari[] = [
	{t: 0, v: 2026.86},
	{t: T('S02', 0, 0.2), v: 2026.86},
	{t: T('S02', 0, 4.2), v: 1950.0},
	{t: T('S02', 0, 5.0), v: 1914},
	{t: T('S02', 1, 0), v: 1914},
	{t: T('S02', 1, 1.9), v: 1880},
	{t: T('S03', 0, 0), v: 1880},
	{t: TS('S03', 0, 0), v: 1914},
	{t: T('S03', 1, 0.2), v: 1950},
	{t: TS('S03', 1, 0.6), v: 1990.3},
	{t: T('S03', 2, 0.2), v: 2026.86},
	// Bolum 1: 1884-1914
	{t: T('B1', 0, 0), v: 1884},
	{t: T('S06', 0, 0.5), v: 1885},
	{t: TS('S06', 0, 0), v: 1914},
	// S07 bugunku sinirlari tartisir (yil gosterilmez); S08'de 1914'e donulur
	{t: T('S07', 0, -0.05), v: 1914},
	{t: T('S07', 0, 0.4), v: 2026.86},
	{t: T('S08', 0, 0.0), v: 2026.86},
	{t: T('S08', 0, 0.4), v: 1914},
	// Bolum 2: harita 1914 kartinda kalir; Alman somurgeleri manda yonetimlerine gecer (yil gosterilmez)
	// Bolum 3: ilk dalga (bolum karti altinda 1950 haritasina gecilir)
	{t: T('B3', 0, 0), v: 1914},
	{t: T('B3', 0, 0.1), v: 1950.5},
	{t: T('S12', 2, 0.4), v: 1950.5},
	{t: T('S12', 2, 3.0), v: 1951.995},
	{t: T('S12', 3, 0.3), v: 1951.995},
	{t: TS('S12', 3, 0), v: 1956.25},
	{t: T('S13', 0, 0.5), v: 1956.25},
	{t: T('S13', 0, 4.0), v: 1957.2},
	{t: T('S14', 3, 0.0), v: 1957.2},
	{t: T('S14', 4, 0.0), v: 1958.76},
	{t: T('B4', 0, 0.0), v: 1958.77},
	// Bolum 4: 1960
	{t: T('S15', 0, 0), v: 1960.09},
	{t: T('S16', 2, 0.0), v: 1959.995},
	{t: TS('S16', 2, 0.0), v: 1960.51},
	{t: T('S16', 3, 0.0), v: 1960.58},
	{t: TS('S16', 3, 0.3), v: 1960.66},
	{t: T('S16', 4, 0.0), v: 1960.74},
	{t: TS('S16', 4, 0.0), v: 1960.92},
	// Kongo zaten bagimsiz (30 Haziran 1960); tarih geri sarilmaz, Lumumba'nin olumu Ocak 1961
	{t: T('S17', 4, 0.0), v: 1960.95},
	{t: T('S17', 4, 1.5), v: 1961.05},
	// Bolum 5: uzun yollar (harita geri sarilmaz; 1830, 1954 ve 1965 tarihleri kartlarla verilir)
	{t: T('S19', 4, 0.0), v: 1961.05},
	{t: T('S19', 4, 2.7), v: 1962.51},
	{t: T('S20', 0, 0.0), v: 1962.6},
	{t: T('S20', 2, 0.0), v: 1963.5},
	{t: TS('S20', 2, 0.0), v: 1963.96},
	{t: T('S21', 1, 0.0), v: 1964},
	{t: TS('S21', 1, 0.0), v: 1974.32},
	{t: T('S21', 2, 0.0), v: 1974.32},
	{t: TS('S21', 2, 0.6), v: 1975.99},
	{t: T('S22', 2, 0.0), v: 1975.99},
	{t: TS('S22', 2, 0.0), v: 1980.31},
	{t: T('S22', 3, 0.0), v: 1980.31},
	{t: TS('S22', 3, 0.0), v: 1990.23},
	{t: T('S22', 4, 0.0), v: 1990.23},
	{t: TS('S22', 4, 0.0), v: 1994.33},
	// Bolum 6: bolum karti altinda 1963 haritasina donulur; sonra tarih yalnizca ileri gider
	{t: T('B6', 0, 0.2), v: 1994.33},
	{t: T('B6', 0, 2.0), v: 1963.4},
	{t: T('S24', 3, 0.0), v: 1963.4},
	{t: T('S24', 3, 1.8), v: 1964.55},
	{t: T('S25', 2, 0.0), v: 1964.55},
	{t: T('S25', 2, 2.1), v: 1967.4},
	{t: T('S25', 3, 0.0), v: 1967.4},
	{t: T('S25', 3, 1.9), v: 1970.05},
	{t: T('S26', 2, 0.0), v: 1970.05},
	{t: T('S26', 2, 1.5), v: 1993.42},
	{t: TS('S26', 2, 0.0), v: 2011.53},
	{t: T('S27', 0, 0.0), v: 2011.53},
	{t: TS('S27', 0, 0.0), v: 2026.86},
	{t: SON, v: 2026.86},
];

// ---------- Harita karti ----------
export const MOD: ModAnahtari[] = [
	{t: 0, mod: 'Ulkeler'},
	{t: T('S02', 0, 4.4), mod: 'Y1914', gecis: 1.0},
	{t: T('S02', 1, 0.2), mod: 'Y1880', gecis: 1.6},
	{t: T('S03', 0, 0.3), mod: 'Y1914', gecis: 2.4},
	{t: T('S03', 1, 0.0), mod: 'Ulkeler', gecis: 0.8},
	{t: T('B1', 0, 0), mod: 'Y1880', gecis: 1.0},
	{t: T('S06', 0, 1.0), mod: 'Y1914', gecis: 4.0},
	{t: T('S07', 0, 0.0), mod: 'Ulkeler', gecis: 1.5},
	{t: T('S08', 0, 0.0), mod: 'Y1914', gecis: 1.5},
	{t: T('B3', 0, 0.2), mod: 'Ulkeler', gecis: 1.0},
];

// Birinci Dunya Savasi'ndan sonra Alman somurgelerinin yerine gecen manda yonetimleri (1914 kartinin ustune, 1950 dolgulariyla).
// Kamerun'un 1911'de eklenen dogu kesimleri Fransiz Ekvator Afrikasi'na dondugu icin TCD, CAF, COG ve GAB de Fransiz dolguyla eklenir.
export const MANDA = {bas: T('S09', 2, 0.8), sure: 2.4, bitis: T('B3', 0, 1.2), bolgeler: ['TZA', 'RWA', 'BDI', 'CMR', 'CMRG', 'TGO', 'NAM', 'TCD', 'CAF', 'COG', 'GAB'], almanlar: ['1914-DEU-DoguAfrika', '1914-DEU-GuneybatiAfrika', '1914-DEU-Kamerun', '1914-DEU-Togo']};

// ---------- Kamera ----------
export const KAMERA: KameraAnahtari[] = [
	{t: 0, kutu: K.afrikaGenis, odak: ODAK_SAG},
	{t: 6, kutu: K.afrika, odak: ODAK_SAG, gecis: 7},
	{t: T('S04', 0, 0.0), kutu: K.avrupaAfrika, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S04', 0, 3.1), kutu: K.berlin, odak: ODAK_SAG, gecis: 3.0},
	{t: T('S05', 2, 0.0), kutu: K.kongoNijer, odak: ODAK_SAG, gecis: 3.0},
	{t: T('S05', 3, 0.0), kutu: K.afrika, odak: ODAK_SAG, gecis: 2.0},
	{t: T('S06', 2, 0.0), kutu: K.doguAfrika, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S06', 3, 0.0), kutu: K.sahra, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S07', 0, 0.0), kutu: K.afrika, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S08', 1, 0.0), kutu: K.boynuz, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S08', 2, 0.0), kutu: K.liberya, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S08', 3, 0.0), kutu: K.afrika, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S12', 1, 0.0), kutu: K.kuzey, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S13', 0, 0.0), kutu: K.batiAfrika, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S14', 0, 0.0), kutu: K.gine, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S15', 0, 0.0), kutu: K.guney, odak: ODAK_SAG, gecis: 3.0},
	{t: T('S16', 0, 0.0), kutu: K.afrika, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S17', 1, 0.0), kutu: K.kongo, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S18', 0, 0.0), kutu: K.afrika, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S19', 0, 0.0), kutu: K.cezayir, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S20', 0, 0.0), kutu: K.kenya, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S21', 0, 0.0), kutu: K.afrika, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S22', 0, 0.0), kutu: K.guney, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S23', 0, 0.0), kutu: K.afrika, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S25', 1, 0.0), kutu: K.ortaBati, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S26', 1, 0.0), kutu: K.boynuz, odak: ODAK_SAG, gecis: 2.5},
	{t: T('S26', 3, 0.0), kutu: K.boynuz, odak: ODAK_SAG, gecis: 1},
	{t: T('S27', 0, 0.0), kutu: K.afrika, odak: ODAK_SAG, gecis: 3.0},
	{t: T('S27', 3, 0.0), kutu: K.afrika, odak: ODAK_ORTA, gecis: 5.0},
	{t: SON - 12, kutu: K.afrikaGenis, odak: ODAK_ORTA, gecis: 12},
];

// ---------- Bayrak opakligi, uydu parlakligi, beyaz sinir vurgusu ----------
export const BAYRAK: DegerAnahtari[] = [
	{t: 0, v: 0.92},
	{t: T('S03', 2, 0.0), v: 0.92},
	{t: T('S03', 2, 1.7), v: 0.5},
	{t: T('S03', 3, 0.0), v: 0.5},
	{t: T('S03', 3, 1.1), v: 0},
	{t: T('B1', 0, -0.5), v: 0},
	{t: T('B1', 0, 1.5), v: 0.92},
	{t: T('S07', 0, 0.0), v: 0.92},
	{t: T('S07', 0, 1.4), v: 0.3},
	{t: T('S08', 0, 0.0), v: 0.3},
	{t: T('S08', 0, 1.3), v: 0.92},
	{t: T('S24', 2, 0.0), v: 0.92},
	{t: T('S24', 2, 1.9), v: 0.45},
	{t: T('S25', 0, 0.0), v: 0.45},
	{t: T('S25', 0, 1.6), v: 0.92},
	{t: T('S27', 3, 0.0), v: 0.92},
	{t: T('S27', 3, 3.8), v: 0},
	{t: SON, v: 0},
];
export const UYDU: DegerAnahtari[] = [
	{t: 0, v: 0.8},
	{t: T('S03', 3, 0.0), v: 0.8},
	{t: T('S03', 3, 1.1), v: 0.2},
	{t: T('B1', 0, -0.5), v: 0.2},
	{t: T('B1', 0, 1.5), v: 0.8},
	{t: T('S27', 3, 0.0), v: 0.8},
	{t: T('S27', 3, 4.3), v: 0.12},
	{t: SON, v: 0.12},
];
export const SINIR: DegerAnahtari[] = [
	{t: 0, v: 0.55},
	{t: T('S03', 3, 0.0), v: 0.55},
	{t: T('S03', 3, 0.9), v: 1},
	{t: T('B1', 0, -0.5), v: 1},
	{t: T('B1', 0, 1.5), v: 0.55},
	{t: T('S07', 0, 0.0), v: 0.55},
	{t: T('S07', 0, 1.4), v: 0.95},
	{t: T('S08', 0, 0.0), v: 0.95},
	{t: T('S08', 0, 1.3), v: 0.55},
	{t: T('S24', 2, 0.0), v: 0.55},
	{t: T('S24', 2, 1.9), v: 1},
	{t: T('S25', 0, 0.0), v: 1},
	{t: T('S25', 0, 1.6), v: 0.55},
	{t: T('S27', 3, 0.0), v: 0.55},
	{t: T('S27', 3, 3.0), v: 1},
	{t: SON, v: 1},
];

// Bayrak gecislerinde ulke adi etiketi (hizli gecislerde kapali)
export const ETIKET_ARALIKLARI: [number, number][] = [
	[T('S12', 0, 0), T('S16', 1, 0)],
	[T('S16', 1, 0), T('S16', 3, 0)],
	[T('S16', 4, 0), T('S16', -1, 0)],
	[T('S19', 4, 0), T('S22', -1, 0)],
];

// Sol ust tarih ve bagimsiz devlet sayaci
export const YIL_ARALIKLARI: [number, number][] = [
	[0, T('S03', 3, 0)],
	[T('S04', 0, 0), T('S06', -1, 0)],
	[T('S08', 0, 0.5), T('S09', 2, 0)],
	[T('S12', 0, 0), T('S18', -1, 0)],
	[T('S19', 4, 0), T('S21', -1, 0)],
	[T('S22', 2, 0), T('S22', -1, 0)],
	[T('S23', 1, 0), T('S24', -1, 0)],
	[T('S25', 2, 0), T('S25', -1, 0)],
	[T('S26', 2, 0), T('S26', -1, 0)],
	[T('S27', 0, 0), T('S27', 3, 0)],
];
export const SAYAC_ARALIKLARI: [number, number][] = [
	[0, T('S02', 0, 4.2)],
	[T('S03', 1, 0), T('S03', 3, 0)],
	[T('S12', 0, 0), T('S18', -1, 0)],
	[T('S19', 0, 0), T('S22', -1, 0)],
	[T('S26', 1, 0), T('S26', -1, 0)],
	[T('S27', 0, 0), T('S27', 3, 0)],
];

// ---------- Bolge vurgulari (altin parlak kenar) ----------
export type Vurgu = {bas: number; bit: number; mod: Mod; bolgeler: string[]};
export const VURGULAR: Vurgu[] = [
	{bas: T('S08', 0, 0.3), bit: T('S08', 3, 2.3), mod: 'Y1914', bolgeler: ['1914-BAG-Etiyopya', '1914-BAG-Liberya']},
	{bas: T('S09', 2, 0.0), bit: T('S09', 2, 2.6), mod: 'Y1914', bolgeler: ['1914-DEU-DoguAfrika', '1914-DEU-GuneybatiAfrika', '1914-DEU-Kamerun', '1914-DEU-Togo']},
	{bas: T('S12', 2, 0.0), bit: T('S12', 2, 4.6), mod: 'Ulkeler', bolgeler: ['LBY']},
	{bas: T('S12', 3, 0.0), bit: TS('S12', 3, 1.0), mod: 'Ulkeler', bolgeler: ['SDN', 'MAR', 'TUN']},
	{bas: T('S13', 0, 0.0), bit: TS('S13', 0, 1.0), mod: 'Ulkeler', bolgeler: ['GHA']},
	{bas: T('S14', 0, 0.5), bit: TS('S14', 4, 1.0), mod: 'Ulkeler', bolgeler: ['GIN']},
	{bas: T('S17', 1, 0.0), bit: TS('S17', 1, 1.0), mod: 'Ulkeler', bolgeler: ['COD']},
	{bas: T('S19', 1, 0.0), bit: TS('S19', 4, 1.0), mod: 'Ulkeler', bolgeler: ['DZA']},
	{bas: T('S20', 0, 0.0), bit: TS('S20', 2, 1.0), mod: 'Ulkeler', bolgeler: ['KEN']},
	{bas: T('S21', 0, 0.0), bit: TS('S21', 3, 0.5), mod: 'Ulkeler', bolgeler: ['AGO', 'MOZ', 'GNB', 'CPV', 'STP']},
	{bas: T('S22', 1, 0.0), bit: TS('S22', 2, 0.5), mod: 'Ulkeler', bolgeler: ['ZWE']},
	{bas: T('S22', 3, 0.0), bit: TS('S22', 3, 0.5), mod: 'Ulkeler', bolgeler: ['NAM']},
	{bas: T('S22', 4, 0.0), bit: TS('S22', 4, 1.0), mod: 'Ulkeler', bolgeler: ['ZAF']},
	{bas: T('S26', 1, 0.0), bit: TS('S26', 1, 0.5), mod: 'Ulkeler', bolgeler: ['SOM', 'SOL', 'CMRG', 'ZNZ', 'TZA']},
	{bas: T('S26', 2, 0.0), bit: TS('S26', 2, 0.5), mod: 'Ulkeler', bolgeler: ['ERI', 'SDS']},
];

// ---------- Cizimler ----------
export type Cizim =
	| {bas: number; bit: number; tur: 'nehir'; adlar: string[]; sure: number}
	| {bas: number; bit: number; tur: 'kiyi'; sure: number}
	| {bas: number; bit: number; tur: 'ortak'; ciftler: [string, string][]; sure: number}
	| {bas: number; bit: number; tur: 'elle'; id: string; sure: number}
	| {bas: number; bit: number; tur: 'duz'; sure: number};
export const CIZIMLER: Cizim[] = [
	{bas: T('S05', 2, 0.6), bit: T('S05', 3, 0.3), tur: 'nehir', adlar: ['Congo', 'Niger'], sure: 2.5},
	{bas: T('S05', 3, 0.2), bit: T('S06', 0, 0.5), tur: 'kiyi', sure: 3.0},
	{bas: T('S06', 2, 1.2), bit: T('S06', 3, 0.8), tur: 'ortak', ciftler: [['KEN', 'TZA']], sure: 3.0},
	{bas: T('S06', 2, 3.6), bit: T('S06', 3, 0.8), tur: 'elle', id: 'Victoria1890', sure: 1.6},
	{bas: T('S06', 3, 1.2), bit: TS('S07', 1, 1.0), tur: 'duz', sure: 3.0},
	{bas: T('S26', 3, 0.0), bit: TS('S26', 3, 1.5), tur: 'ortak', ciftler: [['ERI', 'ETH'], ['SDN', 'SDS']], sure: 3.0},
];

// ---------- Isaretler ----------
export type Isaret = {bas: number; bit: number; lon: number; lat: number; etiket: string; alt?: string; yon?: 'sag' | 'sol' | 'ust' | 'alt'};
export const ISARETLER: Isaret[] = [
	{bas: T('S04', 0, 3.4), bit: TS('S04', 2, 0.5), lon: 13.4, lat: 52.52, etiket: 'Berlin', alt: '1884 - 1885'},
	{bas: T('S08', 1, 0.5), bit: TS('S08', 1, 0.5), lon: 38.9, lat: 14.17, etiket: 'Adwa', alt: 'MARCH 1896'},
	{bas: T('S13', 1, 0.0), bit: TS('S13', 2, 0.5), lon: -0.19, lat: 5.6, etiket: 'Accra', alt: '6 MARCH 1957', yon: 'alt'},
	{bas: T('S15', 0, 1.7), bit: TS('S15', 1, 0.5), lon: 18.42, lat: -33.92, etiket: 'Cape Town', alt: '3 FEBRUARY 1960', yon: 'sag'},
	{bas: T('S17', 3, 0.0), bit: TS('S17', 5, 0.5), lon: 27.48, lat: -11.66, etiket: 'Katanga', alt: 'SECESSION, JULY 1960', yon: 'sag'},
	{bas: T('S19', 1, 0.0), bit: TS('S19', 1, 0.5), lon: 3.06, lat: 36.75, etiket: 'Algiers', alt: '1830', yon: 'sag'},
	{bas: T('S23', 1, 0.0), bit: TS('S23', 2, 0.5), lon: 38.75, lat: 9.03, etiket: 'Addis Ababa', alt: 'MAY 1963', yon: 'sag'},
	{bas: T('S24', 3, 0.0), bit: TS('S24', 4, 0.5), lon: 31.24, lat: 30.04, etiket: 'Cairo', alt: 'JULY 1964', yon: 'sag'},
	{bas: T('S25', 1, 0.0), bit: TS('S25', 3, 0.5), lon: 27.48, lat: -11.66, etiket: 'Katanga', alt: '1960 - 1963', yon: 'sag'},
	{bas: T('S25', 2, 0.0), bit: TS('S25', 3, 0.5), lon: 7.5, lat: 6.45, etiket: 'Biafra', alt: 'EASTERN REGION, 1967 - 1970', yon: 'sol'},
	{bas: T('S26', 2, 1.3), bit: TS('S26', 3, 0.5), lon: 38.93, lat: 15.33, etiket: 'Eritrea', alt: '24 MAY 1993', yon: 'sag'},
	{bas: T('S26', 2, 3.6), bit: TS('S26', 3, 0.5), lon: 31.58, lat: 4.85, etiket: 'South Sudan', alt: '9 JULY 2011', yon: 'sol'},
];
