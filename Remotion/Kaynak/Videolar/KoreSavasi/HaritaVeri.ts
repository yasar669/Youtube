// Kore videosu harita verisine erisim. Kaynak: Videolar/Uzun/KoreSavasi/Veri/HaritaNoktalari.json (yontem, kaynaklar ve
// yaklasiklik notlari Arastirma/HaritaVerisi.md). Cephe hatlari West Point Korean War Atlas ve CMH haritalarindan afin
// georeferansla okunmustur (RMS 0.6-2.1 km); videoda "approximate" olarak sunulur. Yer konumlari OpenStreetMap (ODbL).
import HN from '../../../../Videolar/Uzun/KoreSavasi/Veri/HaritaNoktalari.json';
import type {LonLat} from './Harita';

type Nokta = {id: string; ad: string; lonlat: LonLat; haritaKonumu?: {lonlat: LonLat}; donemAdi?: string | null};
type Cephe = {tarih: string; koordinatlar: LonLat[]; ekParcalar?: Record<string, {koordinatlar: LonLat[]}>};
type Poligon = {halkalar: LonLat[][][]; cizgi?: LonLat[]};
const V = HN as unknown as {
	noktalar: Nokta[];
	cizgiler: {cepheHatlari: Record<string, Cephe>; nehirler: Record<string, {koordinatlar: LonLat[]} | LonLat[]>; mdl: {koordinatlar: LonLat[]} | LonLat[]};
	poligonlar: Record<string, Poligon>;
};

const nokta = (id: string) => {
	const n = V.noktalar.find((x) => x.id === id);
	if (!n) throw new Error(`Harita noktasi yok: ${id}`);
	return n;
};
// Bugunku konum (OSM)
export const N = (id: string): LonLat => nokta(id).lonlat;
// Tarihi konum (haritadan okunmussa onu, yoksa bugunkunu)
export const NT = (id: string): LonLat => nokta(id).haritaKonumu?.lonlat ?? nokta(id).lonlat;
export const CEPHE = (tarih: string): LonLat[] => {
	const c = V.cizgiler.cepheHatlari[tarih];
	if (!c) throw new Error(`Cephe hatti yok: ${tarih}`);
	return c.koordinatlar;
};
export const CEPHE_EK = (tarih: string, ad: string): LonLat[] => {
	const p = V.cizgiler.cepheHatlari[tarih]?.ekParcalar?.[ad];
	if (!p) throw new Error(`Ek parca yok: ${tarih}/${ad}`);
	return p.koordinatlar;
};
// Poligonun dis halkalari
export const PL = (id: string): LonLat[][] => {
	const p = V.poligonlar[id];
	if (!p) throw new Error(`Poligon yok: ${id}`);
	return p.halkalar.map((poligon) => poligon[0]);
};
export const NEHIR = (id: string): LonLat[] => {
	const n = V.cizgiler.nehirler[id];
	if (!n) throw new Error(`Nehir yok: ${id}`);
	return Array.isArray(n) ? n : n.koordinatlar;
};
// Guney kiyisindan baslayan hatlar (Pusan cevresi) icin denizden baslatilmis surum: toprak dolgusunun kapanisi (bati
// kenarda enlem boyunca) Kore'nin guneybati kiyisini kesmesin diye hattin basina guney denizinde iki nokta eklenir.
export const DENIZDEN = (p: LonLat[]): LonLat[] => [[127.4, 33.85], [p[0][0], 34.55], ...p];
