// Ortak anlatim zamanlamasi yardimcilari (Kural 9): Araclar/Seslendir.py'nin Zamanlama.json ciktisindan sahne ve cumle
// zamanlarini okur. Tum gorsel olaylar cumlelere baglanir: T('S15', 1, 0.4) = S15'in ikinci cumlesinin basindan 0.4 sn sonra.
// Kore videosundaki ayni yardimcilarin ortak surumudur; yeni videolar bunu kullanir.
export type ZCumle = {metin: string; bas: number; son: number};
export type ZSahne = {id: string; bas: number; son: number; cumleler: ZCumle[]};
export type ZamanlamaVerisi = {toplam: number; sahneler: ZSahne[]};

export const zamanlamaKur = (veri: unknown) => {
	const Z = veri as ZamanlamaVerisi;
	const sahne = (id: string) => {
		const s = Z.sahneler.find((x) => x.id === id);
		if (!s) throw new Error(`Sahne yok: ${id}`);
		return s;
	};
	// cumle baslangici (cumle < 0 ise sahnenin sonu)
	const T = (id: string, cumle = 0, ofset = 0) => {
		const s = sahne(id);
		if (cumle < 0) return s.son + ofset;
		if (s.cumleler.length === 0) return s.bas + ofset;
		return s.cumleler[Math.min(cumle, s.cumleler.length - 1)].bas + ofset;
	};
	// cumle bitisi
	const TS = (id: string, cumle: number, ofset = 0) => {
		const s = sahne(id);
		if (s.cumleler.length === 0) return s.son + ofset;
		return s.cumleler[Math.min(cumle, s.cumleler.length - 1)].son + ofset;
	};
	// cumle icinde bir kelimenin yaklasik ani (cumle suresi kelime sayisina gore dogrusal bolunur)
	const TK = (id: string, cumle: number, kelime: string, ofset = 0) => {
		const c = sahne(id).cumleler[cumle];
		const kelimeler = c.metin.split(/\s+/);
		const i = kelimeler.findIndex((k) => k.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(kelime.toLowerCase()));
		if (i < 0) throw new Error(`Kelime yok: ${id}.${cumle} ${kelime}`);
		return c.bas + ((c.son - c.bas) * i) / kelimeler.length + ofset;
	};
	const SB = (id: string, ofset = 0) => sahne(id).bas + ofset;
	const SS = (id: string, ofset = 0) => sahne(id).son + ofset;
	return {sahne, T, TS, TK, SB, SS, toplam: Z.toplam};
};

export const k01 = (v: number) => Math.max(0, Math.min(1, v));
