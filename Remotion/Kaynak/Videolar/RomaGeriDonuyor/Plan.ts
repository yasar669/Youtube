// Roma Geri Donuyor Shorts'unun zaman plani (ucuncu kurgu, 2026-11-30: komedi). Kurgu Vandalism "bleach (Slowed + Reverb)"
// parcasina oturur (YouTube Shorts ses kutuphanesinde; kanal sahibinin verdigi ornek Shorts youtu.be/vQ_LzthH0yY bu yavas surumu
// melodinin girisinden calar). Kural 7: sarki videoya gomulmez; yuklemede uygulamadan eklenir ve 0:05.2'den baslatilir.
// Olcum: Videolar/Shorts/RomaGeriDonuyor/Arastirma/MuzikAnalizi.md. 92.00 BPM (vurus 0.652174 sn); 0. vurus videonun 0.0174. saniyesi.
// Muzigin "gelisi": melodi her 4 vurusta bir kabarir. Ceyrek vurus olcumunde kabarmalar k3-4 (hafif), k7, k11, k15, k19-20 (hafif),
// k23 ve k27'de (en guclusu); her kabarmanin onunde tek vurusta trampet + melodi notasi var (guclu vurus, 1.3 sn arayla).
// Acilis (k0-k4): ilk kareden harita (kanal verisi: harita + top acilislari foto acilislarindan ~5 kat fazla izlendi).
// Kural: her kabarmada Roma bir ulke alir ve her ulkenin bilinen bir countryball sakasi vardir:
//   k4  ITALYA   "GRANDPA?!" (Italya, Roma'yi dedesi sanir), k5'te Roma kirmizisi
//   k7  FRANSA   Roma daha inmeden beyaz bayrak (k6.5), k7.5'te Belcika da gecer
//   k11 ISPANYA  uyuyor (Zzz), alinirken de uyanmaz; k12 Portekiz de gecer ("?")
//   k15 BRITANYA cay icerken Roma iner, cay ucar: "OI!" (yalniz Ingiltere + Galler; Iskocya disarida)
//   k19 ISVICRE  "NEUTRAL" tabelasi; Roma inince tabela kirilir
//   k20-k27 ALMANYA: ordu toplanir, k23 Roma atilir, k23-k26 kirmizi her vurusta Almanya'ya yayilip geri itilir,
//   k27 (en guclu kabarma) "NEIN." Roma geri ucar, k28 Alpler'e bas asagi duser, "...not again."

export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const VURUS = 60 / 92;
export const SARKI_BASLANGICI = 5.2; // yuklemede kutuphane sarkisinin baslatilacagi saniye
export const FAZ = 5.2174 - SARKI_BASLANGICI; // 0. vurusun video saniyesi
export const b = (k: number) => FAZ + k * VURUS;
export const SURE = 19.5;

export const T = {
	// kanca (dorduncu kurgu, 2026-11-30 gece: kanal sahibi "ilk acildiginda harita videosu oldugu bariz belli olsun" dedi;
	// Kolezyum fotograflari kaldirildi). Ilk kareden itibaren bugunku bayraklarla dolu Bati Avrupa haritasi; Roma topu
	// Italya'nin icinden, Roma sehrinin uzerindeki altin catlaktan yukselir.
	kanca: 0,
	cikis: b(1), // top haritadan tamamen cikar: flas, sok dalgasi ulkelere carpar (snare)
	yaklas: b(2), // kamera Italya'ya vurusla yaklasir, Roma gozlerini kisar
	zipla: b(3), // Roma havaya ziplar (snare)
	drop: b(4), // Roma Italya'ya iner, kamera Italya'ya dalar
	// ITALYA
	italyaBalon: b(4.25),
	italyaAl: b(5),
	// FRANSA
	fransaZipla: b(6),
	fransaBayrak: b(6.5), // Roma havadayken beyaz bayrak cikar
	fransaInis: b(7), // 2. kabarma
	belcika: b(7.5),
	// ISPANYA + PORTEKIZ
	ispanyaZipla: b(10),
	ispanyaInis: b(11), // 3. kabarma
	portekiz: b(12),
	// BRITANYA
	britanyaZipla: b(13),
	britanyaInis: b(15), // 4. kabarma
	// ISVICRE
	isvicreZipla: b(17),
	isvicreInis: b(19), // 5. kabarma (hafif)
	// ALMANYA
	almanya: b(20), // kamera Almanya'ya acilir, ordu toplanir
	comel: b(22.25), // Roma comelir
	atilis: b(23), // 6. kabarma: Roma Almanya'ya iner, kirmizi yayilir
	geri1: b(24),
	itis2: b(25),
	geri2: b(26),
	nein: b(27), // en guclu kabarma
	dusus: b(28),
	sonBalon: b(28.25),
	bitis: SURE,
};

// Roma'nin aldigi ulkeler (kapak ve harita dolgusu): inis zamani ve dolgunun acildigi nokta
export type FetihKaydi = {id: string; t: number; ad: string};
export const FETIHLER: FetihKaydi[] = [
	{id: 'italya', t: T.italyaAl, ad: 'ITALY'},
	{id: 'fransa', t: T.fransaInis, ad: 'FRANCE'},
	{id: 'belcika', t: T.belcika, ad: 'BELGIUM'},
	{id: 'ispanya', t: T.ispanyaInis, ad: 'SPAIN'},
	{id: 'portekiz', t: T.portekiz, ad: 'PORTUGAL'},
	{id: 'britanya', t: T.britanyaInis, ad: 'BRITAIN'},
	{id: 'isvicre', t: T.isvicreInis, ad: 'SWITZERLAND'},
];
