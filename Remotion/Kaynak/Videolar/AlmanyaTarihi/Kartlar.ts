// Almanya tarihi Shorts kartlari: 2026'dan geriye. Sinirlar Public/Videolar/AlmanyaTarihi/Sinirlar.json (Araclar/TarihiSinirlar.py),
// tanimlar Videolar/Shorts/AlmanyaTarihi/Veri/Kartlar.json; olgular ve kaynaklar Videolar/Shorts/AlmanyaTarihi/Arastirma.
import {BAYRAKLAR as B, BayrakTanimi, duzDolgu} from '../../Ortak/Video/Bayraklar';

export type KartEtiketi = {bolge: string; metin: string; dx: number; dy: number; hiza: 'sol' | 'sag' | 'orta'};
// Olayin gectigi yer (Arastirma/Bulgular.md ile dogrulanmis yerler)
export type KartYeri = {ad: string; lon: number; lat: number; hiza: 'sol' | 'sag'};

export type Kart = {
	id: string; // Sinirlar.json kart kimligi
	ad: string; // ekrandaki devlet adi
	yil: number;
	ek?: string; // yilin yanindaki ek (AD)
	not: string; // yilin altindaki kisa baglam notu
	bayrak: Record<string, BayrakTanimi>; // bolge kimligi -> bayrak
	etiketler?: KartEtiketi[];
	yerler?: KartYeri[];
	solma?: {bas: number; bitis: number}; // belirsiz dogu siniri icin dolgu solmasi
	kamera?: {pay?: number; yakinlik?: number; kaydir?: [number, number]}; // kaydir: ekran pikseli
};

const ROMA: KartYeri = {ad: 'ROME', lon: 12.454, lat: 41.902, hiza: 'sag'};

// 1938 karti bilincli olarak sembolsuz duz koyu dolguyla verilir (gamali hac kullanilmaz).
const reich1938 = duzDolgu('German Reich 1938 (sembolsuz)', '#2B2A2E');

export const KARTLAR: Kart[] = [
	{id: 'K2026', ad: 'GERMANY', yil: 2026, not: 'Federal Republic of Germany', bayrak: {Almanya: B.almanya}},
	{id: 'K1990', ad: 'GERMANY', yil: 1990, not: 'Reunification', bayrak: {Almanya: B.almanya}, kamera: {yakinlik: 1.3, kaydir: [0, 85]}},
	{
		id: 'K1989',
		ad: 'WEST & EAST GERMANY',
		yil: 1989,
		not: 'The Berlin Wall falls',
		bayrak: {BatiAlmanya: B.almanya, DoguAlmanya: B.doguAlmanya1959},
		yerler: [{ad: 'BERLIN', lon: 13.405, lat: 52.52, hiza: 'sag'}],
	},
	{
		id: 'K1950',
		ad: 'WEST & EAST GERMANY',
		yil: 1950,
		not: 'Two German states',
		bayrak: {BatiAlmanya: B.almanya, DoguAlmanya: B.almanya, Saar: B.saar1947},
		etiketler: [{bolge: 'Saar', metin: 'SAAR', dx: -34, dy: 0, hiza: 'sol'}],
		kamera: {yakinlik: 1.06},
	},
	{
		id: 'K1945',
		ad: 'ALLIED-OCCUPIED GERMANY',
		yil: 1945,
		not: 'Four occupation zones',
		bayrak: {
			AbdBolgesi: B.abd1912,
			IngilizBolgesi: B.birlesikKrallik,
			FransizBolgesi: B.fransa,
			SovyetBolgesi: B.sovyet1936,
			Berlin: duzDolgu('Berlin (four sectors)', '#F2EAD6'),
		},
		etiketler: [{bolge: 'Berlin', metin: 'BERLIN', dx: 30, dy: 0, hiza: 'sag'}],
	},
	{id: 'K1938', ad: 'GERMAN REICH', yil: 1938, not: 'Austria and the Sudetenland annexed', bayrak: {AlmanReich: reich1938}},
	{id: 'K1920', ad: 'WEIMAR REPUBLIC', yil: 1920, not: 'After the Treaty of Versailles', bayrak: {Weimar: B.almanya}},
	{id: 'K1914', ad: 'GERMAN EMPIRE', yil: 1914, not: 'The First World War begins', bayrak: {AlmanImparatorlugu: B.imparatorluk}},
	{
		id: 'K1871',
		ad: 'GERMAN EMPIRE',
		yil: 1871,
		not: 'Proclaimed at Versailles',
		bayrak: {AlmanImparatorlugu: B.imparatorluk},
		kamera: {yakinlik: 1.3, kaydir: [60, 20]},
	},
	{id: 'K1867', ad: 'NORTH GERMAN CONFEDERATION', yil: 1867, not: 'Prussia unites the north', bayrak: {KuzeyAlmanKonfederasyonu: B.imparatorluk}},
	// 1815 icin resmi bir devlet bayragi dogrulanamadi (Bulgular, Kart 11): beyaz zemin ve Prusya kartali kullanilir
	{id: 'K1815', ad: 'KINGDOM OF PRUSSIA', yil: 1815, not: 'After the Congress of Vienna', bayrak: {Prusya: B.prusya1803}},
	{id: 'K1789', ad: 'HOLY ROMAN EMPIRE', yil: 1789, not: 'On the eve of the French Revolution', bayrak: {KutsalRoma: B.kutsalRomaCiftBasli}},
	{
		id: 'K1648',
		ad: 'HOLY ROMAN EMPIRE',
		yil: 1648,
		not: 'Peace of Westphalia',
		bayrak: {KutsalRoma: B.kutsalRomaCiftBasli},
		yerler: [
			{ad: 'MÜNSTER', lon: 7.626, lat: 51.962, hiza: 'sol'},
			{ad: 'OSNABRÜCK', lon: 8.047, lat: 52.279, hiza: 'sag'},
		],
	},
	{id: 'K1530', ad: 'HOLY ROMAN EMPIRE', yil: 1530, not: 'Charles V crowned in Bologna', bayrak: {KutsalRoma: B.kutsalRomaCiftBasli}},
	{
		id: 'K1356',
		ad: 'HOLY ROMAN EMPIRE',
		yil: 1356,
		not: 'The Golden Bull',
		bayrak: {KutsalRoma: B.kutsalRomaTekBasli},
		yerler: [{ad: 'NUREMBERG', lon: 11.077, lat: 49.454, hiza: 'sag'}],
	},
	// "Holy Roman Empire" adi 962 icin anakroniktir; 962'yi imparatorlugun baslangici saymak tarih yaziminda yerlesiktir (Bulgular, Kart 16)
	{
		id: 'K962',
		ad: 'HOLY ROMAN EMPIRE',
		yil: 962,
		not: 'Otto I crowned emperor in Rome',
		bayrak: {KutsalRoma: duzDolgu('Holy Roman Empire 962 (bayraksiz)', '#B98A2E')},
		yerler: [ROMA],
	},
	{
		id: 'K843',
		ad: 'EAST FRANCIA',
		yil: 843,
		not: 'Treaty of Verdun',
		bayrak: {DoguFrankya: duzDolgu('East Francia (bayraksiz)', '#33697B')},
		yerler: [{ad: 'VERDUN', lon: 5.384, lat: 49.16, hiza: 'sol'}],
	},
	{
		id: 'K800',
		ad: 'FRANKISH EMPIRE',
		yil: 800,
		not: 'Charlemagne crowned emperor in Rome',
		bayrak: {FrankImparatorlugu: duzDolgu('Frankish Empire (bayraksiz)', '#A8432E')},
		yerler: [ROMA],
	},
	// Tek bir devlet degil, Romalilarin Germania dedigi bolge; dogu siniri belirsiz oldugu icin dolgu doguya dogru solar (Bulgular, Kart 19)
	{
		id: 'K9',
		ad: 'GERMANIA',
		yil: 9,
		ek: 'AD',
		not: 'Battle of the Teutoburg Forest',
		bayrak: {Germania: duzDolgu('Germania (bayraksiz)', '#5E6B3A')},
		solma: {bas: 0.62, bitis: 1},
	},
];
