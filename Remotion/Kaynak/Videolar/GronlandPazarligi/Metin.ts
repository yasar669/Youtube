// Gronland Pazarligi Shorts'unun ekran yazilari (Ingilizce, Kural 4). Butun ifadeler
// Videolar/Shorts/GronlandPazarligi/Arastirma/Kaynaklar.md ile dogrulandi (Kural 10, 2026-11-28):
//   - Uc satis savassiz satin almadir: Louisiana 1803 $15 milyon (Fransa), Alaska 1867 $7.2 milyon (Rusya), Danimarka
//     Bati Hint Adalari 1917 $25 milyon altin (Danimarka). 1848 Meksika ve 1898 Filipinler savas antlasmasi, gosterilmez.
//   - 1916 Lansing beyannamesi egemenlik tanimasi degildir: ABD "will not object to the Danish Government extending their
//     political and economic interests to the whole of Greenland" der (FRUS). Ekranda "will not object" alintilanir.
//   - 1946: Byrnes 14 Aralik 1946'da Rasmussen'e satin almayi onerdi; $100 milyon altin rakami ABD'nin ic belgelerindedir
//     (Danimarka'ya soylendigi belgelenmedi): "secret US plan" diye verilir. Rasmussen sok oldu ama hemen reddetmedi;
//     ret 1947'ye baglanir ("Denmark declined"), tirnakli "No." kullanilmaz.
//   - 2019: Frederiksen "absurd discussion"; Gronland hukumeti "open for business, not for sale" (16 Agustos 2019).
//   - 2024: Gronland Basbakani Egede "We are not for sale" (23 Aralik 2024). 22 Eylul 2026 savunma anlasmasi
//     Danimarka Kralliginin egemenligini teyit eder: "sovereignty unchanged".
//   - Kapanis: Louisiana 2.14 milyon km2, Gronland 2.17 milyon km2 (neredeyse ayni buyukluk).
// Gronland bayragi (Erfalasorput) yalnizca 1985 sonrasi sahnelerde; 1946'da Gronland Danimarka bayragiyla dolar.
// Yazilar sade (kanal sahibinin 2026-11-26 istegi): balonlar 1-5 kelime, her sayinin anlami rakamin yaninda.
// 2026-11-29 sadelestirme: kasa fisi, arsiv belgeleri, 1916 kucuk yazisi, 1946 sayaci, 2026 notu, km2 satiri ve 2019 Gronland
// balonu cikarildi (ekranda ~160 kelimeden ~70'e). 1916 beyannamesi, 2019 Gronland alintisi ve 2026 anlasmasi aciklamada kalir.

export type TopTuru = 'abd' | 'fransa' | 'rusya' | 'danimarka' | 'gronland';

export const METIN = {
	kancaUst: 'GREENLAND',
	kanca: ['America has tried', 'to buy this.'],
	kancaEtiket: 'PRICE?',
	kapakUst: 'GREENLAND SINCE 1946',
	kapakDamga: ['NOT FOR', 'SALE'],
	kapakEtiket: '$100,000,000',
	kapakEtiketAlt: 'in gold, secret US plan, 1946',
	yillar: [
		{anahtar: 'y1803', yil: '1803', alt: 'LOUISIANA'},
		{anahtar: 'y1867', yil: '1867', alt: 'ALASKA'},
		{anahtar: 'y1917', yil: '1917', alt: 'DANISH WEST INDIES'},
		{anahtar: 'y1946', yil: '1946', alt: 'GREENLAND'},
		{anahtar: 'y1947', yil: '1947', alt: 'DENMARK DECLINED'},
		{anahtar: 'y2019', yil: '2019', alt: 'GREENLAND'},
		{anahtar: 'y2024', yil: '2024', alt: 'GREENLAND'},
	],
	etiketler: {
		louisiana: {fiyat: '$15,000,000', alt: 'paid to France'},
		alaska: {fiyat: '$7,200,000', alt: 'paid to Russia'},
		vir: {fiyat: '$25,000,000', alt: 'in gold, to Denmark'},
		gronland: {fiyat: '$100,000,000', alt: 'in gold, secret US plan'},
	},
	balonlar: {
		fransa: 'Take it.',
		rusya: 'Fine.',
		danimarka1917: 'Deal.',
		abd1946: 'Can I buy it?',
		abd2019: 'What about now?',
		danimarka2019: 'Absurd.',
		abd2024: 'And now?',
		gronland2024: 'We are not for sale.',
	},
	ayniBoyut: 'Same size as Louisiana.',
	kapanis: 'Very different answer.',
};
