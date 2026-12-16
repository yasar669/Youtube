// Normandiya uzun videosu: anlatim zamanlamasi, fotograf manifesti ve zaman yardimcilari.
// Zamanlama Araclar/Seslendir.py ciktisidir (Videolar/Uzun/NormandiyaCikarmasi/Ses/Zamanlama.json); tum gorsel olaylar
// cumlelere baglanir: T('S29', 1, 0.4) = S29'un ikinci cumlesinin basindan 0.4 sn sonra.
import {staticFile} from 'remotion';
import zamanlama from '../../../../Videolar/Uzun/NormandiyaCikarmasi/Ses/Zamanlama.json';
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
// Sahnenin basi ve sonu
export const SB = (id: string, ofset = 0) => sahne(id).bas + ofset;
export const SS = (id: string, ofset = 0) => sahne(id).son + ofset;
// Bitis ekrani payi: anlatimin son sahnesindeki "sonBosluk" bu payi zaten icerir
export const TOPLAM_SN = ZAMANLAMA.toplam;

export type Foto = {src: string; g: number; y: number; odak: [number, number]};
const FOTOLAR = FotoVerisi as unknown as Record<string, {dosya: string; g: number; y: number; odak?: [number, number]}>;
export const foto = (ad: string): Foto => {
	const f = FOTOLAR[ad];
	if (!f) throw new Error(`Foto yok: ${ad}`);
	return {src: staticFile(f.dosya), g: f.g, y: f.y, odak: f.odak ?? [0.5, 0.5]};
};

// Gecis yardimcilari (saniye cinsinden)
export const ac = (t: number, bas: number, sure = 0.6) => Math.max(0, Math.min(1, (t - bas) / sure));
export const kapan = (t: number, son: number, sure = 0.6) => Math.max(0, Math.min(1, (son - t) / sure));
export const pencere = (t: number, bas: number, son: number, giris = 0.6, cikis = 0.6) => Math.min(ac(t, bas, giris), kapan(t, son, cikis));
