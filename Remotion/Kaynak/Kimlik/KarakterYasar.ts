// Kanal sahibinin cizgi karakteri: Kanal/Fotograflar/Foto05.jpeg uzerinden cizilir (uzaktan cekilmis, lens bozulmasi
// yok; yuz oranlari oldugu gibi kullanilir). Yuz noktalari Araclar/YuzIzle ciktisindan, yuz detaylari (burun, agiz,
// biyik, sakal sinirlari, golgeler) Ortak/YuzDetaylari ile bu noktalardan otomatik turetilir; yuz hatti keskin cene
// icin yeniden bicimlenir. Fotografta sapka oldugu icin sac, Kimlik/SacTasarimi modelinden goz merkezlerine gore
// hizalanarak tasinir. Bas egikligi Kok'ta kafaDondurme ile duzeltilir; boyun, yaka ve govde bu yuzden duz duran bas
// icin SIMETRI_X ekseninde simetrik cizilmistir (kaynak: Public/Kanal/Portre05.png, 2000x1978).
import {Nokta, ortala, tasiyici} from '../Ortak/Egri';
import {KarakterRenkleri, KarakterTasarimi, YuzNoktalari} from '../Ortak/CizgiKarakter';
import {keskinYuzHatti, TumYuzNoktalari, yuzDetaylari} from '../Ortak/YuzDetaylari';
import {sacAlin, sacGozleri, sacModeli} from './SacTasarimi';
import Izleme from '../../Public/Kanal/Portre05Izleme.json';

const ham = Izleme.noktalar as unknown as YuzNoktalari & TumYuzNoktalari;
const solGozMerkez = ortala(ham.solGoz);
const sagGozMerkez = ortala(ham.sagGoz);
const detay = yuzDetaylari(ham, 'sol');

const noktalar: YuzNoktalari = {
	...ham,
	yuzHatti: keskinYuzHatti(ham.yuzHatti, [sagGozMerkez[0] - solGozMerkez[0], sagGozMerkez[1] - solGozMerkez[1]], {
		ceneGenislik: 0.13,
		yanakCukur: 0.015,
		elmacik: 0.01,
	}),
};

// Sac: dikeyOran < 1, cunku bu yuzde goz-cene mesafesi goz araligina gore Foto03'tekinden kisadir
const sacTasi = tasiyici({kaynakSol: sacGozleri.sol, kaynakSag: sacGozleri.sag, hedefSol: solGozMerkez, hedefSag: sagGozMerkez, dikeyOran: 0.88});
const coklu = (d: Nokta[][]) => d.map(sacTasi);

// Duz duran basin altindaki boyun ve govde ekseni; sol taraf sag tarafin aynasidir
const SIMETRI_X = 1068;
const ayna = (n: Nokta[]): Nokta[] => n.map(([x, y]) => [2 * SIMETRI_X - x, y]);
const simetrik = (sag: Nokta[]): Nokta[] => [...ayna(sag).reverse(), ...sag];

// Polo yaka (sag kanat): boyun yani, omuz tarafi ust kose, asagi sivrilen uc, V noktasi yani.
// Uca yakin nokta ciftleri koseyi keskin tutar.
const yakaSag: Nokta[] = [
	[1180, 855], [1282, 872], [1292, 902], [1214, 1054], [1200, 1068], [1186, 1062], [1082, 1020], [1150, 952], [1176, 892],
];

export const karakterYasar: KarakterTasarimi = {
	yuz: Izleme.yuz,
	noktalar,
	alin: sacTasi(sacAlin),
	sac: sacTasi(sacModeli.dis),
	sacTutamlari: coklu(sacModeli.tutamlar),
	sacParlak: coklu(sacModeli.parlak),
	sacCizgileri: coklu(sacModeli.cizgiler),
	kulaklar: [
		{
			dis: [[785, 468], [748, 460], [724, 478], [716, 510], [722, 550], [738, 586], [760, 606], [792, 618]],
			ic: [[738, 498], [731, 535], [747, 575]],
		},
		{
			dis: [[1272, 402], [1318, 386], [1344, 400], [1357, 440], [1347, 510], [1336, 578], [1314, 608], [1282, 614]],
			ic: [[1334, 430], [1330, 500], [1318, 568]],
		},
	],
	boyun: [[950, 790], [953, 880], [985, 952], [1068, 1018], [1151, 952], [1183, 880], [1186, 790]],
	boyunGolge: detay.boyunGolge,
	govde: simetrik([
		[1068, 770], [1290, 760], [1373, 780], [1460, 834], [1533, 872], [1716, 998], [1787, 1098], [1811, 1186], [1835, 1400], [1850, 2050],
	]),
	govdeCizgileri: [
		[[610, 1150], [632, 1260], [645, 1360]],
		ayna([[610, 1150], [632, 1260], [645, 1360]]),
	],
	yakaArka: [[925, 830], [960, 805], [1068, 798], [1176, 805], [1211, 830], [1205, 885], [931, 885]],
	yakaSol: ayna(yakaSag),
	yakaSag,
	fermuar: {ust: [1068, 1020], alt: [1068, 1350], cekme: {x: 1053, y: 1040, w: 30, h: 58}},
	yuzGolge: detay.yuzGolge,
	yanakGolgeleri: [],
	sakal: detay.sakal,
	sakalYogun: detay.sakalYogun,
	biyik: detay.biyik,
	burunSirti: detay.burunSirti,
	burunCizgileri: detay.burunCizgileri,
	agizCizgisi: detay.agizCizgisi,
	agizKoseleri: detay.agizKoseleri,
	altDudakGolge: detay.altDudakGolge,
	kafaMerkezi: [1080, 950],
};

export const renklerYasar: KarakterRenkleri = {
	kontur: '#1B1412',
	ten: '#EEC5A7',
	tenGolge: '#DCA587',
	dudak: '#D99C89',
	sac: '#2B201B',
	sacOrta: '#3E2E26',
	sacParlak: '#5C463B',
	sacCizgi: '#140E0B',
	kas: '#241A16',
	sakal: '#4A372E',
	iris: '#6F90A8',
	gozBebegi: '#141414',
	gozBeyaz: '#FFFFFF',
	kazak: '#F2F0EB',
	kazakGolge: '#D3CEC4',
	kazakAcik: '#FFFFFF',
	kulaklik: '#26262B',
	kulaklikAcik: '#3C3C43',
	fermuar: '#9C9C9C',
};
