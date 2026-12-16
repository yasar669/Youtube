// HabatRiyah Shorts'unun zamanlama ve metin verisi (seslendirmeli surum, 36.7 sn).
// Kaynak kayit: "Habbat Riyah al-Asifa" (هبت رياح العاصفة), YouTube 3DdMYbsrzoY, 2:45 (165.3 sn). Nasheed videoya gomuludur,
// kendi hizinda ve kesintisiz calar (kanal sahibinin karari); video 0. saniyesi sarkinin 2.0. saniyesidir (ruzgar girisi
// kisaltildi). Plan: SesPlani.json (Ses/PlanOlustur.py). Vurus izgarasi 0.4288 sn (139.9 BPM), sarki fazi 0.105 sn.
// Sarkinin sonundaki Kuveyt dizeleri (2:16, 2:23) videoda calmaz; ekranda alinti olarak durur, anlatici okur.
// Sozler: Kuveytli bir yukleyicinin (YouTube 33OwwnwkHbk, "نشيد تحرير الكويت") yayimladigi metinle ve yerel Whisper dokumuyle
// dogrulandi. Ayrinti: Videolar/Shorts/HabatRiyah/Arastirma/
import plan from './SesPlani.json';

export const VURUS = 0.4288;
export const FAZ = 0.105;
export const vurusSn = (n: number) => FAZ + n * VURUS;
export const SARKI_SURESI = 165.3;
export const VIDEO_SONU = plan.sure;
export const BAS_KAYMA = plan.basKayma;
// 1. parcadaki sarki vurusunun video saniyesi
export const vurusV = (n: number) => vurusSn(n) - BAS_KAYMA;

// Video saniyesinden sarki saniyesine (ust paneldeki sure ve ilerleme cubugu icin)
export const MUZIK_PARCALARI = plan.muzik;
export const sarkiZamani = (v: number) => {
	for (let i = 0; i < MUZIK_PARCALARI.length; i++) {
		const p = MUZIK_PARCALARI[i];
		if (v < p.videoBas && i > 0) return MUZIK_PARCALARI[i - 1].sarkiSon; // kopru: onceki parcanin sonunda bekler
		if (v < p.videoSon) return p.sarkiBas + Math.max(0, v - p.videoBas);
	}
	const son = MUZIK_PARCALARI[MUZIK_PARCALARI.length - 1];
	return son.sarkiSon;
};

export type Sahne = {bas: number; bitis: number};
export const SAHNELER = {
	acilis: {bas: 0, bitis: vurusV(22)}, // 7.54
	firtina: {bas: vurusV(22), bitis: vurusV(30)}, // 7.54-10.97
	koalisyon: {bas: vurusV(30), bitis: vurusV(38)}, // 10.97-14.40
	eller: {bas: vurusV(38), bitis: vurusV(54)}, // 14.40-21.26
	kuveyt: {bas: vurusV(54), bitis: vurusV(66)}, // 21.26-26.40
	adres: {bas: vurusV(66), bitis: plan.sure}, // 26.40-36.70
};

// Anlatim cumleleri (kanal sesi) ve video saniyeleri: SesPlani.json'dan
export const ANLATIM: Record<string, {bas: number; son: number; metin: string}> = Object.fromEntries(
	plan.anlatim.map((c) => [c.id, {bas: c.bas, son: c.son, metin: c.metin}]),
);

// Ust panelde o an soylenen dize (sarki saniyesiyle). kelimeler: Arapca kelimelerin okunus sirasiyla yanma anlari (video sn).
export type Dize = {bas: number; ar: string; en: string; kelimeler?: number[]};
const D1 = {ar: 'هبت رياح العاصفة', en: 'The winds of the storm have blown'};
const D2 = {ar: 'على الأيادي الخاطفة', en: 'on the hands that seized'};
const D3 = {ar: 'واقتلعت جذورها مع السيول الجارفة', en: 'and tore out their roots with the sweeping floods'};
export const ACILIS_DIZESI = {...D1, kelimeler: [2.95, 6.45, 7.15].map((x) => x - plan.basKayma)};
export const PANEL_DIZELERI: Dize[] = [
	{bas: 8.0, ...D2},
	{bas: 11.3, ...D1},
	{bas: 14.8, ...D2},
	{bas: 18.25, ...D3},
	{bas: 22.9, ...D3},
];
const ANLATIM_ = Object.fromEntries(plan.anlatim.map((c) => [c.id, c]));

// Sarkinin sonundaki Kuveyt dizeleri (sarki 2:16 ve 2:23): alinti olarak gosterilir; bas = anlaticinin okudugu an (video sn).
export const KUVEYT_DIZELERI = [
	{sarkiSn: 136.13, ar: 'بلادنا تحررت قيودنا تكسرت', en: 'Our land is free.', bas: ANLATIM_.A5_02.bas},
	{sarkiSn: 143.015, ar: 'شمس الكويت أشرقت', en: 'The sun of Kuwait has risen.', bas: ANLATIM_.A5_03.bas},
];
// Kapanista anlatici "Kuwait" dedigi an (son kartin parlamasi)
export const SON_KUVEYT_ANI = ANLATIM_.A7_02.bas + 0.55;
// Acilistaki ruzgar kuyrugu (kum savrulmasi): "هبت" girisine kadar
export const RUZGAR_SONU = ACILIS_DIZESI.kelimeler[0];
