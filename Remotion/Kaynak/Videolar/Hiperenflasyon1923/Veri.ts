// Berlin'de 1 kg cavdar ekmeginin fiyati, 1914-1945: kartlar, fotograflar ve muzik izgarasi.
// Fiyatlar: Statistisches Reichsamt (1925) s. 34-35 ve Statistisches Jahrbuch fur das Deutsche Reich (Arastirma/Bulgular1924_1945.md).
// Notlarin kaynaklari ayni dosyanin "Onerilen Ingilizce ekran notlari" tablosunda; fotograf lisanslari Arastirma/GorselKaynaklar1914_1945.md.
//
// Muzik: Rebzyyx, "all i want is you". Shorts'ta ses 1:25'ten (85.0 sn) baslatilir.
// Izgara 145.88 BPM; soz satirlari ve olcu baslari n%8==6'da (206, 214, ...). Bolumler (sarki vurus no):
//   206-234   kopru: bas yok, davul yukselir ("I remember ...")      -> 1914-1922, 4 vurusta bir kesim, sonda hizlanir
//   235       dusus: 808 geri gelir (97.01 sn)                          -> 1923 baslar
//   238-298   nakarat ("All I want is you now ...")                    -> 1923 haftalik fiyatlar; once 4, sonra 2 vurusta bir kesim
//   299-300.5 dolgu: dort sekizlik 808 vurusu, 301-302 bas yok          -> 233 milyar ve donma
//   302.5     cikis vurusu (124.77 sn)                                  -> Rentenmark, 12 sifir sekizliklerle duser
//   312-345   sozsuz cikis, enerji giderek azalir; vurgu n%4==0          -> 1924-1945, 4 vurusta bir kesim
import muzikJson from './Muzik.json';
import fotolarJson from './Fotolar.json';
import {MuzikVerisi, muzikIzgarasi} from '../../Ortak/Video/MuzikIzgarasi';

export const MUZIK = muzikJson as unknown as MuzikVerisi;
export const IZGARA = muzikIzgarasi(MUZIK);

export const DUSUS = 235;
export const DONMA = 301;
export const REFORM = 302.5;
export const SIFIR_ILK = 303; // ilk sifir duser; sonra her sekizlikte bir
export const CIKIS_ILK = 312;
export const SON = 346; // kararma biter

export type Birim = 'MARK' | 'RENTENMARK' | 'REICHSMARK';

export type Kart = {
	vurus: number; // kesim (sarki vurus no)
	gun?: number;
	ay?: string;
	yil: number;
	fiyat: number;
	birim: Birim;
	not?: string; // yeni not; yoksa ayni bolumdeki onceki not ekranda kalir
	foto: string; // FOTOLAR anahtari veya 'Kupon' (cizilmis ekmek kuponu)
	tayin?: {birim: string; baslik: string}; // 1945: fiyat yerine gunluk ekmek tayini (gram)
};

export type Foto = {dosya: string; g: number; y: number; odak?: [number, number]};

// Arsiv fotograflari: Araclar/FotoHazirla.py ile kirpilip kucultulur (Veri/FotoTanim.json)
export const FOTOLAR = fotolarJson as unknown as Record<string, Foto>;
export const RENKLI_FOTOLAR = new Set(['BinRentenmark1923', 'YuzReichsmark1924']); // banknotlar kismen renkli

const M = 'MARK' as const;
const RM = 'REICHSMARK' as const;

export const KARTLAR: Kart[] = [
	// Kopru: 1914-1922, aylik ortalama (Aralik) [1] s. 34
	{vurus: 206, ay: 'JULY', yil: 1914, fiyat: 0.28, birim: M, not: 'On the eve of the First World War', foto: 'SavasIlani1914'},
	{vurus: 210, ay: 'DECEMBER', yil: 1915, fiyat: 0.4, birim: M, foto: 'BankaHucumu1914'},
	{vurus: 214, ay: 'DECEMBER', yil: 1916, fiyat: 0.34, birim: M, not: 'Winter 1916-17: turnips replace potatoes', foto: 'GulasAsevi1916'},
	{vurus: 218, ay: 'DECEMBER', yil: 1917, fiyat: 0.45, birim: M, foto: 'YiyecekKuyrugu1917'},
	{vurus: 222, ay: 'DECEMBER', yil: 1918, fiyat: 0.53, birim: M, not: 'Nov 11, 1918: the armistice is signed', foto: 'ReichstagKalabalik1918'},
	{vurus: 226, ay: 'DECEMBER', yil: 1919, fiyat: 0.8, birim: M, foto: 'KonseyAraci1918'},
	{vurus: 230, ay: 'DECEMBER', yil: 1920, fiyat: 2.37, birim: M, foto: 'KonigsplatzMitingi1920'},
	{vurus: 232, ay: 'DECEMBER', yil: 1921, fiyat: 3.9, birim: M, foto: 'CocukSefaleti1920'},
	{vurus: 234, ay: 'DECEMBER', yil: 1922, fiyat: 163.15, birim: M, not: 'Hyperinflation has already begun', foto: 'BanknotYigini1923'},
	// Nakarat: 1923 haftalik tespit gunleri [1] s. 35
	{vurus: 235, gun: 17, ay: 'JANUARY', yil: 1923, fiyat: 300, birim: M, not: 'French and Belgian troops occupy the Ruhr', foto: 'EssenSuvari1923'},
	{vurus: 242, gun: 21, ay: 'FEBRUARY', yil: 1923, fiyat: 421.06, birim: M, foto: 'EssenKrupp1923'},
	{vurus: 246, gun: 4, ay: 'APRIL', yil: 1923, fiyat: 474, birim: M, foto: 'EssenSuvariYakin1923'},
	{vurus: 250, gun: 23, ay: 'MAY', yil: 1923, fiyat: 500, birim: M, foto: 'KapaliDukkanlar1923'},
	{vurus: 254, gun: 6, ay: 'JUNE', yil: 1923, fiyat: 1316, birim: M, not: 'Printed money pays for the Ruhr strike', foto: 'BanknotYigini1923'},
	{vurus: 258, gun: 27, ay: 'JUNE', yil: 1923, fiyat: 1632, birim: M, foto: 'BanknotYakin1923'},
	{vurus: 262, gun: 11, ay: 'JULY', yil: 1923, fiyat: 2211, birim: M, foto: 'KapaliDukkanlar1923'},
	{vurus: 266, gun: 23, ay: 'JULY', yil: 1923, fiyat: 5789, birim: M, foto: 'BanknotYigini1923'},
	{vurus: 270, gun: 6, ay: 'AUGUST', yil: 1923, fiyat: 8421, birim: M, not: '144 printing firms print banknotes', foto: 'FirinciArabasi1923'},
	{vurus: 272, gun: 13, ay: 'AUGUST', yil: 1923, fiyat: 32632, birim: M, foto: 'BanknotYakin1923'},
	{vurus: 274, gun: 20, ay: 'AUGUST', yil: 1923, fiyat: 61053, birim: M, foto: 'FirinciYakin1923'},
	{vurus: 276, gun: 27, ay: 'AUGUST', yil: 1923, fiyat: 173684, birim: M, foto: 'KollwitzBrot1924'},
	{vurus: 278, gun: 3, ay: 'SEPTEMBER', yil: 1923, fiyat: 273684, birim: M, foto: 'BanknotYigini1923'},
	{vurus: 280, gun: 10, ay: 'SEPTEMBER', yil: 1923, fiyat: 378900, birim: M, foto: 'FirinciArabasi1923'},
	{vurus: 282, gun: 17, ay: 'SEPTEMBER', yil: 1923, fiyat: 1710500, birim: M, foto: 'KollwitzYakin1924'},
	{vurus: 284, gun: 24, ay: 'SEPTEMBER', yil: 1923, fiyat: 3684200, birim: M, foto: 'BanknotYakin1923'},
	{vurus: 286, gun: 1, ay: 'OCTOBER', yil: 1923, fiyat: 9474000, birim: M, not: 'Sep 26, 1923: Ruhr resistance ends', foto: 'FirinciYakin1923'},
	{vurus: 288, gun: 8, ay: 'OCTOBER', yil: 1923, fiyat: 17895000, birim: M, foto: 'KapaliDukkanlar1923'},
	{vurus: 290, gun: 15, ay: 'OCTOBER', yil: 1923, fiyat: 267000000, birim: M, not: 'Prices now double every 3.7 days', foto: 'KollwitzBrot1924'},
	{vurus: 292, gun: 22, ay: 'OCTOBER', yil: 1923, fiyat: 1389000000, birim: M, foto: 'BanknotYigini1923'},
	{vurus: 294, gun: 29, ay: 'OCTOBER', yil: 1923, fiyat: 5556000000, birim: M, foto: 'FirinciArabasi1923'},
	{vurus: 296, gun: 5, ay: 'NOVEMBER', yil: 1923, fiyat: 78000000000, birim: M, foto: 'KollwitzYakin1924'},
	{vurus: 299, gun: 19, ay: 'NOVEMBER', yil: 1923, fiyat: 233000000000, birim: M, not: 'A kilo of bread: 233 billion marks', foto: 'FirinciYakin1923'},
	// Cikis: 1924-1945 (Statistisches Jahrbuch; 1924 tek tespit gunleri, 1925 sonrasi yillik ortalama)
	{vurus: 312, ay: 'JANUARY', yil: 1924, fiyat: 0.33, birim: 'RENTENMARK', not: 'The new money holds', foto: 'Friedrichstrasse1924'},
	{vurus: 316, ay: 'OCTOBER', yil: 1924, fiyat: 0.38, birim: RM, not: 'Oct 11, 1924: Reichsmark introduced', foto: 'YuzReichsmark1924'},
	{vurus: 320, yil: 1928, fiyat: 0.46, birim: RM, not: "Berlin's Golden Twenties", foto: 'HavaiMetro1928'},
	{vurus: 324, yil: 1931, fiyat: 0.38, birim: RM, not: 'The Depression hits Germany', foto: 'SparkasseHucumu1931'},
	{vurus: 328, yil: 1932, fiyat: 0.35, birim: RM, not: '1932: six million registered jobless', foto: 'ArbeitsamtKalabaligi1932'},
	{vurus: 332, yil: 1933, fiyat: 0.33, birim: RM, not: 'Jan 30, 1933: Hitler becomes chancellor', foto: 'KurfurstendammTrafik1935'},
	{vurus: 336, ay: 'SEPTEMBER', yil: 1939, fiyat: 0.33, birim: RM, not: 'Sep 25, 1939: bread is rationed', foto: 'Kupon'},
	{
		vurus: 340,
		ay: 'MAY',
		yil: 1945,
		fiyat: 300,
		birim: RM,
		not: 'May 8, 1945: Germany surrenders',
		foto: 'ReichstagYikintisi1945',
		tayin: {birim: 'GRAMS OF BREAD A DAY', baslik: 'BREAD RATION · BERLIN'},
	},
];

export const REFORM_METNI = {
	ay: 'NOVEMBER',
	yil: 1923,
	not: '1 Rentenmark = 1 trillion marks',
	sonNot: 'Twelve zeros struck off',
};
