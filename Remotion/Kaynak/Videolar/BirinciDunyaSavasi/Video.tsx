// Birinci Dunya Savasi: 37 gun (Shorts, 1080x1920, 60 fps, 20 sn). Anlatimsiz countryball ve harita komedisi (Kural 24);
// muzik yuklemede YouTube kutuphanesinden eklenir: fennecxx, DJ ALEX "SPOOKY (Slowed)", 1:22.0'den (Kural 7, Plan.ts).
// Fikir: tek bir kursun, ittifak zinciri boyunca yanan bir fitil gibi baskentten baskente atlar ve 37. gunde dunyayi tutusturur.
// Kurgu: ilk kareden 1914 haritasi, Avusturya-Macaristan bayrakla dolu ve Saraybosna'da yanan fitil ("ONE SHOT.") -> k1 kick'te
// kursun (BANG, "MY HEIR!") -> Berlin'den aciga imzali cek ("ANYTHING.") -> Belgrad'a top atesi -> Rusya yukselir ("BROTHER!")
// -> Almanya Rusya'ya savas ilan edip batiya doner (Rusya "???", Fransa "AGAIN?!") -> Belcika ezilir ("EXCUSE ME?!") ->
// Britanya'nin cep saati 23.00'e ilerler, DROP'ta "TIME'S UP." ve kamera dunyaya acilir: imparatorluklar dunyaya yayilir,
// "37 DAYS" -> kamera Polonya'ya dalar: Almanya ve Avusturya-Macaristan Rusya'yi geri iter ("NYET!", 1915) -> kamera batiya
// ucar: Almanya kuzey Fransa'ya girer ("NON!"), Bati Cephesi yillar boyunca yerinde sayar, kamera geri cekilir ve Italya taraf
// degistirip ("BYE.") Isonzo'da Avusturya-Macaristan'la savasir -> Istanbul: Osmanli katilir, Gelibolu ("HAYIR!"), Kafkasya'da
// Rusya, guneyde Britanya -> dort imparatorluk sirayla catlar (1917, 1918, 1918, 1922) -> "4 EMPIRES GONE".
// Isgal edilen her yer isgalcinin bayragiyla dolar (Kural 24); bayraklar 1914-1918 donemindeki ozgun halleridir.
// Kamera hic durmaz: her olayda yaklasir, sahne degisirken geri cekilip yeni yere dalar, beklemelerde yavasca iter.
// Gorsel dil (yalnizca bu video): baskentleri birbirine baglayan, yanip kalan sari-beyaz fitil izi; stencil (sablon) basliklar
// (1914 cephane sandiklarinin harf dili); tarih seridi ve altinda anlami (Kural 25); ittifaklar bayrak dolgusunun kenar
// isigiyla ayrilir (Itilaf buz mavisi, Merkez kirmizi). Turuncu ve krem kagit yok (Kural 12); karartma yok, yazilar yalnizca
// yerel golgeyle okunur (Kural 14).
// Olgular ve kaynaklar: Videolar/Shorts/BirinciDunyaSavasi/Arastirma/Kaynaklar.md. Zamanlama: Plan.ts. Yazilar: Metin.ts.
import React from 'react';
import {AbsoluteFill, Composition, Easing, Still, useCurrentFrame} from 'remotion';
import {loadFont as stencilYukle} from '@remotion/google-fonts/BigShouldersStencil';
import {loadFont as omuzYukle} from '@remotion/google-fonts/BigShoulders';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {ilerleme as il} from '../../Ortak/Video/Anim';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, SinirBolgesi, bolgeYolu} from '../../Ortak/Video/BayrakDolgu';
import {BAYRAKLAR, BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {GozIfadesi, TopZemini, UlkeTopu} from '../../Ortak/Video/UlkeTopu';
import {FransizKepi, Monokl, SilindirSapka, SivriMigfer} from '../../Ortak/Video/TopSapkalari';
import {AskeriSimge} from '../../Ortak/Video/AskeriSimgeler';
import {Filigran} from '../../Ortak/Video/Filigran';
import {MuzikVerisi, muzikIzgarasi} from '../../Ortak/Video/MuzikIzgarasi';
import SinirVerisi from '../../../Public/Videolar/BirinciDunyaSavasi/Sinirlar.json';
import DunyaVerisi from '../../../Public/Videolar/BirinciDunyaSavasi/SinirlarDunya.json';
import MuzikJson from '../../../Public/Videolar/BirinciDunyaSavasi/Muzik.json';
import DunyaTamNgZ3 from '../../../Public/Ortak/Uydu/DunyaTamNgZ3.json';
import AvrupaGenisNgZ5 from '../../../Public/Ortak/Uydu/AvrupaGenisNgZ5.json';
import AvrupaZ7 from '../../../Public/Ortak/Uydu/AvrupaZ7.json';
import AnadoluGenisZ7 from '../../../Public/Ortak/Uydu/AnadoluGenisZ7.json';
import {FPS, H, SURE, T, VURUS, W, b} from './Plan';
import {METIN} from './Metin';

// Sablon harfli baslik ve balon yazi tipleri (Big Shoulders ailesi, SIL Open Font License)
const stencil = stencilYukle('normal', {weights: ['800', '900'], subsets: ['latin']}).fontFamily;
const omuz = omuzYukle('normal', {weights: ['800', '900'], subsets: ['latin']}).fontFamily;

// ---------------------------------------------------------------- renkler (Kural 12: turuncu ve krem kagit yok)
const MUREKKEP = '#0C0F14';
const KIVILCIM = '#FFF6C2';
const KIVILCIM_ISIK = '#FFDD33';
const ITILAF = '#7FD8FF';
const MERKEZ = '#FF4F6A';
const OKYANUS = '#2A6FB0';
const SARI = '#FFE14D';

// ---------------------------------------------------------------- yardimcilar
type LL = [number, number];
type Nokta = [number, number];
type E = (x: number, y: number) => Nokta;
const aralik = (t: number, a: number, c: number, giris = 0.15, cikis = 0.15) => il(t, a, giris) * (1 - il(t, c - cikis, cikis));
const geriE = Easing.out(Easing.back(1.9));
const yay = (t: number, a: number, s: number) => (t < a || t > a + s ? 0 : Math.sin(((t - a) / s) * Math.PI));
const karis = (a: number, c: number, u: number) => a + (c - a) * u;
const sinirla = (v: number, a: number, c: number) => Math.max(a, Math.min(c, v));
const dunya = (ll: LL): Nokta => lonLatDunya(ll[0], ll[1]);
const kam = (lon: number, lat: number, olcek: number): Kamera => {
	const [x, y] = lonLatDunya(lon, lat);
	return {x, y, olcek};
};
// tekrarlanabilir sozde rastgele (kivilcim parcaciklari ve patlama konumlari)
const rastgele = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

// ---------------------------------------------------------------- muzik: sarkinin gercek vurgulari
const IZGARA = muzikIzgarasi(MuzikJson as unknown as MuzikVerisi);
const kick = (t: number) => Math.min(1, IZGARA.vurgu(t, 'bas', 0.24, 0.5));
const trampet = (t: number) => Math.min(1, IZGARA.vurgu(t, 'orta', 0.22, 0.75));
const hat = (t: number) => Math.min(1, IZGARA.vurgu(t, 'tiz', 0.12, 0.7));
const vurusIci = (t: number) => {
	const n = IZGARA.vurusNo(t);
	return n - Math.floor(n);
};
// drop'tan sonra toplar her vurusta zipla
const dans = (t: number, h: number) => (t < T.drop ? 0 : h * Math.sin(Math.PI * vurusIci(t)));

// ---------------------------------------------------------------- harita
const M = (dosya: string, veri: unknown, ek: Partial<UyduMozaigi> = {}): UyduMozaigi => ({dosya: `Ortak/Uydu/${dosya}.jpg`, ...(veri as UyduMozaigi), ...ek});
const MOZAIKLER: UyduMozaigi[] = [
	M('DunyaTamNgZ3', DunyaTamNgZ3),
	M('AvrupaGenisNgZ5', AvrupaGenisNgZ5, {kenar: 1, olcekAraligi: [9, 14]}),
	M('AnadoluGenisZ7', AnadoluGenisZ7, {kenar: 1, olcekAraligi: [30, 48]}),
	M('AvrupaZ7', AvrupaZ7, {kenar: 1, olcekAraligi: [30, 48]}),
];
const ODAK: Nokta = [540, 1010];

type Kart = {id: string; bolgeler: SinirBolgesi[]};
const bolgeBul = (veri: unknown, id: string): SinirBolgesi => {
	for (const k of (veri as {kartlar: Kart[]}).kartlar) {
		const r = k.bolgeler.find((x) => x.id === id);
		if (r) return r;
	}
	throw new Error(`Bolge yok: ${id}`);
};
const R = (id: string) => bolgeBul(SinirVerisi, id);
const RD = (id: string) => bolgeBul(DunyaVerisi, id);

// baskentler ve toplarin oturdugu yerler (boylam, enlem)
const YER = {
	saraybosna: [18.41, 43.86] as LL,
	viyana: [16.37, 48.21] as LL,
	berlin: [13.4, 52.52] as LL,
	belgrad: [20.46, 44.82] as LL,
	zemun: [19.9, 45.25] as LL,
	petersburg: [30.32, 59.94] as LL,
	paris: [2.35, 48.86] as LL,
	bruksel: [4.35, 50.85] as LL,
	londra: [-0.13, 51.51] as LL,
	istanbul: [28.98, 41.01] as LL,
	roma: [12.5, 41.9] as LL,
	varsova: [21.01, 52.23] as LL,
	canakkale: [26.4, 40.15] as LL,
	erzurum: [41.27, 39.9] as LL,
	bagdat: [44.36, 33.31] as LL,
	kudus: [35.21, 31.77] as LL,
	gazze: [34.45, 31.5] as LL,
	basra: [47.8, 30.5] as LL,
};

// Union Jack 5:3 resmi bolgeye gercek oraninda oturur
// (Britanya ve Irlanda kutusuna 1.25 oraninda oturur: haclar adalarin uzerinde okunur)
const GB: BayrakTanimi = {...BAYRAKLAR.birlesikKrallik, zemin: {tur: 'resim', dosya: 'Ortak/Bayrak/BirlesikKrallikBayragi.png', oran: 1.25, odak: [0.5, 0.5], renk: '#012169'}};
const GB_CERCEVE: [number, number, number, number] = (() => {
	const [x0, y0] = dunya([-10.6, 59.0]);
	const [x1, y1] = dunya([1.9, 49.9]);
	return [x0, y0, x1, y1];
})();
// Dunya gorunumunde bayraklar dosenir: her somurge kendi parcasinda bayragi okutur (tek dev bayrak yerine)
// Donem bayraklari (1914-1918): Alman Imparatorlugu siyah-beyaz-kirmizi, Avusturya-Macaristan iki armali sivil sancak, Rus
// Imparatorlugu 1914 kartalli kantonlu ucrenk, Sirbistan Kralligi armali devlet bayragi, Osmanli 1844 bayragi, Italya Kralligi
// Savoy armali ucrenk (Ortak/Video/Bayraklar.ts, kaynak ve lisanslar Public/Ortak/Bayrak/Lisanslar.json)
const doku = (ad: string, dosya: string, oran: number, renk: string): BayrakTanimi => ({ad, zemin: {tur: 'resim', dosya: `Ortak/Bayrak/${dosya}`, oran, odak: [0.5, 0.5], renk, doku: true, dokuGenislik: 1}});
const DOKU = {
	britanya: doku('United Kingdom', 'BirlesikKrallikBayragi.png', 1280 / 768, '#012169'),
	fransa: doku('France', 'FransaBayragi.svg', 1.5, '#FFFFFF'),
	rusya: doku('Russian Empire (1914-1917)', 'RusyaBayragi1914.png', 1.5, '#0039A6'),
	belcika: doku('Belgium', 'BelcikaBayragi.svg', 900 / 780, '#FDDA25'),
	sirbistan: doku('Kingdom of Serbia', 'SirbistanDevletBayragi1882.png', 1.5, '#0C4076'),
	almanya: doku('German Empire', 'ImparatorlukRenkleriBayragi.svg', 1.5, '#FFFFFF'),
	avusturya: doku('Austria-Hungary', 'AvusturyaMacaristanSivilSancak1869.png', 1.5, '#FFFFFF'),
};
// doku karosunun boyutu: baskent cevresinde ~20 derecelik cerceve
const dokuCercevesi = (ll: LL, gen = 13): [number, number, number, number] => {
	const [x, y] = dunya(ll);
	return [x - gen / 2, y - gen * 0.3, x + gen / 2, y + gen * 0.3];
};

// Rusya'nin uc seridi kadrajdaki Avrupa Rusyasi'na oturur (bolge kutusu Urallar'a uzandigi icin beyaz serit kuzeyde kaliyordu)
// (Kafkasya cercevenin disinda mavi kalir: Osmanli kirmizisiyla karismaz)
const RUSYA_CERCEVE: [number, number, number, number] = (() => {
	const [x0, y0] = dunya([20, 61.5]);
	const [x1, y1] = dunya([52, 45]);
	return [x0, y0, x1, y1];
})();
// Doguda Almanya'nin isgal ettigi yerler Almanya'nin kendi seritleriyle ayni cerceveden boyanir: sinir genisler gibi okunur
const ALMAN_CERCEVE = (): [number, number, number, number] => R('almanya').kutu;
// Batida (Belcika ve kuzey Fransa) iki isgal bolgesi tek bir Alman bayragini paylasir: siyah serit isgali Fransa'nin beyaz ve
// kirmizisindan ayirir
const BATI_ISGAL_CERCEVESI: [number, number, number, number] = (() => {
	const [x0, y0] = dunya([2.5, 51.55]);
	const [x1, y1] = dunya([7.3, 48.95]);
	return [x0, y0, x1, y1];
})();

type Dolgu = {bolge: SinirBolgesi; bayrak: BayrakTanimi; acilma?: number; merkez?: Nokta; beyaz?: number; opak?: number; taraf: 'itilaf' | 'merkez'; cerceve?: [number, number, number, number]; isgal?: boolean};

// tutusma: fitil ulastiginda bolge merkezden radyal acilir ve beyaz parlar
const tutus = (t: number, a: number, sure = 0.42) => ({acilma: il(t, a, sure, Easing.out(Easing.quad)), beyaz: 0.75 * aralik(t, a, a + 0.5, 0.03, 0.42)});

// Avrupa dolgulari (ince cozunurluk)
const avrupaDolgulari = (t: number): Dolgu[] => {
	const d: Dolgu[] = [];
	const ekle = (id: string, bayrak: BayrakTanimi, a: number, merkez: LL, taraf: Dolgu['taraf'], cokus?: number, cerceve?: Dolgu['cerceve']) => {
		if (t < a) return;
		const s = tutus(t, a);
		const opak = cokus === undefined ? 1 : 1 - il(t, cokus + 0.05, 0.35);
		if (opak <= 0.001) return;
		d.push({bolge: R(id), bayrak, ...s, beyaz: s.beyaz + (cokus === undefined ? 0 : 0.8 * aralik(t, cokus, cokus + 0.3, 0.02, 0.25)), merkez: dunya(merkez), opak, taraf, cerceve});
	};
	// isgal: isgalcinin bayragi cepheden iceri dogru yayilir (Kural 24); isgalci coktugunde soner ve eski sahibi gorunur
	const isgal = (id: string, bayrak: BayrakTanimi, a: number, sure: number, merkez: LL, taraf: Dolgu['taraf'], bitis: number, cerceve?: Dolgu['cerceve']) => {
		if (t < a || t > bitis + 0.45) return;
		const u = il(t, a, sure, Easing.inOut(Easing.quad));
		d.push({bolge: R(id), bayrak, acilma: u, merkez: dunya(merkez), beyaz: 0.4 * aralik(t, a + sure * 0.75, a + sure + 0.35, 0.08, 0.3), opak: 1 - il(t, bitis + 0.05, 0.35), taraf, cerceve, isgal: true});
	};
	// Avusturya-Macaristan ilk kareden dolu (iki armali sivil sancak, 1869-1918)
	if (t < T.avusturyaCoker + 0.45) {
		const opak = 1 - il(t, T.avusturyaCoker + 0.05, 0.35);
		d.push({bolge: R('avusturya'), bayrak: BAYRAKLAR.avusturyaMacaristanArmali, beyaz: 0.3 * aralik(t, T.ates, T.ates + 0.45, 0.02, 0.4) + 0.8 * aralik(t, T.avusturyaCoker, T.avusturyaCoker + 0.3, 0.02, 0.25), opak, taraf: 'merkez'});
	}
	ekle('almanya', BAYRAKLAR.imparatorluk, T.berlin, YER.berlin, 'merkez', T.almanyaCoker, ALMAN_CERCEVE());
	ekle('sirbistan', BAYRAKLAR.sirbistanDevlet1882, b(6.5), YER.belgrad, 'itilaf');
	ekle('rusya', BAYRAKLAR.rusya1914, T.rusya, YER.petersburg, 'itilaf', T.rusyaCoker, RUSYA_CERCEVE);
	ekle('fransa', BAYRAKLAR.fransa, b(12.25), YER.paris, 'itilaf');
	// Belcika once kendi bayragiyla tutusur, sonra Alman dolgusu doguda acilip ulkeyi kaplar; Yser'in batisindaki serit Belcika'da kalir
	if (t >= b(12.6)) d.push({bolge: R('belcika'), bayrak: BAYRAKLAR.belcika, ...tutus(t, b(12.6)), merkez: dunya(YER.bruksel), taraf: 'itilaf'});
	isgal('isgalBelcika', BAYRAKLAR.imparatorluk, T.belcika + 0.08, VURUS * 1.6, [6.4, 50.3], 'merkez', T.almanyaCoker, BATI_ISGAL_CERCEVESI);
	ekle('britanya', GB, T.drop, YER.londra, 'itilaf', undefined, GB_CERCEVE);
	// DOGU CEPHESI (1915): Rus Polonyasi, Litvanya ve Kurland Almanya'nin; guney Polonya (Lublin) Avusturya-Macaristan'in;
	// Rusya Dogu Galicya'da bir serit tutar
	isgal('isgalDoguAlman', BAYRAKLAR.imparatorluk, T.doguIleri, VURUS * 1.5, [16.0, 53.5], 'merkez', T.almanyaCoker, ALMAN_CERCEVE());
	isgal('isgalDoguAvusturya', BAYRAKLAR.avusturyaMacaristanArmali, T.doguIleri + VURUS * 0.3, VURUS * 1.3, [19.5, 50.0], 'merkez', T.avusturyaCoker);
	isgal('isgalGalicyaRus', BAYRAKLAR.rusya1914, T.doguIleri + VURUS * 1.2, VURUS * 0.6, [27.0, 49.3], 'itilaf', T.rusyaCoker);
	// BATI CEPHESI (1914-1918): kuzeydogu Fransa Almanya'nin
	isgal('isgalFransa', BAYRAKLAR.imparatorluk, T.batiIleri + VURUS * 0.2, VURUS * 1.6, [7.2, 50.6], 'merkez', T.almanyaCoker);
	ekle('italya', BAYRAKLAR.italyaKrallik, T.cephe, YER.roma, 'itilaf');
	// OSMANLI (Kasim 1914): Dogu Trakya ve Istanbul dahil
	ekle('osmanli', BAYRAKLAR.osmanli1844, T.osmanli, YER.istanbul, 'merkez', T.osmanliCoker);
	// Kafkasya (1916): Rusya Erzurum, Trabzon ve Van'i alir
	isgal('isgalKafkasya', BAYRAKLAR.rusya1914, T.kafkas, VURUS * 0.8, [44.5, 40.6], 'itilaf', T.rusyaCoker);
	// Guney (1914-1917): Misir Ingiliz himayesinde; Mezopotamya (Bagdat, Mart 1917) ve Filistin (Kudus, Aralik 1917) Britanya'nin
	ekle('misir', BAYRAKLAR.birlesikKrallik, T.guney, [31.2, 30.0], 'itilaf');
	isgal('isgalMezopotamya', BAYRAKLAR.birlesikKrallik, T.guney + VURUS * 0.25, VURUS * 1.1, YER.basra, 'itilaf', SURE + 1);
	isgal('isgalFilistin', BAYRAKLAR.birlesikKrallik, T.guney + VURUS * 0.5, VURUS * 0.9, [34.3, 29.6], 'itilaf', SURE + 1);
	return d;
};

// Dunya dolgulari (drop): her imparatorluk baskentinden dunyaya radyal yayilir
const dunyaDolgulari = (t: number): Dolgu[] => {
	const d: Dolgu[] = [];
	const ekle = (id: string, bayrak: BayrakTanimi, a: number, sure: number, merkez: LL, taraf: Dolgu['taraf'], kare = 13) => {
		if (t < a) return;
		d.push({bolge: RD(id), bayrak, acilma: il(t, a, sure, Easing.inOut(Easing.quad)), beyaz: 0.5 * aralik(t, a + sure * 0.6, a + sure + 0.4, 0.1, 0.35), merkez: dunya(merkez), taraf, cerceve: dokuCercevesi(merkez, kare)});
	};
	ekle('avusturyaDunya', DOKU.avusturya, 0, 0.01, YER.viyana, 'merkez');
	ekle('almanyaDunya', DOKU.almanya, 0, 0.01, YER.berlin, 'merkez');
	ekle('sirbistanDunya', DOKU.sirbistan, 0, 0.01, YER.belgrad, 'itilaf');
	ekle('rusyaDunya', DOKU.rusya, T.dunya - 0.3, VURUS * 2.5, YER.petersburg, 'itilaf', 40);
	ekle('fransaDunya', DOKU.fransa, T.dunya + VURUS * 0.5, VURUS * 3, YER.paris, 'itilaf');
	ekle('belcikaDunya', DOKU.belcika, T.dunya + VURUS * 1.5, VURUS * 2, YER.bruksel, 'itilaf');
	ekle('britanyaDunya', DOKU.britanya, T.dunya, VURUS * 3.5, YER.londra, 'itilaf');
	// Almanya'nin somurgeleri (Kamerun, Togo, Guneybati ve Dogu Afrika) Berlin'den yayilir
	ekle('almanyaDunya', DOKU.almanya, T.dunya + VURUS, VURUS * 2.5, YER.berlin, 'merkez');
	return d;
};

const dolguGorunumu = (taraf: Dolgu['taraf'], guc: number, isgal = false) => ({
	kenarRenk: '#FFFFFF',
	// isgal edilen yerin eski siniri ince kalir: dolgu isgalcinin topragi gibi okunur
	kenarKalinlik: isgal ? 1.2 : 2.2,
	kenarOpaklik: isgal ? 0.45 : 0.9,
	golge: isgal ? null : {renk: 'rgba(0,0,0,0.42)', bulaniklik: 12, kayma: 7},
	icGolge: isgal ? 0.08 : 0.16,
	kenarParlama: {renk: taraf === 'itilaf' ? ITILAF : MERKEZ, kalinlik: 9, bulaniklik: 9, opaklik: Math.min(1, (isgal ? 0.3 : 0.55) * guc)},
});

const Harita: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	const donustur = ekranDonusumu(kamera, ODAK);
	// Blue Marble okyanusu golge kaldirmayla acik maviye cekilir (Kural 14: karanlik yok)
	const gorunum = {parlaklik: 1.32, kontrast: 1.05, doygunluk: 1.3, golgeKaldirma: 'rgb(34, 84, 140)'};
	// dunya ve Avrupa dolgulari kamera olcegine gore capraz gecer
	const dunyaPayi = 1 - il(kamera.olcek, 13, 8, Easing.linear);
	const nabiz = 1 + 0.8 * kick(t) + 0.4 * trampet(t);
	const dolgular: (Dolgu & {katman: number})[] = [];
	if (dunyaPayi > 0.001) for (const x of dunyaDolgulari(t)) dolgular.push({...x, opak: (x.opak ?? 1) * dunyaPayi, katman: 1});
	if (dunyaPayi < 0.999) for (const x of avrupaDolgulari(t)) dolgular.push({...x, opak: (x.opak ?? 1) * (1 - dunyaPayi), katman: 0});
	return (
		<AbsoluteFill>
			<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={gorunum} />
			<AbsoluteFill style={{background: 'rgb(160, 215, 245)', mixBlendMode: 'soft-light', opacity: 0.32}} />
			{dolgular.map((x, i) => (
				<BayrakDolgu
					key={`${x.katman}-${x.bolge.id}-${x.bayrak.ad}-${i}`}
					bolge={x.bolge}
					bayrak={x.bayrak}
					donustur={donustur}
					olcek={kamera.olcek}
					opaklik={x.opak ?? 1}
					acilma={x.acilma ?? 1}
					acilmaMerkezi={x.merkez}
					cerceve={x.cerceve}
					beyazlama={x.beyaz ?? 0}
					gorunum={dolguGorunumu(x.taraf, nabiz, x.isgal)}
					kumas={{guc: 0.13, faz: t * 1.6, dalgaBoyu: x.katman ? 3 : 7}}
				/>
			))}
			<CokusIzleri t={t} donustur={donustur} />
		</AbsoluteFill>
	);
};

// coken imparatorluklarin eski sinirlari kesik beyaz cizgiyle kalir
const CokusIzleri: React.FC<{t: number; donustur: E}> = ({t, donustur}) => {
	const liste: [string, number][] = [
		['rusya', T.rusyaCoker],
		['almanya', T.almanyaCoker],
		['avusturya', T.avusturyaCoker],
		['osmanli', T.osmanliCoker],
	];
	return (
		<AbsoluteFill>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{liste.map(([id, a]) =>
					t < a + 0.1 ? null : (
						<path key={id} d={bolgeYolu(R(id), donustur)} fill="rgba(255,255,255,0.08)" stroke="#FFFFFF" strokeOpacity={0.85 * il(t, a + 0.1, 0.3)} strokeWidth={3} strokeDasharray="14 10" fillRule="evenodd" />
					),
				)}
			</svg>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kamera
// Kamera hic durmaz: olayda yaklasir (vurusa oturan itmeler), sahne degisirken iki yer arasinda geri cekilip yenisine dalar
// (ucus yayi), beklemelerde yavasca iter veya cekilir.
const K_KANCA = kam(17.0, 45.9, 80);
const GECISLER: {t: number; s: number; k: Kamera; e?: (x: number) => number; yay?: number}[] = [
	// kanca: A-H genis -> kursuna dogru hizlanarak Saraybosna'ya iter -> kursunla geri sicrar, fitil Viyana'ya giderken acilir
	{t: 0, s: T.ates, k: kam(17.9, 45.0, 122), e: Easing.in(Easing.quad), yay: 0},
	{t: T.ates + 0.06, s: T.kancaCikis - T.ates - 0.06, k: kam(16.9, 46.4, 86), e: Easing.out(Easing.cubic), yay: 0},
	// Berlin: ucus, sonra cek anina dogru iter
	{t: b(3.5), s: VURUS * 1.1, k: kam(14.8, 50.2, 92)},
	{t: b(4.6), s: VURUS * 1.4, k: kam(14.4, 50.0, 112), e: Easing.inOut(Easing.sin), yay: 0},
	// Belgrad: dalis, top atesinde iter
	{t: b(6), s: VURUS * 0.9, k: kam(19.4, 46.2, 104)},
	{t: b(7), s: VURUS * 1.0, k: kam(19.9, 45.6, 124), e: Easing.out(Easing.cubic), yay: 0},
	// Rusya: buyuk geri cekilme (Rusya yukselir)
	{t: b(8), s: VURUS * 1.3, k: kam(25.0, 50.4, 54)},
	{t: b(9), s: VURUS * 0.8, k: kam(25.2, 50.6, 46), e: Easing.out(Easing.cubic), yay: 0},
	// iki cephe: Almanya once Rusya'ya (kamera doguya iter), sonra batiya (kamera batiya savrulur)
	{t: b(9.75), s: VURUS * 0.6, k: kam(17.2, 50.4, 42)},
	{t: T.almanRusya, s: VURUS * 0.6, k: kam(20.0, 51.0, 52), e: Easing.out(Easing.cubic), yay: 0},
	{t: b(11), s: VURUS * 0.9, k: kam(12.5, 50.0, 42)},
	{t: T.donus, s: VURUS * 0.5, k: kam(7.5, 49.6, 50), e: Easing.out(Easing.cubic), yay: 0},
	// Belcika: dalis ve itme
	{t: b(12.6), s: VURUS * 0.75, k: kam(2.6, 49.9, 74)},
	{t: b(13.4), s: VURUS * 0.9, k: kam(3.0, 50.2, 84), e: Easing.inOut(Easing.sin), yay: 0},
	// Londra: saat; drop oncesi iki kick'te kamera adim adim yaklasir
	{t: b(14.3), s: VURUS * 0.9, k: kam(1.6, 50.9, 98)},
	{t: T.saat, s: VURUS * 0.4, k: kam(1.45, 51.0, 104), e: Easing.out(Easing.cubic), yay: 0},
	{t: b(15.5), s: 0.14, k: kam(1.35, 51.05, 114), e: Easing.out(Easing.cubic), yay: 0},
	{t: b(16), s: 0.14, k: kam(1.25, 51.1, 126), e: Easing.out(Easing.cubic), yay: 0},
	// DROP: dunyaya geri cekilir, imparatorluklar yayilirken yavasca kayar
	{t: T.dunya, s: VURUS * 2.0, k: kam(28, 30, 11), e: Easing.bezier(0.55, 0, 0.2, 1), yay: 0},
	{t: T.dunya + VURUS * 2.0, s: T.dogu - T.dunya - VURUS * 2.0, k: kam(36, 30, 11.6), e: Easing.linear, yay: 0},
	// DOGU CEPHESI: dunyadan Polonya'ya dalis, ilerleyisi izleyen itme
	{t: T.dogu, s: VURUS * 0.85, k: kam(22.0, 51.6, 52), e: Easing.bezier(0.6, 0, 0.15, 1), yay: 0},
	{t: T.dogu + VURUS * 0.85, s: T.bati - T.dogu - VURUS * 0.85, k: kam(23.6, 52.0, 62), e: Easing.inOut(Easing.sin), yay: 0},
	// BATI CEPHESI: batiya ucus, istila sirasinda itme, yillar akarken Alplere kadar geri cekilme
	{t: T.bati, s: VURUS * 0.8, k: kam(4.4, 49.7, 104)},
	{t: T.bati + VURUS * 0.8, s: b(25) - T.bati - VURUS * 0.8, k: kam(4.5, 49.7, 126), e: Easing.inOut(Easing.sin), yay: 0},
	{t: b(25), s: T.osmanliGecis - b(25) - 0.05, k: kam(8.8, 47.4, 50), e: Easing.inOut(Easing.cubic), yay: 0},
	// OSMANLI: Istanbul'a ucus, Gelibolu'ya itme, doguya Kafkasya, guneye Mezopotamya ve Filistin
	{t: T.osmanliGecis, s: VURUS * 0.75, k: kam(30.2, 40.2, 60)},
	{t: T.osmanliGecis + VURUS * 0.75, s: T.kafkas - T.osmanliGecis - VURUS * 0.75, k: kam(29.2, 40.3, 70), e: Easing.inOut(Easing.sin), yay: 0},
	{t: T.kafkas, s: VURUS * 0.7, k: kam(41.0, 39.9, 82)},
	{t: T.kafkas + VURUS * 0.7, s: T.guney - T.kafkas - VURUS * 0.7, k: kam(41.4, 39.8, 94), e: Easing.inOut(Easing.sin), yay: 0},
	{t: T.guney, s: VURUS * 0.8, k: kam(38.6, 33.4, 40), yay: 0.25},
	{t: T.guney + VURUS * 0.8, s: T.cokus - T.guney - VURUS * 0.8, k: kam(39.2, 33.2, 46), e: Easing.inOut(Easing.sin), yay: 0},
	// COKUS: Avrupa ve Yakin Dogu'ya geri cekilir, her catlamada coken imparatorluga dogru sicrar
	{t: T.cokus, s: VURUS * 0.45, k: kam(24.6, 47.2, 28)},
	{t: T.rusyaCoker, s: VURUS * 0.45, k: kam(26.0, 48.0, 30), e: Easing.out(Easing.cubic), yay: 0},
	{t: T.almanyaCoker, s: VURUS * 0.45, k: kam(23.2, 47.8, 30.5), e: Easing.out(Easing.cubic), yay: 0},
	{t: T.avusturyaCoker, s: VURUS * 0.45, k: kam(23.8, 47.0, 31), e: Easing.out(Easing.cubic), yay: 0},
	{t: T.osmanliCoker, s: VURUS * 0.45, k: kam(25.2, 46.0, 31.5), e: Easing.out(Easing.cubic), yay: 0},
	{t: T.son, s: SURE - T.son, k: kam(24.5, 47.0, 27), e: Easing.out(Easing.quad), yay: 0},
];
// ucus: iki yer arasindaki mesafe ekrandan buyukse kamera gecisin ortasinda geri cekilir (uzaklasma - yaklasma)
const ucus = (a: Kamera, c: Kamera, u: number, yayDerinligi?: number): Kamera => {
	const k = kameraYorumla(a, c, u);
	const enKucuk = Math.min(a.olcek, c.olcek);
	const mesafe = Math.hypot(c.x - a.x, c.y - a.y) * enKucuk;
	const derinlik = yayDerinligi ?? sinirla(0.8 * Math.log(Math.max(1, mesafe / 420)), 0, 1.1);
	return {...k, olcek: k.olcek * Math.exp(-derinlik * Math.sin(Math.PI * u))};
};
const kameraAl = (t: number): Kamera => {
	let k = K_KANCA;
	for (const g of GECISLER) {
		if (t <= g.t) break;
		k = ucus(k, g.k, il(t, g.t, g.s, g.e ?? Easing.bezier(0.45, 0, 0.15, 1)), g.yay);
	}
	return k;
};

// sarsinti: kursun, cek, top atesi, drop, cephe patlamalari ve cokuslerde
const sarsinti = (t: number): Nokta => {
	let s = 0;
	const ekle = (a: number, g: number, sure = 0.32) => {
		if (t >= a) s += Math.max(0, 1 - (t - a) / sure) * g;
	};
	ekle(T.ates, 16);
	ekle(T.cek, 5);
	ekle(T.savas, 8);
	ekle(b(7.5), 5);
	ekle(T.rusya, 9);
	ekle(T.belcika, 7);
	ekle(T.drop, 22, 0.5);
	for (const k of [21.25, 21.75, 22.25, 24.25, 25.75, 27.75, 28.35, 29.1, 30.1, 30.5]) ekle(b(k), 6, 0.25);
	for (const a of [T.rusyaCoker, T.almanyaCoker, T.avusturyaCoker, T.osmanliCoker]) ekle(a, 12);
	if (s <= 0.01) return [0, 0];
	return [Math.sin(t * 93) * s, Math.cos(t * 71) * s];
};

// vurus itmeleri: her kick'te ekran hafifce yaklasir, buyuk olaylarda belirgin bir zum darbesi
const zumDarbesi = (t: number) => {
	let z = 1.012 + (t < T.drop ? 0.022 : 0.04) * kick(t);
	const darbe = (a: number, g: number, sure = 0.36) => {
		z += g * yay(t, a, sure);
	};
	darbe(T.ates, 0.07);
	darbe(T.rusya, 0.05);
	darbe(T.belcika, 0.04);
	darbe(T.drop, 0.08, 0.45);
	darbe(T.gun37, 0.04);
	darbe(T.doguIleri, 0.035);
	darbe(T.batiIleri, 0.035);
	darbe(T.osmanli, 0.04);
	for (const a of [T.rusyaCoker, T.almanyaCoker, T.avusturyaCoker, T.osmanliCoker]) darbe(a, 0.05);
	return z;
};

// ---------------------------------------------------------------- fitil: baskentten baskente yanan ittifak zinciri
type FitilNoktasi = {ll: LL; t: number};
const FITIL: FitilNoktasi[] = [
	{ll: YER.saraybosna, t: T.ates},
	{ll: YER.viyana, t: T.fitilViyana},
	{ll: YER.viyana, t: b(3.6)},
	{ll: YER.berlin, t: b(4.6)},
	{ll: YER.berlin, t: b(5.5)},
	{ll: YER.viyana, t: b(6.25)},
	{ll: YER.belgrad, t: T.savas},
	{ll: YER.belgrad, t: b(8.1)},
	{ll: YER.petersburg, t: T.rusya},
	{ll: YER.petersburg, t: b(9.5)},
	{ll: YER.berlin, t: T.almanRusya},
	{ll: YER.berlin, t: T.donus},
	{ll: YER.paris, t: b(12.5)},
	{ll: YER.paris, t: b(12.6)},
	{ll: YER.bruksel, t: T.belcika},
	{ll: YER.bruksel, t: b(14.3)},
	{ll: YER.londra, t: b(15)},
];
// iki baskent arasi kavisli yol (dunya birimi): kirisin dikine kucuk sapma
const kavis = (a: Nokta, c: Nokta, u: number): Nokta => {
	const mx = (a[0] + c[0]) / 2;
	const my = (a[1] + c[1]) / 2;
	const dx = c[0] - a[0];
	const dy = c[1] - a[1];
	const kx = mx - dy * 0.18;
	const ky = my + dx * 0.18;
	const v = 1 - u;
	return [v * v * a[0] + 2 * v * u * kx + u * u * c[0], v * v * a[1] + 2 * v * u * ky + u * u * c[1]];
};
// fitilin t anindaki izi (dunya noktalari) ve basi
const fitilIzi = (t: number): {iz: Nokta[][]; bas: Nokta | null; hiz: number} => {
	const iz: Nokta[][] = [];
	let bas: Nokta | null = null;
	let hiz = 0;
	for (let i = 0; i < FITIL.length - 1; i++) {
		const p = FITIL[i];
		const q = FITIL[i + 1];
		if (t < p.t) break;
		const a = dunya(p.ll);
		const c = dunya(q.ll);
		const ayni = Math.hypot(c[0] - a[0], c[1] - a[1]) < 1e-6;
		const u = sinirla((t - p.t) / Math.max(1e-6, q.t - p.t), 0, 1);
		const ue = Easing.inOut(Easing.sin)(u);
		if (ayni) {
			bas = a;
			continue;
		}
		const n = 28;
		const parca: Nokta[] = [];
		for (let j = 0; j <= n; j++) {
			const v = (j / n) * ue;
			parca.push(kavis(a, c, v));
		}
		iz.push(parca);
		bas = kavis(a, c, ue);
		if (u > 0 && u < 1) hiz = 1;
	}
	if (t < FITIL[0].t) bas = dunya(YER.saraybosna);
	return {iz, bas, hiz};
};

const Fitil: React.FC<{t: number; e: E; opak: number}> = ({t, e, opak}) => {
	if (opak <= 0.001) return null;
	const {iz, bas, hiz} = fitilIzi(t);
	const yollar = iz.map((p) => 'M' + p.map((q) => e(q[0], q[1]).map((v) => v.toFixed(1)).join(',')).join('L'));
	const [bx, by] = bas ? e(bas[0], bas[1]) : [0, 0];
	const nab = 1 + 0.35 * hat(t) + 0.6 * kick(t);
	const parcaciklar: React.ReactNode[] = [];
	if (bas) {
		const kare = Math.floor(t * FPS);
		for (let i = 0; i < 16; i++) {
			const omur = 0.35;
			const dogum = (kare - i * 2) / FPS;
			const yas = t - dogum;
			if (yas < 0 || yas > omur) continue;
			const tohum = Math.floor(dogum * FPS);
			const aci = rastgele(tohum) * Math.PI * 2;
			const hizP = (90 + 180 * rastgele(tohum + 7)) * (1 + 0.6 * hiz);
			const x = bx + Math.cos(aci) * hizP * yas;
			const y = by + Math.sin(aci) * hizP * yas + 260 * yas * yas;
			const o = 1 - yas / omur;
			parcaciklar.push(<circle key={i} cx={x} cy={y} r={2.2 + 3 * o} fill={i % 3 === 0 ? '#FFFFFF' : KIVILCIM_ISIK} opacity={o} />);
		}
	}
	return (
		<AbsoluteFill style={{opacity: opak}}>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{/* yanip kalan iz: koyu kenar, sari isik, beyaz cekirdek ve akan kivilcim deseni */}
				{yollar.map((d, i) => (
					<g key={i}>
						<path d={d} fill="none" stroke="rgba(10,8,4,0.55)" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
						<path d={d} fill="none" stroke={KIVILCIM_ISIK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" style={{filter: 'blur(6px)'}} opacity={0.85} />
						<path d={d} fill="none" stroke={KIVILCIM_ISIK} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />
						<path d={d} fill="none" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="16 22" strokeDashoffset={-t * 140} />
					</g>
				))}
				{parcaciklar}
				{bas ? (
					<g>
						<circle cx={bx} cy={by} r={34 * nab} fill="#FFFFFF" opacity={0.5} style={{filter: 'blur(14px)'}} />
						<circle cx={bx} cy={by} r={15 * nab} fill={KIVILCIM} />
						<circle cx={bx} cy={by} r={7 * nab} fill="#FFFFFF" />
					</g>
				) : null}
			</svg>
		</AbsoluteFill>
	);
};

// fitil bir baskente vardiginda halka dalgasi
const Varislar: React.FC<{t: number; e: E}> = ({t, e}) => {
	const varis: [LL, number][] = [
		[YER.viyana, T.fitilViyana],
		[YER.berlin, b(4.6)],
		[YER.belgrad, T.savas],
		[YER.petersburg, T.rusya],
		[YER.berlin, T.almanRusya],
		[YER.paris, b(12.5)],
		[YER.bruksel, T.belcika],
		[YER.londra, T.drop],
	];
	return (
		<AbsoluteFill>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{varis.map(([ll, a], i) => {
					if (t < a || t > a + 0.6) return null;
					const [x, y] = e(...dunya(ll));
					const u = (t - a) / 0.6;
					return <circle key={i} cx={x} cy={y} r={20 + 230 * Easing.out(Easing.cubic)(u)} fill="none" stroke="#FFFFFF" strokeWidth={9 * (1 - u)} opacity={1 - u} />;
				})}
			</svg>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- toplar
type TopTuru = 'avusturya' | 'sirbistan' | 'almanya' | 'rusya' | 'fransa' | 'belcika' | 'britanya' | 'osmanli' | 'italya';
// toplar da donem bayraklariyla (Avusturya-Macaristan iki armali sivil sancak, Rusya 1914 kantonlu, Sirbistan armali devlet bayragi)
const TOP_ZEMIN: Record<TopTuru, TopZemini> = {
	avusturya: {tur: 'resim', dosya: 'Ortak/Bayrak/AvusturyaMacaristanSivilSancak1869.png', oran: 1.5, odak: [0.5, 0.44]},
	sirbistan: {tur: 'resim', dosya: 'Ortak/Bayrak/SirbistanDevletBayragi1882.png', oran: 1.5, odak: [0.62, 0.5]},
	almanya: {tur: 'resim', dosya: 'Ortak/Bayrak/ImparatorlukRenkleriBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
	rusya: {tur: 'resim', dosya: 'Ortak/Bayrak/RusyaBayragi1914.png', oran: 1.5, odak: [0.36, 0.5]},
	fransa: {tur: 'resim', dosya: 'Ortak/Bayrak/FransaBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
	belcika: {tur: 'resim', dosya: 'Ortak/Bayrak/BelcikaBayragi.svg', oran: 900 / 780, olcek: 1.0, odak: [0.5, 0.5]},
	britanya: {tur: 'resim', dosya: 'Ortak/Bayrak/BirlesikKrallikBayragi.png', oran: 1280 / 768, olcek: 1.02, odak: [0.5, 0.5], renk: '#012169'},
	osmanli: {tur: 'resim', dosya: 'Ortak/Bayrak/OsmanliBayragi1844.svg', oran: 1.5, olcek: 1.0, odak: [0.42, 0.5], renk: '#E30A17'},
	italya: {tur: 'resim', dosya: 'Ortak/Bayrak/ItalyaKrallikBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
};

type TopDurumu = {
	tur: TopTuru;
	x: number;
	y: number;
	cap: number;
	ifade: GozIfadesi;
	bakis: [number, number];
	egim: number;
	ezilme: number;
	opak: number;
	ter: number;
	catlak: number; // 0-1 cokus (ikiye ayrilma)
	etiket?: number; // 0-1 ulke adi gorunurlugu
	etiketBoyut?: number;
};

// top bir duraktan sonrakine yumusakca gecer: [baslangic, yer, gecis suresi]
const durakYeri = (t: number, duraklar: [number, LL, number?][]): LL => {
	let ll = duraklar[0][1];
	for (let i = 1; i < duraklar.length; i++) {
		const [a, hedef, sure = VURUS * 0.9] = duraklar[i];
		if (t <= a) break;
		const u = il(t, a, sure);
		ll = [karis(ll[0], hedef[0], u), karis(ll[1], hedef[1], u)];
	}
	return ll;
};

// topun cap'i kamera yakinligina gore (Shorts'ta okunur kalacak sekilde sinirli)
const capAl = (olcek: number, carpan = 1) => sinirla(70 + olcek * 1.65, 130, 280) * carpan;

// sahne pencereleri: top bu araliklarda gorunur (pop giris ve cikis)
type Pencere = [number, number];
const gorunurlukP = (t: number, pencereler: Pencere[]) => {
	let v = 0;
	for (const [a, c] of pencereler) {
		if (t < a || t > c + 0.25) continue;
		const g = il(t, a, 0.32, geriE);
		const cik = 1 - il(t, c, 0.22, Easing.in(Easing.quad));
		v = Math.max(v, g * cik);
	}
	return v;
};

const LLkaris = (a: LL, c: LL, u: number): LL => [karis(a[0], c[0], u), karis(a[1], c[1], u)];

const toplar = (t: number, e: E, kamera: Kamera): TopDurumu[] => {
	const tl: TopDurumu[] = [];
	const ol = kamera.olcek;
	const yer = (ll: LL): Nokta => e(...dunya(ll));
	const temel = (tur: TopTuru, ll: LL, carpan: number, pencereler: Pencere[], ek: Partial<TopDurumu> = {}): TopDurumu | null => {
		const g = gorunurlukP(t, pencereler);
		if (g <= 0.001) return null;
		const [x, y] = yer(ll);
		return {tur, x, y: y - dans(t, 16 * carpan), cap: capAl(ol, carpan) * g, ifade: 'normal', bakis: [0, 0], egim: Math.sin(t * 3 + carpan * 5) * 3, ezilme: 0.12 * kick(t), opak: 1, ter: 0, catlak: 0, ...ek};
	};
	const ekle = (d: TopDurumu | null) => {
		if (d) tl.push(d);
	};
	// sahneler
	const dogu = t >= T.dogu && t < T.bati;
	const bati = t >= T.bati && t < T.osmanliGecis;

	// AVUSTURYA-MACARISTAN: kancada buyuk, kursunda ziplar; Galicya'da Rusya'ya, Isonzo'da Italya'ya karsi savasir
	{
		const zip = yay(t, T.ates, 0.42) * 30;
		const sok = aralik(t, T.ates, b(3.6), 0.02, 0.2);
		let ifade: GozIfadesi = sok > 0.5 ? 'iri' : t > T.cek && t < T.drop ? 'kisik' : 'normal';
		let bakis: [number, number] = t < T.ates ? [0.35, 0.55] : t < b(3.6) ? [0.15, 0.85] : t < b(6) ? [-0.3, -0.7] : [0.75, 0.45];
		if (dogu) [ifade, bakis] = ['kisik', [0.9, -0.35]];
		if (bati) [ifade, bakis] = [t >= T.italya + 0.05 && t < T.italya + VURUS * 0.85 ? 'iri' : 'kisik', [-0.95, 0.3]];
		const ll = durakYeri(t, [
			[0, [15.9, 46.3]],
			[b(3.6), [16.6, 47.4]],
			[b(19.9), [19.6, 49.3], 0.01],
			[b(21), [21.0, 49.5], VURUS],
			[b(24.5), [15.7, 46.9], 0.01],
			[T.cokus, [17.2, 47.6], 0.01],
		]);
		const d = temel('avusturya', ll, t < b(3.6) ? 1.22 : dogu ? 0.95 : 1, [
			[-1, T.dunya],
			[b(20.3), T.bati - 0.06],
			[b(25.1), T.osmanliGecis - 0.06],
			[T.cokus + 0.05, T.avusturyaCoker + 0.9],
		], {ifade, bakis, ezilme: 0.12 * kick(t) - 0.15 * yay(t, T.ates, 0.3) + 0.22 * yay(t, T.ates + 0.3, 0.25), etiket: 1 - il(t, b(3.1), 0.3), etiketBoyut: 52});
		if (d) {
			d.y -= zip;
			d.catlak = il(t, T.avusturyaCoker, 0.7, Easing.in(Easing.quad));
			ekle(d);
		}
	}
	// SIRBISTAN
	ekle(temel('sirbistan', [21.4, 42.3], 0.82, [[b(6.2), T.dunya]], {
		ifade: t >= T.savas && t < T.rusya ? 'iri' : 'normal',
		bakis: t < T.rusya ? [-0.6, -0.4] : [0.7, -0.6],
		ezilme: 0.12 * kick(t) + 0.25 * yay(t, T.savas, 0.3) + 0.15 * yay(t, b(7.5), 0.25),
		ter: aralik(t, T.savas, T.rusya + 0.2, 0.1, 0.2),
		etiket: aralik(t, b(6.3), b(10), 0.2, 0.2),
	}));
	// ALMANYA: Berlin'de cek uzatir, Belcika'dan gecer; savasta once doguya (Polonya), sonra batiya (kuzey Fransa) yuvarlanir
	{
		const yB = il(t, T.belcika - VURUS * 0.667, VURUS * 1.15, Easing.inOut(Easing.cubic));
		const yD = il(t, T.doguIleri, VURUS, Easing.inOut(Easing.cubic));
		const yW = il(t, T.batiIleri, VURUS * 0.75, Easing.inOut(Easing.cubic));
		let ll: LL;
		let egim: number;
		let hop: number;
		if (t < T.dogu) {
			ll = LLkaris([10.8, 51.4], [2.0, 49.0], yB);
			egim = -yB * 360 + (t >= T.cek && t < b(6.5) ? 10 * aralik(t, T.cek - 0.1, b(6.5), 0.12, 0.2) : 0);
			hop = 50 * yay(t, T.belcika - VURUS * 0.667, VURUS * 1.15);
		} else if (t < T.bati) {
			ll = LLkaris([16.6, 52.9], [20.4, 53.0], yD);
			egim = yD * 360;
			hop = 46 * yay(t, T.doguIleri, VURUS);
		} else if (t < T.cokus) {
			ll = LLkaris([10.4, 51.0], [8.6, 50.55], yW);
			egim = -yW * 360;
			hop = 46 * yay(t, T.batiIleri, VURUS * 0.75);
		} else {
			ll = [11.2, 51.2];
			egim = 0;
			hop = 0;
		}
		egim += Math.sin(t * 3) * 3;
		let ifade: GozIfadesi = t >= T.almanRusya && t < T.drop ? 'kisik' : 'normal';
		let bakis: [number, number] = t < T.cek ? [0.3, 0.3] : t < b(7) ? [0.75, 0.55] : t < T.almanRusya ? [0.2, 0] : t < T.donus ? [1, -0.25] : [-1, 0.1];
		if (dogu) [ifade, bakis] = ['kisik', [1, -0.1]];
		if (bati) [ifade, bakis] = ['kisik', [-1, 0.15]];
		const d = temel('almanya', ll, 1, [[T.berlin, b(6.4)], [b(9.9), T.dunya], [b(20.1), T.bati - 0.06], [b(22.9), T.osmanliGecis - 0.06], [T.cokus + 0.05, T.almanyaCoker + 0.9]], {
			ifade,
			bakis,
			egim,
			ter: bati ? il(t, T.cephe + 0.2, 1.6) : 0,
			etiket: aralik(t, T.berlin + 0.1, T.cek + 0.9, 0.2, 0.2),
		});
		if (d) {
			d.y -= hop;
			d.catlak = il(t, T.almanyaCoker, 0.7, Easing.in(Easing.quad));
			ekle(d);
		}
	}
	// RUSYA: buyuk yukselir ("BROTHER!"); Polonya'dan geri itilir ("NYET!"); Kafkasya'da Osmanli'ya karsi ilerler
	{
		const ll = durakYeri(t, [
			[0, [29.6, 53.4]],
			[T.almanRusya - 0.3, [27.8, 53.2]],
			[b(20), [24.6, 53.5], 0.01],
			[b(21), [28.2, 54.1], VURUS * 1.25],
			[b(28.3), [47.0, 42.0], 0.01],
			[b(28.75), [45.9, 41.75], VURUS * 0.8],
			[T.cokus, [35.0, 55.0], 0.01],
		]);
		const yuksel = il(t, T.rusya, 0.4, geriE);
		let ifade: GozIfadesi = t >= T.donus && t < T.drop ? 'iri' : t >= T.almanRusya && t < T.donus ? 'kisik' : 'normal';
		let bakis: [number, number] = t < T.almanRusya ? [-0.8, 0.55] : [-1, 0.0];
		if (dogu) [ifade, bakis] = [t >= b(21) ? 'iri' : 'kisik', [-1, 0.1]];
		if (t >= T.kafkas && t < T.cokus) [ifade, bakis] = ['kisik', [-1, 0.25]];
		const carpan = dogu ? 1.15 : t >= T.kafkas && t < T.cokus ? 1.0 : 1.35;
		const d = temel('rusya', ll, carpan, [[T.rusya, T.dunya], [b(20.2), T.bati - 0.06], [b(28.4), T.guney - 0.06], [T.cokus + 0.05, T.rusyaCoker + 0.9]], {
			ifade,
			bakis,
			ezilme: 0.12 * kick(t) + 0.3 * yay(t, b(21.25), 0.3),
			etiket: aralik(t, T.rusya + 0.15, b(12), 0.2, 0.2),
		});
		if (d) {
			if (t < T.dunya) d.y += (1 - yuksel) * 140;
			d.catlak = il(t, T.rusyaCoker, 0.7, Easing.in(Easing.quad));
			ekle(d);
		}
	}
	// FRANSA (kepi): 1914'te "AGAIN?!", Marne'da "NON!"
	{
		const ll = durakYeri(t, [[0, [2.4, 47.3]], [b(12.6), [0.5, 46.6]], [b(22.8), [1.1, 48.1], 0.01]]);
		ekle(temel('fransa', ll, 0.95, [[b(11.1), T.dunya], [b(22.9), T.osmanliGecis - 0.06]], {
			ifade: t >= T.donus && t < T.drop ? 'iri' : bati ? (t < T.cephe ? 'iri' : 'kisik') : 'normal',
			bakis: bati ? [1, 0.2] : [0.9, -0.5],
			ezilme: 0.12 * kick(t) - 0.2 * yay(t, b(12.2), 0.3) - 0.2 * yay(t, b(23.75), 0.3),
			ter: bati ? il(t, T.cephe + 0.2, 1.6) : 0,
			etiket: aralik(t, b(11.2), b(14.3), 0.2, 0.2),
		}));
	}
	// BELCIKA: Almanya uzerinden gecerken ezilir
	ekle(temel('belcika', [4.6, 50.95], 0.72, [[b(12.75), T.dunya]], {
		ifade: t >= T.belcika ? 'kisik' : 'iri',
		bakis: t < T.belcika ? [0.9, 0] : [0.6, -0.5],
		ezilme: 0.1 * kick(t) + 0.5 * aralik(t, T.belcika - 0.05, T.belcika + 0.45, 0.04, 0.3),
		etiket: aralik(t, b(12.9), b(15.2), 0.2, 0.2),
	}));
	// BRITANYA (silindir sapka ve monokl): cep saati ve "TIME'S UP."; Bati Cephesi; Gelibolu'da donanma; Misir'dan Filistin'e
	{
		const geri = il(t, b(28.05), VURUS * 0.7, Easing.in(Easing.quad));
		const ll = durakYeri(t, [[0, [-1.6, 52.4]], [b(22.8), [0.0, 51.7], 0.01], [b(26.95), [23.2, 38.7], 0.01], [b(29.5), [30.4, 28.9], 0.01]]);
		const gelibolu = t >= T.osmanli && t < T.kafkas;
		const llG: LL = gelibolu ? [ll[0] - 0.9 * geri, ll[1] - 0.3 * geri] : ll;
		ekle(temel('britanya', llG, t >= T.osmanliGecis ? 0.95 : bati ? 0.85 : 1.05, [[b(14.3), T.dunya], [b(23.5), T.osmanliGecis - 0.06], [b(27.15), b(28.45)], [b(29.8), T.cokus - 0.06]], {
			ifade: gelibolu && t >= b(28) ? 'iri' : t >= T.drop ? 'kisik' : 'normal',
			bakis: bati ? [1, 0.25] : gelibolu ? [1, 0.1] : t >= T.guney ? [0.75, -0.6] : t < T.drop ? [0.75, 0.75] : [0.9, -0.2],
			ezilme: 0.12 * kick(t) + 0.3 * yay(t, T.drop, 0.3) + 0.3 * yay(t, b(28), 0.3),
			ter: bati ? il(t, T.cephe + 0.4, 1.6) : 0,
			etiket: aralik(t, b(14.4), T.dunya, 0.2, 0.2),
		}));
	}
	// OSMANLI: Kasim 1914'te Merkez tarafina ziplar; Gelibolu'da direnir ("HAYIR!"), Kafkasya'da Rusya, guneyde Britanya
	{
		const ll = durakYeri(t, [[0, [31.6, 39.8]], [T.kafkas, [35.8, 39.2], VURUS * 0.7], [T.guney, [37.9, 35.6], VURUS * 0.8], [T.cokus, [32.6, 39.3], 0.01]]);
		const ifade: GozIfadesi = t >= T.gelibolu && t < T.kafkas ? 'kisik' : t >= T.kafkas + VURUS * 0.6 && t < T.cokus ? 'iri' : 'normal';
		const bakis: [number, number] = t < T.kafkas ? [-1, 0.05] : t < T.guney ? [1, -0.15] : t < T.cokus ? [-0.6, 0.7] : [-0.9, -0.3];
		const d = temel('osmanli', ll, 1.05, [[T.osmanli - 0.1, T.cokus - 0.06], [T.cokus + 0.05, T.osmanliCoker + 0.9]], {
			ifade,
			bakis,
			ezilme: 0.12 * kick(t) - 0.2 * yay(t, b(27.75), 0.3),
			etiket: aralik(t, T.osmanli, T.kafkas - 0.1, 0.2, 0.2),
		});
		if (d) {
			d.y -= 70 * yay(t, T.osmanli - 0.05, 0.45);
			d.catlak = il(t, T.osmanliCoker, 0.7, Easing.in(Easing.quad));
			ekle(d);
		}
	}
	// ITALYA: Uclu Ittifak'ta Avusturya-Macaristan'in yaninda durur, Mayis 1915'te ayrilir ("BYE.") ve ona karsi savasir
	{
		const kac = il(t, T.italya + VURUS * 0.1, VURUS * 0.7, Easing.inOut(Easing.cubic));
		const ll = LLkaris([11.5, 45.9], [9.7, 44.7], kac);
		const d = temel('italya', ll, 0.9, [[b(25.05), T.osmanliGecis - 0.06]], {
			ifade: t >= T.italya + VURUS * 0.85 ? 'kisik' : 'mutlu',
			bakis: t < T.italya ? [0.8, -0.4] : t < T.italya + VURUS * 0.85 ? [-0.9, 0.3] : [1, -0.3],
			egim: -kac * 360 + Math.sin(t * 3) * 3,
			etiket: aralik(t, b(25.1), b(26.4), 0.2, 0.2),
		});
		if (d) {
			d.y -= 50 * yay(t, T.italya + VURUS * 0.1, VURUS * 0.7);
			ekle(d);
		}
	}
	return tl;
};

// Topu cizer; cokuste top iki yariya ayrilip duser
const Top: React.FC<{d: TopDurumu; kimlik: string}> = ({d, kimlik}) => {
	const ayar = {x: d.x, y: d.y, cap: d.cap, zemin: TOP_ZEMIN[d.tur], ifade: d.ifade, bakis: d.bakis, egim: d.egim, ezilme: d.ezilme, ter: d.ter, opaklik: d.opak};
	const aks = <Aksesuar d={d} kimlik={kimlik} />;
	if (d.catlak <= 0) {
		return (
			<>
				<UlkeTopu {...ayar} />
				{aks}
			</>
		);
	}
	// cokus: catlak cizgisi parlar, sonra iki yari ayrilir, doner ve duser
	const u = d.catlak;
	const ayril = Math.max(0, (u - 0.25) / 0.75);
	const o = 1 - ayril;
	const yari = (sol: boolean) => (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				clipPath: sol ? `polygon(0 0, ${d.x + d.cap * 0.05}px 0, ${d.x - d.cap * 0.08}px ${d.y - d.cap * 0.5}px, ${d.x + d.cap * 0.06}px ${d.y}px, ${d.x}px ${H}px, 0 ${H}px)` : `polygon(${d.x + d.cap * 0.05}px 0, ${W}px 0, ${W}px ${H}px, ${d.x}px ${H}px, ${d.x + d.cap * 0.06}px ${d.y}px, ${d.x - d.cap * 0.08}px ${d.y - d.cap * 0.5}px)`,
				transform: `translate(${(sol ? -1 : 1) * ayril * d.cap * 0.45}px, ${ayril * ayril * d.cap * 1.1}px) rotate(${(sol ? -1 : 1) * ayril * 24}deg)`,
				transformOrigin: `${d.x}px ${d.y}px`,
				opacity: o,
			}}
		>
			<UlkeTopu {...ayar} ifade="kapali" golge={false} />
			{aks}
		</div>
	);
	return (
		<>
			{yari(true)}
			{yari(false)}
			{u < 0.4 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: 1 - u / 0.4}}>
					<path
						d={`M${d.x + d.cap * 0.05},${d.y - d.cap} L${d.x - d.cap * 0.08},${d.y - d.cap * 0.5} L${d.x + d.cap * 0.06},${d.y}`}
						fill="none"
						stroke="#FFFFFF"
						strokeWidth={8}
						strokeLinejoin="miter"
						style={{filter: 'drop-shadow(0 0 10px #FFFFFF)'}}
					/>
				</svg>
			) : null}
		</>
	);
};

const Aksesuar: React.FC<{d: TopDurumu; kimlik: string}> = ({d, kimlik}) => {
	const s = {x: d.x, y: d.y, cap: d.cap, egim: d.egim, ezilme: d.ezilme, opaklik: d.opak, kimlik};
	if (d.tur === 'almanya') return <SivriMigfer {...s} />;
	if (d.tur === 'fransa') return <FransizKepi {...s} />;
	if (d.tur === 'britanya')
		return (
			<>
				<SilindirSapka {...s} />
				<Monokl {...s} bakis={d.bakis} />
			</>
		);
	return null;
};

// ulke adi: topun altinda, yerel golgeli (Kural 25: 1080p'de en az 30 px)
const UlkeAdi: React.FC<{d: TopDurumu}> = ({d}) => {
	const g = d.etiket ?? 0;
	if (g <= 0.01) return null;
	const boyut = d.etiketBoyut ?? 38;
	return (
		<div
			style={{
				position: 'absolute',
				left: d.x - 400,
				width: 800,
				top: d.y + 10,
				textAlign: 'center',
				fontFamily: yaziTipleri.etiket,
				fontWeight: 700,
				fontSize: boyut,
				letterSpacing: '0.08em',
				color: '#FFFFFF',
				WebkitTextStroke: `${boyut * 0.16}px ${MUREKKEP}`,
				paintOrder: 'stroke fill',
				textShadow: '0 4px 14px rgba(0,0,0,0.7)',
				opacity: g,
				transform: `translateY(${(1 - g) * 14}px)`,
			}}
		>
			{METIN.ulkeler[d.tur]}
		</div>
	);
};

// ---------------------------------------------------------------- balonlar
const BALONLAR: {tur: TopTuru; metin: string; a: number; c: number; bagir?: boolean; yon?: 1 | -1}[] = [
	{tur: 'avusturya', metin: METIN.balon.veliaht, a: b(1.75), c: b(3.5), bagir: true, yon: -1},
	{tur: 'almanya', metin: METIN.balon.cek, a: T.cekBalon, c: b(7), yon: 1},
	{tur: 'rusya', metin: METIN.balon.kardes, a: b(9.2), c: b(10.4), bagir: true, yon: -1},
	{tur: 'rusya', metin: METIN.balon.saskin, a: b(12.05), c: b(12.85), yon: -1},
	{tur: 'fransa', metin: METIN.balon.yine, a: b(12.2), c: b(13.3), bagir: true, yon: 1},
	{tur: 'belcika', metin: METIN.balon.belcika, a: b(13.35), c: b(14.75), bagir: true, yon: 1},
	{tur: 'britanya', metin: METIN.balon.sure, a: T.drop, c: T.dunya + 0.55, bagir: true, yon: 1},
	{tur: 'rusya', metin: METIN.balon.nyet, a: b(21.3), c: b(22.4), bagir: true, yon: -1},
	{tur: 'fransa', metin: METIN.balon.non, a: b(23.75), c: b(24.8), bagir: true, yon: 1},
	{tur: 'italya', metin: METIN.balon.italya, a: T.italya, c: b(26.2), yon: -1},
	{tur: 'osmanli', metin: METIN.balon.hayir, a: b(27.65), c: b(28.6), bagir: true, yon: -1},
];

const Balon: React.FC<{x: number; y: number; metin: string; u: number; bagir?: boolean; yon: 1 | -1; boyut?: number}> = ({x, y, metin, u, bagir = false, yon, boyut = 66}) => {
	if (u <= 0.01) return null;
	const harf = metin.length;
	const gen = Math.max(170, harf * boyut * 0.47 + 76);
	const yuk = boyut * 1.5;
	// balonun kuyrugu topa bakar; balon ekran icinde tutulur
	const bx = sinirla(x + yon * gen * 0.42, gen / 2 + 24, W - gen / 2 - 24);
	const by = y - yuk / 2 - 36;
	const s = 0.4 + 0.6 * geriE(Math.min(1, u * 1.4));
	let kenar: string;
	if (bagir) {
		// diken diken bagirma balonu
		const n = 18;
		const pts: string[] = [];
		for (let i = 0; i < n * 2; i++) {
			const a = (i / (n * 2)) * Math.PI * 2;
			const r = i % 2 === 0 ? 1.0 : 0.82;
			pts.push(`${(Math.cos(a) * (gen / 2 + 14) * r).toFixed(1)},${(Math.sin(a) * (yuk / 2 + 16) * r).toFixed(1)}`);
		}
		kenar = 'M' + pts.join('L') + 'Z';
	} else {
		const rx = gen / 2 + 8;
		const ry = yuk / 2 + 6;
		kenar = `M${-rx},0 A${rx},${ry} 0 1 1 ${rx},0 A${rx},${ry} 0 1 1 ${-rx},0 Z`;
	}
	const kx = x - bx;
	const ky = y - by + 6;
	const kuyruk = `M${-18},${yuk / 2 - 6} L${kx * 0.9},${ky * 0.9} L${18},${yuk / 2 - 2} Z`;
	return (
		<div style={{position: 'absolute', left: bx, top: by, width: 0, height: 0, transform: `scale(${s})`, opacity: Math.min(1, u * 3)}}>
			<svg width={10} height={10} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				<path d={kuyruk} fill="#FFFFFF" stroke={MUREKKEP} strokeWidth={7} strokeLinejoin="round" />
				<path d={kenar} fill="#FFFFFF" stroke={MUREKKEP} strokeWidth={7} strokeLinejoin="round" />
				<path d={kuyruk} fill="#FFFFFF" stroke="none" transform="translate(0 -4) scale(0.9)" />
			</svg>
			<div
				style={{
					position: 'absolute',
					left: -gen / 2,
					width: gen,
					top: -yuk / 2,
					height: yuk,
					lineHeight: `${yuk}px`,
					textAlign: 'center',
					fontFamily: omuz,
					fontWeight: 900,
					fontSize: boyut,
					letterSpacing: '0.02em',
					color: bagir ? '#D3122F' : MUREKKEP,
				}}
			>
				{metin}
			</div>
		</div>
	);
};

const Balonlar: React.FC<{tl: TopDurumu[]; t: number}> = ({tl, t}) => (
	<>
		{BALONLAR.map((x, i) => {
			const d = tl.find((q) => q.tur === x.tur);
			if (!d || t < x.a || t > x.c) return null;
			const u = aralik(t, x.a, x.c, 0.12, 0.12);
			return <Balon key={i} x={d.x} y={d.y - d.cap * 0.98} metin={x.metin} u={u} bagir={x.bagir} yon={x.yon ?? 1} />;
		})}
	</>
);

// ---------------------------------------------------------------- sahne nesneleri
// Saraybosna: kursun patlamasi (BANG) ve sehir isareti
const Saraybosna: React.FC<{t: number; e: E}> = ({t, e}) => {
	if (t > b(4)) return null;
	const [x, y] = e(...dunya(YER.saraybosna));
	const u = aralik(t, T.ates, b(3.2), 0.02, 0.3);
	const s = geriE(Math.min(1, (t - T.ates) / 0.22));
	const n = 14;
	const pts: string[] = [];
	for (let i = 0; i < n * 2; i++) {
		const a = (i / (n * 2)) * Math.PI * 2 + 0.2;
		const r = i % 2 === 0 ? 1 : 0.55 + 0.1 * rastgele(i);
		pts.push(`${(Math.cos(a) * 150 * r).toFixed(1)},${(Math.sin(a) * 112 * r).toFixed(1)}`);
	}
	const etiket = 1 - il(t, b(3.2), 0.3);
	return (
		<AbsoluteFill>
			{/* sehir noktasi ve adi (kursuna kadar fitil burada cizirdar) */}
			<div style={{position: 'absolute', left: x - 300, width: 600, top: y + 26, textAlign: 'center', opacity: etiket, fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: '0.1em', color: '#FFFFFF', WebkitTextStroke: `6px ${MUREKKEP}`, paintOrder: 'stroke fill'}}>
				SARAJEVO
			</div>
			{t >= T.ates && u > 0.01 ? (
				<div style={{position: 'absolute', left: x + 170, top: y - 70, width: 0, height: 0, transform: `scale(${s}) rotate(-8deg)`, opacity: u}}>
					<svg width={10} height={10} style={{position: 'absolute', overflow: 'visible'}}>
						<path d={'M' + pts.join('L') + 'Z'} fill={SARI} stroke={MUREKKEP} strokeWidth={8} strokeLinejoin="round" />
					</svg>
					<div style={{position: 'absolute', left: -150, width: 300, top: -56, textAlign: 'center', fontFamily: omuz, fontWeight: 900, fontSize: 92, lineHeight: '112px', color: '#D3122F', WebkitTextStroke: `3px ${MUREKKEP}`}}>{METIN.bang}</div>
				</div>
			) : null}
			{t >= T.ates && t < T.ates + 0.25 ? (
				<div style={{position: 'absolute', left: x - 260, top: y - 260, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,240,170,0.6) 30%, rgba(255,255,255,0) 70%)', opacity: 1 - (t - T.ates) / 0.25}} />
			) : null}
		</AbsoluteFill>
	);
};

// Aciga imzali cek: Almanya'dan Avusturya'ya ucar
const Cek: React.FC<{t: number; tl: TopDurumu[]}> = ({t, tl}) => {
	if (t < T.cek - 0.1 || t > b(7.4)) return null;
	const al = tl.find((q) => q.tur === 'almanya');
	const av = tl.find((q) => q.tur === 'avusturya');
	if (!al || !av) return null;
	const u = il(t, T.cek, VURUS * 0.9, Easing.inOut(Easing.cubic));
	const x0 = al.x + al.cap * 0.35;
	const y0 = al.y - al.cap * 0.45;
	const x1 = av.x + av.cap * 0.55;
	const y1 = av.y - av.cap * 1.05;
	const x = karis(x0, x1, u);
	const y = karis(y0, y1, u) - Math.sin(u * Math.PI) * 120;
	const g = aralik(t, T.cek - 0.1, b(7.4), 0.12, 0.2);
	const s = 0.6 + 0.4 * geriE(Math.min(1, (t - T.cek + 0.1) / 0.3));
	return (
		<div style={{position: 'absolute', left: x - 170, top: y - 78, width: 340, height: 156, transform: `rotate(${-10 + 14 * u + 4 * Math.sin(t * 7)}deg) scale(${s})`, opacity: g}}>
			<div style={{position: 'absolute', inset: 0, borderRadius: 10, background: 'linear-gradient(135deg, #E9FBF2 0%, #BFEBD6 100%)', border: `5px solid #1F6B47`, boxShadow: '0 0 0 4px #FFFFFF, 0 10px 26px rgba(0,0,0,0.45)'}} />
			<div style={{position: 'absolute', left: 16, right: 16, top: 12, height: 10, borderRadius: 5, background: 'repeating-linear-gradient(90deg, #1F6B47 0 6px, transparent 6px 12px)', opacity: 0.45}} />
			<div style={{position: 'absolute', left: 22, top: 34, fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 36, color: '#124330'}}>{METIN.cek.ust}</div>
			<div style={{position: 'absolute', left: 96, right: 26, top: 68, height: 4, background: '#124330'}} />
			<div style={{position: 'absolute', right: 22, bottom: 12, fontFamily: yaziTipleri.baslikItalik, fontStyle: 'italic', fontWeight: 500, fontSize: 32, color: '#124330'}}>{METIN.cek.alt}</div>
		</div>
	);
};

// Avusturya-Macaristan toplari Zemun'dan Belgrad'i doverken (28-29 Temmuz)
const TopAtesi: React.FC<{t: number; e: E}> = ({t, e}) => {
	if (t < b(6.6) || t > b(9)) return null;
	const g = aralik(t, b(6.6), b(9), 0.15, 0.25);
	const [zx, zy] = e(...dunya(YER.zemun));
	const [bx, by] = e(...dunya(YER.belgrad));
	const atesler = [T.savas, b(7.5), b(8)];
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: g}}>
			<AskeriSimge tur="top" x={zx - 120} y={zy - 40} boy={150} aci={12} renk="#2C2F36" kontur="#FFFFFF" konturKalinlik={4} />
			<AskeriSimge tur="top" x={zx - 20} y={zy + 50} boy={150} aci={16} renk="#2C2F36" kontur="#FFFFFF" konturKalinlik={4} />
			{atesler.map((a, i) => {
				if (t < a || t > a + 0.5) return null;
				const u = (t - a) / 0.5;
				return (
					<AskeriSimge key={i} tur="patlama" x={bx + (i - 1) * 40} y={by - 10 + i * 12} boy={90 + 180 * Easing.out(Easing.cubic)(u)} aci={i * 20} renk={i === 1 ? '#FFFFFF' : SARI} kontur={MUREKKEP} konturKalinlik={3} opaklik={1 - u} />
				);
			})}
		</svg>
	);
};

// Britanya'nin cep saati: 22.58'den 23.00'e, drop'ta caliar
const CepSaati: React.FC<{t: number; tl: TopDurumu[]}> = ({t, tl}) => {
	if (t < T.saat - 0.08 || t > T.dunya + 0.4) return null;
	const br = tl.find((q) => q.tur === 'britanya');
	if (!br) return null;
	const g = aralik(t, T.saat - 0.08, T.dunya + 0.4, 0.12, 0.25);
	const r = 92;
	const x = br.x + br.cap * 1.08;
	const y = br.y - br.cap * 0.78;
	// yelkovan: 58. dakikadan 60'a; drop oncesi iki kick'te ziplar
	let dakika = 58;
	if (t >= b(15.5)) dakika = 59;
	if (t >= b(16)) dakika = 59.5;
	if (t >= T.drop) dakika = 60;
	const ya = (dakika / 60) * 360;
	const aa = (330 + (dakika / 60) * 30) % 360;
	const cal = aralik(t, T.drop, T.drop + 0.6, 0.02, 0.4);
	const titre = cal * Math.sin(t * 90) * 6;
	const s = 0.5 + 0.5 * geriE(Math.min(1, (t - T.saat + 0.08) / 0.3));
	const el = (aci: number, boy: number, kal: number) => {
		const a = ((aci - 90) * Math.PI) / 180;
		return <line x1={0} y1={0} x2={Math.cos(a) * boy} y2={Math.sin(a) * boy} stroke={MUREKKEP} strokeWidth={kal} strokeLinecap="round" />;
	};
	return (
		<div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `translate(${titre}px, 0) scale(${s * (1 + 0.12 * cal)})`, opacity: g}}>
			<svg width={10} height={10} style={{position: 'absolute', overflow: 'visible'}}>
				<circle cx={0} cy={-r - 22} r={16} fill="none" stroke="#C99A2E" strokeWidth={8} />
				<rect x={-12} y={-r - 14} width={24} height={20} rx={4} fill="#E8C15A" stroke={MUREKKEP} strokeWidth={3} />
				<circle cx={0} cy={0} r={r + 12} fill="#E8C15A" stroke="#FFFFFF" strokeWidth={6} />
				<circle cx={0} cy={0} r={r + 12} fill="none" stroke={MUREKKEP} strokeWidth={3} />
				<circle cx={0} cy={0} r={r} fill={cal > 0.05 ? '#FFF7D1' : '#FFFFFF'} stroke="#8C6A1C" strokeWidth={4} />
				{Array.from({length: 12}, (_, i) => {
					const a = (i / 12) * Math.PI * 2;
					return <line key={i} x1={Math.cos(a) * r * 0.78} y1={Math.sin(a) * r * 0.78} x2={Math.cos(a) * r * 0.92} y2={Math.sin(a) * r * 0.92} stroke={MUREKKEP} strokeWidth={i % 3 === 0 ? 6 : 3} />;
				})}
				{el(aa, r * 0.5, 9)}
				{el(ya, r * 0.78, 6)}
				<circle cx={0} cy={0} r={7} fill="#D3122F" />
			</svg>
			<div style={{position: 'absolute', left: -200, width: 400, top: r + 22, textAlign: 'center', fontFamily: stencil, fontWeight: 900, fontSize: 60, lineHeight: '62px', color: '#FFFFFF', WebkitTextStroke: `8px ${MUREKKEP}`, paintOrder: 'stroke fill'}}>
				{METIN.saat.deger}
			</div>
			<div style={{position: 'absolute', left: -220, width: 440, top: r + 86, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 32, letterSpacing: '0.06em', color: SARI, WebkitTextStroke: `6px ${MUREKKEP}`, paintOrder: 'stroke fill'}}>
				{METIN.saat.anlam}
			</div>
		</div>
	);
};

// Cephe hatlari (sehir koordinatlarindan kaba, Kaynaklar.md; Veri/KartTanimi.py'deki isgal bolgeleriyle ayni hatlar)
// Bati Cephesi 1915-1917: Kuzey Denizi'nden Isvicre'ye
const BATI_HATTI: LL[] = [
	[2.75, 51.13], [2.86, 51.03], [2.88, 50.85], [2.88, 50.69], [2.81, 50.53], [2.78, 50.29], [2.65, 50.0], [2.79, 49.7], [3.0, 49.58],
	[3.32, 49.38], [3.79, 49.44], [4.03, 49.25], [4.55, 49.18], [5.03, 49.23], [5.38, 49.16], [5.6, 49.07], [5.54, 48.89], [6.06, 48.9],
	[6.8, 48.6], [6.9, 48.5], [7.1, 48.2], [7.1, 47.8], [7.15, 47.48],
];
// Dogu Cephesi 1915 sonu: Riga onunden Bukovina'ya
const DOGU_HATTI: LL[] = [
	[23.4, 57.0], [23.75, 56.75], [24.35, 56.72], [25.1, 56.6], [25.85, 56.45], [26.2, 56.1], [26.35, 55.9], [26.55, 55.75], [26.7, 55.5],
	[26.8, 55.0], [26.5, 54.6], [26.35, 54.45], [26.0, 54.0], [25.9, 53.5], [25.85, 53.1], [25.9, 52.6], [26.15, 52.15], [25.85, 51.7],
	[25.7, 51.2], [25.75, 50.8], [25.5, 50.45], [25.4, 50.05], [25.3, 49.7], [25.35, 49.3], [25.4, 49.05], [25.5, 48.75], [25.85, 48.45],
	[26.3, 48.2],
];
// Italya Cephesi: Stelvio'dan Trentino ve Karnik Alpleri uzerinden Isonzo'ya (1915-1917, sinir boyunca)
const ITALYA_HATTI: LL[] = [
	[10.45, 46.55], [10.75, 46.1], [11.1, 45.85], [11.7, 45.95], [12.3, 46.45], [12.9, 46.6], [13.45, 46.45], [13.6, 46.2], [13.6, 45.95], [13.58, 45.78],
];
// Kafkas Cephesi 1916 sonu: Karadeniz'den Iran sinirina
const KAFKAS_HATTI: LL[] = [
	[38.95, 41.1], [39.05, 40.6], [39.15, 40.15], [39.05, 39.75], [39.6, 39.35], [40.3, 39.15], [41.0, 38.95], [41.45, 38.65], [42.2, 38.65],
	[42.6, 38.25], [43.2, 37.9], [44.4, 37.4],
];

// Siper hatti: cizilerek belirir, her kick'te titrer ama yerinden oynamaz; yarim vuruslarda hat uzerinde patlamalar
const Cephe: React.FC<{t: number; e: E; hat: LL[]; a: number; c: number; patlamalar?: [number, number]; disYonu?: 1 | -1; tohum?: number}> = ({t, e, hat, a, c, patlamalar, disYonu = 1, tohum = 0}) => {
	if (t < a || t > c + 0.4) return null;
	const g = aralik(t, a, c + 0.4, 0.15, 0.4);
	const ciz = il(t, a, VURUS * 0.9, Easing.inOut(Easing.quad));
	const titre = 4 * kick(t);
	const pts = hat.map((ll, i) => {
		const [x, y] = e(...dunya(ll));
		return [x + Math.sin(i * 1.7 + t * 40) * titre, y] as Nokta;
	});
	const n = Math.max(2, Math.ceil(pts.length * ciz));
	const kismi = pts.slice(0, n);
	const d = 'M' + kismi.map((q) => q.map((v) => v.toFixed(1)).join(',')).join('L');
	// siper disleri: hat boyunca dik kisa cizgiler (dusman tarafina bakar)
	const disler: string[] = [];
	for (let i = 0; i < kismi.length - 1; i++) {
		const [x0, y0] = kismi[i];
		const [x1, y1] = kismi[i + 1];
		const L = Math.hypot(x1 - x0, y1 - y0);
		if (L < 1) continue;
		const ux = (x1 - x0) / L;
		const uy = (y1 - y0) / L;
		for (let s = 6; s < L; s += 18) {
			const px = x0 + ux * s;
			const py = y0 + uy * s;
			disler.push(`M${px.toFixed(1)},${py.toFixed(1)}L${(px - uy * 12 * disYonu).toFixed(1)},${(py + ux * 12 * disYonu).toFixed(1)}`);
		}
	}
	const pat: React.ReactNode[] = [];
	if (patlamalar) {
		for (let k = patlamalar[0]; k <= patlamalar[1]; k += 0.5) {
			const ka = b(k);
			if (t < ka || t > ka + 0.45) continue;
			const i = Math.floor(rastgele(k * 3 + tohum) * (pts.length - 1));
			const u = (t - ka) / 0.45;
			const [x, y] = pts[i];
			pat.push(<AskeriSimge key={k} tur="patlama" x={x + (rastgele(k + tohum) - 0.5) * 40} y={y} boy={70 + 120 * Easing.out(Easing.cubic)(u)} aci={k * 30} renk={k % 1 === 0 ? SARI : '#FFFFFF'} kontur={MUREKKEP} konturKalinlik={3} opaklik={1 - u} />);
		}
	}
	return (
		<AbsoluteFill style={{opacity: g}}>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<path d={d} fill="none" stroke="#FFFFFF" strokeWidth={20} strokeLinejoin="round" strokeLinecap="round" opacity={0.9} />
				<path d={d} fill="none" stroke="#3A2A1C" strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" />
				<path d={disler.join('')} fill="none" stroke="#3A2A1C" strokeWidth={5} strokeLinecap="round" />
				{pat}
			</svg>
		</AbsoluteFill>
	);
};

const Cepheler: React.FC<{t: number; e: E}> = ({t, e}) => (
	<>
		<Cephe t={t} e={e} hat={DOGU_HATTI} a={b(21.6)} c={T.bati - 0.1} patlamalar={[21.75, 22.25]} tohum={11} />
		<Cephe t={t} e={e} hat={BATI_HATTI} a={b(23.9)} c={T.osmanliGecis - 0.1} patlamalar={[24.5, 26.25]} />
		<Cephe t={t} e={e} hat={ITALYA_HATTI} a={b(25.7)} c={T.osmanliGecis - 0.05} patlamalar={[25.75, 26.25]} tohum={5} disYonu={-1} />
		<Cephe t={t} e={e} hat={KAFKAS_HATTI} a={b(29)} c={T.guney + 0.2} tohum={3} />
	</>
);

// tek tek patlamalar (muharebe yerleri): [yer, vurus]
const PATLAMALAR: [LL, number][] = [
	// Galicya: Avusturya-Macaristan toplari Rus hatlarini doger
	[[24.3, 50.9], 21.25], [[24.9, 51.3], 21.75], [[24.1, 50.4], 22.25],
	// Gelibolu: donanma kiyiyi doger, kiyi toplari gemileri vurur
	[[26.35, 40.2], 27.5], [[26.25, 40.05], 27.75],
	// Kafkasya: Sarikamis, sonra Rus ilerleyisinin ucunda Bayburt ve Erzincan (isgal dolgusunu kapatmaz)
	[[42.57, 40.33], 28.35], [[39.55, 39.75], 29.1], [[40.2, 40.25], 29.35],
	// Guney: Gazze, Kut, Bagdat, Kudus
	[[34.45, 31.5], 30], [[45.8, 32.5], 30.1], [[44.36, 33.31], 30.5], [[35.21, 31.77], 30.85],
];
const Patlamalar: React.FC<{t: number; e: E}> = ({t, e}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
		{PATLAMALAR.map(([ll, k], i) => {
			const a = b(k);
			if (t < a || t > a + 0.5) return null;
			const u = (t - a) / 0.5;
			const [x, y] = e(...dunya(ll));
			return <AskeriSimge key={i} tur="patlama" x={x} y={y} boy={90 + 170 * Easing.out(Easing.cubic)(u)} aci={i * 37} renk={i % 2 ? '#FFFFFF' : SARI} kontur={MUREKKEP} konturKalinlik={3} opaklik={1 - u} />;
		})}
	</svg>
);

// Avusturya-Macaristan toplari Galicya'da Rus hatlarina ates eder
const GalicyaTopcusu: React.FC<{t: number; e: E}> = ({t, e}) => {
	if (t < b(20.6) || t > T.bati) return null;
	const g = aralik(t, b(20.6), T.bati, 0.15, 0.2);
	const [x1, y1] = e(...dunya([22.6, 49.75]));
	const [x2, y2] = e(...dunya([23.3, 50.15]));
	const geri = (k: number) => 10 * yay(t, b(k), 0.2);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: g}}>
			<AskeriSimge tur="top" x={x1 - geri(21.25)} y={y1 + geri(21.25)} boy={130} aci={58} renk="#2C2F36" kontur="#FFFFFF" konturKalinlik={4} />
			<AskeriSimge tur="top" x={x2 - geri(21.75)} y={y2 + geri(21.75)} boy={130} aci={52} renk="#2C2F36" kontur="#FFFFFF" konturKalinlik={4} />
		</svg>
	);
};

// Gelibolu: Itilaf donanmasi Canakkale Bogazi'na girer, ates eder, vurulup geri cekilir (1915)
const Gelibolu: React.FC<{t: number; e: E}> = ({t, e}) => {
	if (t < T.osmanli || t > T.kafkas + 0.3) return null;
	const giris = il(t, T.osmanli, VURUS * 0.9, Easing.out(Easing.cubic));
	const geri = il(t, b(28.05), VURUS * 0.9, Easing.in(Easing.quad));
	const g = aralik(t, T.osmanli, T.kafkas + 0.3, 0.12, 0.3);
	const gemiler: [LL, number][] = [
		[[25.95, 40.0], 0],
		[[25.7, 39.82], 1],
		[[25.55, 40.12], 2],
	];
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: g}}>
			{gemiler.map(([ll, i]) => {
				const kay: LL = [ll[0] - 0.9 * (1 - giris) - 1.3 * geri, ll[1] - 0.15 * geri];
				const [x, y] = e(...dunya(kay));
				const vurul = yay(t, b(27.75) + i * 0.08, 0.3);
				const ates = yay(t, b(27.4) + i * 0.06, 0.18);
				return (
					<g key={i}>
						{ates > 0 ? <circle cx={x + 50} cy={y} r={14 + 26 * ates} fill="#FFFFFF" opacity={0.8 * ates} /> : null}
						<AskeriSimge tur="gemi" x={x} y={y + 6 * Math.sin(t * 4 + i)} boy={120} aci={90 + 14 * vurul} renk="#3B4350" kontur="#FFFFFF" konturKalinlik={4} opaklik={1 - 0.5 * geri} />
					</g>
				);
			})}
		</svg>
	);
};

// harita uzerindeki yer adi (nokta ve kucuk yazi, Kural 25: en az 30 px)
const YER_ADLARI: {ll: LL; ad: string; a: number; c: number; yon?: 1 | -1; ust?: boolean}[] = [
	{ll: YER.varsova, ad: METIN.yerler.varsova, a: b(21.25), c: T.bati - 0.1},
	{ll: YER.canakkale, ad: METIN.yerler.gelibolu, a: b(27.35), c: T.kafkas, ust: true},
	{ll: YER.erzurum, ad: METIN.yerler.erzurum, a: b(28.75), c: T.guney},
	{ll: YER.bagdat, ad: METIN.yerler.bagdat, a: b(30.4), c: T.cokus},
	{ll: YER.kudus, ad: METIN.yerler.kudus, a: b(30.7), c: T.cokus},
];
const YerAdlari: React.FC<{t: number; e: E}> = ({t, e}) => (
	<>
		{YER_ADLARI.map((y, i) => {
			if (t < y.a || t > y.c) return null;
			const g = aralik(t, y.a, y.c, 0.15, 0.15);
			const [x, yy] = e(...dunya(y.ll));
			const sol = (y.yon ?? 1) === 1;
			return (
				<div key={i} style={{position: 'absolute', left: 0, top: 0, opacity: g}}>
					<div style={{position: 'absolute', left: x - 9, top: yy - 9, width: 18, height: 18, borderRadius: 9, background: '#FFFFFF', border: `4px solid ${MUREKKEP}`}} />
					<div
						style={{
							position: 'absolute',
							left: y.ust ? x - 200 : sol ? x + 18 : x - 418,
							width: 400,
							top: y.ust ? yy - 120 : yy - 22,
							textAlign: y.ust ? 'center' : sol ? 'left' : 'right',
							fontFamily: yaziTipleri.etiket,
							fontWeight: 700,
							fontSize: 36,
							letterSpacing: '0.08em',
							color: '#FFFFFF',
							WebkitTextStroke: `6px ${MUREKKEP}`,
							paintOrder: 'stroke fill',
							transform: `translateY(${(1 - g) * 10}px)`,
						}}
					>
						{y.ad}
					</div>
				</div>
			);
		})}
	</>
);

// ---------------------------------------------------------------- yazilar
const yaziStili = (boyut: number, renk = '#FFFFFF', kontur = 0.12): React.CSSProperties => ({
	fontFamily: stencil,
	fontWeight: 900,
	fontSize: boyut,
	lineHeight: 0.92,
	color: renk,
	WebkitTextStroke: `${Math.round(boyut * kontur)}px ${MUREKKEP}`,
	paintOrder: 'stroke fill',
	letterSpacing: '0.01em',
});
const altYazi = (boyut: number, renk = SARI): React.CSSProperties => ({
	fontFamily: yaziTipleri.etiket,
	fontWeight: 700,
	fontSize: boyut,
	letterSpacing: '0.07em',
	color: renk,
	WebkitTextStroke: `${Math.round(boyut * 0.18)}px ${MUREKKEP}`,
	paintOrder: 'stroke fill',
});
// yazinin arkasindaki yerel golge (Kural 14: tum ekrani karartan katman yok)
const YerelGolge: React.FC<{y: number; yukseklik: number; opak?: number}> = ({y, yukseklik, opak = 0.42}) => (
	<div style={{position: 'absolute', left: 0, right: 0, top: y, height: yukseklik, background: `radial-gradient(ellipse 60% 50% at 50% 50%, rgba(4,8,16,${opak}) 0%, rgba(4,8,16,0) 100%)`}} />
);

// Kanca yazisi: ilk kareden ekranda
const Kanca: React.FC<{t: number}> = ({t}) => {
	if (t > T.kancaCikis + 0.4) return null;
	const cik = il(t, T.kancaCikis, 0.22, Easing.in(Easing.quad));
	const vur = yay(t, T.ates, 0.25);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', opacity: 1 - cik, transform: `translateY(${-cik * 190}px) scale(${1 + 0.1 * vur})`}}>
			<YerelGolge y={-40} yukseklik={290} opak={0.38} />
			<div style={{position: 'relative', ...yaziStili(200)}}>{METIN.kanca}</div>
		</div>
	);
};

// Tarih seridi: tarih ve hemen altinda anlami; her olayda vurusla degisir
const TARIH_ZAMANLARI: {id: string; a: number}[] = [
	{id: 'saraybosna', a: 0},
	{id: 'ates', a: T.ates},
	{id: 'cek', a: b(4.6)},
	{id: 'savas', a: b(6.75)},
	{id: 'rusya', a: T.rusya},
	{id: 'almanRusya', a: T.almanRusya},
	{id: 'fransa', a: T.donus},
	{id: 'belcika', a: T.belcika},
	{id: 'saat', a: T.saat},
	{id: 'drop', a: T.drop},
	{id: 'dogu', a: T.doguIleri - VURUS * 0.25},
	{id: 'bati', a: T.batiIleri},
	{id: 'osmanli', a: T.osmanli},
	{id: 'gelibolu', a: T.gelibolu + VURUS * 0.25},
	{id: 'kafkas', a: T.kafkas + VURUS * 0.3},
	{id: 'guney', a: T.guney + VURUS * 0.3},
];
// serit pencereleri: Temmuz Krizi, Dogu Cephesi, Bati Cephesi istilasi (yillar sayacina kadar), Osmanli cepheleri
const SERIT_PENCERELERI: [number, number][] = [
	[-1, T.gun37],
	[T.doguIleri - VURUS * 0.3, T.bati + 0.1],
	[T.batiIleri - 0.05, T.cephe + 0.05],
	[T.osmanli - 0.08, T.cokus],
];
const TarihSeridi: React.FC<{t: number}> = ({t}) => {
	const pencere = SERIT_PENCERELERI.find(([a, c]) => t >= a && t < c);
	if (!pencere) return null;
	let i = -1;
	for (let j = 0; j < TARIH_ZAMANLARI.length; j++) if (t >= TARIH_ZAMANLARI[j].a) i = j;
	if (i < 0) return null;
	const z = TARIH_ZAMANLARI[i];
	// yeni pencerenin ilk kaydi henuz gelmediyse onceki sahnenin tarihi gosterilmez
	if (pencere[0] > 0 && z.a < pencere[0] - 0.12) return null;
	const kayit = METIN.tarihler.find((x) => x.id === z.id)!;
	// pencerenin ilk kaydinda onceki tarih kaymaz (yeni sahne)
	const onceZ = i > 0 && TARIH_ZAMANLARI[i - 1].a >= pencere[0] ? TARIH_ZAMANLARI[i - 1] : null;
	const once = onceZ ? METIN.tarihler.find((x) => x.id === onceZ.id)! : null;
	const tarihDegisti = !once || once.tarih !== kayit.tarih;
	const u = z.a <= 0 ? 1 : il(t, z.a, 0.16, Easing.out(Easing.cubic));
	// kancada seridin yeri kanca yazisinin alti; kanca cikinca yukari kayar
	const yer = karis(318, 150, il(t, T.kancaCikis + 0.12, 0.3));
	const giris = pencere[0] < 0 ? 1 - il(t, T.gun37 - 0.15, 0.15) : aralik(t, pencere[0], pencere[1], 0.12, 0.18);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: yer, textAlign: 'center', opacity: giris}}>
			<YerelGolge y={-20} yukseklik={210} opak={0.36} />
			<div style={{position: 'relative', height: 104, overflow: 'hidden'}}>
				{tarihDegisti && once && u < 1 ? <div style={{position: 'absolute', left: 0, right: 0, top: -u * 104, ...yaziStili(100)}}>{once.tarih}</div> : null}
				<div style={{position: 'absolute', left: 0, right: 0, top: tarihDegisti ? (1 - u) * 104 : 0, ...yaziStili(100)}}>{kayit.tarih}</div>
			</div>
			<div style={{position: 'relative', marginTop: 4, ...altYazi(46), transform: `scale(${1 + 0.08 * (1 - u)})`, opacity: 0.3 + 0.7 * u}}>{kayit.anlam}</div>
		</div>
	);
};

// "37 DAYS": dunya gorunumunde, Britanya'nin girisiyle (Kural 25: rakamin altinda birimi ve anlami)
const OtuzYediGun: React.FC<{t: number}> = ({t}) => {
	if (t < T.gun37 - 0.05 || t > T.dogu + 0.3) return null;
	const g = aralik(t, T.gun37, T.dogu + 0.3, 0.05, 0.3);
	const s = 0.55 + 0.45 * geriE(Math.min(1, (t - T.gun37) / 0.3));
	const nab = 1 + 0.05 * kick(t);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', opacity: g, transform: `scale(${s * nab})`}}>
			<YerelGolge y={-40} yukseklik={560} opak={0.42} />
			<div style={{position: 'relative', ...yaziStili(330, SARI, 0.06)}}>{METIN.gun.sayi}</div>
			<div style={{position: 'relative', marginTop: -6, ...yaziStili(128)}}>{METIN.gun.birim}</div>
			<div style={{position: 'relative', marginTop: 18, ...altYazi(44, '#FFFFFF')}}>{METIN.gun.anlam}</div>
		</div>
	);
};

// Bati Cephesi yil sayaci
const YilSayaci: React.FC<{t: number}> = ({t}) => {
	if (t < T.cephe - 0.05 || t > T.osmanliGecis + 0.2) return null;
	const g = aralik(t, T.cephe - 0.05, T.osmanliGecis + 0.2, 0.15, 0.25);
	// yillar hizlanarak akar, hat yerinde sayar (1915 Italya'nin taraf degistirdigi yil)
	const anlar = [b(24.4), b(25.75), b(25.95), b(26.1)];
	let i = 0;
	for (let j = 0; j < anlar.length; j++) if (t >= anlar[j]) i = j;
	const u = il(t, anlar[i], 0.14, Easing.out(Easing.cubic));
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: g}}>
			<YerelGolge y={-30} yukseklik={290} opak={0.38} />
			<div style={{position: 'relative', ...altYazi(46, '#FFFFFF')}}>{METIN.cephe.ad}</div>
			<div style={{position: 'relative', marginTop: 2, ...yaziStili(150), transform: `translateY(${(1 - u) * 40}px) scale(${1 + 0.12 * (1 - u)})`, opacity: 0.4 + 0.6 * u}}>{METIN.yillar[i]}</div>
			<div style={{position: 'relative', marginTop: 4, ...altYazi(40)}}>{METIN.cephe.anlam}</div>
		</div>
	);
};

// cokus etiketleri: catlayan topun altinda yil ve anlami
const COKUSLER: {tur: TopTuru; a: number; yil: string}[] = [
	{tur: 'rusya', a: T.rusyaCoker, yil: '1917'},
	{tur: 'almanya', a: T.almanyaCoker, yil: '1918'},
	{tur: 'avusturya', a: T.avusturyaCoker, yil: '1918'},
	{tur: 'osmanli', a: T.osmanliCoker, yil: '1922'},
];
const CokusEtiketleri: React.FC<{t: number; e: E}> = ({t, e}) => {
	const yerler: Record<string, LL> = {rusya: [35.0, 55.0], almanya: [11.2, 51.2], avusturya: [17.2, 47.6], osmanli: [32.6, 39.3]};
	// etiketler birbirine binmesin: Almanya yukari-sola, Avusturya-Macaristan topun altina
	const kayma: Record<string, Nokta> = {rusya: [0, -250], almanya: [-40, -330], avusturya: [60, 30], osmanli: [0, -165]};
	return (
		<>
			{COKUSLER.map((c) => {
				if (t < c.a) return null;
				const g = il(t, c.a, 0.18, geriE) * (1 - il(t, T.son - 0.05, 0.25));
				if (g <= 0.01) return null;
				const [x0, y0] = e(...dunya(yerler[c.tur]));
				const x = x0 + kayma[c.tur][0];
				const y = y0 + kayma[c.tur][1];
				return (
					<div key={c.tur} style={{position: 'absolute', left: x - 200, width: 400, top: y, textAlign: 'center', transform: `scale(${g})`}}>
						<div style={yaziStili(86, '#FFFFFF')}>{c.yil}</div>
						<div style={{...altYazi(30), marginTop: 2}}>{METIN.ulkeler[c.tur]}</div>
						<div style={{...altYazi(30, '#FFFFFF')}}>{METIN.cokus.anlam}</div>
					</div>
				);
			})}
		</>
	);
};

// Son: "4 EMPIRES GONE"
const Son: React.FC<{t: number}> = ({t}) => {
	if (t < T.son) return null;
	const s = 0.5 + 0.5 * geriE(Math.min(1, (t - T.son) / 0.3));
	const nab = 1 + 0.04 * kick(t);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', transform: `scale(${s * nab})`}}>
			<YerelGolge y={-40} yukseklik={520} opak={0.42} />
			<div style={{position: 'relative', ...yaziStili(360, SARI, 0.06)}}>{METIN.son.sayi}</div>
			<div style={{position: 'relative', marginTop: 4, ...yaziStili(116)}}>{METIN.son.anlam}</div>
		</div>
	);
};

// drop: Londra'dan beyaz isik patlamasi
const DropIsigi: React.FC<{t: number; e: E}> = ({t, e}) => {
	if (t < T.drop || t > T.drop + 0.7) return null;
	const u = (t - T.drop) / 0.7;
	const [x, y] = e(...dunya(YER.londra));
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', inset: 0, background: '#FFFFFF', opacity: 0.35 * Math.max(0, 1 - u * 4)}} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<circle cx={x} cy={y} r={40 + 1400 * Easing.out(Easing.cubic)(u)} fill="none" stroke="#FFFFFF" strokeWidth={30 * (1 - u)} opacity={1 - u} />
				<circle cx={x} cy={y} r={20 + 900 * Easing.out(Easing.cubic)(u)} fill="none" stroke={ITILAF} strokeWidth={18 * (1 - u)} opacity={1 - u} />
			</svg>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- ana kompozisyon
export const BirinciDunyaSavasiVideo: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const kamera = kameraAl(t);
	const e = ekranDonusumu(kamera, ODAK);
	const [sx, sy] = sarsinti(t);
	// harita her kick'te nefes alir, buyuk olaylarda zum darbesi
	const zum = zumDarbesi(t);
	const ham = toplar(t, e, kamera);
	const tl = ham.filter((d) => d.cap >= 2 && Number.isFinite(d.x) && Number.isFinite(d.y) && Math.abs(d.x - W / 2) < 3 * W && Math.abs(d.y - H / 2) < 3 * H).sort((p, q) => p.y - q.y);
	const fitilOpak = 1 - il(t, T.dunya, 0.4);
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zum})`}}>
				<Harita t={t} kamera={kamera} />
				<Cepheler t={t} e={e} />
				<Fitil t={t} e={e} opak={fitilOpak} />
				<Varislar t={t} e={e} />
				<TopAtesi t={t} e={e} />
				<GalicyaTopcusu t={t} e={e} />
				<Gelibolu t={t} e={e} />
				<Saraybosna t={t} e={e} />
				<YerAdlari t={t} e={e} />
				{tl.map((d) => (
					<Top key={d.tur} d={d} kimlik={`top-${d.tur}`} />
				))}
				{tl.map((d) => (
					<UlkeAdi key={`ad-${d.tur}`} d={d} />
				))}
				<Cek t={t} tl={tl} />
				<CepSaati t={t} tl={tl} />
				<Balonlar tl={tl} t={t} />
				<Patlamalar t={t} e={e} />
				<CokusEtiketleri t={t} e={e} />
				<DropIsigi t={t} e={e} />
			</AbsoluteFill>
			<AbsoluteFill style={{transform: `translate(${sx * 0.4}px, ${sy * 0.4}px)`}}>
				<Kanca t={t} />
				<TarihSeridi t={t} />
				<OtuzYediGun t={t} />
				<YilSayaci t={t} />
				<Son t={t} />
			</AbsoluteFill>
			<Filigran />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapak (Kural 17: ilk tasarlanan)
// Avrupa 1914: fitil Saraybosna'dan baskentleri dolasip Londra'ya kadar yanmis, ittifak zincirindeki ulkeler bayraklariyla
// tutusmus; toplar fitilin uzerinde domino gibi dizili. Ust etiket "SUMMER 1914", buyuk yazi "37 DAYS" basligi ("Why Did One
// Shot Start a World War?") tamamlar. Sag alt kose (sure etiketi) bos.
export const BirinciDunyaSavasiKapak: React.FC = () => {
	const t = T.drop - 0.02;
	const kamera = kam(12.5, 50.6, 41);
	const e = ekranDonusumu(kamera, ODAK);
	const kapakToplari: TopDurumu[] = (
		[
			['avusturya', [17.0, 47.4], 1.05, 'kisik', [0.6, 0.3]],
			['almanya', [10.6, 51.3], 1.0, 'kisik', [-0.6, 0.2]],
			['rusya', [27.0, 53.5], 1.2, 'iri', [-0.8, 0.4]],
			['fransa', [2.4, 47.2], 0.95, 'iri', [0.8, -0.3]],
			['britanya', [-2.0, 52.6], 1.0, 'kisik', [0.8, 0.3]],
			['sirbistan', [20.9, 43.9], 0.8, 'iri', [-0.6, -0.4]],
		] as [TopTuru, LL, number, GozIfadesi, [number, number]][]
	).map(([tur, ll, c, ifade, bakis]) => {
		const [x, y] = e(...dunya(ll));
		return {tur, x, y, cap: capAl(kamera.olcek, c) * 1.22, ifade, bakis, egim: 0, ezilme: 0, opak: 1, ter: 0, catlak: 0};
	});
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<Harita t={t} kamera={kamera} />
			<Fitil t={b(15)} e={e} opak={1} />
			{[...kapakToplari].sort((p, q) => p.y - q.y).map((d) => (
				<Top key={d.tur} d={d} kimlik={`kp-${d.tur}`} />
			))}
			{(() => {
				const [x, y] = e(...dunya(YER.saraybosna));
				return (
					<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
						<circle cx={x} cy={y} r={60} fill="#FFFFFF" opacity={0.55} style={{filter: 'blur(18px)'}} />
						<circle cx={x} cy={y} r={22} fill={KIVILCIM} />
						<circle cx={x} cy={y} r={10} fill="#FFFFFF" />
					</svg>
				);
			})()}
			<div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}>
				<YerelGolge y={-40} yukseklik={470} opak={0.45} />
				<div style={{position: 'relative', ...altYazi(58, SARI)}}>{METIN.kapak.ust}</div>
				<div style={{position: 'relative', marginTop: 6, ...yaziStili(250)}}>{METIN.kapak.satir}</div>
			</div>
			<Filigran />
		</AbsoluteFill>
	);
};

export const BirinciDunyaSavasiKompozisyonlari: React.FC = () => (
	<>
		<Composition id="BirinciDunyaSavasi" component={BirinciDunyaSavasiVideo} durationInFrames={Math.round(SURE * FPS)} fps={FPS} width={W} height={H} />
		<Still id="BirinciDunyaSavasiKapak" component={BirinciDunyaSavasiKapak} width={W} height={H} />
	</>
);
