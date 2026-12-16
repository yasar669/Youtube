// Golden Brown Shorts'u: muzik izgarasi ve harita verisi.
// Izgara Videolar/Shorts/GoldenBrown/Arastirma/MuzikAnalizi.md'den gelir: k. sekizlik = 0.110 + k * 0.16006 sn.
// Shorts'ta ses 0:00'dan baslar; video saniyesi = sarki saniyesi.

export const SEKIZLIK = 0.16006;
export const IZGARA_BAS = 0.11;
export const sekizlikSn = (k: number) => IZGARA_BAS + k * SEKIZLIK;

// Giris: 26 sekizlikli klavsen donguleri (3/4 + 3/4 + 3/4 + 4/4)
export const DONGU = [0, 26, 52, 78].map(sekizlikSn);
// Dongu icindeki olcu baslari (sekizlik): 0, 6, 12, 18 (son olcu 8 sekizlik)
export const donguOlculeri = (d: number) => [0, 6, 12, 18].map((o) => sekizlikSn(d * 26 + o));

// Grup ritmi ve kita: duzenli 3/4, olcu = 6 sekizlik, soz satiri = 24 sekizlik
export const RITIM = sekizlikSn(104);
export const SATIR = [128, 152, 176, 200].map(sekizlikSn);
export const KITA_SONU = sekizlikSn(224); // ilk kitanin dort satiri biter, 4 olculuk ara baslar
export const VIDEO_SONU = sekizlikSn(248); // kitanin ikinci yarisi baslamadan video kararir
export const olcuSn = (n: number) => sekizlikSn(104 + n * 6); // 104. sekizlikten itibaren n. olcu

// Tum olcu baslari (giris donguleri + kita), vurgu animasyonlari icin
export const OLCU_BASLARI = [...[0, 1, 2, 3].flatMap(donguOlculeri), ...Array.from({length: 25}, (_, n) => olcuSn(n))];

// Kaynakli veri (Videolar/Shorts/GoldenBrown/Arastirma/Kaynaklar.md)
// HM Customs and Excise eroin el koymalari, kg (HL Deb 3 Kasim 1983, cc680-1WA)
export const EL_KOYMA = [
	{yil: 1979, kg: 40.338},
	{yil: 1980, kg: 38.124},
	{yil: 1981, kg: 87.16},
	{yil: 1982, kg: 183.244},
];
// 1981'de el konan eroinin kaynak ulkeye gore payi (HC Deb 26 Subat 1982, Alf Dubs; araliklar tahmindir)
export const KAYNAK_PAYI = [
	{ulke: 'Pakistan', pay: '55–60%', agirlik: 0.575, nokta: [69.5, 30.5]},
	{ulke: 'Turkey', pay: '25–30%', agirlik: 0.275, nokta: [35.0, 39.0]},
	{ulke: 'Lebanon', pay: '~8%', agirlik: 0.08, nokta: [35.85, 33.9]},
	{ulke: 'Golden Triangle', pay: '7%', agirlik: 0.07, nokta: [100.3, 18.5]}, // kaynakta "Thailand or the golden triangle"
];

// Yerler (boylam, enlem)
export const YER = {
	londra: [-0.13, 51.51],
	kabil: [69.17, 34.53],
	tahran: [51.39, 35.69],
	karaci: [67.01, 24.86],
	peshawar: [71.58, 34.01],
	istanbul: [28.98, 41.01],
	bangkok: [100.5, 13.75],
	altinUcgen: [100.08, 20.35], // Mekong ile Ruak nehirlerinin bulustugu uc sinir noktasi
	altinHilal: [66.0, 32.0],
} as const;
