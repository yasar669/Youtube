// Ortak animasyon yardimcilari: giris/cikis, anahtar kare yorumlama.
import {Easing, interpolate} from 'remotion';

export const yumusak = Easing.bezier(0.45, 0, 0.2, 1);

const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// 0..1 arasi ilerleme: kare `bas`ta baslar, `sure` karede biter
export const ilerleme = (kare: number, bas: number, sure: number, easing = yumusak) =>
	sure <= 0 ? (kare >= bas ? 1 : 0) : interpolate(kare, [bas, bas + sure], [0, 1], {...kenet, easing});

// Giris ve (varsa) cikis opakligi
export const gorunurluk = (kare: number, bas: number, giris = 12, bitis?: number, cikis = 12) => {
	const g = ilerleme(kare, bas, giris);
	if (bitis === undefined) return g;
	return g * (1 - ilerleme(kare, bitis - cikis, cikis));
};

export type AnahtarKare<T> = {kare: number; deger: T};

// Sayisal dizi anahtar karelerini yumusak gecisle yorumlar (ornegin kamera merkezi ve zum)
export const anahtarKareYorumla = (kare: number, kareler: AnahtarKare<number[]>[], easing = yumusak): number[] => {
	if (kareler.length === 0) return [];
	if (kare <= kareler[0].kare) return kareler[0].deger;
	for (let i = 0; i < kareler.length - 1; i++) {
		const a = kareler[i];
		const b = kareler[i + 1];
		if (kare <= b.kare) {
			const t = interpolate(kare, [a.kare, b.kare], [0, 1], {...kenet, easing});
			return a.deger.map((v, j) => v + (b.deger[j] - v) * t);
		}
	}
	return kareler[kareler.length - 1].deger;
};
