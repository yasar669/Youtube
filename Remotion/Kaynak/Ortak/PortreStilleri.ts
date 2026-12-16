// Stilize portre icin piksel isleme fonksiyonlari (ortak altyapi, Kural 9).
// Girdi: seffaf arka planli portre (Araclar/KonuAyir ciktisi). Tum islemler deterministiktir;
// rastgelelik kullanilmaz, boylece Remotion her render'da ayni sonucu verir.

export type Renk = [number, number, number];

export const hexRenk = (hex: string): Renk => {
	const h = hex.replace('#', '');
	return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

const sinirla = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yumusakAdim = (a: number, b: number, x: number) => {
	const t = sinirla((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};
const parlaklik = (r: number, g: number, b: number) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

// Parlaklik dizisi (0-1)
const parlaklikDizisi = (img: ImageData): Float32Array => {
	const {data} = img;
	const n = img.width * img.height;
	const cikti = new Float32Array(n);
	for (let i = 0; i < n; i++) cikti[i] = parlaklik(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
	return cikti;
};

const alfaDizisi = (img: ImageData): Float32Array => {
	const n = img.width * img.height;
	const cikti = new Float32Array(n);
	for (let i = 0; i < n; i++) cikti[i] = img.data[i * 4 + 3] / 255;
	return cikti;
};

// Ayrilabilir Gauss bulaniklastirma
export const gaussBulanik = (v: Float32Array, W: number, H: number, sigma: number): Float32Array => {
	if (sigma <= 0) return v.slice();
	const r = Math.ceil(sigma * 3);
	const cekirdek = new Float32Array(2 * r + 1);
	let toplam = 0;
	for (let i = -r; i <= r; i++) {
		cekirdek[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma));
		toplam += cekirdek[i + r];
	}
	for (let i = 0; i < cekirdek.length; i++) cekirdek[i] /= toplam;
	const ara = new Float32Array(W * H);
	const cikti = new Float32Array(W * H);
	for (let y = 0; y < H; y++) {
		const satir = y * W;
		for (let x = 0; x < W; x++) {
			let s = 0;
			for (let k = -r; k <= r; k++) s += v[satir + Math.min(W - 1, Math.max(0, x + k))] * cekirdek[k + r];
			ara[satir + x] = s;
		}
	}
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			let s = 0;
			for (let k = -r; k <= r; k++) s += ara[Math.min(H - 1, Math.max(0, y + k)) * W + x] * cekirdek[k + r];
			cikti[y * W + x] = s;
		}
	}
	return cikti;
};

// Kuwahara filtresi: kenarlari koruyarak dokuyu duz boya alanlarina cevirir (toplam alan tablolariyla hizli)
export const kuwahara = (kaynak: ImageData, r: number): ImageData => {
	const {width: W, height: H, data} = kaynak;
	const W1 = W + 1;
	const n = W1 * (H + 1);
	const tR = new Float64Array(n), tG = new Float64Array(n), tB = new Float64Array(n);
	const tL = new Float64Array(n), tL2 = new Float64Array(n), tA = new Float64Array(n);
	for (let y = 0; y < H; y++) {
		let sR = 0, sG = 0, sB = 0, sL = 0, sL2 = 0, sA = 0;
		for (let x = 0; x < W; x++) {
			const i = (y * W + x) * 4;
			const a = data[i + 3] > 127 ? 1 : 0;
			const l = parlaklik(data[i], data[i + 1], data[i + 2]);
			sR += data[i] * a; sG += data[i + 1] * a; sB += data[i + 2] * a;
			sL += l * a; sL2 += l * l * a; sA += a;
			const j = (y + 1) * W1 + (x + 1);
			tR[j] = tR[j - W1] + sR; tG[j] = tG[j - W1] + sG; tB[j] = tB[j - W1] + sB;
			tL[j] = tL[j - W1] + sL; tL2[j] = tL2[j - W1] + sL2; tA[j] = tA[j - W1] + sA;
		}
	}
	const alan = (t: Float64Array, x0: number, y0: number, x1: number, y1: number) =>
		t[y1 * W1 + x1] - t[y0 * W1 + x1] - t[y1 * W1 + x0] + t[y0 * W1 + x0];
	const cikti = new ImageData(W, H);
	const o = cikti.data;
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const i = (y * W + x) * 4;
			o[i + 3] = data[i + 3];
			if (data[i + 3] === 0) continue;
			const xa = Math.max(0, x - r), xb = Math.min(W, x + r + 1);
			const ya = Math.max(0, y - r), yb = Math.min(H, y + r + 1);
			const bolgeler: [number, number, number, number][] = [
				[xa, ya, x + 1, y + 1], [x, ya, xb, y + 1], [xa, y, x + 1, yb], [x, y, xb, yb],
			];
			let enIyi = Infinity;
			for (const [x0, y0, x1, y1] of bolgeler) {
				const c = alan(tA, x0, y0, x1, y1);
				if (c < 1) continue;
				const ort = alan(tL, x0, y0, x1, y1) / c;
				const varyans = alan(tL2, x0, y0, x1, y1) / c - ort * ort;
				if (varyans < enIyi) {
					enIyi = varyans;
					o[i] = alan(tR, x0, y0, x1, y1) / c;
					o[i + 1] = alan(tG, x0, y0, x1, y1) / c;
					o[i + 2] = alan(tB, x0, y0, x1, y1) / c;
				}
			}
			if (enIyi === Infinity) { o[i] = data[i]; o[i + 1] = data[i + 1]; o[i + 2] = data[i + 2]; }
		}
	}
	return cikti;
};

// Gauss farki ile murekkep cizgisi yogunlugu (0 bos, 1 tam murekkep)
const murekkepCizgisi = (l: Float32Array, W: number, H: number, sigma: number, esik: number, yumusaklik: number) => {
	const a = gaussBulanik(l, W, H, sigma);
	const b = gaussBulanik(l, W, H, sigma * 1.6);
	const cikti = new Float32Array(W * H);
	for (let i = 0; i < W * H; i++) cikti[i] = yumusakAdim(esik, esik + yumusaklik, b[i] - a[i]);
	return cikti;
};

export type AltSolma = {bas: number; son: number}; // tuval yuksekligine oran

const solmaCarpani = (y: number, H: number, solma?: AltSolma) =>
	solma ? 1 - yumusakAdim(solma.bas, solma.son, y / H) : 1;

// Siluetin disina kontur: alfa bulaniklastirilip esiklenir
const silueKonturu = (alfa: Float32Array, W: number, H: number, kalinlik: number) => {
	const b = gaussBulanik(alfa, W, H, kalinlik / 2);
	const cikti = new Float32Array(W * H);
	for (let i = 0; i < W * H; i++) cikti[i] = yumusakAdim(0.04, 0.12, b[i]);
	return cikti;
};

export type GravurAyari = {
	tur: 'Gravur';
	murekkep: string;
	kagit: string;
	periyot: number; // cizgi araligi (islem pikseli)
	dalgaGenlik: number;
	dalgaBoyu: number;
	kabartma: number; // cizgilerin parlakliga gore bukulmesi
	kontrast: number;
	gama: number;
	caprazEsik: number; // bu parlakligin altinda ikinci tarama seti eklenir
	enKalin: number; // cizgi kalinliginin ust siniri (0-1); koyu bolgelerde kagit gorunur kalir
	cizgiSigma: number;
	cizgiEsik: number;
	silueKalinlik: number;
	altSolma?: AltSolma;
};

export type DuotoneAyari = {
	tur: 'Duotone';
	golge: string;
	orta: string;
	isik: string;
	kontrast: number;
	gama: number;
	parlaklikKaydir: number;
	silueRengi?: string;
	silueKalinlik: number;
	altSolma?: AltSolma;
};

// Arka isik (rim light): siluetin hemen icindeki bant aydinlatilir; ustte guclu, omuz hizasinda soner
export type KenarIsigi = {
	renk: string;
	kalinlik: number; // bant genisligi (islem pikseli)
	guc: number; // 0-1
	dikeySinir: number; // tuval yuksekligine oran; isik bu cizgiye dogru soner
};

// Rotuslu fotografin (Araclar/PortreRotus ciktisi) dogal renklerle cizimi ve renk derecelendirmesi
export type DogalAyari = {
	tur: 'Dogal';
	pozlama: number; // parlaklik carpani (1 = degisiklik yok)
	kontrast: number; // S egrisi gucu (0 = degisiklik yok)
	doygunluk: number; // 1 = degisiklik yok
	sicaklik: number; // pozitif sicak, negatif soguk (-1..1)
	golgeKaldir: number; // en koyu tonlari acar (0-0.15)
	kenarIsigi?: KenarIsigi;
	altSolma?: AltSolma;
};

export type PortreStili = GravurAyari | DuotoneAyari | DogalAyari;

// Ortak: konturla birlikte siluet disina tasan alfa ve renk
const konturluCikti = (
	boyali: (i: number) => Renk,
	alfa: Float32Array,
	murekkepYogunluk: Float32Array | null,
	silue: Float32Array | null,
	murekkep: Renk,
	W: number,
	H: number,
): ImageData => {
	const cikti = new ImageData(W, H);
	const o = cikti.data;
	for (let i = 0; i < W * H; i++) {
		const a = alfa[i];
		const s = silue ? silue[i] : 0;
		const disAlfa = Math.max(a, s);
		if (disAlfa <= 0) continue;
		let [r, g, b] = a > 0 ? boyali(i) : murekkep;
		// Siluetin disindaki halka: murekkep rengi
		const icOran = a / disAlfa;
		r = r * icOran + murekkep[0] * (1 - icOran);
		g = g * icOran + murekkep[1] * (1 - icOran);
		b = b * icOran + murekkep[2] * (1 - icOran);
		const m = murekkepYogunluk ? murekkepYogunluk[i] * a : 0;
		o[i * 4] = r * (1 - m) + murekkep[0] * m;
		o[i * 4 + 1] = g * (1 - m) + murekkep[1] * m;
		o[i * 4 + 2] = b * (1 - m) + murekkep[2] * m;
		o[i * 4 + 3] = disAlfa * 255;
	}
	return cikti;
};

export const gravur = (kaynak: ImageData, ayar: GravurAyari): ImageData => {
	const {width: W, height: H} = kaynak;
	const ham = parlaklikDizisi(kuwahara(kaynak, 2));
	const l = gaussBulanik(ham, W, H, 1.2);
	const genis = gaussBulanik(ham, W, H, ayar.periyot * 2.5);
	const cizgi = murekkepCizgisi(ham, W, H, ayar.cizgiSigma, ayar.cizgiEsik, 0.03);
	const alfa = alfaDizisi(kaynak);
	const silue = ayar.silueKalinlik > 0 ? silueKonturu(alfa, W, H, ayar.silueKalinlik) : null;
	const m = hexRenk(ayar.murekkep);
	const k = hexRenk(ayar.kagit);
	const P = ayar.periyot;
	const pikselGenislik = 2 / P;
	const aci = Math.PI / 3;
	const ca = Math.cos(aci), sa = Math.sin(aci);
	const taramaYogunluk = new Float32Array(W * H);
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const i = y * W + x;
			if (alfa[i] <= 0) continue;
			const t = Math.pow(sinirla((l[i] - 0.5) * ayar.kontrast + 0.5), ayar.gama);
			const solma = solmaCarpani(y, H, ayar.altSolma);
			const kalinlik = Math.min(ayar.enKalin, 1 - t) * solma;
			const faz = (y + ayar.dalgaGenlik * Math.sin((2 * Math.PI * x) / ayar.dalgaBoyu) + ayar.kabartma * genis[i] * P) / P;
			const f = faz - Math.floor(faz);
			const d = Math.min(f, 1 - f) * 2;
			let yog = 1 - yumusakAdim(kalinlik - pikselGenislik, kalinlik + pikselGenislik, d);
			if (t < ayar.caprazEsik) {
				const k2 = ((ayar.caprazEsik - t) / ayar.caprazEsik) * 0.8 * solma;
				const faz2 = (x * ca + y * sa) / (P * 1.15);
				const f2 = faz2 - Math.floor(faz2);
				const d2 = Math.min(f2, 1 - f2) * 2;
				yog = Math.max(yog, 1 - yumusakAdim(k2 - pikselGenislik, k2 + pikselGenislik, d2));
			}
			taramaYogunluk[i] = Math.max(yog, cizgi[i] * solma);
		}
	}
	return konturluCikti(() => k, alfa, taramaYogunluk, silue, m, W, H);
};

export const duotone = (kaynak: ImageData, ayar: DuotoneAyari): ImageData => {
	const {width: W, height: H} = kaynak;
	const l = gaussBulanik(parlaklikDizisi(kaynak), W, H, 0.8);
	const alfa = alfaDizisi(kaynak);
	const silue = ayar.silueKalinlik > 0 ? silueKonturu(alfa, W, H, ayar.silueKalinlik) : null;
	if (ayar.altSolma) {
		for (let y = 0; y < H; y++) {
			const c = solmaCarpani(y, H, ayar.altSolma);
			for (let x = 0; x < W; x++) {
				alfa[y * W + x] *= c;
				if (silue) silue[y * W + x] *= c;
			}
		}
	}
	const g = hexRenk(ayar.golge), o = hexRenk(ayar.orta), s = hexRenk(ayar.isik);
	return konturluCikti(
		(i) => {
			const t = Math.pow(sinirla((l[i] - 0.5 + ayar.parlaklikKaydir) * ayar.kontrast + 0.5), ayar.gama);
			const [a, b, u] = t < 0.5 ? [g, o, t * 2] : [o, s, (t - 0.5) * 2];
			return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
		},
		alfa, null, silue, hexRenk(ayar.silueRengi ?? ayar.golge), W, H,
	);
};

export const dogal = (kaynak: ImageData, ayar: DogalAyari): ImageData => {
	const {width: W, height: H} = kaynak;
	const v = kaynak.data;
	const alfa = alfaDizisi(kaynak);
	if (ayar.altSolma) {
		for (let y = 0; y < H; y++) {
			const c = solmaCarpani(y, H, ayar.altSolma);
			for (let x = 0; x < W; x++) alfa[y * W + x] *= c;
		}
	}
	let kenar: Float32Array | null = null;
	if (ayar.kenarIsigi) {
		const k = ayar.kenarIsigi;
		const b = gaussBulanik(alfa, W, H, k.kalinlik);
		kenar = new Float32Array(W * H);
		for (let y = 0; y < H; y++) {
			const dikey = 1 - yumusakAdim(k.dikeySinir - 0.15, k.dikeySinir, y / H);
			if (dikey <= 0) continue;
			for (let x = 0; x < W; x++) {
				const i = y * W + x;
				kenar[i] = alfa[i] * sinirla((1 - b[i]) * 2.4) * dikey * k.guc;
			}
		}
	}
	const isik = hexRenk(ayar.kenarIsigi?.renk ?? '#FFFFFF');
	const kr = 1 + 0.07 * ayar.sicaklik, kg = 1 + 0.015 * ayar.sicaklik, kb = 1 - 0.09 * ayar.sicaklik;
	const egri = (x: number) => {
		const p = ayar.golgeKaldir + sinirla(x * ayar.pozlama) * (1 - ayar.golgeKaldir);
		return p + ayar.kontrast * (p * p * (3 - 2 * p) - p);
	};
	const cikti = new ImageData(W, H);
	const o = cikti.data;
	for (let i = 0; i < W * H; i++) {
		const a = alfa[i];
		if (a <= 0) continue;
		let r = egri((v[i * 4] / 255) * kr);
		let g = egri((v[i * 4 + 1] / 255) * kg);
		let b = egri((v[i * 4 + 2] / 255) * kb);
		const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
		r = l + (r - l) * ayar.doygunluk;
		g = l + (g - l) * ayar.doygunluk;
		b = l + (b - l) * ayar.doygunluk;
		if (kenar && kenar[i] > 0) {
			const e = kenar[i];
			r = 1 - (1 - sinirla(r)) * (1 - (e * isik[0]) / 255);
			g = 1 - (1 - sinirla(g)) * (1 - (e * isik[1]) / 255);
			b = 1 - (1 - sinirla(b)) * (1 - (e * isik[2]) / 255);
		}
		o[i * 4] = sinirla(r) * 255;
		o[i * 4 + 1] = sinirla(g) * 255;
		o[i * 4 + 2] = sinirla(b) * 255;
		o[i * 4 + 3] = a * 255;
	}
	return cikti;
};

export const stilUygula = (kaynak: ImageData, stil: PortreStili): ImageData => {
	switch (stil.tur) {
		case 'Gravur':
			return gravur(kaynak, stil);
		case 'Duotone':
			return duotone(kaynak, stil);
		case 'Dogal':
			return dogal(kaynak, stil);
	}
};
