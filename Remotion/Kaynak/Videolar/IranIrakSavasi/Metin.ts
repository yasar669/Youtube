// Iran-Irak Savasi Shorts'unun ekran yazilari (Ingilizce, Kural 4). Olgular Videolar/Shorts/IranIrakSavasi/Arastirma/Kaynaklar.md
// ile dogrulandi (Kural 10, 2026-11-29). Yazilar sade (Kural 12 ve kanal sahibinin istegi): balonlar 1-5 kelime, yil kartlari tek satir.
// Dogrulama kararlari: savasin tek nedeni nehir degildi, kanca "for this river" demez, "tore up this border" der (17 Eylul 1980,
// Saddam anlasmayi televizyonda yirtti); 1988 ateskesinde Irak bazi Iran topraklarini 1990'a kadar tuttu, kart yalnizca "ceasefire";
// 14 Agustos 1990 mektubu 1975 anlasmasini kabul eder ("Iraq accepts the 1975 line"); koalisyon sayisi verilmez (Dis. Bak. 34);
// kayip sayisi ekranda yok (tahminler 370 bin - 1.25 milyon, aciklamada "estimates vary widely").

export type TopTuru = 'irak' | 'iran' | 'kuveyt' | 'abd';

export const METIN = {
	baslik: 'Iraq Tore Up a Border Deal, Then Accepted It Again',
	kanca: ['Iraq tore up this border,', 'then fought 8 years.'],
	nehir: 'SHATT AL-ARAB',
	kapakUst: 'IRAN-IRAQ WAR, 1980-1988',
	kapakBuyuk: ['8 YEARS.', 'SAME LINE.'],
	yillar: [
		{anahtar: 'y1975', yil: '1975', alt: 'border: middle of the river'},
		{anahtar: 'y1980', yil: '1980', alt: 'Iraq tears up the deal'},
		{anahtar: 'savas', yil: '', alt: 'eight years of war'},
		{anahtar: 'y1988', yil: '1988', alt: 'ceasefire'},
		{anahtar: 'y1990', yil: '1990', alt: 'Iraq invades Kuwait'},
		{anahtar: 'mektup', yil: 'AUG 1990', alt: 'Iraq accepts the 1975 line'},
		{anahtar: 'y1991', yil: '1991', alt: 'US-led coalition'},
	],
	balonlar: {
		irak1975: 'Deal.',
		iran1975: 'Deal.',
		irak1980: 'All mine.',
		irakMektup: 'Keep your half.',
		iranTepki: 'So... back to 1975?',
		kuveyt1991: "I'm back.",
	},
	kapanis: ['8 years.', 'Same line.'],
};
