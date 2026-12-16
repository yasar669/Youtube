// Fransa tarihi Shorts kartlari: 843'ten bugune, bugunku altigenin (l'Hexagone) parca parca dolmasi.
// Sinirlar: Public/Videolar/FransaTarihi/Sinirlar.json (Araclar/TarihiSinirlar.py; tanim Videolar/Shorts/FransaTarihi/Veri).
// Olgular ve kaynaklar: Videolar/Shorts/FransaTarihi/Arastirma/Bulgular.md. Bir ekran karti bir ya da iki adimdan olusur;
// her adim bir sinir kartini (Sinirlar.json) muzigin bir vurusuna baglar (vurus: FUNK SIGILO izgarasinda vurus numarasi).
import {BAYRAKLAR as B, BayrakTanimi, duzDolgu} from '../../Ortak/Video/Bayraklar';

export const YOLLAR = {
	antlasma: {metin: 'BY TREATY', renk: '#3F7F92'},
	secim: {metin: 'ELECTED KING', renk: '#A88426'},
	evlilikMiras: {metin: 'BY MARRIAGE & INHERITANCE', renk: '#7D5A9E'},
	fetih: {metin: 'BY CONQUEST', renk: '#A63E2A'},
	miras: {metin: 'BY INHERITANCE', renk: '#7D5A9E'},
	evlilik: {metin: 'BY MARRIAGE', renk: '#A8506F'},
	satin: {metin: 'PURCHASED', renk: '#A88426'},
	kayip: {metin: 'LOST', renk: '#7E2219'},
	donum: {metin: 'TURNING POINT', renk: '#B8902C'},
	ilhak: {metin: 'ANNEXED', renk: '#5E6B7A'},
	devir: {metin: 'CEDED BY GENOA', renk: '#3F7F92'},
	oylama: {metin: 'BY TREATY & VOTE', renk: '#3E8A5C'},
	geriAlindi: {metin: 'RECOVERED', renk: '#3E8A5C'},
	isgal: {metin: 'OCCUPIED', renk: '#4E535C'},
	kurtulus: {metin: 'LIBERATED', renk: '#3E8A5C'},
	tamam: {metin: 'COMPLETE', renk: '#B8902C'},
} as const;
export type YolAnahtari = keyof typeof YOLLAR;

export type Adim = {id: string; yil: number; yol: YolAnahtari; vurus: number};
export type KartEtiketi = {bolge: string; metin: string; dx?: number; dy?: number};
export type KartYeri = {ad: string; lon: number; lat: number; hiza: 'sol' | 'sag'};
export type Kart = {
	baslik: string;
	bilgi: string;
	adimlar: Adim[];
	bayrak: Record<string, BayrakTanimi>; // bolge kimligi -> dolgu
	etiketler?: KartEtiketi[];
	yerler?: KartYeri[];
	kamera?: {kutu?: [number, number, number, number]; yakinlik?: number}; // kutu: bati, guney, dogu, kuzey (derece)
	olcuEtiketi?: string;
};

// Bayragi olmayan donemler icin tasarim renkleri (tarihi bayrak iddiasi tasimaz)
const BATI_FRANKYA = duzDolgu('West Francia / early Capetians (design colour)', '#23418C');
const ANGEVIN = duzDolgu('Angevin lands (design colour)', '#A3242B');
// 1940: isgal ve ilhak bilincli olarak sembolsuz koyu dolguyla verilir (gamali hac kullanilmaz)
const ISGAL = duzDolgu('German-occupied zone (no symbols)', '#3A3D45');
const ILHAK = duzDolgu('Annexed by Germany (no symbols)', '#26282E');

const yer = (ad: string, lon: number, lat: number, hiza: 'sol' | 'sag' = 'sag'): KartYeri => ({ad, lon, lat, hiza});

export const KARTLAR: Kart[] = [
	{
		baslik: 'WEST FRANCIA',
		bilgi: "Charlemagne's grandsons split his empire at Verdun.",
		adimlar: [{id: 'K843', yil: 843, yol: 'antlasma', vurus: -11}],
		bayrak: {fransa: BATI_FRANKYA},
		yerler: [yer('VERDUN', 5.385, 49.16)],
	},
	{
		baslik: 'HUGH CAPET',
		bilgi: 'A vast kingdom on paper. The king truly ruled only the lands around Paris and Orléans.',
		adimlar: [{id: 'K987', yil: 987, yol: 'secim', vurus: -7}],
		bayrak: {fransa: BATI_FRANKYA},
		etiketler: [{bolge: 'krallik', metin: 'KINGDOM ON PAPER', dy: -150}, {bolge: 'fransa', metin: "THE KING'S LANDS", dy: 96}],
	},
	{
		baslik: 'THE ANGEVIN EMPIRE',
		bilgi: "England's Henry II now holds more of France than the French king does.",
		adimlar: [{id: 'K1154', yil: 1154, yol: 'evlilikMiras', vurus: -4}],
		bayrak: {fransa: B.fransaAncien, ingiltere: ANGEVIN},
		etiketler: [{bolge: 'ingiltere', metin: 'ANGEVIN EMPIRE', dy: 40}],
		kamera: {kutu: [-6.5, 42.3, 8.5, 55.8]},
	},
	{
		baslik: 'NORMANDY & BOUVINES',
		bilgi: 'Philip II seizes Normandy in 1204, then crushes his enemies at Bouvines.',
		adimlar: [{id: 'K1214', yil: 1214, yol: 'fetih', vurus: 0}],
		bayrak: {fransa: B.fransaAncien, ingiltere: B.ingiltere1198},
		etiketler: [{bolge: 'ingiltere', metin: 'ENGLAND'}],
		yerler: [yer('BOUVINES', 3.18, 50.58)],
	},
	{
		baslik: 'POITOU & LANGUEDOC',
		bilgi: 'Poitou is taken from England. After the Albigensian Crusade, Languedoc follows.',
		adimlar: [{id: 'K1229', yil: 1229, yol: 'fetih', vurus: 4}],
		bayrak: {fransa: B.fransaAncien, ingiltere: B.ingiltere1198},
		etiketler: [{bolge: 'ingiltere', metin: 'ENGLAND'}],
	},
	{
		baslik: 'TOULOUSE',
		bilgi: 'Its last count dies without heirs. Toulouse passes to the crown.',
		adimlar: [{id: 'K1271', yil: 1271, yol: 'miras', vurus: 8}],
		bayrak: {fransa: B.fransaAncien, ingiltere: B.ingiltere1198},
		yerler: [yer('TOULOUSE', 1.444, 43.605)],
	},
	{
		baslik: 'CHAMPAGNE & LYON',
		bilgi: "Philip IV marries Champagne's heiress. Lyon joins in 1312.",
		adimlar: [{id: 'K1314', yil: 1314, yol: 'evlilik', vurus: 12}],
		bayrak: {fransa: B.fransaAncien, ingiltere: B.ingiltere1198},
	},
	{
		baslik: 'CALAIS',
		bilgi: "The Hundred Years' War: after its victory at Crécy, England takes Calais.",
		adimlar: [{id: 'K1347', yil: 1347, yol: 'kayip', vurus: 16}],
		bayrak: {fransa: B.fransaAncien, ingiltere: B.ingiltere1340},
		yerler: [yer('CRÉCY', 1.884, 50.252, 'sol'), yer('CALAIS', 1.858, 50.951, 'sag')],
	},
	{
		baslik: 'DAUPHINÉ',
		bilgi: "Bought. Ever since, the heir to the throne is called 'the Dauphin'.",
		adimlar: [{id: 'K1349', yil: 1349, yol: 'satin', vurus: 20}],
		bayrak: {fransa: B.fransaAncien, ingiltere: B.ingiltere1340},
	},
	{
		baslik: 'TREATY OF BRÉTIGNY',
		bilgi: 'After the defeat at Poitiers, a third of the kingdom goes to England.',
		adimlar: [{id: 'K1360', yil: 1360, yol: 'kayip', vurus: 24}],
		bayrak: {fransa: B.fransaAncien, ingiltere: B.ingiltere1340},
		etiketler: [{bolge: 'ingiltere', metin: 'ENGLAND'}],
		yerler: [yer('POITIERS', 0.34, 46.58, 'sol')],
	},
	{
		baslik: 'CHARLES V STRIKES BACK',
		bilgi: 'By 1380, England is pushed back to Calais and the Bordeaux coast.',
		adimlar: [{id: 'K1380', yil: 1380, yol: 'fetih', vurus: 28}],
		bayrak: {fransa: B.fransaModerne, ingiltere: B.ingiltere1340},
	},
	{
		baslik: 'TREATY OF TROYES',
		bilgi: "England's Henry V is named heir to the French throne.",
		adimlar: [{id: 'K1420', yil: 1420, yol: 'kayip', vurus: 33}],
		bayrak: {fransa: B.fransaModerne, ingiltere: B.ingiltere1406, burgonya: B.burgonyaDuku},
		etiketler: [
			{bolge: 'ingiltere', metin: 'ENGLAND'},
			{bolge: 'burgonya', metin: 'BURGUNDY', dx: 70, dy: -112},
			{bolge: 'fransa', metin: 'THE DAUPHIN'},
		],
		yerler: [yer('TROYES', 4.074, 48.297)],
	},
	{
		baslik: 'JOAN OF ARC',
		bilgi: 'She breaks the siege of Orléans. Charles VII is crowned at Reims.',
		adimlar: [{id: 'K1429', yil: 1429, yol: 'donum', vurus: 41}],
		bayrak: {fransa: B.fransaModerne, ingiltere: B.ingiltere1406, burgonya: B.burgonyaDuku},
		yerler: [yer('ORLÉANS', 1.909, 47.902, 'sol'), yer('REIMS', 4.032, 49.258, 'sag')],
	},
	{
		baslik: 'CASTILLON',
		bilgi: "The Hundred Years' War ends. England keeps only Calais.",
		adimlar: [{id: 'K1453', yil: 1453, yol: 'fetih', vurus: 44}],
		bayrak: {fransa: B.fransaModerne, ingiltere: B.ingiltere1406, burgonya: B.burgonyaDuku},
		etiketler: [{bolge: 'burgonya', metin: 'BURGUNDY'}],
		yerler: [yer('CASTILLON', -0.04, 44.853, 'sag')],
	},
	{
		baslik: 'BURGUNDY & PROVENCE',
		bilgi: 'Louis XI seizes Burgundy in 1477 and inherits Provence in 1481.',
		adimlar: [
			{id: 'K1477', yil: 1477, yol: 'fetih', vurus: 46},
			{id: 'K1481', yil: 1481, yol: 'miras', vurus: 47},
		],
		bayrak: {fransa: B.fransaModerne, ingiltere: B.ingiltere1406, habsburg: B.burgonyaHaci},
		etiketler: [{bolge: 'habsburg', metin: 'HABSBURG'}],
	},
	{
		baslik: 'BRITTANY & CALAIS',
		bilgi: 'Brittany joins through royal marriages. Calais is retaken after 211 years.',
		adimlar: [
			{id: 'K1532', yil: 1532, yol: 'evlilik', vurus: 48},
			{id: 'K1558', yil: 1558, yol: 'fetih', vurus: 49},
		],
		bayrak: {fransa: B.fransaModerne, ingiltere: B.ingiltere1406, habsburg: B.burgonyaHaci},
	},
	{
		baslik: 'BRESSE & BÉARN',
		bilgi: "Bresse is taken from Savoy. Henry IV's homeland, Béarn, joins the crown.",
		adimlar: [
			{id: 'K1601', yil: 1601, yol: 'antlasma', vurus: 50},
			{id: 'K1620', yil: 1620, yol: 'ilhak', vurus: 51},
		],
		bayrak: {fransa: B.fransaModerne},
	},
	{
		baslik: 'ALSACE & ROUSSILLON',
		bilgi: 'Westphalia brings Alsace. The Treaty of the Pyrenees fixes the Spanish border.',
		adimlar: [
			{id: 'K1648', yil: 1648, yol: 'antlasma', vurus: 52},
			{id: 'K1659', yil: 1659, yol: 'antlasma', vurus: 53},
		],
		bayrak: {fransa: B.fransaKraliyetSancagi},
	},
	{
		baslik: 'FRANCHE-COMTÉ & STRASBOURG',
		bilgi: "Louis XIV's wars win Lille and Franche-Comté. Strasbourg is seized in peacetime.",
		adimlar: [
			{id: 'K1678', yil: 1678, yol: 'fetih', vurus: 54},
			{id: 'K1681', yil: 1681, yol: 'ilhak', vurus: 55},
		],
		bayrak: {fransa: B.fransaKraliyetSancagi},
		yerler: [yer('STRASBOURG', 7.752, 48.573)],
	},
	{
		baslik: 'LORRAINE & CORSICA',
		bilgi: 'Lorraine passes to France by treaty. Genoa cedes Corsica.',
		adimlar: [
			{id: 'K1766', yil: 1766, yol: 'miras', vurus: 56},
			{id: 'K1768', yil: 1768, yol: 'devir', vurus: 57},
		],
		bayrak: {fransa: B.fransaKraliyetSancagi},
	},
	{
		baslik: 'AVIGNON',
		bilgi: "The Revolution annexes the Pope's enclave.",
		adimlar: [{id: 'K1791', yil: 1791, yol: 'ilhak', vurus: 58}],
		bayrak: {fransa: B.fransa},
		yerler: [yer('AVIGNON', 4.806, 43.949)],
	},
	{
		baslik: "NAPOLEON'S EMPIRE",
		bilgi: '130 departments, from Hamburg to Rome.',
		adimlar: [{id: 'K1812', yil: 1812, yol: 'fetih', vurus: 60}],
		bayrak: {fransa: B.fransa},
		yerler: [yer('HAMBURG', 9.993, 53.551), yer('ROME', 12.496, 41.903)],
		kamera: {kutu: [-6, 40.5, 19.5, 54.6]},
	},
	{
		baslik: 'WATERLOO',
		bilgi: 'Napoleon falls. The Bourbon kings return, and so do the old borders.',
		adimlar: [{id: 'K1815', yil: 1815, yol: 'kayip', vurus: 63}],
		bayrak: {fransa: B.fransaBeyaz1814},
		yerler: [yer('WATERLOO', 4.399, 50.715)],
	},
	{
		baslik: 'SAVOY & NICE',
		bilgi: 'Ceded by Sardinia and approved in a popular vote.',
		adimlar: [{id: 'K1860', yil: 1860, yol: 'oylama', vurus: 65}],
		bayrak: {fransa: B.fransa},
	},
	{
		baslik: 'ALSACE-MOSELLE',
		bilgi: 'Annexed by the new German Empire after the war of 1870.',
		adimlar: [{id: 'K1871', yil: 1871, yol: 'kayip', vurus: 67}],
		bayrak: {fransa: B.fransa, almanya: B.imparatorluk},
		etiketler: [{bolge: 'almanya', metin: 'GERMAN EMPIRE', dx: 30}],
	},
	{
		baslik: 'THE RETURN',
		bilgi: 'Alsace-Moselle returns after the First World War.',
		adimlar: [{id: 'K1918', yil: 1918, yol: 'geriAlindi', vurus: 69}],
		bayrak: {fransa: B.fransa},
	},
	{
		baslik: 'OCCUPATION',
		bilgi: 'Germany occupies the north and west and annexes Alsace-Moselle.',
		adimlar: [{id: 'K1940', yil: 1940, yol: 'isgal', vurus: 71}],
		bayrak: {fransa: B.fransa, isgal: ISGAL, almanya: ILHAK},
		etiketler: [
			{bolge: 'isgal', metin: 'GERMAN OCCUPATION'},
			{bolge: 'fransa', metin: 'VICHY REGIME', dy: 20},
		],
		olcuEtiketi: 'UNOCCUPIED SHARE OF TODAY’S FRANCE',
	},
	{
		baslik: 'LIBERATION',
		bilgi: 'France is freed in 1944 and 1945.',
		adimlar: [{id: 'K1944', yil: 1944, yol: 'kurtulus', vurus: 73}],
		bayrak: {fransa: B.fransa},
		yerler: [yer('PARIS', 2.352, 48.857)],
	},
	{
		baslik: 'TENDE & LA BRIGUE',
		bilgi: 'The last major border change. The hexagon is complete.',
		adimlar: [{id: 'K1947', yil: 1947, yol: 'oylama', vurus: 75}],
		bayrak: {fransa: B.fransa},
		yerler: [yer('TENDE', 7.594, 44.088)],
	},
	{
		baslik: "L'HEXAGONE",
		bilgi: '843 to 1947: it took 1,104 years to draw these six sides.',
		adimlar: [{id: 'K2026', yil: 2026, yol: 'tamam', vurus: 77}],
		bayrak: {fransa: B.fransa},
	},
];

// Video sonu: son kart bu vurusta kararmaya baslar
export const BITIS_VURUSU = 81;

// Altigenin koseleri (geleneksel: Dunkerque, Lauterbourg, Menton, Cerbere, Hendaye, Pointe Saint-Mathieu)
export const ALTIGEN: [number, number][] = [
	[2.377, 51.034],
	[8.233, 48.969],
	[7.502, 43.775],
	[3.168, 42.444],
	[-1.781, 43.373],
	[-4.773, 48.33],
];
