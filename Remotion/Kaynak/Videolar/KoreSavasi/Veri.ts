// Kore videosu: anlatim zamanlamasi, fotograf manifesti ve zaman yardimcilari.
// Zamanlama Araclar/Seslendir.py ciktisidir (Videolar/Uzun/KoreSavasi/Ses/Zamanlama.json); tum gorsel olaylar cumlelere
// baglanir: T('S15', 1, 0.4) = S15'in ikinci cumlesinin basindan 0.4 sn sonra.
import {staticFile} from 'remotion';
import zamanlama from '../../../../Videolar/Uzun/KoreSavasi/Ses/Zamanlama.json';
import FotoVerisi from './Fotolar.json';

export const FPS = 30;
export const W = 1920;
export const H = 1080;

type ZCumle = {metin: string; bas: number; son: number};
type ZSahne = {id: string; bas: number; son: number; cumleler: ZCumle[]};
export const ZAMANLAMA = zamanlama as unknown as {toplam: number; sahneler: ZSahne[]};
export const sahne = (id: string) => {
	const s = ZAMANLAMA.sahneler.find((x) => x.id === id);
	if (!s) throw new Error(`Sahne yok: ${id}`);
	return s;
};
// Cumle baslangici (cumle < 0 ise sahnenin sonu)
export const T = (id: string, cumle = 0, ofset = 0) => {
	const s = sahne(id);
	if (cumle < 0) return s.son + ofset;
	if (s.cumleler.length === 0) return s.bas + ofset;
	return s.cumleler[Math.min(cumle, s.cumleler.length - 1)].bas + ofset;
};
// Cumle bitisi
export const TS = (id: string, cumle: number, ofset = 0) => {
	const s = sahne(id);
	if (s.cumleler.length === 0) return s.son + ofset;
	return s.cumleler[Math.min(cumle, s.cumleler.length - 1)].son + ofset;
};
// Cumle icinde bir kelimenin yaklasik ani: cumle suresi kelime sayisina gore dogrusal bolunur (kelime zamanlari yoksa)
export const TK = (id: string, cumle: number, kelime: string, ofset = 0) => {
	const c = sahne(id).cumleler[cumle];
	const kelimeler = c.metin.split(/\s+/);
	const i = kelimeler.findIndex((k) => k.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(kelime.toLowerCase()));
	if (i < 0) throw new Error(`Kelime yok: ${id}.${cumle} ${kelime}`);
	return c.bas + ((c.son - c.bas) * i) / kelimeler.length + ofset;
};
export const SB = (id: string, ofset = 0) => sahne(id).bas + ofset;
export const SS = (id: string, ofset = 0) => sahne(id).son + ofset;
export const TOPLAM_SN = ZAMANLAMA.toplam;

export type Foto = {src: string; g: number; y: number; odak: [number, number]};
const FOTOLAR = FotoVerisi as unknown as Record<string, {dosya: string; g: number; y: number; odak?: [number, number]}>;
export const foto = (ad: string): Foto => {
	const f = FOTOLAR[ad];
	if (!f) throw new Error(`Foto yok: ${ad}`);
	return {src: staticFile(f.dosya), g: f.g, y: f.y, odak: f.odak ?? [0.5, 0.5]};
};

export const k01 = (v: number) => Math.max(0, Math.min(1, v));
