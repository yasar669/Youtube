// Napolyon: iki ada (Shorts, 1080x1920, 60 fps, 20 sn). Anlatimsiz countryball ve harita komedisi (Kural 24); muzik yuklemede
// YouTube kutuphanesinden eklenir: ABBA "Lay All Your Love On Me" slowed + reverb, 4:00.28'den (Kural 7, Plan.ts).
// Fikir: "Napolyon'u nasil durdurursun?" sorusunun cevabi iki adadir. Avrupa onu once Elba'ya koydu; ada yakindi ve geri geldi.
// Ikincisinde Britanya onu okyanusun ortasindaki St. Helena'ya goturdu.
// Kurgu: ilk kareden 1812 Napolyon Avrupasi bayrakla dolu, Napolyon topu Paris'te, "HOW DO YOU STOP NAPOLEON?" -> kabarma 1'de
// dort koalisyon topu carpisir, uydu devletler soner, imparatorluk 1814 Fransasi'na cekilir ve Fransa Bourbon beyazina doner ->
// Britanya Napolyon'u Elba'ya firlatir, ada Napolyon'un Elba bayragiyla dolar ("STAY.", "223 KM2 / HIS NEW EMPIRE") -> nobetci
// uyurken Napolyon gemiye atlar, Golfe-Juan'a cikar ("I'M BACK.") -> altin ari iziyle kuzeye yurur, Laffrey'de kralin askeri
// ("HALT!") "lay all your love on me" sozunde kalplerle ona katilir, Fransa yeniden uc renge doner, kral kacar ("NOPE.") ->
// Britanya ("AGAIN?!") ve yandan gelen Prusya ("SURPRISE.") Waterloo'da carpisir -> Britanya onu gemiye koyar, kamera Avrupa'dan
// Guney Atlantik'e geri cekilir -> kabarma 2'de okyanusun ortasinda minicik St. Helena, "1,950 KM / FROM AFRICA", "TRY NOW."
// Gorsel dil (yalnizca bu video): Didone (Bodoni) tipografi, imparatorluk lacivert ve altini, Napolyon'un arisi (rota boyunca
// uyusan altin arilar), yelkenliler. Turuncu ve krem kagit yok (Kural 12); karartma yok, yazilar yerel golgeyle okunur (Kural 14).
// Isgal edilen ve yonetilen yerler yonetenin bayragiyla dolar (Kural 24). Sinirlar yaklasiktir (Veri/KartTanimi.py).
// Olgular ve kaynaklar: Videolar/Shorts/Napolyon/Arastirma/Kaynaklar.md. Zamanlama: Plan.ts. Yazilar: Metin.ts.
import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, Still, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as bodoniYukle} from '@remotion/google-fonts/BodoniModa';
import {loadFont as bodoniScYukle} from '@remotion/google-fonts/BodoniModaSC';
import {ilerleme as il, yumusak} from '../../Ortak/Video/Anim';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, SinirBolgesi, bolgeYolu} from '../../Ortak/Video/BayrakDolgu';
import {BAYRAKLAR, BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {GozIfadesi, TopZemini, UlkeTopu} from '../../Ortak/Video/UlkeTopu';
import {IkiKoseSapka, Monokl, SilindirSapka} from '../../Ortak/Video/TopSapkalari';
import {Filigran} from '../../Ortak/Video/Filigran';
import {MuzikVerisi, muzikIzgarasi} from '../../Ortak/Video/MuzikIzgarasi';
import SinirVerisi from '../../../Public/Videolar/Napolyon/Sinirlar.json';
import HelenaVerisi from '../../../Public/Videolar/Napolyon/SinirlarHelena.json';
import MuzikJson from '../../../Public/Videolar/Napolyon/Muzik.json';
import DunyaTamNgZ3 from '../../../Public/Ortak/Uydu/DunyaTamNgZ3.json';
import AvrupaGenisNgZ5 from '../../../Public/Ortak/Uydu/AvrupaGenisNgZ5.json';
import AvrupaZ7 from '../../../Public/Ortak/Uydu/AvrupaZ7.json';
import FransaZ8 from '../../../Public/Ortak/Uydu/FransaZ8.json';
import GuneyAtlantikNgZ5 from '../../../Public/Videolar/Napolyon/Uydu/GuneyAtlantikNgZ5.json';
import ElbaS2Z11 from '../../../Public/Videolar/Napolyon/Uydu/ElbaS2Z11.json';
import StHelenaS2Z12 from '../../../Public/Videolar/Napolyon/Uydu/StHelenaS2Z12.json';
import {FPS, H, SURE, T, W} from './Plan';
import {METIN} from './Metin';

// Didone yazi tipleri (Bodoni Moda, SIL Open Font License): Empire donemi matbaa harfinin dili
const bodoni = bodoniYukle('normal', {weights: ['700', '800', '900'], subsets: ['latin']}).fontFamily;
bodoniYukle('italic', {weights: ['800', '900'], subsets: ['latin']});
const bodoniSc = bodoniScYukle('normal', {weights: ['700', '800'], subsets: ['latin']}).fontFamily;

// ---------------------------------------------------------------- renkler (Kural 12: turuncu ve krem kagit yok)
const LACIVERT = '#13206A';
const GECE = '#0A1033';
const ALTIN = '#F5C542';
const ALTIN_ISIK = '#FFE79A';
const KIRMIZI = '#D7263D';
const DENIZ = '#1D5FA8';

// ---------------------------------------------------------------- yardimcilar
type LL = [number, number];
type Nokta = [number, number];
type E = (x: number, y: number) => Nokta;
const aralik = (t: number, a: number, c: number, giris = 0.15, cikis = 0.15) => il(t, a, giris) * (1 - il(t, c - cikis, cikis));
const yay = (t: number, a: number, s: number) => (t < a || t > a + s ? 0 : Math.sin(((t - a) / s) * Math.PI));
const karis = (a: number, c: number, u: number) => a + (c - a) * u;
const sinirla = (v: number, a: number, c: number) => Math.max(a, Math.min(c, v));
const geriE = Easing.out(Easing.back(1.8));
const dunya = (ll: LL): Nokta => lonLatDunya(ll[0], ll[1]);
const kam = (lon: number, lat: number, olcek: number): Kamera => {
	const [x, y] = lonLatDunya(lon, lat);
	return {x, y, olcek};
};
const LLkaris = (a: LL, c: LL, u: number): LL => [karis(a[0], c[0], u), karis(a[1], c[1], u)];
const rastgele = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
// kirik cizgi uzerinde (dunya birimi uzunluguna gore) u oranindaki nokta ve o noktaya kadar olan parca
const yolOlc = (yol: LL[]) => {
	const p = yol.map(dunya);
	const L: number[] = [0];
	for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
	return L;
};
const yolParcasi = (yol: LL[], u: number): LL[] => {
	const L = yolOlc(yol);
	const hedef = sinirla(u, 0, 1) * L[L.length - 1];
	const out: LL[] = [yol[0]];
	for (let i = 1; i < yol.length; i++) {
		if (hedef >= L[i]) {
			out.push(yol[i]);
			continue;
		}
		const v = (hedef - L[i - 1]) / (L[i] - L[i - 1] || 1);
		out.push(LLkaris(yol[i - 1], yol[i], v));
		break;
	}
	return out;
};
const yolUzerinde = (yol: LL[], u: number): LL => {
	const p = yolParcasi(yol, u);
	return p[p.length - 1];
};

// ---------------------------------------------------------------- muzik: sarkinin gercek vurgulari
const IZGARA = muzikIzgarasi(MuzikJson as unknown as MuzikVerisi);
const kick = (t: number) => Math.min(1, IZGARA.vurgu(t, 'bas', 0.24, 0.5));
const vurusIci = (t: number) => {
	const n = IZGARA.vurusNo(t);
	return n - Math.floor(n);
};
// groove geri girdikten sonra (10.6 sn) toplar her vurusta seker
const sek = (t: number, h: number, a = T.ilerleyis, c = T.waterloo) => (t < a || t > c ? 0 : h * Math.sin(Math.PI * vurusIci(t)));

// ---------------------------------------------------------------- harita
const M = (dosya: string, veri: unknown, ek: Partial<UyduMozaigi> = {}): UyduMozaigi => ({dosya, ...(veri as UyduMozaigi), ...ek});
const MOZAIKLER: UyduMozaigi[] = [
	M('Ortak/Uydu/DunyaTamNgZ3.jpg', DunyaTamNgZ3),
	M('Ortak/Uydu/AvrupaGenisNgZ5.jpg', AvrupaGenisNgZ5, {kenar: 1, olcekAraligi: [9, 14]}),
	M('Videolar/Napolyon/Uydu/GuneyAtlantikNgZ5.jpg', GuneyAtlantikNgZ5, {kenar: 3, olcekAraligi: [9, 14]}),
	M('Ortak/Uydu/AvrupaZ7.jpg', AvrupaZ7, {kenar: 1, olcekAraligi: [24, 40]}),
	M('Ortak/Uydu/FransaZ8.jpg', FransaZ8, {kenar: 1, olcekAraligi: [70, 120]}),
	M('Videolar/Napolyon/Uydu/ElbaS2Z11.jpg', ElbaS2Z11, {kenar: 30, olcekAraligi: [380, 700]}),
];
const HELENA_MOZAIK = M('Videolar/Napolyon/Uydu/StHelenaS2Z12.jpg', StHelenaS2Z12);
const ODAK: Nokta = [540, 900];
// Blue Marble okyanusu golge kaldirmayla parlak imparatorluk mavisine cekilir (Kural 14: karanlik yok)
const GORUNUM = {parlaklik: 1.26, kontrast: 1.04, doygunluk: 1.34, golgeKaldirma: 'rgb(32, 96, 168)'};

type Kart = {id: string; bolgeler: SinirBolgesi[]};
const bolgeBul = (veri: unknown, id: string): SinirBolgesi => {
	for (const k of (veri as {kartlar: Kart[]}).kartlar) {
		const r = k.bolgeler.find((x) => x.id === id);
		if (r) return r;
	}
	throw new Error(`Bolge yok: ${id}`);
};
const R = (id: string) => bolgeBul(SinirVerisi, id);
const HELENA = bolgeBul(HelenaVerisi, 'stHelena');

const CERCEVE = (bati: number, kuzey: number, dogu: number, guney: number): [number, number, number, number] => {
	const [x0, y0] = dunya([bati, kuzey]);
	const [x1, y1] = dunya([dogu, guney]);
	return [x0, y0, x1, y1];
};
// Fransa'nin uc rengi Fransa'nin uzerinde tek bayrak gibi okunur; 1812'de baglanan topraklar kenar seritlerin uzantisiyla dolar
const FRANSA_CERCEVE = CERCEVE(-5.2, 51.1, 8.3, 42.3);
// Uydu devletler: kucuk tekrarlanan uc renk dokusu (dogrudan baglanan topraklardan ayrilir)
const UYDU_DOKU: BayrakTanimi = {ad: "States under Napoleon's control (tricolour texture)", zemin: {tur: 'resim', dosya: 'Ortak/Bayrak/FransaBayragi.svg', oran: 1.5, odak: [0.5, 0.5], renk: '#FFFFFF', doku: true, dokuGenislik: 0.15}};
const UYDU_CERCEVE = CERCEVE(-10, 56, 25, 36);
const GB: BayrakTanimi = {...BAYRAKLAR.birlesikKrallik, zemin: {tur: 'resim', dosya: 'Ortak/Bayrak/BirlesikKrallikBayragi.png', oran: 1.25, odak: [0.5, 0.5], renk: '#012169'}};
const GB_CERCEVE = CERCEVE(-10.6, 59.0, 1.9, 49.9);
const HELENA_CERCEVE = CERCEVE(-5.8, -15.88, -5.62, -16.02);

const YER = {
	paris: [2.35, 48.86] as LL,
	londra: [-3.0, 53.6] as LL,
	berlin: [13.4, 52.52] as LL,
	viyana: [16.37, 48.21] as LL,
	rusya: [20.8, 54.4] as LL,
	elba: [10.25, 42.79] as LL,
	portoferraio: [10.33, 42.81] as LL,
	britGemiElba: [9.92, 42.6] as LL,
	golfeJuan: [7.08, 43.57] as LL,
	laffrey: [5.77, 45.0] as LL,
	askerYeri: [7.2, 45.1] as LL,
	gent: [3.72, 51.05] as LL,
	britanyaKuzey: [4.35, 52.4] as LL,
	mont: [4.4, 51.92] as LL,
	prusyaDogu: [6.7, 50.6] as LL,
	wavre: [5.95, 50.66] as LL,
	belle: [4.405, 50.672] as LL,
	rochefort: [-1.15, 45.95] as LL,
	helena: [-5.71, -15.95] as LL,
	helenaGemi: [-10.5, -11.8] as LL,
	helenaAyrilis: [-14.0, -7.5] as LL,
	afrikaKiyi: [11.75, -17.25] as LL,
};
// Elba'dan Golfe-Juan'a deniz yolu (Korsika burnunun kuzeyinden), Route Napoleon (Golfe-Juan - Grasse - Castellane - Digne -
// Sisteron - Gap - Laffrey) ve Grenoble - Lyon - Paris yuruyusu (Arastirma/Kaynaklar.md)
const DENIZ_YOLU: LL[] = [YER.portoferraio, [10.1, 42.98], [9.35, 43.15], [8.2, 43.42], YER.golfeJuan];
const ROTA_GUNEY: LL[] = [YER.golfeJuan, [6.92, 43.66], [6.51, 43.85], [6.24, 44.09], [5.94, 44.2], [6.08, 44.56], YER.laffrey];
const ROTA_KUZEY: LL[] = [YER.laffrey, [5.72, 45.19], [4.83, 45.76], [4.83, 46.31], [4.85, 46.78], [3.57, 47.8], [2.7, 48.41], YER.paris];
const WATERLOO_YOLU: LL[] = [YER.paris, [3.3, 49.6], [4.44, 50.41], YER.belle];
// Bellerophon ile Rochefort'tan Plymouth'a, Northumberland ile Madeira uzerinden St. Helena'ya
const GEMI_ROTA: LL[] = [YER.rochefort, [-3.0, 47.4], [-4.6, 49.9], [-9.5, 45.5], [-17.0, 32.6], [-19.0, 15.0], [-12.0, 0.0], YER.helenaGemi];

// ---------------------------------------------------------------- dolgular
type Dolgu = {id: string; bolge: SinirBolgesi; bayrak: BayrakTanimi; opak: number; acilma?: number; merkez?: Nokta; beyaz?: number; cerceve?: [number, number, number, number]; parlama: string; kenar?: string; ince?: boolean};

const acil = (t: number, a: number, sure = 0.45) => il(t, a, sure, Easing.out(Easing.quad));
const dolgular = (t: number): Dolgu[] => {
	const d: Dolgu[] = [];
	d.push({id: 'britanya', bolge: R('britanya'), bayrak: GB, opak: 1, cerceve: GB_CERCEVE, parlama: '#8FD8FF'});
	const uyduOpak = 1 - il(t, T.carpisma + 0.05, 0.42);
	if (uyduOpak > 0.001)
		d.push({id: 'uydu', bolge: R('bagimli1812'), bayrak: UYDU_DOKU, opak: 0.9 * uyduOpak, cerceve: UYDU_CERCEVE, beyaz: 0.75 * aralik(t, T.carpisma, T.carpisma + 0.4, 0.02, 0.35), parlama: ALTIN, ince: true});
	// Fransa: uc renk -> Bourbon beyazi (1814) -> uc renk (Mart 1815) -> beyaz (Temmuz 1815)
	const fransa = R('fransa1814');
	d.push({id: 'fransaUcRenk', bolge: fransa, bayrak: BAYRAKLAR.fransa, opak: 1, cerceve: FRANSA_CERCEVE, parlama: ALTIN});
	if (t >= T.beyaz)
		d.push({id: 'fransaBeyaz', bolge: fransa, bayrak: BAYRAKLAR.fransaBeyaz1814, opak: 1, acilma: acil(t, T.beyaz, 0.32), merkez: dunya(YER.paris), beyaz: 0.4 * aralik(t, T.beyaz, T.beyaz + 0.4, 0.02, 0.35), parlama: '#FFFFFF', kenar: LACIVERT});
	if (t >= T.sevgi + 0.1)
		d.push({id: 'fransaUcRenk2', bolge: fransa, bayrak: BAYRAKLAR.fransa, opak: 1, acilma: acil(t, T.sevgi + 0.1, 0.75), merkez: dunya(YER.laffrey), cerceve: FRANSA_CERCEVE, beyaz: 0.45 * aralik(t, T.sevgi + 0.1, T.sevgi + 1.0, 0.05, 0.6), parlama: ALTIN});
	if (t >= T.gemi + 0.1)
		d.push({id: 'fransaBeyaz2', bolge: fransa, bayrak: BAYRAKLAR.fransaBeyaz1814, opak: 1, acilma: acil(t, T.gemi + 0.1, 0.4), merkez: dunya(YER.paris), parlama: '#FFFFFF', kenar: LACIVERT});
	// 1812 Fransiz Imparatorlugu (ustte): carpismadan sonra 1814 sinirina cekilir
	const impOpak = 1 - il(t, T.cekilme, 0.4);
	if (impOpak > 0.001)
		d.push({id: 'imparatorluk', bolge: R('fransiz1812'), bayrak: BAYRAKLAR.fransa, opak: impOpak, cerceve: FRANSA_CERCEVE, beyaz: 0.55 * aralik(t, T.carpisma, T.carpisma + 0.45, 0.02, 0.4), parlama: ALTIN});
	if (t >= T.elbaInis - 0.05)
		d.push({id: 'elba', bolge: R('elba'), bayrak: BAYRAKLAR.elba1814, opak: 1 - il(t, T.rota, 0.3), acilma: acil(t, T.elbaInis - 0.05, 0.4), merkez: dunya(YER.portoferraio), beyaz: 0.5 * aralik(t, T.elbaInis, T.elbaInis + 0.5, 0.03, 0.4), parlama: ALTIN, kenar: LACIVERT});
	if (t >= T.helena - 0.1)
		d.push({id: 'helena', bolge: HELENA, bayrak: GB, opak: 1, acilma: acil(t, T.helena - 0.1, 0.3), cerceve: HELENA_CERCEVE, parlama: '#8FD8FF'});
	return d;
};

const dolguGorunumu = (x: Dolgu, nabiz: number) => ({
	kenarRenk: x.kenar ?? '#FFFFFF',
	kenarKalinlik: x.ince ? 1.3 : 2.4,
	kenarOpaklik: x.ince ? 0.5 : 0.95,
	golge: x.ince ? null : {renk: 'rgba(6,12,44,0.42)', bulaniklik: 14, kayma: 8},
	icGolge: x.ince ? 0.05 : 0.14,
	kenarParlama: {renk: x.parlama, kalinlik: 9, bulaniklik: 10, opaklik: Math.min(1, (x.ince ? 0.22 : 0.5) * nabiz)},
});

const Harita: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	const donustur = ekranDonusumu(kamera, ODAK);
	const nabiz = 1 + 0.7 * kick(t);
	return (
		<AbsoluteFill>
			<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={GORUNUM} />
			<AbsoluteFill style={{background: 'rgb(150, 212, 248)', mixBlendMode: 'soft-light', opacity: 0.32}} />
			{dolgular(t).map((x) => (
				<BayrakDolgu
					key={x.id}
					bolge={x.bolge}
					bayrak={x.bayrak}
					donustur={donustur}
					olcek={kamera.olcek}
					opaklik={x.opak}
					acilma={x.acilma ?? 1}
					acilmaMerkezi={x.merkez}
					cerceve={x.cerceve}
					beyazlama={x.beyaz ?? 0}
					gorunum={dolguGorunumu(x, nabiz)}
					kumas={{guc: 0.12, faz: t * 1.5, dalgaBoyu: kamera.olcek > 300 ? 0.08 : 6}}
				/>
			))}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kamera: hic durmaz
const BASLANGIC = kam(6.0, 48.0, 40);
type Gecis = {t: number; s: number; k: Kamera; yay?: number; e?: (x: number) => number};
const LIN = Easing.linear;
const GECISLER: Gecis[] = [
	{t: 0, s: 1.5, k: kam(5.2, 48.1, 45), e: LIN}, // kanca: yavas itme
	{t: 1.5, s: 0.95, k: kam(3.3, 46.9, 74)}, // carpismadan sonra Fransa'ya
	{t: 2.45, s: 0.2, k: kam(3.1, 46.9, 78), e: LIN},
	{t: T.firlatma, s: T.elbaInis - T.firlatma, k: kam(10.24, 42.76, 1600), yay: 0.9}, // Napolyon'la birlikte Elba'ya ucus
	{t: T.elbaInis, s: T.kacis - T.elbaInis, k: kam(10.27, 42.7, 1250), e: LIN},
	{t: T.kacis, s: 0.54, k: kam(8.7, 44.0, 172)}, // geri: Elba ve Fransa kiyisi
	{t: T.cikis, s: 0.45, k: kam(7.05, 43.72, 235)}, // Golfe-Juan
	{t: T.rota, s: 0.75, k: kam(6.3, 45.0, 150)}, // rota kuzeye: Laffrey
	{t: T.asker + 0.05, s: T.sevgi - T.asker - 0.05, k: kam(6.45, 45.1, 178), e: LIN}, // gerginlik: itme
	{t: T.sevgi, s: 0.75, k: kam(3.7, 46.75, 78)}, // Fransa'nin tamami (renk degisimi)
	{t: T.sevgi + 0.75, s: 0.85, k: kam(3.5, 47.6, 84), e: LIN},
	{t: T.koalisyon2 - 0.25, s: 0.8, k: kam(4.5, 50.75, 150)}, // Belcika
	{t: T.koalisyon2 + 0.55, s: T.waterloo - T.koalisyon2 - 0.55, k: kam(5.0, 51.0, 172), e: LIN}, // Waterloo'ya itme
	{t: T.gemi, s: 0.58, k: kam(1.6, 48.3, 60)}, // geri: Fransa, gemi Rochefort'ta
	{t: T.uzaklas + 0.05, s: 1.6, k: kam(-7.0, 31.0, 15.5)}, // buyuk geri cekilis: Avrupa ve Afrika
	{t: T.uzaklas + 1.65, s: T.helena - T.uzaklas - 1.65, k: kam(-0.6, -13.6, 26)}, // Guney Atlantik: St. Helena ve Afrika kiyisi
	{t: T.helena, s: SURE - T.helena, k: kam(-1.0, -13.8, 30), e: LIN}, // yavas itme
];
const ucus = (a: Kamera, c: Kamera, u: number, yayDerinligi?: number): Kamera => {
	const k = kameraYorumla(a, c, u);
	if (!yayDerinligi) return k;
	return {...k, olcek: k.olcek * Math.exp(-yayDerinligi * Math.sin(Math.PI * u))};
};
const kameraAl = (t: number): Kamera => {
	let k = BASLANGIC;
	for (const g of GECISLER) {
		if (t < g.t) break;
		const u = il(t, g.t, g.s, g.e ?? yumusak);
		k = ucus(k, g.k, u, g.yay);
	}
	return k;
};
const sarsinti = (t: number): Nokta => {
	const g = 30 * yay(t, T.carpisma - 0.02, 0.42) + 38 * yay(t, T.waterloo - 0.02, 0.5) + 10 * yay(t, T.elbaInis, 0.25) + 14 * yay(t, T.helena, 0.35) + 4 * kick(t) * (t > T.ilerleyis && t < T.waterloo ? 1 : 0.3);
	return [g * Math.sin(t * 91), g * Math.cos(t * 77)];
};
const zumDarbesi = (t: number) => 1 + 0.045 * yay(t, T.carpisma - 0.05, 0.5) + 0.05 * yay(t, T.waterloo - 0.05, 0.55) + 0.035 * yay(t, T.sevgi, 0.6) + 0.04 * yay(t, T.helena, 0.6) + 0.006 * kick(t);

// ---------------------------------------------------------------- toplar
type TopId = 'napolyon' | 'britanya' | 'rusya' | 'prusya' | 'avusturya' | 'kral' | 'asker';
const ZEMIN: Record<Exclude<TopId, 'kral' | 'asker'> | 'bourbon', TopZemini> = {
	napolyon: {tur: 'resim', dosya: 'Ortak/Bayrak/FransaBayragi.svg', oran: 1.5, olcek: 1, odak: [0.5, 0.5], renk: '#FFFFFF'},
	britanya: {tur: 'resim', dosya: 'Ortak/Bayrak/BirlesikKrallikBayragi.png', oran: 1280 / 768, olcek: 1.02, odak: [0.5, 0.5], renk: '#012169'},
	rusya: {tur: 'resim', dosya: 'Ortak/Bayrak/RusyaBayragi.svg', oran: 1.5, olcek: 1, odak: [0.5, 0.5], renk: '#0039A6'},
	prusya: {tur: 'resim', dosya: 'Ortak/Bayrak/PrusyaBayragi1803.png', oran: 1280 / 854, olcek: 1.0, odak: [0.5, 0.56], renk: '#FFFFFF'},
	avusturya: {tur: 'resim', dosya: 'Ortak/Bayrak/AvusturyaImparatorlukBayragi1804.svg', oran: 1.5, olcek: 1, odak: [0.5, 0.5], renk: '#141414'},
	bourbon: {tur: 'duz', renk: '#FBFBF8'},
};
type TopDurumu = {id: TopId; x: number; y: number; cap: number; ifade: GozIfadesi; bakis: [number, number]; egim: number; ezilme: number; opak: number; ter: number; kirpma: number; donusum: number};
const capOlcek = (olcek: number) => 60 + 25 * Math.log(Math.max(2, olcek));

type Gemi = {id: string; ll: LL; yon: 1 | -1; flama: string[]; ingiliz: boolean; opak: number};
const gemiler = (t: number): Gemi[] => {
	const g: Gemi[] = [];
	// Elba'da nobetci Ingiliz gemisi
	if (t > T.firlatma + 0.5 && t < T.kacis + 0.45) g.push({id: 'nobet', ll: YER.britGemiElba, yon: 1, flama: [KIRMIZI], ingiliz: true, opak: il(t, T.firlatma + 0.5, 0.3) * (1 - il(t, T.kacis, 0.12))});
	// Inconstant: Elba'dan Golfe-Juan'a
	if (t > T.kacis - 0.1 && t < T.rota + 0.2) {
		const u = il(t, T.kacis + 0.1, T.cikis - T.kacis - 0.12, Easing.inOut(Easing.quad));
		g.push({id: 'inconstant', ll: yolUzerinde(DENIZ_YOLU, u), yon: -1, flama: ['#002395', '#FFFFFF', '#ED2939'], ingiliz: false, opak: il(t, T.kacis - 0.1, 0.15) * (1 - il(t, T.rota - 0.1, 0.3))});
	}
	// Bellerophon ve Northumberland: Rochefort'tan St. Helena'ya
	if (t > T.gemi - 0.1) {
		const u = il(t, T.uzaklas, T.helena - 0.12 - T.uzaklas, Easing.inOut(Easing.cubic));
		const ayril = il(t, T.helena + 0.3, SURE - T.helena - 0.3, Easing.inOut(Easing.quad));
		g.push({id: 'helenaGemisi', ll: LLkaris(yolUzerinde(GEMI_ROTA, u), YER.helenaAyrilis, ayril), yon: u > 0.02 && ayril < 0.01 ? -1 : u > 0.02 ? -1 : 1, flama: [KIRMIZI], ingiliz: true, opak: il(t, T.gemi - 0.1, 0.25)});
	}
	return g;
};
const gemiBoyu = (olcek: number) => capOlcek(olcek) * 1.55;
// gemi uzerindeki top yeri (ekran): guverte ortasi, kaydirma = gemi boyuna oran
const guverte = (e: E, gm: Gemi, olcek: number, kaydirma = 0, carpan = 1): Nokta => {
	const [x, y] = e(...dunya(gm.ll));
	const boy = gemiBoyu(olcek) * carpan;
	return [x + kaydirma * boy, y - boy * 0.16];
};

const toplar = (t: number, e: E, kamera: Kamera): TopDurumu[] => {
	const c0 = capOlcek(kamera.olcek);
	const ekran = (ll: LL): Nokta => e(...dunya(ll));
	const gm = gemiler(t);
	const gemiBul = (id: string) => gm.find((x) => x.id === id);
	const out: TopDurumu[] = [];
	const ekle = (id: TopId, p: Nokta, o: Partial<TopDurumu> & {capCarpan?: number}) => {
		const {capCarpan = 1, ...geri} = o;
		out.push({id, x: p[0], y: p[1], cap: c0 * capCarpan, ifade: 'normal', bakis: [0, 0], egim: 0, ezilme: 0, opak: 1, ter: 0, kirpma: 0, donusum: 0, ...geri});
	};
	const nefes = (k: number) => 0.035 * Math.sin(t * 5.2 + k);

	// NAPOLYON
	{
		let p: Nokta;
		let o: Partial<TopDurumu> & {capCarpan?: number} = {capCarpan: 1.12};
		if (t < T.firlatma) {
			p = ekran(YER.paris);
			const sikis = yay(t, T.carpisma - 0.03, 0.5);
			o = {capCarpan: t < 1.5 ? 1.3 : 1.15, ifade: t < T.hucum ? 'kisik' : t < T.carpisma + 0.5 ? 'iri' : 'kapali', bakis: t < T.hucum ? [0.5, -0.2] : [0, 0.3], ezilme: 0.32 * sikis + nefes(0), ter: il(t, T.carpisma + 0.3, 0.3)};
			if (t > T.beyaz) p = [p[0] - 70 * il(t, T.beyaz, 0.25), p[1] + 10];
		} else if (t < T.elbaInis) {
			// ucus ekran uzayinda cizilir: kamera Elba'ya ucarken top hep kadrajda kalir
			const u = il(t, T.firlatma, T.elbaInis - T.firlatma, Easing.inOut(Easing.quad));
			const a = ekranDonusumu(kameraAl(T.firlatma), ODAK)(...dunya(YER.paris));
			const c = ekranDonusumu(kameraAl(T.elbaInis), ODAK)(...dunya(YER.elba));
			p = [karis(a[0] - 70, c[0], u), karis(a[1] + 10, c[1], u) - 520 * Math.sin(Math.PI * u)];
			o = {capCarpan: 1.1, ifade: 'iri', egim: 720 * u, ezilme: -0.12 * Math.sin(Math.PI * u)};
		} else if (t < T.kacis + 0.1) {
			p = ekran(YER.elba);
			const inis = yay(t, T.elbaInis, 0.3);
			const bakis: [number, number] = t > T.bakis ? [-0.9, -0.6] : [0.4, 0.2];
			o = {capCarpan: 0.8, ifade: t < T.kal + 0.4 ? 'iri' : t < T.bakis ? 'kisik' : 'normal', bakis, ezilme: 0.3 * inis + nefes(1), kirpma: yay(t, T.bakis - 0.3, 0.14)};
			const sekme = t > T.elbaAlan && t < T.kacis ? 0.5 * (1 - Math.cos(2 * Math.PI * vurusIci(t))) : 0;
			p = [p[0], p[1] - 26 * sekme];
			o = {...o, ezilme: (o.ezilme ?? 0) + 0.08 * yay(vurusIci(t), 0, 0.25)};
			if (t > T.kacis) p = [p[0], p[1] - 160 * yay(t, T.kacis, 0.2)];
		} else if (t < T.cikis) {
			const g = gemiBul('inconstant');
			p = g ? guverte(e, g, kamera.olcek, 0.05) : ekran(YER.golfeJuan);
			o = {capCarpan: 0.62, ifade: 'kisik', bakis: [-0.8, -0.2]};
		} else if (t < T.rota) {
			p = ekran(YER.golfeJuan);
			const z = yay(t, T.cikis, 0.35);
			p = [p[0], p[1] - 120 * z];
			o = {capCarpan: 1.05, ifade: 'mutlu', ezilme: -0.1 * z + 0.25 * yay(t, T.cikis + 0.33, 0.2)};
		} else if (t < T.asker) {
			const u = il(t, T.rota, T.asker - T.rota - 0.05, Easing.inOut(Easing.quad));
			p = ekran(yolUzerinde(ROTA_GUNEY, u));
			p = [p[0], p[1] - 40 * Math.abs(Math.sin(u * Math.PI * 4))];
			o = {capCarpan: 1.05, ifade: 'normal', bakis: [-0.2, -0.5]};
		} else if (t < T.sevgi + 0.42) {
			p = ekran(YER.laffrey);
			const adim = il(t, T.asker + 0.7, 0.3);
			p = [p[0] + 26 * adim, p[1] - 6 * adim];
			o = {capCarpan: 0.95, ifade: t < T.sevgi ? 'kisik' : 'mutlu', bakis: [0.75, -0.1], ezilme: nefes(2) + 0.06 * yay(t, T.asker + 0.7, 0.3)};
		} else if (t < T.kral) {
			const u = il(t, T.sevgi + 0.42, T.kral - T.sevgi - 0.5, Easing.inOut(Easing.quad));
			p = ekran(yolUzerinde(ROTA_KUZEY, u));
			o = {capCarpan: 1.05, ifade: 'mutlu', bakis: [-0.4, -0.6]};
		} else if (t < T.ilerleyis) {
			p = ekran(YER.paris);
			o = {capCarpan: 1.05, ifade: t < T.koalisyon2 ? 'mutlu' : 'kisik', bakis: t < T.koalisyon2 ? [0.4, -0.3] : [0.5, -0.7], ezilme: nefes(3)};
		} else if (t < T.waterloo) {
			const adim = Math.min(1, (t - T.ilerleyis) / (T.waterloo - T.ilerleyis - 0.05));
			const kademe = Math.floor(adim * 8) / 8 + yumusak(sinirla((adim * 8) % 1 / 0.45, 0, 1)) / 8;
			p = ekran(yolUzerinde(WATERLOO_YOLU, Math.min(1, kademe)));
			p = [p[0], p[1] - sek(t, 46)];
			o = {capCarpan: 1.0, ifade: 'kisik', bakis: [0.1, -0.6]};
		} else if (t < T.gemi) {
			p = ekran(YER.belle);
			const ez = yay(t, T.waterloo, 0.5);
			o = {capCarpan: 1.0, ifade: t < T.waterloo + 0.08 ? 'iri' : 'kapali', ezilme: 0.45 * ez + 0.18 * il(t, T.waterloo + 0.4, 0.3), egim: 14 * Math.sin(t * 9) * il(t, T.cokus, 0.2), ter: il(t, T.cokus, 0.3)};
		} else if (t < T.helena) {
			const g = gemiBul('helenaGemisi');
			if (t < T.uzaklas && g) {
				const u = il(t, T.gemi, T.uzaklas - T.gemi, Easing.inOut(Easing.quad));
				const a = ekran(YER.belle);
				const c = guverte(e, g, kamera.olcek, 0.16);
				p = [karis(a[0], c[0], u), karis(a[1], c[1], u) - 120 * Math.sin(Math.PI * u)];
				o = {capCarpan: karis(1.0, 0.55, u), ifade: 'kapali', egim: 360 * u};
			} else {
				p = g ? guverte(e, g, kamera.olcek, 0.16) : ekran(YER.helena);
				o = {capCarpan: 0.55, ifade: 'kisik', bakis: [0.6, -0.3]};
			}
		} else {
			const g = gemiBul('helenaGemisi');
			const u = il(t, T.helena, 0.35, Easing.inOut(Easing.quad));
			const a = g ? guverte(e, g, kamera.olcek, 0.16) : ekran(YER.helena);
			const c = ekran(YER.helena);
			p = [karis(a[0], c[0], u), karis(a[1], c[1], u) - 140 * Math.sin(Math.PI * u)];
			o = {capCarpan: karis(0.55, 0.95, u), ifade: t < T.dene + 0.3 ? 'iri' : 'kisik', bakis: t < T.dene + 0.3 ? [0, -0.2] : [0.7, -0.4], ezilme: 0.25 * yay(t, T.helena + 0.33, 0.25) + nefes(5), ter: il(t, T.dene + 0.4, 0.4)};
		}
		ekle('napolyon', p, o);
	}

	// BRITANYA
	{
		let p: Nokta | null = null;
		let o: Partial<TopDurumu> & {capCarpan?: number} = {};
		if (t < T.hucum) {
			p = ekran(YER.londra);
			o = {ifade: 'kisik', bakis: [0.6, 0.3], ezilme: nefes(4)};
		} else if (t < T.firlatma + 0.35) {
			const u = il(t, T.hucum, T.carpisma - T.hucum, Easing.in(Easing.quad));
			const hedef: LL = [0.7, 50.4];
			p = ekran(LLkaris(YER.londra, hedef, u));
			const itme = yay(t, T.firlatma - 0.12, 0.3);
			p = [p[0] + 40 * itme, p[1] + 30 * itme];
			o = {ifade: 'kisik', bakis: [0.6, 0.6], ezilme: 0.28 * yay(t, T.carpisma - 0.03, 0.4) - 0.15 * itme, opak: 1 - il(t, T.firlatma + 0.1, 0.25)};
		} else if (t > T.firlatma + 0.5 && t < T.kacis + 0.45) {
			const g = gemiBul('nobet');
			if (g) {
				p = guverte(e, g, kamera.olcek, -0.3, 0.7);
				const uyku = t > T.bakis + 0.3;
				o = {capCarpan: 0.46, ifade: uyku ? 'kapali' : 'kisik', bakis: [0.7, 0.2], opak: g.opak, ezilme: uyku ? 0.04 * Math.sin(t * 4) : 0};
			}
		} else if (t > T.koalisyon2 - 0.3 && t < T.gemi) {
			const giris = il(t, T.koalisyon2 - 0.3, 0.3, geriE);
			const yaklas = il(t, T.ilerleyis, T.waterloo - 0.4 - T.ilerleyis, Easing.inOut(Easing.quad));
			const u = il(t, T.waterloo - 0.4, 0.4, Easing.in(Easing.quad));
			p = ekran(LLkaris(LLkaris(YER.britanyaKuzey, YER.mont, yaklas), YER.belle, u * 0.3));
			p = [p[0], p[1] - sek(t, 30)];
			o = {capCarpan: 0.95 * giris, ifade: t < T.waterloo ? 'kisik' : 'mutlu', bakis: [-0.3, 0.5], ezilme: 0.3 * yay(t, T.waterloo - 0.02, 0.4)};
		} else if (t >= T.gemi) {
			const g = gemiBul('helenaGemisi');
			if (g) {
				if (t < T.uzaklas) {
					const u = il(t, T.gemi, T.uzaklas - T.gemi, Easing.inOut(Easing.quad));
					const a = ekran(YER.mont);
					const c = guverte(e, g, kamera.olcek, -0.16);
					p = [karis(a[0], c[0], u), karis(a[1], c[1], u) - 90 * Math.sin(Math.PI * u)];
					o = {capCarpan: karis(0.95, 0.55, u), ifade: 'mutlu'};
				} else {
					p = guverte(e, g, kamera.olcek, t < T.helena ? -0.16 : 0);
					o = {capCarpan: 0.55, ifade: t > T.dene - 0.1 ? 'kisik' : 'normal', bakis: [-0.7, 0.3]};
				}
			}
		}
		if (p) ekle('britanya', p, o);
	}

	// KOALISYON (Rusya, Prusya, Avusturya): kabarma 1'de carpisma
	const koalisyon: [TopId, LL, LL][] = [
		['rusya', YER.rusya, [6.0, 48.75]],
		['prusya', YER.berlin, [4.9, 50.35]],
		['avusturya', YER.viyana, [4.7, 46.7]],
	];
	if (t > T.koalisyon - 0.05 && t < T.carpisma + 0.85) {
		for (const [id, bas, hedef] of koalisyon) {
			const giris = il(t, T.koalisyon + (id === 'prusya' ? 0.08 : id === 'avusturya' ? 0.16 : 0), 0.3, geriE);
			const u = il(t, T.hucum, T.carpisma - T.hucum, Easing.in(Easing.quad));
			const geri = il(t, T.carpisma + 0.25, 0.5, Easing.out(Easing.quad));
			const ll = LLkaris(LLkaris(bas, hedef, u), bas, geri * 0.35);
			ekle(id, ekran(ll), {capCarpan: 0.9 * giris, ifade: 'kisik', bakis: [-0.6, 0.3], ezilme: 0.25 * yay(t, T.carpisma - 0.03, 0.4), opak: 1 - il(t, T.carpisma + 0.45, 0.35)});
		}
	}
	// Prusya Waterloo'da yandan gelir
	if (t > T.prusya - 0.45 && t < T.gemi + 0.3) {
		const giris = il(t, T.prusya - 0.45, 0.4, Easing.out(Easing.quad));
		const u = il(t, T.waterloo - 0.35, 0.35, Easing.in(Easing.quad));
		let p = ekran(LLkaris(LLkaris(YER.prusyaDogu, YER.wavre, giris), YER.belle, u * 0.3));
		p = [p[0], p[1] - sek(t, 30)];
		ekle('prusya', p, {capCarpan: 0.95, ifade: t < T.waterloo ? 'kisik' : 'mutlu', bakis: [-0.7, 0.2], ezilme: 0.3 * yay(t, T.waterloo - 0.02, 0.4), opak: giris * (1 - il(t, T.gemi, 0.3))});
	}
	// KRAL (Louis XVIII): Paris'te, Napolyon donunce Gent'e kacar
	if ((t > T.beyaz - 0.05 && t < T.firlatma + 0.35) || (t > T.sevgi + 0.4 && t < T.koalisyon2)) {
		const giris = t < T.sevgi ? il(t, T.beyaz - 0.05, 0.3, geriE) * (1 - il(t, T.firlatma, 0.3)) : il(t, T.sevgi + 0.4, 0.3, geriE);
		const u = il(t, T.kral, 0.65, Easing.in(Easing.quad));
		const yer: LL = [4.3, 49.65];
		const p = ekran(LLkaris(yer, YER.gent, u));
		ekle('kral', [p[0], p[1] - 50 * Math.abs(Math.sin(u * Math.PI * 3))], {capCarpan: 0.9, opak: giris * (1 - il(t, T.kral + 0.5, 0.25)), ifade: t < T.sevgi ? 'mutlu' : 'iri', bakis: t < T.kral ? [0.3, 0.5] : [0.5, -0.6], ter: il(t, T.sevgi + 0.2, 0.3)});
	}
	// ASKER (5. Hat Alayi, Laffrey): once durdurur, sonra katilir
	if (t > T.asker - 0.2 && t < T.kral) {
		const giris = il(t, T.asker - 0.2, 0.3, geriE);
		let p = ekran(YER.askerYeri);
		const n = out.find((q) => q.id === 'napolyon');
		if (t > T.sevgi + 0.3 && n) {
			const u = il(t, T.sevgi + 0.3, 0.3, Easing.inOut(Easing.quad));
			p = [karis(p[0], n.x + n.cap * 0.85, u), karis(p[1], n.y + 10, u)];
		}
		const titre = t > T.asker + 0.3 && t < T.sevgi ? 3 * Math.sin(t * 60) : 0;
		ekle('asker', [p[0] + titre, p[1] - 70 * yay(t, T.sevgi, 0.3)], {capCarpan: 0.85 * giris, ifade: t < T.sevgi ? 'kisik' : 'mutlu', bakis: t < T.sevgi ? [-0.75, 0.1] : [-0.5, 0], ter: t < T.sevgi ? il(t, T.asker + 0.5, 0.4) : 0, donusum: il(t, T.sevgi + 0.12, 0.3), opak: 1 - il(t, T.kral - 0.25, 0.25)});
	}
	return out;
};

// ---------------------------------------------------------------- top ve aksesuarlar
// Kralin taci ve askerin sakosu (yalnizca bu video icin; topun D x D kutusuna gore)
const Tac: React.FC<{d: TopDurumu}> = ({d}) => {
	const D = d.cap;
	const p = (x: number, y: number) => `${(x * D).toFixed(1)},${(y * D).toFixed(1)}`;
	const govde = `M${p(0.24, 0.05)} L${p(0.22, -0.2)} L${p(0.36, -0.06)} L${p(0.5, -0.27)} L${p(0.64, -0.06)} L${p(0.78, -0.2)} L${p(0.76, 0.05)} Z`;
	return (
		<div style={{position: 'absolute', left: d.x - D / 2, top: d.y - D, width: D, height: D, opacity: d.opak, pointerEvents: 'none'}}>
			<div style={{position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotate(${d.egim}deg) scale(${1 + d.ezilme}, ${1 - d.ezilme})`}}>
				<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: `drop-shadow(0 0 ${D * 0.04}px rgba(255,255,255,0.7))`}}>
					<path d={govde} fill={ALTIN} stroke="#6B4A0C" strokeWidth={D * 0.02} strokeLinejoin="round" />
					<rect x={0.24 * D} y={0.0 * D} width={0.52 * D} height={0.07 * D} rx={0.02 * D} fill="#E2A92A" stroke="#6B4A0C" strokeWidth={D * 0.018} />
					{[0.22, 0.5, 0.78].map((x, i) => (
						<circle key={i} cx={x * D} cy={(i === 1 ? -0.29 : -0.22) * D} r={0.035 * D} fill={ALTIN_ISIK} stroke="#6B4A0C" strokeWidth={D * 0.012} />
					))}
					<circle cx={0.5 * D} cy={0.035 * D} r={0.025 * D} fill={KIRMIZI} />
				</svg>
			</div>
		</div>
	);
};
const Sako: React.FC<{d: TopDurumu}> = ({d}) => {
	const D = d.cap;
	const p = (x: number, y: number) => `${(x * D).toFixed(1)},${(y * D).toFixed(1)}`;
	const govde = `M${p(0.27, 0.16)} L${p(0.3, -0.2)} L${p(0.7, -0.2)} L${p(0.73, 0.16)} Z`;
	const u = d.donusum;
	return (
		<div style={{position: 'absolute', left: d.x - D / 2, top: d.y - D, width: D, height: D, opacity: d.opak, pointerEvents: 'none'}}>
			<div style={{position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotate(${d.egim}deg) scale(${1 + d.ezilme}, ${1 - d.ezilme})`}}>
				<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: `drop-shadow(0 0 ${D * 0.04}px rgba(255,255,255,0.7))`}}>
					<path d={govde} fill="#1A1A22" stroke="#FFFFFF" strokeWidth={D * 0.03} strokeLinejoin="round" />
					<path d={govde} fill="#1A1A22" stroke="#05050A" strokeWidth={D * 0.012} strokeLinejoin="round" />
					<path d={`M${p(0.24, 0.17)} Q${p(0.5, 0.25)} ${p(0.76, 0.17)}`} fill="none" stroke="#05050A" strokeWidth={D * 0.04} strokeLinecap="round" />
					<rect x={0.3 * D} y={-0.2 * D} width={0.4 * D} height={0.04 * D} fill={ALTIN} />
					{/* kokart: Bourbon beyazi -> uc renk */}
					<circle cx={0.5 * D} cy={-0.06 * D} r={0.075 * D} fill={u > 0.5 ? '#ED2939' : '#FFFFFF'} stroke="#05050A" strokeWidth={D * 0.01} />
					<circle cx={0.5 * D} cy={-0.06 * D} r={0.05 * D * u} fill="#FFFFFF" />
					<circle cx={0.5 * D} cy={-0.06 * D} r={0.028 * D * u} fill="#002395" />
				</svg>
			</div>
		</div>
	);
};

const ZAMBAK: TopZemini = {tur: 'resim', dosya: 'Ortak/Bayrak/FransaKraliyetDokusu.png', oran: 1922 / 1347, olcek: 0.62, odak: [0.5, 0.5], renk: '#FFFFFF'};

const Top: React.FC<{d: TopDurumu}> = ({d}) => {
	if (d.opak <= 0.01 || d.cap < 4) return null;
	const ortak = {x: d.x, y: d.y, cap: d.cap, ifade: d.ifade, bakis: d.bakis, egim: d.egim, ezilme: d.ezilme, ter: d.ter, kirpma: d.kirpma};
	const s = {x: d.x, y: d.y, cap: d.cap, egim: d.egim, ezilme: d.ezilme, opaklik: d.opak};
	if (d.id === 'kral' || d.id === 'asker') {
		const altinKontur = {renk: LACIVERT, kalinlik: Math.max(4, d.cap * 0.035), parlama: d.cap * 0.1};
		return (
			<>
				<UlkeTopu {...ortak} zemin={ZAMBAK} opaklik={d.opak * (1 - d.donusum)} kontur={altinKontur} />
				{d.donusum > 0 ? <UlkeTopu {...ortak} zemin={ZEMIN.napolyon} opaklik={d.opak * d.donusum} golge={false} /> : null}
				{d.id === 'kral' ? <Tac d={d} /> : <Sako d={d} />}
			</>
		);
	}
	const zemin = ZEMIN[d.id];
	return (
		<>
			<UlkeTopu {...ortak} zemin={zemin} opaklik={d.opak} />
			{d.id === 'napolyon' ? <IkiKoseSapka {...s} kimlik="nap-sapka" /> : null}
			{d.id === 'britanya' ? (
				<>
					<SilindirSapka {...s} kimlik="gb-sapka" />
					<Monokl {...s} kimlik="gb-monokl" bakis={d.bakis} />
				</>
			) : null}
		</>
	);
};

// ulke adi: topun altinda, yerel golgeli (Kural 25: 1080p'de en az 30 px)
const AD_PENCERELERI: {id: TopId; ad: string; a: number; c: number}[] = [
	{id: 'napolyon', ad: METIN.ulkeler.fransa, a: 0, c: T.hucum + 0.3},
	{id: 'britanya', ad: METIN.ulkeler.britanya, a: 0, c: T.hucum + 0.3},
	{id: 'rusya', ad: METIN.ulkeler.rusya, a: T.koalisyon + 0.1, c: T.hucum + 0.3},
	{id: 'prusya', ad: METIN.ulkeler.prusya, a: T.koalisyon + 0.18, c: T.hucum + 0.3},
	{id: 'avusturya', ad: METIN.ulkeler.avusturya, a: T.koalisyon + 0.26, c: T.hucum + 0.3},
	{id: 'britanya', ad: METIN.ulkeler.britanya, a: T.koalisyon2 - 0.1, c: T.prusya},
	{id: 'prusya', ad: METIN.ulkeler.prusya, a: T.prusya - 0.3, c: T.waterloo - 0.25},
];
const UlkeAdlari: React.FC<{tl: TopDurumu[]; t: number}> = ({tl, t}) => (
	<>
		{AD_PENCERELERI.map((x, i) => {
			const d = tl.find((q) => q.id === x.id);
			if (!d || t < x.a || t > x.c) return null;
			const u = aralik(t, x.a, x.c, 0.15, 0.2) * d.opak;
			const buyuk = x.id === 'napolyon';
			return (
				<div key={i} style={{position: 'absolute', left: d.x - 300, width: 600, top: d.y + 8, textAlign: 'center', opacity: u, fontFamily: bodoniSc, fontWeight: 800, fontSize: buyuk ? 46 : 34, letterSpacing: '0.06em', color: buyuk ? ALTIN_ISIK : '#FFFFFF', WebkitTextStroke: `${buyuk ? 9 : 7}px ${GECE}`, paintOrder: 'stroke fill', textShadow: '0 4px 14px rgba(0,0,0,0.55)'}}>
					{x.ad}
				</div>
			);
		})}
	</>
);

// ---------------------------------------------------------------- yelkenli (yandan; su hattinin ortasi x, y)
const Yelkenli: React.FC<{x: number; y: number; boy: number; yon: 1 | -1; flama: string[]; ingiliz: boolean; t: number; opak: number}> = ({x, y, boy, yon, flama, ingiliz, t, opak}) => {
	if (opak <= 0.01) return null;
	const B = boy;
	const p = (a: number, c: number) => `${(a * B).toFixed(1)},${(c * B).toFixed(1)}`;
	const sallan = 3 * Math.sin(t * 3.1);
	const govde = `M${p(-0.5, -0.12)} L${p(0.5, -0.12)} L${p(0.42, 0.04)} L${p(-0.4, 0.04)} Z`;
	const yelken = (dx: number, ust: number, gen: number) =>
		`M${p(dx - gen / 2, ust)} Q${p(dx, ust - 0.03)} ${p(dx + gen / 2, ust)} L${p(dx + gen / 2 + 0.03, ust + 0.17)} Q${p(dx, ust + 0.21)} ${p(dx - gen / 2 - 0.03, ust + 0.17)} Z`;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: opak, transform: `scaleX(${yon}) rotate(${sallan}deg)`}}>
			<svg width={10} height={10} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: `drop-shadow(0 0 ${B * 0.03}px rgba(255,255,255,0.8)) drop-shadow(0 ${B * 0.02}px ${B * 0.03}px rgba(0,0,0,0.4))`}}>
				<ellipse cx={0} cy={0.05 * B} rx={0.62 * B} ry={0.05 * B} fill="#FFFFFF" opacity={0.55} />
				{[-0.18, 0.12].map((dx, i) => (
					<line key={i} x1={dx * B} y1={-0.12 * B} x2={dx * B} y2={(i === 1 ? -0.9 : -0.8) * B} stroke="#3A2614" strokeWidth={B * 0.022} />
				))}
				{[-0.18, 0.12].map((dx, i) => (
					<g key={`y${i}`}>
						<path d={yelken(dx, -0.74, i === 0 ? 0.26 : 0.3)} fill="#FFFFFF" stroke={GECE} strokeWidth={B * 0.012} />
						<path d={yelken(dx, -0.48, i === 0 ? 0.32 : 0.36)} fill="#F4F6FA" stroke={GECE} strokeWidth={B * 0.012} />
					</g>
				))}
				<path d={govde} fill="#5A3519" stroke={GECE} strokeWidth={B * 0.014} strokeLinejoin="round" />
				{/* Ingiliz savas gemilerinin sari-siyah top kapagi seridi */}
				{ingiliz ? <rect x={-0.47 * B} y={-0.09 * B} width={0.92 * B} height={0.045 * B} fill="#E9C25A" /> : null}
				{ingiliz
					? [-0.38, -0.26, -0.14, -0.02, 0.1, 0.22, 0.34].map((dx, i) => <rect key={i} x={dx * B} y={-0.085 * B} width={0.05 * B} height={0.035 * B} fill="#161616" />)
					: null}
				{flama.map((renk, i) => (
					<rect key={`f${i}`} x={0.12 * B} y={(-0.86 + i * 0.03) * B} width={0.16 * B} height={0.03 * B} fill={renk} />
				))}
			</svg>
		</div>
	);
};
const Gemiler: React.FC<{t: number; e: E; kamera: Kamera}> = ({t, e, kamera}) => (
	<>
		{gemiler(t).map((g) => {
			const [x, y] = e(...dunya(g.ll));
			return <Yelkenli key={g.id} x={x} y={y} boy={gemiBoyu(kamera.olcek) * (g.id === 'nobet' ? 0.7 : 1)} yon={g.yon} flama={g.flama} ingiliz={g.ingiliz} t={t} opak={g.opak} />;
		})}
	</>
);

// ---------------------------------------------------------------- Napolyon'un arisi (rota boyunca)
const Ari: React.FC<{x: number; y: number; boy: number; aci?: number; opak?: number}> = ({x, y, boy, aci = 0, opak = 1}) => (
	<g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${aci.toFixed(1)}) scale(${(boy / 90).toFixed(3)})`} opacity={opak} stroke="#5A3D08" strokeWidth={4} strokeLinejoin="round">
		<ellipse cx={-24} cy={-10} rx={19} ry={31} transform="rotate(-32 -24 -10)" fill={ALTIN_ISIK} />
		<ellipse cx={24} cy={-10} rx={19} ry={31} transform="rotate(32 24 -10)" fill={ALTIN_ISIK} />
		<ellipse cx={0} cy={13} rx={13} ry={31} fill={ALTIN} />
		<path d="M-12,4 H12 M-13,15 H13 M-11,26 H11" fill="none" />
		<circle cx={0} cy={-27} r={11} fill={ALTIN} />
	</g>
);

const izYolu = (e: E, yol: LL[]) => yol.map((q) => e(...dunya(q)).map((v) => v.toFixed(1)).join(',')).join(' ');
const Rotalar: React.FC<{t: number; e: E}> = ({t, e}) => {
	const sonum = 1 - il(t, T.uzaklas, 0.5);
	const parcalar: {yol: LL[]; u: number; deniz: boolean}[] = [];
	if (t > T.kacis + 0.1) parcalar.push({yol: DENIZ_YOLU, u: il(t, T.kacis + 0.1, T.cikis - T.kacis - 0.12, Easing.inOut(Easing.quad)), deniz: true});
	if (t > T.rota) parcalar.push({yol: ROTA_GUNEY, u: il(t, T.rota, T.asker - T.rota - 0.05, Easing.inOut(Easing.quad)), deniz: false});
	if (t > T.sevgi + 0.42) parcalar.push({yol: ROTA_KUZEY, u: il(t, T.sevgi + 0.42, T.kral - T.sevgi - 0.5, Easing.inOut(Easing.quad)), deniz: false});
	if (t > T.ilerleyis) parcalar.push({yol: WATERLOO_YOLU, u: il(t, T.ilerleyis, T.waterloo - T.ilerleyis, Easing.linear), deniz: false});
	const helenaIz = t > T.uzaklas ? yolParcasi(GEMI_ROTA, il(t, T.uzaklas, T.helena - 0.12 - T.uzaklas, Easing.inOut(Easing.cubic))) : null;
	// her vurusta rota uzerinde bir ari belirir
	const arilar: {x: number; y: number; aci: number; o: number}[] = [];
	if (sonum > 0.01)
		for (const pr of parcalar) {
			if (pr.deniz) continue;
			const n = 6;
			for (let i = 1; i <= n; i++) {
				const v = i / (n + 1);
				if (v > pr.u) break;
				const [x, y] = e(...dunya(yolUzerinde(pr.yol, v)));
				arilar.push({x, y: y - 6 * Math.sin(t * 6 + i), aci: 12 * Math.sin(t * 4 + i * 1.7), o: sonum});
			}
		}
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{sonum > 0.01
				? parcalar.map((pr, i) => {
						const pts = izYolu(e, yolParcasi(pr.yol, pr.u));
						return (
							<g key={i} opacity={sonum}>
								<polyline points={pts} fill="none" stroke={GECE} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={0.45} />
								<polyline points={pts} fill="none" stroke={ALTIN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={pr.deniz ? '2 18' : '26 12'} style={{filter: `drop-shadow(0 0 8px ${ALTIN})`}} />
							</g>
						);
					})
				: null}
			{arilar.map((a, i) => (
				<Ari key={i} x={a.x} y={a.y} boy={34} aci={a.aci} opak={a.o} />
			))}
			{helenaIz ? (
				<polyline points={izYolu(e, helenaIz)} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 16" opacity={0.9 * (1 - il(t, T.dene + 0.4, 0.5))} style={{filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.9))'}} />
			) : null}
		</svg>
	);
};

// ---------------------------------------------------------------- yer adlari ve isaretler
const YER_ADLARI: {ll: LL; ad: string; a: number; c: number; dx?: number; dy?: number}[] = [
	{ll: YER.elba, ad: METIN.yerler.elba, a: T.elbaInis + 0.1, c: T.kacis + 0.3, dx: 0, dy: 130},
	{ll: YER.paris, ad: METIN.yerler.paris, a: T.paris, c: T.koalisyon2, dx: 0, dy: 44},
	{ll: YER.belle, ad: METIN.yerler.waterloo, a: T.ilerleyis + 0.8, c: T.gemi, dx: 0, dy: 150},
	{ll: YER.helena, ad: METIN.yerler.helena, a: T.helena + 0.05, c: SURE + 1, dx: 0, dy: 70},
];
const YerAdlari: React.FC<{t: number; e: E}> = ({t, e}) => (
	<>
		{YER_ADLARI.map((x, i) => {
			if (t < x.a || t > x.c) return null;
			const u = aralik(t, x.a, x.c, 0.2, 0.2);
			const [px, py] = e(...dunya(x.ll));
			return (
				<div key={i} style={{position: 'absolute', left: px + (x.dx ?? 0) - 300, width: 600, top: py + (x.dy ?? 0), textAlign: 'center', opacity: u, transform: `translateY(${(1 - u) * 14}px)`, fontFamily: bodoniSc, fontWeight: 800, fontSize: 44, letterSpacing: '0.16em', color: '#FFFFFF', WebkitTextStroke: `8px ${GECE}`, paintOrder: 'stroke fill', textShadow: '0 3px 12px rgba(0,0,0,0.6)'}}>
					{x.ad}
				</div>
			);
		})}
	</>
);

// St. Helena: okyanusun ortasinda halka isareti (her vurusta yayilan halka) ve Afrika kiyisina mesafe cizgisi
const HelenaIsareti: React.FC<{t: number; e: E}> = ({t, e}) => {
	if (t < T.helena - 0.15) return null;
	const [x, y] = e(...dunya(YER.helena));
	const [ax, ay] = e(...dunya(YER.afrikaKiyi));
	const g = il(t, T.helena - 0.15, 0.3, geriE);
	const cizgi = il(t, T.helena + 0.15, 0.55, Easing.out(Easing.cubic));
	const halkalar = [0, 1, 2].map((i) => {
		const v = ((t - T.helena) / 1.06 + i / 3) % 1;
		return {r: 30 + 120 * v, o: (1 - v) * 0.85};
	});
	const bx = karis(x, ax, cizgi);
	const by = karis(y, ay, cizgi);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<line x1={x} y1={y} x2={bx} y2={by} stroke={GECE} strokeWidth={10} strokeLinecap="round" opacity={0.4} />
			<line x1={x} y1={y} x2={bx} y2={by} stroke={ALTIN_ISIK} strokeWidth={5} strokeLinecap="round" strokeDasharray="14 10" style={{filter: `drop-shadow(0 0 6px ${ALTIN})`}} />
			{cizgi > 0.98 ? <circle cx={ax} cy={ay} r={9} fill={ALTIN_ISIK} stroke={GECE} strokeWidth={3} /> : null}
			{t > T.helena
				? halkalar.map((h, i) => <circle key={i} cx={x} cy={y} r={h.r} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={h.o} />)
				: null}
			<circle cx={x} cy={y} r={34 * g} fill="none" stroke={ALTIN_ISIK} strokeWidth={7} style={{filter: `drop-shadow(0 0 10px ${ALTIN})`}} />
		</svg>
	);
};

// Elba: her vurusta adadan yayilan dalga halkasi (ada sahnesinde goruntu durmaz, Kural 23)
const ElbaDalgalari: React.FC<{t: number; e: E}> = ({t, e}) => {
	if (t < T.elbaInis || t > T.kacis + 0.2) return null;
	const [x, y] = e(...dunya(YER.elba));
	const o = il(t, T.elbaInis, 0.2) * (1 - il(t, T.kacis, 0.2));
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{[0, 1].map((i) => {
				const v = (vurusIci(t) + i / 2) % 1;
				return <ellipse key={i} cx={x} cy={y + 20} rx={260 + 260 * v} ry={150 + 150 * v} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.45 * (1 - v) * o} />;
			})}
		</svg>
	);
};

// ---------------------------------------------------------------- kalpler ("lay all your love on me") ve Waterloo patlamasi
const KALP = 'M0,-0.28 C0,-0.62 -0.52,-0.62 -0.52,-0.24 C-0.52,0.06 -0.12,0.28 0,0.5 C0.12,0.28 0.52,0.06 0.52,-0.24 C0.52,-0.62 0,-0.62 0,-0.28 Z';
const Kalpler: React.FC<{t: number; tl: TopDurumu[]}> = ({t, tl}) => {
	if (t < T.sevgi - 0.05 || t > T.sevgi + 1.6) return null;
	const a = tl.find((q) => q.id === 'asker');
	const n = tl.find((q) => q.id === 'napolyon');
	if (!n) return null;
	const kx = a ? (a.x + n.x) / 2 : n.x;
	const ky = a ? Math.min(a.y - a.cap * 0.5, n.y - n.cap * 0.5) : n.y - n.cap * 0.6;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{Array.from({length: 11}, (_, i) => {
				const bas = T.sevgi + i * 0.07;
				const v = (t - bas) / 1.0;
				if (v < 0 || v > 1) return null;
				const aci = (rastgele(i) - 0.5) * 2.4;
				const r = 90 + 330 * Easing.out(Easing.cubic)(v);
				const x = kx + Math.sin(aci) * r;
				const y = ky - Math.cos(aci) * r * 0.9;
				const boy = (46 + 34 * rastgele(i + 9)) * (v < 0.15 ? v / 0.15 : 1);
				return (
					<g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${boy.toFixed(1)}) rotate(${(aci * 20).toFixed(1)})`} opacity={1 - Math.max(0, (v - 0.6) / 0.4)}>
						<path d={KALP} fill="#FFFFFF" transform="scale(1.18)" />
						<path d={KALP} fill={KIRMIZI} />
						<ellipse cx={-0.22} cy={-0.32} rx={0.1} ry={0.06} fill="#FFFFFF" opacity={0.7} />
					</g>
				);
			})}
		</svg>
	);
};
const WaterlooPatlamasi: React.FC<{t: number; e: E}> = ({t, e}) => {
	const v = (t - T.waterloo) / 0.9;
	if (v < 0 || v > 1) return null;
	const [x0, y0] = e(...dunya(YER.belle));
	const x = x0 + 60;
	const y = y0 - 110;
	const flas = Math.max(0, 1 - v / 0.25);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<circle cx={x} cy={y} r={90 + 420 * v} fill="none" stroke="#FFFFFF" strokeWidth={18 * (1 - v)} opacity={1 - v} />
			<circle cx={x} cy={y} r={160 + 120 * v} fill="#FFFFFF" opacity={0.85 * flas} style={{filter: 'blur(18px)'}} />
			{Array.from({length: 10}, (_, i) => {
				const a = (i / 10) * Math.PI * 2 + 0.3;
				const r = 70 + 260 * Easing.out(Easing.cubic)(v);
				return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.55} r={(46 + 30 * rastgele(i)) * (1 - v * 0.5)} fill="#E9EEF5" opacity={0.75 * (1 - v)} />;
			})}
			{Array.from({length: 6}, (_, i) => {
				const a = (i / 6) * Math.PI * 2;
				const r = 120 + 220 * v;
				const sx = x + Math.cos(a + v * 3) * r;
				const sy = y - 60 + Math.sin(a + v * 3) * r * 0.4;
				return <path key={`s${i}`} d={`M${sx},${sy - 22} L${sx + 7},${sy - 7} L${sx + 22},${sy} L${sx + 7},${sy + 7} L${sx},${sy + 22} L${sx - 7},${sy + 7} L${sx - 22},${sy} L${sx - 7},${sy - 7} Z`} fill={ALTIN_ISIK} stroke={GECE} strokeWidth={3} opacity={1 - v} />;
			})}
		</svg>
	);
};
// Elba'da nobetcinin uykusu
const Uyku: React.FC<{t: number; tl: TopDurumu[]}> = ({t, tl}) => {
	if (t < T.bakis + 0.35 || t > T.cikis + 0.2) return null;
	const d = tl.find((q) => q.id === 'britanya');
	if (!d) return null;
	return (
		<>
			{[0, 1, 2].map((i) => {
				const v = ((t - T.bakis) / 0.9 + i / 3) % 1;
				return (
					<div key={i} style={{position: 'absolute', left: d.x + d.cap * 0.35 + v * 60, top: d.y - d.cap * 1.05 - v * 110, opacity: (1 - v) * d.opak, fontFamily: bodoni, fontStyle: 'italic', fontWeight: 900, fontSize: 40 + 18 * i, color: '#FFFFFF', WebkitTextStroke: `7px ${GECE}`, paintOrder: 'stroke fill'}}>
						z
					</div>
				);
			})}
		</>
	);
};

// ---------------------------------------------------------------- konusma balonlari (1-2 kelime, Kural 24)
const BALONLAR: {id: TopId; metin: string; a: number; c: number; bagir?: boolean; yon?: 1 | -1}[] = [
	{id: 'britanya', metin: METIN.balon.kal, a: T.kal, c: T.bakis + 0.1, yon: 1},
	{id: 'napolyon', metin: METIN.balon.dondum, a: T.cikis + 0.05, c: T.cikis + 1.05, bagir: true, yon: 1},
	{id: 'asker', metin: METIN.balon.dur, a: T.asker + 0.05, c: T.sevgi, bagir: true, yon: 1},
	{id: 'kral', metin: METIN.balon.hayir, a: T.kral, c: T.kral + 0.75, yon: 1},
	{id: 'britanya', metin: METIN.balon.yine, a: T.koalisyon2, c: T.koalisyon2 + 1.05, bagir: true, yon: -1},
	{id: 'prusya', metin: METIN.balon.surpriz, a: T.prusya, c: T.prusya + 1.0, bagir: true, yon: 1},
	{id: 'britanya', metin: METIN.balon.dene, a: T.dene, c: SURE + 1, yon: -1},
	{id: 'napolyon', metin: METIN.balon.sessiz, a: T.dene + 0.75, c: SURE + 1, yon: 1},
];
const Balon: React.FC<{x: number; y: number; metin: string; u: number; bagir?: boolean; yon: 1 | -1}> = ({x, y, metin, u, bagir = false, yon}) => {
	if (u <= 0.01) return null;
	const boyut = 64;
	const gen = Math.max(150, metin.length * boyut * 0.72 + 64);
	const yuk = boyut * 1.45;
	const bx = sinirla(x + yon * gen * 0.38, gen / 2 + 30, W - gen / 2 - 100);
	const by = y - yuk / 2 - 40;
	const s = 0.4 + 0.6 * geriE(Math.min(1, u * 1.4));
	const kx = x - bx;
	const ky = y - by + 4;
	const rx = gen / 2;
	const ry = yuk / 2;
	return (
		<div style={{position: 'absolute', left: bx, top: by, width: 0, height: 0, transform: `scale(${s})`, opacity: Math.min(1, u * 3)}}>
			<svg width={10} height={10} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.35))'}}>
				<path d={`M${-16},${ry - 4} L${kx * 0.88},${ky * 0.88} L${16},${ry - 4} Z`} fill="#FFFFFF" stroke={LACIVERT} strokeWidth={7} strokeLinejoin="round" />
				<rect x={-rx} y={-ry} width={gen} height={yuk} rx={ry * 0.9} fill="#FFFFFF" stroke={bagir ? KIRMIZI : LACIVERT} strokeWidth={7} />
				<rect x={-rx + 10} y={-ry + 10} width={gen - 20} height={yuk - 20} rx={ry * 0.7} fill="none" stroke={ALTIN} strokeWidth={2.5} opacity={0.9} />
				<path d={`M${-13},${ry - 7} L${kx * 0.84},${ky * 0.84} L${13},${ry - 7} Z`} fill="#FFFFFF" />
			</svg>
			<div style={{position: 'absolute', left: -gen / 2, width: gen, top: -yuk / 2, height: yuk, lineHeight: `${yuk}px`, whiteSpace: 'nowrap', textAlign: 'center', fontFamily: bodoni, fontStyle: 'italic', fontWeight: 900, fontSize: boyut, color: bagir ? KIRMIZI : LACIVERT}}>
				{metin}
			</div>
		</div>
	);
};
const Balonlar: React.FC<{tl: TopDurumu[]; t: number}> = ({tl, t}) => (
	<>
		{BALONLAR.map((x, i) => {
			const d = tl.find((q) => q.id === x.id);
			if (!d || t < x.a || t > x.c || d.opak < 0.2) return null;
			const u = aralik(t, x.a, x.c, 0.12, 0.12);
			return <Balon key={i} x={d.x} y={d.y - d.cap * 1.02} metin={x.metin} u={u} bagir={x.bagir} yon={x.yon ?? 1} />;
		})}
	</>
);

// ---------------------------------------------------------------- ekran yazilari
const yazi = (boyut: number, renk = '#FFFFFF', kontur = 0.11): React.CSSProperties => ({
	fontFamily: bodoni,
	fontWeight: 900,
	fontSize: boyut,
	lineHeight: 0.95,
	color: renk,
	WebkitTextStroke: `${Math.round(boyut * kontur)}px ${GECE}`,
	paintOrder: 'stroke fill',
	textShadow: '0 6px 18px rgba(0,0,0,0.45)',
});
const alt = (boyut: number, renk = '#FFFFFF'): React.CSSProperties => ({
	fontFamily: bodoniSc,
	fontWeight: 800,
	fontSize: boyut,
	letterSpacing: '0.08em',
	color: renk,
	WebkitTextStroke: `${Math.round(boyut * 0.2)}px ${GECE}`,
	paintOrder: 'stroke fill',
});
// yazinin arkasindaki yerel golge (Kural 14: tum ekrani karartan katman yok)
const YerelGolge: React.FC<{x?: number; y: number; gen?: number; yukseklik: number; opak?: number}> = ({x = 0, y, gen = W, yukseklik, opak = 0.4}) => (
	<div style={{position: 'absolute', left: x, width: gen, top: y, height: yukseklik, background: `radial-gradient(ellipse 60% 50% at 50% 50%, rgba(8,14,48,${opak}) 0%, rgba(8,14,48,0) 100%)`}} />
);

const Kanca: React.FC<{t: number}> = ({t}) => {
	const c = T.cekilme + 0.3;
	if (t > c) return null;
	const cik = il(t, c - 0.3, 0.3);
	const vurgu = 1 + 0.05 * yay(t, T.carpisma - 0.05, 0.35);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', opacity: 1 - cik, transform: `translateY(${-40 * cik}px)`}}>
			<YerelGolge y={-30} yukseklik={330} opak={0.42} />
			<div style={{position: 'relative', ...yazi(80)}}>{METIN.kanca[0]}</div>
			<div style={{position: 'relative', marginTop: 8, ...yazi(148, ALTIN_ISIK), fontStyle: 'italic', transform: `scale(${vurgu})`}}>{METIN.kanca[1]}</div>
		</div>
	);
};

// tarih ve hemen altinda anlami (Kural 25): sol altta, altin cizgiyle kayarak girer
const TARIH_PENCERELERI: {id: string; a: number; c: number}[] = [
	{id: 'avrupa', a: 0, c: T.carpisma - 0.05},
	{id: 'elba', a: T.elbaInis + 0.15, c: T.kacis},
	{id: 'donus', a: T.cikis + 0.1, c: T.sevgi - 0.1},
	{id: 'paris', a: T.paris + 0.1, c: T.ilerleyis - 0.2},
	{id: 'waterloo', a: T.waterloo + 0.05, c: T.uzaklas + 0.3},
	{id: 'helena', a: T.uzaklas + 1.2, c: T.helena - 0.1},
];
const TarihKartlari: React.FC<{t: number}> = ({t}) => (
	<>
		{TARIH_PENCERELERI.map((p) => {
			if (t < p.a || t > p.c) return null;
			const x = METIN.tarihler.find((q) => q.id === p.id);
			if (!x) return null;
			const g = p.a === 0 ? 1 : il(t, p.a, 0.3, Easing.out(Easing.cubic));
			const c = il(t, p.c - 0.2, 0.2);
			const u = g * (1 - c);
			return (
				<div key={p.id} style={{position: 'absolute', left: 70, top: 1255, opacity: u, transform: `translateX(${(1 - g) * -60 + c * -30}px)`}}>
					<YerelGolge x={-110} y={-70} gen={820} yukseklik={300} opak={0.38} />
					<div style={{position: 'absolute', width: 8, height: 150, background: ALTIN, left: -26, top: 4, boxShadow: `0 0 14px ${ALTIN}`}} />
					<div style={{position: 'relative', ...yazi(x.tarih.length > 6 ? 74 : 108, ALTIN_ISIK)}}>{x.tarih}</div>
					<div style={{position: 'relative', marginTop: 10, ...alt(40)}}>{x.anlam}</div>
				</div>
			);
		})}
	</>
);

// sayi ve hemen altinda birimi/anlami (Kural 25): ustte ortada
const SayiKartlari: React.FC<{t: number}> = ({t}) => {
	const kartlar = [
		{veri: METIN.elbaAlan, a: T.elbaAlan, c: T.kacis + 0.05},
		{veri: METIN.helenaUzaklik, a: T.helena + 0.35, c: SURE + 1},
	];
	return (
		<>
			{kartlar.map((k, i) => {
				if (t < k.a || t > k.c) return null;
				const g = il(t, k.a, 0.35, geriE);
				const c = il(t, k.c - 0.2, 0.2);
				return (
					<div key={i} style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', opacity: Math.min(1, g * 2) * (1 - c), transform: `scale(${0.6 + 0.4 * g})`}}>
						<YerelGolge y={-50} yukseklik={300} opak={0.4} />
						<div style={{position: 'relative', ...yazi(132)}}>{k.veri.sayi}</div>
						<div style={{position: 'relative', marginTop: 12, ...alt(46, ALTIN_ISIK)}}>{k.veri.anlam}</div>
					</div>
				);
			})}
		</>
	);
};

// ---------------------------------------------------------------- video
export const NapolyonVideo: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const kamera = kameraAl(t);
	const e = ekranDonusumu(kamera, ODAK);
	const [sx, sy] = sarsinti(t);
	const zum = zumDarbesi(t);
	const ham = toplar(t, e, kamera);
	const tl = ham.filter((d) => d.cap >= 2 && Number.isFinite(d.x) && Number.isFinite(d.y) && Math.abs(d.x - W / 2) < 3 * W && Math.abs(d.y - H / 2) < 3 * H).sort((p, q) => p.y - q.y);
	return (
		<AbsoluteFill style={{backgroundColor: DENIZ}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zum})`}}>
				<Harita t={t} kamera={kamera} />
				<Rotalar t={t} e={e} />
				<HelenaIsareti t={t} e={e} />
				<ElbaDalgalari t={t} e={e} />
				<YerAdlari t={t} e={e} />
				<Gemiler t={t} e={e} kamera={kamera} />
				{tl.map((d) => (
					<Top key={d.id} d={d} />
				))}
				<UlkeAdlari tl={tl} t={t} />
				<Kalpler t={t} tl={tl} />
				<WaterlooPatlamasi t={t} e={e} />
				<Uyku t={t} tl={tl} />
				<Balonlar tl={tl} t={t} />
			</AbsoluteFill>
			<AbsoluteFill style={{transform: `translate(${sx * 0.35}px, ${sy * 0.35}px)`}}>
				<Kanca t={t} />
				<TarihKartlari t={t} />
				<SayiKartlari t={t} />
			</AbsoluteFill>
			<Filigran />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapak (Kural 17: ilk tasarlanan)
// Okyanusun ortasinda St. Helena (Sentinel-2, yalnizca ada; okyanus sade ve parlak), adada oturan Napolyon topu ve uzakta
// nobetci Ingiliz gemisi. Ust etiket "NAPOLEON, 1815", buyuk yazi "ESCAPE THIS ONE." basligi ("How Europe Finally Stopped
// Napoleon for Good") tamamlar. Sag alt kose (sure etiketi) bos.
// St. Helena: Sentinel-2 goruntusunden ayrilan ada (Uydu/StHelenaAda.png; okyanus ve bulutlar maskeyle atildi), kiyida beyaz kopuk
const HelenaUydu: React.FC<{kamera: Kamera; odak: Nokta}> = ({kamera, odak}) => {
	const m = HELENA_MOZAIK;
	const birim = 2 ** m.zum;
	const sol = ((m.karoX * 256) / birim - kamera.x) * kamera.olcek + odak[0];
	const ust = ((m.karoY * 256) / birim - kamera.y) * kamera.olcek + odak[1];
	const g = (m.genislik / birim) * kamera.olcek;
	const y = (m.yukseklik / birim) * kamera.olcek;
	return (
		<Img
			src={staticFile('Videolar/Napolyon/Uydu/StHelenaAda.png')}
			style={{position: 'absolute', left: sol, top: ust, width: g, height: y, maxWidth: 'none', filter: 'brightness(1.3) saturate(1.4) contrast(1.06) drop-shadow(0 0 6px #FFFFFF) drop-shadow(0 0 22px rgba(200,245,255,0.9))'}}
		/>
	);
};
const KapakOkyanus: React.FC = () => (
	<AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 50% 62%, #49B4F2 0%, #2483D6 38%, #1659B4 75%, #123F8E 100%)'}}>
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.22}}>
			{Array.from({length: 46}, (_, i) => {
				const x = rastgele(i) * W;
				const y = rastgele(i + 50) * H;
				const l = 40 + 70 * rastgele(i + 100);
				return <path key={i} d={`M${x},${y} q${l / 2},-10 ${l},0`} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />;
			})}
		</svg>
	</AbsoluteFill>
);
export const NapolyonKapak: React.FC = () => {
	const odak: Nokta = [540, 1190];
	const kamera = kam(-5.71, -15.965, 5400);
	const e = ekranDonusumu(kamera, odak);
	const [hx, hy] = e(...dunya(YER.helena));
	const nap: TopDurumu = {id: 'napolyon', x: hx - 20, y: hy + 5, cap: 460, ifade: 'kisik', bakis: [0.55, -0.35], egim: -4, ezilme: 0.04, opak: 1, ter: 0.9, kirpma: 0, donusum: 0};
	const gb: TopDurumu = {id: 'britanya', x: 196, y: 1508, cap: 140, ifade: 'kisik', bakis: [0.7, -0.45], egim: 0, ezilme: 0, opak: 1, ter: 0, kirpma: 0, donusum: 0};
	return (
		<AbsoluteFill style={{backgroundColor: DENIZ}}>
			<KapakOkyanus />
			<HelenaUydu kamera={kamera} odak={odak} />
			<div style={{position: 'absolute', left: hx - 440, top: hy - 640, width: 880, height: 880, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,240,180,0.55) 0%, rgba(255,240,180,0) 65%)'}} />
			<Yelkenli x={300} y={1562} boy={330} yon={1} flama={[KIRMIZI]} ingiliz t={0.4} opak={1} />
			<Top d={gb} />
			<Top d={nap} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 108, textAlign: 'center'}}>
				<YerelGolge y={-40} yukseklik={460} opak={0.4} />
				<div style={{position: 'relative', ...alt(60, ALTIN_ISIK)}}>{METIN.kapak.ust}</div>
				<div style={{position: 'relative', marginTop: 18, ...yazi(170)}}>{METIN.kapak.satir[0]}</div>
				<div style={{position: 'relative', marginTop: 4, ...yazi(150, ALTIN_ISIK), fontStyle: 'italic'}}>{METIN.kapak.satir[1]}</div>
			</div>
			<Filigran />
		</AbsoluteFill>
	);
};

export const NapolyonKompozisyonlari: React.FC = () => (
	<>
		<Composition id="Napolyon" component={NapolyonVideo} durationInFrames={Math.round(SURE * FPS)} fps={FPS} width={W} height={H} />
		<Still id="NapolyonKapak" component={NapolyonKapak} width={W} height={H} />
	</>
);
