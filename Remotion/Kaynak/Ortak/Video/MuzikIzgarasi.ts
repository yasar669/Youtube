// Ortak muzik izgarasi (Kural 9): Shorts kurgusunu muzigin vurus izgarasina ve gercek davul vurgularina baglar.
// Veri Araclar disindaki analiz betiginden JSON olarak gelir: tempo/faz, sekizlik konumlarda bas ve orta bant onset gucu (0-1),
// 60 fps bas enerjisi ve RMS zarfi. Tum zamanlar video saniyesidir (muzik, videonun 0. saniyesinde `muzikBas`tan baslar).
// Istege bagli alanlar (MuzikVerisi.py --bolum 4): `bolum` izgara inceligi (4 = onaltilik), her konumda dorduncu alan tiz bant
// (hi-hat) gucu, `zarfOrta` melodi/pad kabarmasi. Bu alanlar olmayan eski veriler aynen calisir.

export type MuzikVerisi = {
	muzikBas: number; // sarkinin videoya denk gelen baslangic saniyesi
	vurus: number; // vurus periyodu (sn)
	faz: number; // 0. vurusun sarki zamani (sn)
	sekizlik: ([number, number, number] | [number, number, number, number])[]; // [vurus no (1/bolum adimli), bas, orta, tiz?]
	zarfBas: number[]; // 60 fps, 0-1
	zarfRms: number[]; // 60 fps, 0-1
	bolum?: number; // vurus basina konum (varsayilan 2)
	zarfOrta?: number[]; // 60 fps, 0-1 (300-4000 Hz)
};

export const muzikIzgarasi = (m: MuzikVerisi) => {
	const vurusSn = (n: number) => m.faz + n * m.vurus - m.muzikBas;
	const vurusNo = (t: number) => (t + m.muzikBas - m.faz) / m.vurus;
	const sekizlikSn = m.sekizlik.map(([n]) => vurusSn(n));
	const bolum = m.bolum ?? 2;

	// Son vurgularin sonumlenen toplami: t anindaki "darbe" (0-1+). Esik altindaki vurgular yok sayilir.
	const vurgu = (t: number, bant: 'bas' | 'orta' | 'tiz' = 'bas', sure = 0.22, esik = 0.25) => {
		const j = bant === 'bas' ? 1 : bant === 'orta' ? 2 : 3;
		let toplam = 0;
		// ikili arama yerine kucuk geriye tarama: yalnizca son birkac sekizlik etkiler
		let i = Math.min(sekizlikSn.length - 1, Math.max(0, Math.floor((vurusNo(t) - m.sekizlik[0][0]) * bolum) + 1));
		while (i >= 0 && sekizlikSn[i] > t) i--;
		for (let k = i; k >= 0 && t - sekizlikSn[k] < sure; k--) {
			const g = m.sekizlik[k][j] ?? 0;
			if (g < esik) continue;
			const x = (t - sekizlikSn[k]) / sure;
			toplam += g * (1 - x) * (1 - x);
		}
		return toplam;
	};

	// Vurus nabzi: her vurusta 1'den sonen deger (izgaradan, davul verisinden bagimsiz)
	const nabiz = (t: number, sure = 0.3) => {
		const n = Math.floor(vurusNo(t));
		const x = (t - vurusSn(n)) / sure;
		return x >= 0 && x < 1 ? (1 - x) * (1 - x) : 0;
	};

	const zarf = (t: number, tur: 'bas' | 'rms' | 'orta' = 'bas') => {
		const d = tur === 'bas' ? m.zarfBas : tur === 'orta' ? (m.zarfOrta ?? m.zarfRms) : m.zarfRms;
		const k = t * 60;
		const i = Math.max(0, Math.min(d.length - 2, Math.floor(k)));
		const u = Math.max(0, Math.min(1, k - i));
		return d[i] * (1 - u) + d[i + 1] * u;
	};

	return {vurusSn, vurusNo, vurgu, nabiz, zarf};
};
