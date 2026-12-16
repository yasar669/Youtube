// Korfez videosunun anlatim zamanlamasi (Araclar/Seslendir.py ciktisi) ve fotograf manifesti. Kapak bu dosyaya bagli
// degildir; yalnizca video kompozisyonu kullanir.
import {staticFile} from 'remotion';
import {zamanlamaKur} from '../../Ortak/Video/Zamanlama';
import zamanlama from '../../../../Videolar/Uzun/KorfezSavaslari/Ses/Zamanlama.json';
import FotoVerisi from './Fotolar.json';

export const Z = zamanlamaKur(zamanlama);
export const {T, TS, TK, SB, SS} = Z;
export const TOPLAM_SN = Z.toplam;

export type Foto = {src: string; g: number; y: number; odak: [number, number]};
const FOTOLAR = FotoVerisi as unknown as Record<string, {dosya: string; g: number; y: number; odak?: [number, number]}>;
export const foto = (ad: string): Foto => {
	const f = FOTOLAR[ad];
	if (!f) throw new Error(`Foto yok: ${ad}`);
	return {src: staticFile(f.dosya), g: f.g, y: f.y, odak: f.odak ?? [0.5, 0.5]};
};
export const klip = (ad: string) => staticFile(`Videolar/KorfezSavaslari/Klip/${ad}.mp4`);
