// Yuz noktalarindan (Araclar/YuzIzle, Vision sirasi) cizgi karakter detaylarini otomatik turetir (ortak altyapi, Kural 9).
// Tum olculer yuz ve agiz genisligine oranlidir; fotograf cozunurlugunden bagimsizdir.
import {Nokta} from './Egri';

export type TumYuzNoktalari = {
	yuzHatti: Nokta[];
	disDudak: Nokta[]; // 0-7 ust kenar (7 sag kose), 8-12 alt kenar, 13 sol kose
	icDudak: Nokta[]; // 0 sol, 1 orta, 2 sag (ust); 3-5 alt
	burun: Nokta[]; // 0 tepe, 1 sol yan, 2 sol kanat, 3 sol alt, 4 orta alt, 5 sag alt, 6 sag kanat, 7 sag yan
	burunSirti: Nokta[];
};

const ara = (a: Nokta, b: Nokta, t: number): Nokta => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const kay = (a: Nokta, dx: number, dy: number): Nokta => [a[0] + dx, a[1] + dy];

export const yuzDetaylari = (n: TumYuzNoktalari, golgeTarafi: 'sol' | 'sag') => {
	const xs = n.yuzHatti.map((p) => p[0]);
	const minX = Math.min(...xs);
	const maxX = Math.max(...xs);
	const W = maxX - minX;
	const cene = n.yuzHatti.reduce((a, p) => (p[1] > a[1] ? p : a));
	const b = n.burun;
	const bw = b[6][0] - b[2][0];
	const c = n.burunSirti;
	const d = n.disDudak;
	const solKose = d.reduce((a, p) => (p[0] < a[0] ? p : a));
	const sagKose = d.reduce((a, p) => (p[0] > a[0] ? p : a));
	const w = sagKose[0] - solKose[0];
	const ic = n.icDudak;
	const altNokta = d.reduce((a, p) => (p[1] > a[1] ? p : a));
	const ust = [d[13], ...d.slice(0, 8)];

	// Yuz golgesi: secilen kenar boyunca ice dogru hilal
	const kenar = golgeTarafi === 'sag' ? n.yuzHatti.slice(0, 7) : n.yuzHatti.slice(10).reverse();
	const yon = golgeTarafi === 'sag' ? 1 : -1;
	const yuzGolge: Nokta[] = [
		...kenar.map((p) => kay(p, yon * 0.04 * W, 0)),
		...kenar.slice().reverse().map((p, i, dizi) => kay(p, -yon * 0.055 * W * Math.sin((Math.PI * (i + 1)) / (dizi.length + 1)), 0)),
	];

	return {
		burunSirti: [] as Nokta[],
		burunCizgileri: [
			[
				kay(ara(c[1], c[2], 0.4), -0.18 * bw, 0), kay(ara(c[2], c[3], 0.55), -0.27 * bw, 0),
				kay(b[2], 0.06 * bw, -0.06 * bw), ara(b[2], b[3], 0.7), b[4],
			],
			[ara(b[5], b[6], 0.35), kay(b[6], -0.04 * bw, 0), ara(b[6], b[7], 0.3)],
		] as Nokta[][],
		agizCizgisi: [solKose, ara(solKose, ic[0], 0.55), ic[0], ic[1], ic[2], ara(ic[2], sagKose, 0.45), sagKose] as Nokta[],
		agizKoseleri: [
			sagKose[1] <= solKose[1]
				? [kay(sagKose, 0.03 * w, -0.035 * w), kay(sagKose, 0.012 * w, 0.005 * w), kay(sagKose, 0.02 * w, 0.045 * w)]
				: [kay(solKose, -0.03 * w, -0.035 * w), kay(solKose, -0.012 * w, 0.005 * w), kay(solKose, -0.02 * w, 0.045 * w)],
		] as Nokta[][],
		altDudakGolge: [kay(altNokta, -0.12 * w, 0.06 * w), kay(altNokta, 0, 0.075 * w), kay(altNokta, 0.1 * w, 0.05 * w)] as Nokta[],
		biyik: [
			kay(ust[0], 0.05 * w, -0.03 * w),
			...ust.slice(1, -1).map((p) => kay(p, 0, -0.13 * w)),
			kay(ust[ust.length - 1], -0.05 * w, -0.03 * w),
			...ust.slice(1, -1).reverse().map((p) => kay(p, 0, -0.03 * w)),
		] as Nokta[],
		sakal: [
			[minX - 0.08 * W, solKose[1] - 0.16 * W], [minX + 0.06 * W, solKose[1] - 0.095 * W],
			kay(solKose, -0.13 * W, -0.02 * W), kay(solKose, 0, 0.015 * W), kay(ic[1], 0, 0.01 * W),
			kay(sagKose, 0, 0.015 * W), kay(sagKose, 0.13 * W, -0.02 * W),
			[maxX - 0.06 * W, sagKose[1] - 0.095 * W], [maxX + 0.08 * W, sagKose[1] - 0.16 * W],
			[maxX + 0.08 * W, cene[1] + 0.2 * W], [minX - 0.08 * W, cene[1] + 0.2 * W],
		] as Nokta[],
		sakalYogun: [
			kay(altNokta, -0.13 * W, 0), kay(altNokta, -0.01 * W, 0.025 * W), kay(altNokta, 0.12 * W, -0.015 * W),
			ara(kay(altNokta, 0.14 * W, 0), cene, 0.3), ara(kay(altNokta, 0.08 * W, 0), cene, 0.75), cene,
			ara(kay(altNokta, -0.08 * W, 0), cene, 0.75), ara(kay(altNokta, -0.15 * W, 0), cene, 0.3),
		] as Nokta[],
		yuzGolge,
		boyunGolge: [
			kay(n.yuzHatti[3], 0.12 * W, 0),
			...n.yuzHatti.slice(3, 14),
			kay(n.yuzHatti[13], -0.12 * W, 0),
			kay(n.yuzHatti[13], -0.12 * W, 0.12 * W),
			...n.yuzHatti.slice(3, 14).reverse().map((p) => kay(p, 0, 0.09 * W)),
			kay(n.yuzHatti[3], 0.12 * W, 0.12 * W),
		] as Nokta[],
	};
};

// Keskin yuz hatti: cene ucu kisa duz kenar, cene hatti duz V, belirgin cene kosesi, hafif cikik elmacik ve
// ice cekik yanak. Girdi Vision yuz hatti (17 nokta: 0 sag sakak ... 8 cene ... 16 sol sakak); yon goz hattidir.
export type KeskinlikAyari = {ceneGenislik: number; yanakCukur: number; elmacik: number};
export const keskinYuzHatti = (h: Nokta[], yon: Nokta, a: KeskinlikAyari): Nokta[] => {
	const xs = h.map((q) => q[0]);
	const W = Math.max(...xs) - Math.min(...xs);
	const xc = (Math.max(...xs) + Math.min(...xs)) / 2;
	const ice = (q: Nokta, m: number): Nokta => [q[0] + Math.sign(xc - q[0]) * m * W, q[1]];
	const uz = Math.hypot(yon[0], yon[1]) || 1;
	const ux = yon[0] / uz, uy = yon[1] / uz;
	const cg = (a.ceneGenislik * W) / 2;
	const ceneSag: Nokta = [h[8][0] + ux * cg, h[8][1] + uy * cg];
	const ceneSol: Nokta = [h[8][0] - ux * cg, h[8][1] - uy * cg];
	const sagKose = h[5];
	const solKose = h[11];
	return [
		h[0], h[1], ice(h[2], -a.elmacik), h[3], ice(h[4], a.yanakCukur),
		ara(sagKose, h[4], 0.12), sagKose, ara(sagKose, ceneSag, 0.12), ara(sagKose, ceneSag, 0.5), ara(sagKose, ceneSag, 0.88), ceneSag,
		ceneSol, ara(solKose, ceneSol, 0.88), ara(solKose, ceneSol, 0.5), ara(solKose, ceneSol, 0.12), solKose, ara(solKose, h[12], 0.12),
		ice(h[12], a.yanakCukur), h[13], ice(h[14], -a.elmacik), h[15], h[16],
	];
};
