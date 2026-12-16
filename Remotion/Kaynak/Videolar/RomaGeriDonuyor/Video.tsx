// Roma Geri Donuyor (Shorts, 1080x1920, 60 fps). Hayali countryball komedisi ("What if"), anlatimsiz; muzik yuklemede YouTube
// kutuphanesinden eklenir (Vandalism "bleach (Slowed + Reverb)", 0:05.2'den, melodinin girisi; Kural 7).
// Kurgu (ucuncu surum, 2026-11-30; kanal sahibi "amac komiklik, her muzik gelisinde bir ulke" dedi; dorduncu surumde acilis
// "ilk acildiginda harita videosu oldugu bariz belli olsun" diye haritaya alindi): Roma topu ilk kareden bugunku bayraklarla
// dolu Bati Avrupa haritasinda, Italya'nin icinden yukselir, melodinin her kabarmasinda bir ulkeye iner ve her ulkenin bilinen bir countryball sakasi vardir: Italya Roma'yi
// dedesi sanir ("GRANDPA?!"), Fransa Roma daha inmeden beyaz bayrak kaldirir, Ispanya uyur ve alinirken de uyanmaz, Britanya'nin
// cayi ucar ("OI!"), Isvicre'nin "NEUTRAL" tabelasi kirilir. Sonra fethedilen toplar migferleriyle ordu olur, Roma Almanya'ya
// atilir; Roma kirmizisi her vurusta Almanya'ya yayilip geri itilir ve sarkinin en guclu kabarmasinda Almanya "NEIN." der: Roma
// ucup ordusunun ortasina bas asagi duser ("...not again.", MS 9 Teutoburg'a goz kirpma).
// Ekranda yalnizca ingilizce ulke adlari, ROMAN damgasi ve kisa balonlar var; Latince ad, sayac ve bilgi karti yok.
// Gorsel dil: parlak uydu haritasi, bayrak dolgu + neon kontur, Roma kirmizisi + altin (turuncu ve krem kagit yok, Kural 12);
// karartma yok, yazilar yalnizca yerel golgeyle okunur (Kural 14).
// Olgular ve lisanslar: Videolar/Shorts/RomaGeriDonuyor/Arastirma. Zamanlama: Plan.ts. Yazilar: Metin.ts.
import React from 'react';
import {AbsoluteFill, Composition, Easing, Still, interpolate, useCurrentFrame} from 'remotion';
import {loadFont as cinzelYukle} from '@remotion/google-fonts/Cinzel';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, SinirBolgesi} from '../../Ortak/Video/BayrakDolgu';
import {BAYRAKLAR} from '../../Ortak/Video/Bayraklar';
import {GozIfadesi, TopZemini, UlkeTopu} from '../../Ortak/Video/UlkeTopu';
import {RomaAmblemi} from '../../Ortak/Video/BayrakCizimleri';
import {Filigran} from '../../Ortak/Video/Filigran';
import SinirVerisi from '../../../Public/Videolar/RomaGeriDonuyor/Sinirlar.json';
import DunyaTamNgZ3 from '../../../Public/Ortak/Uydu/DunyaTamNgZ3.json';
import AvrupaGenisNgZ5 from '../../../Public/Ortak/Uydu/AvrupaGenisNgZ5.json';
import AvrupaZ7 from '../../../Public/Ortak/Uydu/AvrupaZ7.json';
import ItalyaNgZ8 from '../../../Public/Ortak/Uydu/ItalyaNgZ8.json';
import OrtaAvrupaZ8 from '../../../Public/Ortak/Uydu/OrtaAvrupaZ8.json';
import {MuzikVerisi, muzikIzgarasi} from '../../Ortak/Video/MuzikIzgarasi';
import MuzikJson from '../../../Public/Videolar/RomaGeriDonuyor/Muzik.json';
import {FETIHLER, FPS, H, SURE, T, VURUS, W, b} from './Plan';
import {METIN} from './Metin';

// Roma yazit harfleri (SIL Open Font License)
const cinzel = cinzelYukle('normal', {weights: ['700', '800', '900'], subsets: ['latin']}).fontFamily;

// ---------------------------------------------------------------- renkler (Kural 12: turuncu ve krem kagit yok)
const KONTUR = '#140C0A';
const ROMA = '#B3162A';
const ROMA_KOYU = '#5E0A14';
const DAMGA = '#E3203A';
const ALTIN = '#F2D27A';
const ALTIN_ACIK = '#FFF3C4';
const OKYANUS = '#1F5E9E';
const YILDIZ = '#FFE14D';

// ---------------------------------------------------------------- yardimcilar
type LL = [number, number];
type Nokta = [number, number];
type E = (x: number, y: number) => Nokta;
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const il = (t: number, a: number, s: number, e: (x: number) => number = yumusak) => (s <= 0 ? (t >= a ? 1 : 0) : interpolate(t, [a, a + s], [0, 1], {...kenet, easing: e}));
const karis = (a: number, c: number, u: number) => a + (c - a) * u;
const aralik = (t: number, a: number, c: number, giris = 0.2, cikis = 0.2) => il(t, a, giris) * (1 - il(t, c - cikis, cikis));
const geriE = Easing.out(Easing.back(1.8));
const yay = (t: number, a: number, s: number) => (t < a || t > a + s ? 0 : Math.sin(((t - a) / s) * Math.PI));
const sinirla = (v: number, a: number, c: number) => Math.max(a, Math.min(c, v));
// inisten sonra sonen ezilme (yere basma)
const bas = (t: number, a: number, g = 0.3, s = 0.28) => (t < a ? 0 : g * Math.max(0, 1 - (t - a) / s));

// ---------------------------------------------------------------- muzik: sarkinin gercek vurgulari
const IZGARA = muzikIzgarasi(MuzikJson as unknown as MuzikVerisi);
const kick = (t: number) => Math.min(1, IZGARA.vurgu(t, 'bas', 0.26, 0.45));
const snare = (t: number) => Math.min(1, IZGARA.vurgu(t, 'orta', 0.28, 0.72));
const hat = (t: number) => Math.min(1, IZGARA.vurgu(t, 'tiz', 0.14, 0.75));
const atim = (t: number) => Math.max(kick(t), 0.85 * snare(t));
const vurusIci = (t: number) => {
	const n = IZGARA.vurusNo(t);
	return n - Math.floor(n);
};
// toplar her vurusta yere inecek sekilde ziplar
const dansZipla = (t: number, h: number) => h * Math.sin(Math.PI * vurusIci(t));
// orta bant (melodi) kabarmasi: ~0.5 sn yumusatilmis, 0-1
const DALGA: number[] = (() => {
	const z = (MuzikJson as unknown as {zarfOrta: number[]}).zarfOrta;
	const k = 30;
	const y = z.map((_, i) => {
		let top = 0;
		let n = 0;
		for (let j = Math.max(0, i - k); j <= Math.min(z.length - 1, i + k); j++) {
			top += z[j];
			n++;
		}
		return top / n;
	});
	const lo = Math.min(...y);
	const hi = Math.max(...y);
	return y.map((v) => (v - lo) / (hi - lo || 1));
})();
const dalga = (t: number) => {
	const k = t * 60;
	const i = Math.max(0, Math.min(DALGA.length - 2, Math.floor(k)));
	const u = Math.max(0, Math.min(1, k - i));
	return DALGA[i] * (1 - u) + DALGA[i + 1] * u;
};

// ---------------------------------------------------------------- harita ve kamera
const M = (dosya: string, veri: unknown, ek: Partial<UyduMozaigi> = {}): UyduMozaigi => ({dosya: `Ortak/Uydu/${dosya}.jpg`, ...(veri as UyduMozaigi), ...ek});
const MOZAIKLER: UyduMozaigi[] = [
	M('DunyaTamNgZ3', DunyaTamNgZ3),
	M('AvrupaGenisNgZ5', AvrupaGenisNgZ5, {kenar: 1}),
	M('AvrupaZ7', AvrupaZ7, {kenar: 1, olcekAraligi: [28, 44]}),
	M('ItalyaNgZ8', ItalyaNgZ8, {kenar: 3, olcekAraligi: [80, 130]}),
	M('OrtaAvrupaZ8', OrtaAvrupaZ8, {kenar: 2, olcekAraligi: [80, 130]}),
];
const ODAK: Nokta = [540, 1010];
const kam = (lon: number, lat: number, olcek: number): Kamera => {
	const [x, y] = lonLatDunya(lon, lat);
	return {x, y, olcek};
};
const dunya = (ll: LL): Nokta => lonLatDunya(ll[0], ll[1]);

// sahne kameralari: her ulke ekrani dolduracak yakinlikta
// acilis: Portekiz'den Italya'nin topuguna bugunku bayraklarla dolu Bati Avrupa (ilk kare); k2'de Italya'ya vurusla yaklasir
const K_ACILIS = kam(5.6, 46.0, 50);
const K_ACILIS_B = kam(6.2, 45.8, 53);
const K_ACILIS2 = kam(9.6, 44.6, 68);
const K_ITALYA = kam(12.6, 42.6, 100);
const K_FRANSA = kam(2.0, 46.6, 100);
const K_ISPANYA = kam(-4.6, 40.4, 100);
const K_BRITANYA = kam(-1.6, 54.2, 100);
const K_ISVICRE = kam(7.6, 47.4, 115);
const K_ALMANYA = kam(9.2, 49.6, 80);
const K_ALMANYA2 = kam(9.2, 49.75, 85);
// Almanya sahnesi ekran duzenine gore kurulur: ekran noktasi -> dunya noktasi (K_ALMANYA ile)
const AL = (sx: number, sy: number): Nokta => [(sx - ODAK[0]) / K_ALMANYA.olcek + K_ALMANYA.x, (sy - ODAK[1]) / K_ALMANYA.olcek + K_ALMANYA.y];

const GECISLER: {t: number; s: number; k: Kamera; e?: (x: number) => number}[] = [
	{t: 0, s: T.yaklas, k: K_ACILIS_B, e: Easing.linear},
	{t: T.yaklas, s: 0.18, k: K_ACILIS2, e: Easing.out(Easing.cubic)},
	{t: T.drop, s: VURUS * 0.75, k: K_ITALYA, e: Easing.bezier(0.3, 0.7, 0.25, 1)},
	{t: T.fransaZipla, s: VURUS * 0.55, k: K_FRANSA},
	{t: T.ispanyaZipla, s: VURUS * 0.6, k: K_ISPANYA},
	{t: T.britanyaZipla, s: VURUS * 0.9, k: K_BRITANYA},
	{t: T.isvicreZipla, s: VURUS * 0.9, k: K_ISVICRE},
	{t: T.almanya, s: VURUS * 0.85, k: K_ALMANYA},
	{t: b(21), s: T.nein - b(21), k: K_ALMANYA2, e: Easing.linear},
];
const kameraAl = (t: number): Kamera => {
	let k = K_ACILIS;
	for (const g of GECISLER) k = kameraYorumla(k, g.k, il(t, g.t, g.s, g.e ?? Easing.inOut(Easing.cubic)));
	return k;
};

const R = (id: string): SinirBolgesi => {
	const kartlar = (SinirVerisi as unknown as {kartlar: {id: string; bolgeler: SinirBolgesi[]}[]}).kartlar;
	const r = kartlar.flatMap((k) => k.bolgeler).find((x) => x.id === id);
	if (!r) throw new Error(`bolge yok: ${id}`);
	return r;
};

// ---------------------------------------------------------------- Roma'nin inis noktalari
const R_ITALYA: Nokta = dunya([12.49, 41.89]);
const R_FRANSA: Nokta = dunya([3.9, 47.0]);
const R_ISPANYA: Nokta = dunya([-1.0, 41.7]);
const R_BRITANYA: Nokta = dunya([0.75, 51.75]);
const R_ISVICRE: Nokta = dunya([6.0, 46.75]);
const R_BEKLE: Nokta = AL(400, 1330);
const R_ATILIS: Nokta = AL(440, 1010);
const R_DUSUS: Nokta = AL(500, 1590);

// fetih: dolgunun acildigi nokta ve bayrak
type FetihAyar = {id: string; t: number; ad: string; merkez: Nokta; bayrak: keyof typeof BAYRAKLAR};
const FETIH_AYAR: Record<string, {merkez: Nokta; bayrak: keyof typeof BAYRAKLAR}> = {
	italya: {merkez: R_ITALYA, bayrak: 'italya'},
	fransa: {merkez: R_FRANSA, bayrak: 'fransa'},
	belcika: {merkez: dunya([3.6, 50.2]), bayrak: 'belcika'},
	ispanya: {merkez: R_ISPANYA, bayrak: 'ispanya'},
	portekiz: {merkez: dunya([-6.9, 40.0]), bayrak: 'portekiz'},
	britanya: {merkez: R_BRITANYA, bayrak: 'birlesikKrallik'},
	isvicre: {merkez: R_ISVICRE, bayrak: 'isvicre'},
};
const FETIH: FetihAyar[] = FETIHLER.map((f) => ({...f, ...FETIH_AYAR[f.id]}));

const NEON = {renk: 'rgba(255,255,255,0.95)', kalinlik: 3, bulaniklik: 10, opaklik: 0.85};
const dolguGorunum = (parlama = 1) => ({
	kenarRenk: '#FFFFFF',
	kenarKalinlik: 2.4,
	kenarOpaklik: 0.95,
	golge: {renk: 'rgba(0,0,0,0.36)', bulaniklik: 12, kayma: 7},
	icGolge: 0.12,
	isikGucu: 0.3,
	kenarParlama: {...NEON, opaklik: Math.min(1, NEON.opaklik * parlama)},
});
// Birlesik Krallik iki bolgeye ayrildi (Ingiltere + Galler / Iskocya + K. Irlanda); bayrak ikisinde tek desen olarak durur.
// Union Jack, Shetland'dan Cornwall'a uzanan dar kutuya kaplaninca Ingiltere'ye yalnizca ortadaki kirmizi-beyaz-mavi serit
// dusuyordu (genis acilis karesinde Fransa bayragi gibi okunuyordu). Bayrak Buyuk Britanya'yi ortalayan kare cerceveye
// kare olarak oturur: haclar ve caprazlar ada uzerinde okunur, cerceve disinda kalan uclar bayragin laciverti olur.
const CERCEVE_GB_KARE: [number, number, number, number] = (() => {
	const ust = dunya([-2.5, 58.7])[1];
	const alt = dunya([-2.5, 49.9])[1];
	const x = dunya([-2.5, 54.0])[0];
	const k = (alt - ust) / 2;
	return [x - k, ust, x + k, alt];
})();
const GB_BAYRAK = (() => {
	const z = BAYRAKLAR.birlesikKrallik.zemin;
	if (z.tur !== 'resim') return BAYRAKLAR.birlesikKrallik;
	return {...BAYRAKLAR.birlesikKrallik, zemin: {...z, oran: 1, renk: '#012169'}};
})();

// Almanya'ya yayilan Roma kirmizisi: k23 ve k25'te yayilir, k24 ve k26'da geri itilir, k27'de (NEIN) silinir
const almanyaKirmizi = (t: number) => {
	if (t < T.atilis) return 0;
	let p = 0.3 * il(t, T.atilis, 0.4, Easing.out(Easing.cubic));
	p = karis(p, 0.05, il(t, T.geri1, 0.13, Easing.out(Easing.quad)));
	p = karis(p, 0.42, il(t, T.itis2, 0.4, Easing.out(Easing.cubic)));
	p = karis(p, 0.08, il(t, T.geri2, 0.13, Easing.out(Easing.quad)));
	p += 0.035 * Math.sin(t * 70) * il(t, T.geri2 + 0.15, 0.1) * (1 - il(t, T.nein, 0.01));
	p = karis(p, 0, il(t, T.nein, 0.1));
	return Math.max(0, p);
};

// acilis sok dalgasi: Roma haritadan ciktiginda (k1) dalga Roma'dan yayilir; dalga ulastikca her ulke beyaz parlar
const M_ALMANYA: Nokta = dunya([10.4, 51.0]);
const M_ISKOCYA: Nokta = dunya([-4.2, 56.8]);
const sokBeyaz = (t: number, merkez: Nokta) => {
	if (t < T.cikis || t > T.cikis + 1.4) return 0;
	const d = Math.hypot(merkez[0] - R_ITALYA[0], merkez[1] - R_ITALYA[1]) * K_ACILIS.olcek;
	const a = T.cikis + 0.02 + d / 1500;
	return 0.62 * aralik(t, a, a + 0.36, 0.04, 0.3);
};

type DolguKaydi = {bolge: SinirBolgesi; bayrak: keyof typeof BAYRAKLAR; acilma?: number; merkez?: Nokta; beyaz?: number; cerceve?: [number, number, number, number]; parlama?: number};
const dolgular = (t: number, tumuFethedildi = false): DolguKaydi[] => {
	const d: DolguKaydi[] = [];
	d.push({bolge: R('almanya'), bayrak: 'almanya', parlama: 1 + 1.6 * aralik(t, T.nein, T.nein + 0.9, 0.03, 0.6), beyaz: sokBeyaz(t, M_ALMANYA)});
	d.push({bolge: R('iskocya'), bayrak: 'birlesikKrallik', cerceve: CERCEVE_GB_KARE, beyaz: sokBeyaz(t, M_ISKOCYA)});
	for (const f of FETIH) {
		const s = tumuFethedildi ? 1 : il(t, f.t, 0.42, Easing.out(Easing.quad));
		if (s < 1) d.push({bolge: R(f.id), bayrak: f.bayrak, cerceve: f.id === 'britanya' ? CERCEVE_GB_KARE : undefined, beyaz: sokBeyaz(t, f.merkez)});
		if (s > 0) d.push({bolge: R(f.id), bayrak: 'roma', acilma: s, merkez: f.merkez, beyaz: tumuFethedildi ? 0 : aralik(t, f.t, f.t + 0.45, 0.04, 0.4)});
	}
	const p = tumuFethedildi ? 0 : almanyaKirmizi(t);
	if (p > 0.004) d.push({bolge: R('almanya'), bayrak: 'roma', acilma: p, merkez: R_ATILIS, beyaz: 0.25 * snare(t)});
	return d;
};

const Harita: React.FC<{t: number; kamera: Kamera; tumuFethedildi?: boolean}> = ({t, kamera, tumuFethedildi = false}) => {
	const donustur = ekranDonusumu(kamera, ODAK);
	// golge kaldirma Blue Marble okyanusunu acik maviye ceker; Sentinel yakin planinda (sehir) sonumlenir
	const gk = 1 - il(kamera.olcek, 420, 600, Easing.linear);
	const gorunum = {parlaklik: 1.3, kontrast: 1.06, doygunluk: 1.35, golgeKaldirma: `rgb(${Math.round(30 * gk)}, ${Math.round(78 * gk)}, ${Math.round(140 * gk)})`};
	return (
		<AbsoluteFill>
			<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={gorunum} />
			<AbsoluteFill style={{background: 'rgb(150, 210, 245)', mixBlendMode: 'soft-light', opacity: 0.3}} />
			{dolgular(t, tumuFethedildi).map((x, i) => (
				<BayrakDolgu
					key={`${x.bolge.id}-${x.bayrak}-${i}`}
					bolge={x.bolge}
					bayrak={x.bayrak === 'birlesikKrallik' ? GB_BAYRAK : BAYRAKLAR[x.bayrak]}
					donustur={donustur}
					olcek={kamera.olcek}
					opaklik={1 - 0.42 * il(kamera.olcek, 70, 80, Easing.linear)}
					acilma={x.acilma ?? 1}
					acilmaMerkezi={x.merkez}
					cerceve={x.cerceve}
					beyazlama={x.beyaz ?? 0}
					gorunum={dolguGorunum((x.parlama ?? 1) * (1 + 0.6 * snare(t) + 0.25 * kick(t)))}
					kumas={{guc: 0.15 + 0.06 * dalga(t), faz: t * 6, dalgaBoyu: 9}}
				/>
			))}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- toplar
type TopTuru = 'roma' | 'italya' | 'isvicre' | 'fransa' | 'ispanya' | 'portekiz' | 'britanya' | 'almanya';
const TOP_ZEMIN: Record<Exclude<TopTuru, 'roma'>, TopZemini> = {
	italya: {tur: 'resim', dosya: 'Ortak/Bayrak/ItalyaBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
	isvicre: {tur: 'resim', dosya: 'Ortak/Bayrak/IsvicreBayragi.svg', oran: 1, olcek: 1.0, odak: [0.5, 0.56]},
	fransa: {tur: 'resim', dosya: 'Ortak/Bayrak/FransaBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
	ispanya: {tur: 'resim', dosya: 'Ortak/Bayrak/IspanyaBayragi.svg', oran: 1.5, olcek: 1.05, odak: [0.4, 0.5]},
	portekiz: {tur: 'resim', dosya: 'Ortak/Bayrak/PortekizBayragi.svg', oran: 1.5, olcek: 1.05, odak: [0.42, 0.5]},
	britanya: {tur: 'resim', dosya: 'Ortak/Bayrak/BirlesikKrallikBayragi.png', oran: 1280 / 768, olcek: 1.02, odak: [0.5, 0.5], renk: '#012169'},
	almanya: {tur: 'resim', dosya: 'Ortak/Bayrak/AlmanyaBayragi.svg', oran: 5 / 3, odak: [0.5, 0.5]},
};

// Roma migferi (galea, enine sorguclu): topun ust yarisini kaplar, gozlere degmez
const Migfer: React.FC<{x: number; y: number; cap: number; dusme: number; kimlik: string}> = ({x, y, cap, dusme, kimlik}) => {
	if (dusme <= 0) return null;
	const D = cap;
	const dy = (1 - dusme) * -D * 1.6;
	const o = Math.min(1, dusme * 2.5);
	return (
		<svg width={D * 1.4} height={D * 1.6} viewBox={`${-0.2 * D} ${-0.6 * D} ${1.4 * D} ${1.6 * D}`} style={{position: 'absolute', left: x - D * 0.7, top: y - D - 0.6 * D + dy, overflow: 'visible', opacity: o}}>
			<defs>
				<linearGradient id={`${kimlik}-tunc`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#FFE6A0" />
					<stop offset="0.45" stopColor="#E2B252" />
					<stop offset="1" stopColor="#9C6A1C" />
				</linearGradient>
			</defs>
			<path d={`M${0.18 * D},${-0.02 * D} C${0.16 * D},${-0.42 * D} ${0.84 * D},${-0.42 * D} ${0.82 * D},${-0.02 * D} C${0.7 * D},${-0.14 * D} ${0.3 * D},${-0.14 * D} ${0.18 * D},${-0.02 * D} Z`} fill="#D0122C" stroke={KONTUR} strokeWidth={D * 0.024} strokeLinejoin="round" />
			{[0.28, 0.39, 0.5, 0.61, 0.72].map((v, i) => (
				<path key={i} d={`M${v * D},${-0.1 * D} Q${(0.5 + (v - 0.5) * 1.25) * D},${-0.26 * D} ${(0.5 + (v - 0.5) * 1.35) * D},${-0.31 * D}`} fill="none" stroke="#8C0A1C" strokeWidth={D * 0.016} strokeLinecap="round" />
			))}
			<path
				d={`M${0.03 * D},${0.45 * D} C${0.0 * D},${0.05 * D} ${0.24 * D},${-0.08 * D} ${0.5 * D},${-0.08 * D} C${0.76 * D},${-0.08 * D} ${1.0 * D},${0.05 * D} ${0.97 * D},${0.45 * D} L${0.86 * D},${0.41 * D} C${0.84 * D},${0.3 * D} ${0.7 * D},${0.24 * D} ${0.5 * D},${0.24 * D} C${0.3 * D},${0.24 * D} ${0.16 * D},${0.3 * D} ${0.14 * D},${0.41 * D} Z`}
				fill={`url(#${kimlik}-tunc)`}
				stroke={KONTUR}
				strokeWidth={D * 0.026}
				strokeLinejoin="round"
			/>
			<path d={`M${0.14 * D},${0.41 * D} C${0.16 * D},${0.3 * D} ${0.3 * D},${0.24 * D} ${0.5 * D},${0.24 * D} C${0.7 * D},${0.24 * D} ${0.84 * D},${0.3 * D} ${0.86 * D},${0.41 * D}`} fill="none" stroke="#7A4E12" strokeWidth={D * 0.035} />
			<ellipse cx={0.36 * D} cy={0.06 * D} rx={0.1 * D} ry={0.05 * D} fill="rgba(255,255,255,0.55)" />
		</svg>
	);
};

const RomaIcerik: React.FC<{cap: number; kimlik: string}> = ({cap, kimlik}) => {
	const olcu = cap * 0.5;
	return (
		<div style={{position: 'absolute', left: cap / 2 - olcu / 2, top: cap * 0.71 - olcu / 2, width: olcu, height: olcu}}>
			<RomaAmblemi boyut={olcu} kimlik={kimlik} />
		</div>
	);
};

type Aksesuar = 'bayrak' | 'cay' | 'zzz' | 'tabela';
type TopDurumu = {
	tur: TopTuru;
	x: number;
	y: number;
	cap: number;
	ifade?: GozIfadesi;
	bakis?: [number, number];
	egim?: number; // derece, topun merkezi etrafinda
	ezilme?: number;
	ter?: number;
	migfer?: number;
	opak?: number;
	aksesuar?: {tur: Aksesuar; u: number; kirik?: number}; // u: gorunme 0-1; kirik/ucus 0-1
};

// UlkeTopu egimi alt noktadan dondurur; kurguda top kendi merkezi etrafinda doner (ucus, bas asagi dusus)
const merkezdenDon = (x: number, y: number, D: number, aci: number): Nokta => {
	const a = (aci * Math.PI) / 180;
	return [x - (D / 2) * Math.sin(a), y - D / 2 + (D / 2) * Math.cos(a)];
};

const Top: React.FC<{d: TopDurumu; t: number; kimlik: string}> = ({d, t, kimlik}) => {
	const kirp = ((t * 0.41 + d.x * 0.0013) % 2.9) < 0.11 ? 1 : 0;
	const roma = d.tur === 'roma';
	const aci = d.egim ?? 0;
	const [ux, uy] = merkezdenDon(d.x, d.y, d.cap, aci);
	return (
		<>
			<UlkeTopu
				x={ux}
				y={uy}
				cap={d.cap}
				zemin={roma ? {tur: 'duz', renk: ROMA} : TOP_ZEMIN[d.tur as Exclude<TopTuru, 'roma'>]}
				icerik={roma ? <RomaIcerik cap={d.cap} kimlik={`${kimlik}-amb`} /> : undefined}
				ifade={d.ifade}
				bakis={d.bakis}
				egim={aci}
				ezilme={d.ezilme}
				ter={d.ter}
				golge={Math.abs(aci) < 30}
				opaklik={d.opak ?? 1}
				kirpma={d.ifade === 'normal' || d.ifade === undefined ? kirp : 0}
				kontur={{renk: roma ? ALTIN_ACIK : '#FFFFFF', parlama: Math.max(8, d.cap * (roma ? 0.16 : 0.08))}}
			/>
			{d.migfer ? <Migfer x={d.x} y={d.y} cap={d.cap} dusme={d.migfer} kimlik={`${kimlik}-mg`} /> : null}
		</>
	);
};

// ---------------------------------------------------------------- aksesuarlar (her ulkenin sakasi)
const Katman: React.FC<{children: React.ReactNode; opak?: number}> = ({children, opak = 1}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: opak}}>
		{children}
	</svg>
);

// Fransa: beyaz bayrak (topun sag yaninda direk; kumas hi-hat'lerle dalgalanir)
const BeyazBayrak: React.FC<{x: number; y: number; cap: number; t: number; u: number}> = ({x, y, cap, t, u}) => {
	if (u <= 0.01) return null;
	const D = cap;
	const x0 = x + D * 0.42;
	const y0 = y - D * 0.3;
	const boy = D * 1.08 * u;
	const x1 = x0 + D * 0.1 * u;
	const y1 = y0 - boy;
	const gen = D * 0.66 * u;
	const yuk = D * 0.42 * u;
	const ust: Nokta[] = [];
	const alt: Nokta[] = [];
	for (let i = 0; i <= 10; i++) {
		const s = i / 10;
		const amp = yuk * 0.13 * s * (1 + 0.9 * hat(t));
		const ph = t * 10 - s * 5.5;
		ust.push([x1 + s * gen, y1 + Math.sin(ph) * amp]);
		alt.push([x1 + s * gen, y1 + yuk + Math.sin(ph + 0.7) * amp]);
	}
	const yol = 'M' + [...ust, ...alt.reverse()].map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('L') + 'Z';
	return (
		<g>
			<line x1={x0} y1={y0} x2={x1} y2={y1 - D * 0.04} stroke={KONTUR} strokeWidth={D * 0.07} strokeLinecap="round" />
			<line x1={x0} y1={y0} x2={x1} y2={y1 - D * 0.04} stroke="#8A6A4A" strokeWidth={D * 0.035} strokeLinecap="round" />
			<path d={yol} fill="#FFFFFF" stroke={KONTUR} strokeWidth={D * 0.024} strokeLinejoin="round" />
			<circle cx={x1} cy={y1 - D * 0.05} r={D * 0.045} fill={ALTIN} stroke={KONTUR} strokeWidth={D * 0.016} />
		</g>
	);
};

// Britanya: cay fincani; ucus 0-1 iken fincan havaya ucar, cay sacilir
const CayFincani: React.FC<{x: number; y: number; cap: number; t: number; ucus: number}> = ({x, y, cap, t, ucus}) => {
	const D = cap;
	const s = D * 0.44;
	let cx = x + D * 0.66;
	let cy = y - D * 0.3;
	let aci = 0;
	if (ucus > 0) {
		cx += ucus * D * 1.1;
		cy -= Math.sin(ucus * Math.PI * 0.85) * D * 1.3 - ucus * ucus * D * 0.6;
		aci = ucus * 520;
	}
	const opak = 1 - il(ucus, 0.75, 0.25, Easing.linear);
	return (
		<g opacity={opak}>
			{ucus > 0 && ucus < 0.9
				? Array.from({length: 10}, (_, i) => {
						const a = -Math.PI * (0.15 + (i / 9) * 0.7);
						const r = D * (0.3 + 0.9 * ucus) * (0.6 + (i % 3) * 0.2);
						return <circle key={i} cx={x + D * 0.62 + Math.cos(a) * r} cy={y - D * 0.5 + Math.sin(a) * r + ucus * ucus * D * 0.8} r={D * (0.035 + (i % 2) * 0.02) * (1 - ucus)} fill="#9A5B2C" stroke={KONTUR} strokeWidth={2} />;
					})
				: null}
			<g transform={`translate(${cx} ${cy}) rotate(${aci})`}>
				{ucus === 0
					? [0, 1].map((i) => (
							<path key={i} d={`M${-s * 0.15 + i * s * 0.3},${-s * 0.55} q${s * 0.12},${-s * 0.18 + Math.sin(t * 5 + i) * 4} 0,${-s * 0.36} q${-s * 0.12},${-s * 0.18} 0,${-s * 0.36}`} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={s * 0.07} strokeLinecap="round" />
						))
					: null}
				<ellipse cx={0} cy={s * 0.48} rx={s * 0.75} ry={s * 0.14} fill="#FFFFFF" stroke={KONTUR} strokeWidth={s * 0.06} />
				<path d={`M${s * 0.42},${-s * 0.18} C${s * 0.85},${-s * 0.2} ${s * 0.82},${s * 0.25} ${s * 0.32},${s * 0.2}`} fill="none" stroke={KONTUR} strokeWidth={s * 0.14} />
				<path d={`M${s * 0.42},${-s * 0.18} C${s * 0.85},${-s * 0.2} ${s * 0.82},${s * 0.25} ${s * 0.32},${s * 0.2}`} fill="none" stroke="#FFFFFF" strokeWidth={s * 0.06} />
				<path d={`M${-s * 0.5},${-s * 0.32} L${s * 0.5},${-s * 0.32} C${s * 0.48},${s * 0.2} ${s * 0.3},${s * 0.42} 0,${s * 0.42} C${-s * 0.3},${s * 0.42} ${-s * 0.48},${s * 0.2} ${-s * 0.5},${-s * 0.32} Z`} fill="#FFFFFF" stroke={KONTUR} strokeWidth={s * 0.07} strokeLinejoin="round" />
				<path d={`M${-s * 0.47},${-s * 0.12} L${s * 0.47},${-s * 0.12}`} stroke="#2F5DB0" strokeWidth={s * 0.09} />
				<ellipse cx={0} cy={-s * 0.32} rx={s * 0.47} ry={s * 0.1} fill="#9A5B2C" stroke={KONTUR} strokeWidth={s * 0.05} />
			</g>
		</g>
	);
};

// Ispanya: uyuyan topun ustunden yukselen Z harfleri (her vurusta bir yenisi)
const Zzz: React.FC<{x: number; y: number; cap: number; t: number}> = ({x, y, cap, t}) => {
	const D = cap;
	return (
		<g>
			{[0, 1, 2].map((i) => {
				const f = (t / (VURUS * 1.5) + i / 3) % 1;
				const px = x - D * 0.42 - f * D * 0.5;
				const py = y - D * 0.92 - f * D * 0.75;
				const boy = D * (0.17 + 0.16 * f);
				return (
					<text key={i} x={px} y={py} fontFamily={yaziTipleri.metin} fontWeight={700} fontSize={boy} fill="#FFFFFF" stroke={KONTUR} strokeWidth={boy * 0.14} paintOrder="stroke" opacity={Math.sin(f * Math.PI) * 1.4} transform={`rotate(12 ${px} ${py})`}>
						Z
					</text>
				);
			})}
		</g>
	);
};

// Isvicre: "NEUTRAL" tabelasi; kirik 0-1 iken iki parcaya ayrilip duser
const Tabela: React.FC<{x: number; y: number; cap: number; u: number; kirik: number; kimlik: string}> = ({x, y, cap, u, kirik, kimlik}) => {
	if (u <= 0.01) return null;
	const D = cap;
	const sx = x + D * 0.55;
	const sy = y - D * 1.2;
	const gen = D * 1.6;
	const yuk = D * 0.56;
	const opak = 1 - il(kirik, 0.7, 0.3, Easing.linear);
	const parca = (sol: boolean) => {
		const yon = sol ? -1 : 1;
		const aci = yon * 38 * kirik;
		const dx = yon * D * 0.25 * kirik;
		const dy = kirik * kirik * D * 1.2;
		return (
			<g key={sol ? 's' : 'g'} transform={`translate(${dx} ${dy}) rotate(${aci} ${sx} ${sy})`} clipPath={kirik > 0 ? `url(#${kimlik}-${sol ? 's' : 'g'})` : undefined}>
				<rect x={sx - gen / 2} y={sy - yuk / 2} width={gen} height={yuk} rx={D * 0.05} fill="#FFFFFF" stroke={KONTUR} strokeWidth={D * 0.03} />
				<rect x={sx - gen / 2 + D * 0.04} y={sy - yuk / 2 + D * 0.04} width={gen - D * 0.08} height={yuk - D * 0.08} rx={D * 0.03} fill="none" stroke="#D52B1E" strokeWidth={D * 0.018} />
				<text x={sx} y={sy + yuk * 0.2} textAnchor="middle" fontFamily={yaziTipleri.metin} fontWeight={700} fontSize={yuk * 0.56} letterSpacing="0.04em" fill="#D52B1E">
					{METIN.tabela}
				</text>
			</g>
		);
	};
	return (
		<g opacity={opak} transform={`translate(${sx} ${y - D * 0.1}) scale(${u}) translate(${-sx} ${-(y - D * 0.1)})`}>
			<defs>
				<clipPath id={`${kimlik}-s`}>
					<polygon points={`${sx - gen},${sy - yuk} ${sx + D * 0.06},${sy - yuk} ${sx - D * 0.08},${sy} ${sx + D * 0.04},${sy + yuk} ${sx - gen},${sy + yuk}`} />
				</clipPath>
				<clipPath id={`${kimlik}-g`}>
					<polygon points={`${sx + D * 0.06},${sy - yuk} ${sx + gen},${sy - yuk} ${sx + gen},${sy + yuk} ${sx + D * 0.04},${sy + yuk} ${sx - D * 0.08},${sy}`} />
				</clipPath>
			</defs>
			<g transform={`translate(0 ${kirik * kirik * D * 1.4}) rotate(${-25 * kirik} ${sx} ${y - D * 0.1})`}>
				<line x1={sx} y1={y - D * 0.1} x2={sx} y2={sy} stroke={KONTUR} strokeWidth={D * 0.07} strokeLinecap="round" />
				<line x1={sx} y1={y - D * 0.1} x2={sx} y2={sy} stroke="#8A6A4A" strokeWidth={D * 0.035} strokeLinecap="round" />
			</g>
			{kirik > 0 ? [parca(true), parca(false)] : parca(true)}
		</g>
	);
};

// Roma'nin basinin ustunde donen yildizlar (sersemleme)
const Yildizlar: React.FC<{x: number; y: number; r: number; t: number; u: number}> = ({x, y, r, t, u}) => {
	if (u <= 0.01) return null;
	const yildiz = (cx: number, cy: number, s: number) => {
		const p: string[] = [];
		for (let i = 0; i < 10; i++) {
			const a = -Math.PI / 2 + (i * Math.PI) / 5;
			const rr = i % 2 === 0 ? s : s * 0.45;
			p.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
		}
		return p.join(' ');
	};
	return (
		<g opacity={u}>
			{Array.from({length: 5}, (_, i) => {
				const a = t * 6 + (i * Math.PI * 2) / 5;
				const derin = (Math.sin(a) + 2) / 3;
				return <polygon key={i} points={yildiz(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.3, r * 0.2 * derin * u)} fill={YILDIZ} stroke={KONTUR} strokeWidth={4} strokeLinejoin="round" />;
			})}
		</g>
	);
};

// ---------------------------------------------------------------- konusma balonu: (x, y) kuyrugun ucu, govde ustte
const Balon: React.FC<{x: number; y: number; metin: string; u: number; boyut?: number; tur?: 'normal' | 'bagir'; kayma?: number; opak?: number}> = ({x, y, metin, u, boyut = 64, tur = 'normal', kayma = 0, opak = 1}) => {
	if (u <= 0.01 || opak <= 0.01) return null;
	const gen = Math.max(boyut * 2.2, metin.length * boyut * 0.56 + boyut * 1.1);
	const yuk = boyut * 1.75;
	const ox = sinirla(x + kayma, gen / 2 + 24, W - gen / 2 - 24); // govde merkezi
	const oy = y - yuk / 2 - boyut * 0.7;
	let govde: string;
	if (tur === 'bagir') {
		const p: string[] = [];
		const n = 22;
		for (let i = 0; i < n; i++) {
			const a = (i / n) * Math.PI * 2;
			const r = i % 2 === 0 ? 1.0 : 0.8;
			p.push(`${(ox + Math.cos(a) * gen * 0.62 * r).toFixed(1)},${(oy + Math.sin(a) * yuk * 0.78 * r).toFixed(1)}`);
		}
		govde = `M${p.join('L')}Z`;
	} else {
		const x0 = ox - gen / 2;
		const y0 = oy - yuk / 2;
		const rr = yuk * 0.42;
		govde = `M${x0 + rr},${y0} L${x0 + gen - rr},${y0} Q${x0 + gen},${y0} ${x0 + gen},${y0 + rr} L${x0 + gen},${y0 + yuk - rr} Q${x0 + gen},${y0 + yuk} ${x0 + gen - rr},${y0 + yuk} L${x0 + rr},${y0 + yuk} Q${x0},${y0 + yuk} ${x0},${y0 + yuk - rr} L${x0},${y0 + rr} Q${x0},${y0} ${x0 + rr},${y0} Z`;
	}
	const kx = sinirla(x, ox - gen * 0.3, ox + gen * 0.3);
	const kuyruk = `M${kx - boyut * 0.32},${oy + yuk * 0.3} L${x},${y} L${kx + boyut * 0.32},${oy + yuk * 0.3} Z`;
	return (
		<g opacity={opak} transform={`translate(${x} ${y}) scale(${u}) translate(${-x} ${-y})`}>
			<path d={kuyruk} fill="#FFFFFF" stroke={KONTUR} strokeWidth={7} strokeLinejoin="round" />
			<path d={govde} fill="#FFFFFF" stroke={KONTUR} strokeWidth={7} strokeLinejoin="round" />
			<path d={kuyruk} fill="#FFFFFF" transform={`translate(0 -6)`} />
			<text x={ox} y={oy + boyut * 0.36} textAnchor="middle" fontFamily={yaziTipleri.metin} fontWeight={700} fontSize={boyut} fill={KONTUR}>
				{metin}
			</text>
		</g>
	);
};

// ---------------------------------------------------------------- Roma'nin yolu
type Zipla = {a: Nokta; c: Nokta; bas: number; son: number; yukseklik?: number};
const ZIPLAMALAR: Zipla[] = [
	{a: R_ITALYA, c: R_FRANSA, bas: T.fransaZipla, son: T.fransaInis},
	{a: R_FRANSA, c: R_ISPANYA, bas: T.ispanyaZipla, son: T.ispanyaInis},
	{a: R_ISPANYA, c: R_BRITANYA, bas: T.britanyaZipla, son: T.britanyaInis, yukseklik: 260},
	{a: R_BRITANYA, c: R_ISVICRE, bas: T.isvicreZipla, son: T.isvicreInis, yukseklik: 260},
	{a: R_ISVICRE, c: R_BEKLE, bas: T.almanya, son: b(21)},
	{a: R_BEKLE, c: R_ATILIS, bas: b(22.5), son: T.atilis, yukseklik: 230},
	{a: R_ATILIS, c: R_DUSUS, bas: T.nein, son: T.dusus, yukseklik: 520},
];
const romaYolu = (t: number, e: E): {x: number; y: number; havada: boolean; sonInis: number} => {
	let [x, y] = e(...R_ITALYA);
	let havada = false;
	let sonInis = T.drop;
	for (const z of ZIPLAMALAR) {
		if (t < z.bas) break;
		const u = il(t, z.bas, z.son - z.bas, Easing.inOut(Easing.sin));
		const [ax, ay] = e(...z.a);
		const [cx, cy] = e(...z.c);
		x = karis(ax, cx, u);
		y = karis(ay, cy, u) - Math.sin(u * Math.PI) * (z.yukseklik ?? 110 + Math.hypot(cx - ax, cy - ay) * 0.3);
		havada = u < 1;
		if (u >= 1) sonInis = z.son;
	}
	return {x, y, havada, sonInis};
};

// ---------------------------------------------------------------- sahnedeki toplar
// Ulke toplari: sahnesindeki evi (cografi), gorunme araligi, ordudaki yeri (Almanya sahnesi, ekran duzeni)
type UlkeAyar = {tur: Exclude<TopTuru, 'roma' | 'almanya'>; ev: Nokta; cap: number; gor: number; git: number; ordu: Nokta; orduSira: number; al: number};
const ULKELER: UlkeAyar[] = [
	{tur: 'italya', ev: dunya([16.4, 40.75]), cap: 235, gor: T.drop + 0.12, git: T.fransaZipla + 0.12, ordu: AL(660, 1470), orduSira: 1, al: T.italyaAl},
	{tur: 'fransa', ev: dunya([-0.1, 46.25]), cap: 240, gor: T.fransaZipla + 0.15, git: T.ispanyaZipla + 0.08, ordu: AL(175, 1480), orduSira: 0, al: T.fransaInis},
	{tur: 'ispanya', ev: dunya([-4.3, 39.35]), cap: 240, gor: T.ispanyaZipla + 0.15, git: T.britanyaZipla + 0.15, ordu: AL(540, 1700), orduSira: 3, al: T.ispanyaInis},
	{tur: 'portekiz', ev: dunya([-8.1, 39.6]), cap: 175, gor: T.ispanyaZipla + 0.2, git: T.britanyaZipla + 0.15, ordu: AL(770, 1705), orduSira: 4, al: T.portekiz},
	{tur: 'britanya', ev: dunya([-2.7, 53.45]), cap: 235, gor: T.britanyaZipla + 0.3, git: T.isvicreZipla + 0.15, ordu: AL(300, 1690), orduSira: 2, al: T.britanyaInis},
	{tur: 'isvicre', ev: dunya([8.55, 46.8]), cap: 215, gor: T.isvicreZipla + 0.3, git: 99, ordu: AL(890, 1490), orduSira: 5, al: T.isvicreInis},
];
const ORDU_CAP = 150;
const ALMANYA_EV: Nokta = AL(730, 900);

const toplar = (t: number, e: E): TopDurumu[] => {
	if (t < T.drop) return [];
	const sonuc: TopDurumu[] = [];
	const r = romaYolu(t, e);
	const [dx, dy] = e(...R_DUSUS);

	for (const u of ULKELER) {
		// ordu: Almanya sahnesinde evden ordudaki yerine onaltiliklarla atlar
		const orduBas = T.almanya + VURUS * (0.25 + u.orduSira * 0.25);
		const orduU = il(t, orduBas, VURUS * 0.75, Easing.inOut(Easing.sin));
		const sahnede = t >= u.gor && t < u.git + 0.15;
		if (!sahnede && orduU <= 0) continue;
		const [ex, ey] = e(...u.ev);
		const [ox, oy] = e(...u.ordu);
		const giris = il(t, u.gor, 0.3, geriE);
		const cikis = 1 - il(t, u.git, 0.15, Easing.linear);
		const alindi = t >= u.al;
		const mg = il(t, u.al + VURUS * 0.4, 0.24, Easing.in(Easing.quad));
		const bakR: [number, number] = [sinirla((r.x - ex) / 350, -0.85, 0.85), sinirla((r.y - ey) / 500, -0.6, 0.5)];
		let d: TopDurumu = {tur: u.tur, x: ex, y: ey, cap: u.cap * (orduU > 0 ? 1 : giris), ifade: 'normal', bakis: bakR, migfer: alindi ? mg : 0, opak: orduU > 0 ? 1 : cikis, egim: 0};

		// her ulkenin sakasi
		if (u.tur === 'italya') {
			const sarilma = yay(t, T.italyaAl - 0.05, 0.45);
			d.x -= sarilma * 60;
			d.y -= sarilma * 50 + (alindi ? dansZipla(t, 12) : 0);
			d.ifade = t < T.italyaBalon ? 'normal' : t < T.italyaAl ? 'iri' : 'mutlu';
			d.bakis = [-0.8, -0.2];
			d.egim = -6 * sarilma;
		} else if (u.tur === 'fransa') {
			d.ifade = t < T.fransaBayrak ? 'iri' : 'mutlu';
			d.bakis = t < T.fransaBayrak ? [0.8, -0.35] : [0.3, -0.25];
			d.y -= t >= T.fransaBayrak ? dansZipla(t, 14) : 0;
			d.egim = t >= T.fransaBayrak ? Math.sin(t * 9) * 5 : 0;
			d.aksesuar = {tur: 'bayrak', u: il(t, T.fransaBayrak, 0.22, geriE)};
		} else if (u.tur === 'ispanya') {
			// uyur: yavas nefes, alinirken de uyanmaz
			d.ifade = 'kapali';
			d.ezilme = 0.04 * Math.sin(t * 3.2) + bas(t, T.ispanyaInis + VURUS * 0.55, 0.18, 0.25);
			d.egim = 8;
			d.aksesuar = {tur: 'zzz', u: 1};
		} else if (u.tur === 'portekiz') {
			d.ifade = t < T.portekiz ? 'normal' : 'iri';
			d.bakis = t < T.portekiz ? [0.7, -0.1] : [0.2, -0.45];
			d.y -= yay(t, T.portekiz, 0.35) * 45;
		} else if (u.tur === 'britanya') {
			const ucus = il(t, T.britanyaInis, 0.75, Easing.out(Easing.quad));
			d.ifade = t < T.britanyaInis ? 'kapali' : 'iri';
			d.bakis = [0.75, 0.1];
			d.y -= yay(t, T.britanyaInis, 0.3) * 70;
			d.egim = t < T.britanyaInis ? -4 : -10 * yay(t, T.britanyaInis, 0.5);
			d.aksesuar = {tur: 'cay', u: 1, kirik: ucus};
		} else if (u.tur === 'isvicre') {
			d.ifade = t < T.isvicreInis ? 'normal' : 'iri';
			d.bakis = t < T.isvicreInis ? [-0.75, -0.3] : [-0.6, -0.45];
			d.y -= yay(t, T.isvicreInis, 0.3) * 50;
			d.aksesuar = {tur: 'tabela', u: il(t, b(17.5), 0.3, geriE), kirik: il(t, T.isvicreInis + 0.02, 0.5, Easing.out(Easing.quad))};
		}

		// ordu: cap kuculur, migferli, her vurusta adim atar; Roma dusunce sacilir
		if (orduU > 0) {
			const y0 = karis(ey, oy, orduU) - Math.sin(orduU * Math.PI) * 220;
			d = {...d, x: karis(ex, ox, orduU), y: y0, cap: karis(u.cap, ORDU_CAP * (u.tur === 'portekiz' ? 0.85 : 1), orduU), migfer: 1, opak: 1, egim: 0};
			if (u.tur !== 'ispanya') d.ifade = t < T.atilis ? 'kisik' : t < T.nein ? 'iri' : 'iri';
			if (u.tur === 'fransa') d.aksesuar = {tur: 'bayrak', u: 1};
			else if (u.tur === 'ispanya') d.aksesuar = {tur: 'zzz', u: 1};
			else d.aksesuar = undefined;
			d.bakis = [sinirla((r.x - d.x) / 350, -0.85, 0.85), -0.4];
			if (orduU >= 1) d.y -= dansZipla(t, u.tur === 'ispanya' ? 0 : 12) * (1 - il(t, T.dusus, 0.01));
			// Roma'nin dusmesiyle sacilma
			const sac = il(t, T.dusus, 0.45, Easing.out(Easing.cubic));
			if (sac > 0) {
				const yon = Math.sign(ox - dx) || 1;
				d.x += yon * 120 * sac;
				d.y -= Math.sin(sac * Math.PI) * 110;
				d.egim = yon * 75 * sac;
				d.ifade = u.tur === 'ispanya' ? 'kapali' : 'iri';
				if (u.tur !== 'ispanya' && u.tur !== 'fransa') d.aksesuar = undefined;
			}
		}
		sonuc.push(d);
	}

	// Almanya: sakin bekler, k23'ten itibaren gozlerini kisar, NEIN'de buyur, sonra guler
	if (t >= T.almanya) {
		const [ax, ay] = e(...ALMANYA_EV);
		const giris = il(t, T.almanya + 0.15, 0.35, geriE);
		const sisme = 1 + 0.08 * il(t, b(26.5), VURUS * 0.5, Easing.in(Easing.quad)) * (1 - il(t, T.nein, 0.08)) + 0.16 * yay(t, T.nein, 0.5);
		const gul = t >= T.dusus ? dansZipla(t, 30) : 0;
		sonuc.push({
			tur: 'almanya',
			x: ax + (t >= T.geri1 && t < T.nein ? Math.sin(t * 50) * 2 : 0),
			y: ay - gul - yay(t, T.geri1, 0.25) * 25 - yay(t, T.geri2, 0.25) * 25,
			cap: 330 * giris * sisme,
			ifade: t >= T.dusus ? 'mutlu' : t >= T.atilis ? 'kisik' : 'normal',
			bakis: [sinirla((r.x - ax) / 400, -0.85, 0.85), sinirla((r.y - ay) / 500, -0.5, 0.6)],
			egim: t >= T.dusus ? Math.sin(t * 14) * 6 : 0,
			ezilme: bas(t, T.nein, 0.15, 0.2),
		});
	}

	// Roma
	{
		const ifade: GozIfadesi = (() => {
			if (t >= T.dusus) return 'kapali';
			if (t >= T.nein) return 'iri';
			if (t >= T.atilis) return t < T.itis2 && t >= T.geri1 ? 'iri' : t >= T.geri2 ? 'iri' : 'kisik';
			if (t >= T.almanya) return 'kisik';
			if (r.havada) return 'kisik';
			if (t >= T.isvicreInis) return 'kisik';
			if (t >= T.britanyaInis) return 'mutlu';
			if (t >= T.ispanyaInis) return t < T.ispanyaInis + VURUS ? 'iri' : 'mutlu';
			if (t >= T.fransaInis) return t < T.fransaInis + VURUS * 1.5 ? 'iri' : 'mutlu';
			return t >= T.italyaBalon ? 'mutlu' : 'kisik';
		})();
		const bakis: [number, number] = (() => {
			if (t >= T.almanya) return [0.75, -0.55];
			if (t >= T.isvicreInis) return [0.75, -0.2];
			if (t >= T.britanyaInis) return [-0.75, -0.3];
			if (t >= T.ispanyaInis) return [-0.75, 0.35];
			if (t >= T.fransaInis) return [-0.8, -0.1];
			return [0.8, 0.1];
		})();
		// Almanya'da itis ve geri itilme
		let itX = 0;
		let ez = r.havada ? -0.12 : bas(t, r.sonInis);
		if (t >= T.atilis && t < T.nein) {
			itX = -36 * il(t, T.geri1, 0.12, Easing.out(Easing.quad)) + 36 * il(t, T.itis2, 0.15) - 40 * il(t, T.geri2, 0.12, Easing.out(Easing.quad));
			ez += bas(t, T.itis2, 0.22) - bas(t, T.geri1, 0.15) - bas(t, T.geri2, 0.15);
		}
		if (t >= T.comel && t < b(22.5)) ez = 0.28 * il(t, T.comel, VURUS * 0.25);
		// NEIN ile ucus: merkez etrafinda doner, bas asagi duser
		let egim = r.havada ? -8 : 4;
		if (t >= T.nein) egim = 900 * il(t, T.nein, T.dusus - T.nein, Easing.out(Easing.quad));
		if (t >= T.dusus) ez = -bas(t, T.dusus, 0.3);
		const titre = t >= b(26.5) && t < T.nein ? Math.sin(t * 240) * 4 : 0;
		sonuc.push({
			tur: 'roma',
			x: r.x + itX + titre,
			y: r.y - (!r.havada && t >= T.italyaAl && t < T.fransaZipla ? dansZipla(t, 10) : 0),
			cap: t >= T.almanya ? karis(250, 230, il(t, T.almanya, 0.5)) : 250,
			ifade,
			bakis,
			egim,
			ezilme: ez,
			ter: t >= T.itis2 && t < T.dusus ? 1 : 0,
		});
	}
	return sonuc;
};

const Aksesuarlar: React.FC<{tl: TopDurumu[]; t: number}> = ({tl, t}) => (
	<Katman>
		{tl.map((d, i) => {
			if (!d.aksesuar || (d.opak ?? 1) <= 0.01) return null;
			const a = d.aksesuar;
			return (
				<g key={i} opacity={d.opak ?? 1}>
					{a.tur === 'bayrak' ? <BeyazBayrak x={d.x} y={d.y} cap={d.cap} t={t} u={a.u} /> : null}
					{a.tur === 'cay' ? <CayFincani x={d.x} y={d.y} cap={d.cap} t={t} ucus={a.kirik ?? 0} /> : null}
					{a.tur === 'zzz' ? <Zzz x={d.x} y={d.y} cap={d.cap} t={t} /> : null}
					{a.tur === 'tabela' ? <Tabela x={d.x} y={d.y} cap={d.cap} u={a.u} kirik={a.kirik ?? 0} kimlik={`tabela-${i}`} /> : null}
				</g>
			);
		})}
	</Katman>
);

// ---------------------------------------------------------------- balonlar ve yildizlar
const Balonlar: React.FC<{tl: TopDurumu[]; t: number}> = ({tl, t}) => {
	const bul = (tur: TopTuru) => tl.find((d) => d.tur === tur);
	const ust = (d: TopDurumu, dx = 0) => [d.x + dx, d.y - d.cap - 18] as Nokta;
	const it = bul('italya');
	const pt = bul('portekiz');
	const gb = bul('britanya');
	const al = bul('almanya');
	const ro = bul('roma');
	return (
		<Katman>
			{it ? <Balon x={ust(it, -20)[0]} y={ust(it)[1]} metin={METIN.italya} u={il(t, T.italyaBalon, 0.25, geriE)} opak={1 - il(t, T.fransaZipla + 0.15, 0.15)} boyut={74} kayma={-60} /> : null}
			{pt ? <Balon x={ust(pt)[0]} y={ust(pt)[1]} metin={METIN.portekiz} u={il(t, T.portekiz + 0.05, 0.22, geriE)} opak={1 - il(t, T.britanyaZipla + 0.2, 0.15)} boyut={70} /> : null}
			{gb ? <Balon x={ust(gb, 10)[0]} y={ust(gb)[1]} metin={METIN.britanya} u={il(t, T.britanyaInis + 0.04, 0.22, geriE)} opak={1 - il(t, T.isvicreZipla + 0.25, 0.15)} boyut={96} tur="bagir" kayma={-40} /> : null}
			{al ? <Balon x={al.x - al.cap * 0.25} y={al.y - al.cap - 6} metin={METIN.almanya} u={il(t, T.nein, 0.2, geriE)} opak={1 - il(t, T.dusus + 0.35, 0.2)} boyut={132} tur="bagir" kayma={-30} /> : null}
			{ro && t >= T.dusus ? (
				<>
					<Yildizlar x={ro.x} y={ro.y - ro.cap * 1.08} r={ro.cap * 0.62} t={t} u={il(t, T.dusus + 0.08, 0.25)} />
					<Balon x={ro.x - 20} y={ro.y - ro.cap * 1.3} metin={METIN.roma} u={il(t, T.sonBalon, 0.25, geriE)} boyut={66} kayma={60} />
				</>
			) : null}
		</Katman>
	);
};

// ---------------------------------------------------------------- inis efektleri: sok dalgasi + altin kivilcim
const INISLER: {t: number; n: Nokta; guc: number}[] = [
	{t: T.cikis, n: R_ITALYA, guc: 2.2},
	{t: T.drop, n: R_ITALYA, guc: 1.4},
	{t: T.fransaInis, n: R_FRANSA, guc: 1},
	{t: T.ispanyaInis, n: R_ISPANYA, guc: 1},
	{t: T.britanyaInis, n: R_BRITANYA, guc: 1.1},
	{t: T.isvicreInis, n: R_ISVICRE, guc: 0.9},
	{t: b(21), n: R_BEKLE, guc: 0.6},
	{t: T.atilis, n: R_ATILIS, guc: 1.1},
	{t: T.dusus, n: R_DUSUS, guc: 1.4},
];
const Inisler: React.FC<{t: number; e: E}> = ({t, e}) => {
	const etkin = INISLER.filter((a) => t >= a.t && t < a.t + 0.6);
	if (etkin.length === 0) return null;
	return (
		<Katman>
			{etkin.map((a, i) => {
				const s = (t - a.t) / 0.6;
				const [x, y] = e(...a.n);
				const rr = (60 + 300 * Easing.out(Easing.cubic)(s)) * a.guc;
				return (
					<g key={i}>
						<ellipse cx={x} cy={y} rx={rr} ry={rr * 0.42} fill="none" stroke="#FFFFFF" strokeWidth={10 * (1 - s)} opacity={1 - s} />
						<ellipse cx={x} cy={y} rx={rr * 0.72} ry={rr * 0.3} fill="none" stroke={ALTIN} strokeWidth={7 * (1 - s)} opacity={1 - s} />
						{Array.from({length: 12}, (_, j) => {
							const aci = (j / 12) * Math.PI * 2 + i;
							const hiz = (180 + (j % 4) * 60) * a.guc;
							const px = x + Math.cos(aci) * hiz * s;
							const py = y + Math.sin(aci) * hiz * s * 0.6 - 140 * s + 260 * s * s;
							return <circle key={j} cx={px} cy={py} r={7 * (1 - s) + 1} fill={j % 3 === 0 ? '#FFFFFF' : ALTIN} />;
						})}
					</g>
				);
			})}
		</Katman>
	);
};

// NEIN: Almanya topundan buyuk beyaz sok halkalari
const NeinDalgasi: React.FC<{t: number; tl: TopDurumu[]}> = ({t, tl}) => {
	const al = tl.find((d) => d.tur === 'almanya');
	if (!al || t < T.nein || t > T.nein + 0.8) return null;
	const s = (t - T.nein) / 0.8;
	const cx = al.x;
	const cy = al.y - al.cap / 2;
	return (
		<Katman>
			{[0, 0.18, 0.36].map((g, i) => {
				const u = sinirla((s - g) / (1 - g), 0, 1);
				if (u <= 0) return null;
				const r = 120 + 900 * Easing.out(Easing.cubic)(u);
				return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke="#FFFFFF" strokeWidth={26 * (1 - u)} opacity={1 - u} />;
			})}
		</Katman>
	);
};

// ---------------------------------------------------------------- ust etiket: hedefteki ulke + ROMAN damgasi
type EtiketKaydi = {bas: number; son: number; ad: keyof typeof METIN.ulke; damga?: number};
const ETIKETLER: EtiketKaydi[] = [
	{bas: T.drop + 0.1, son: T.fransaZipla + 0.1, ad: 'italya', damga: T.italyaAl},
	{bas: b(6.5), son: T.ispanyaZipla + 0.1, ad: 'fransa', damga: T.fransaInis},
	{bas: b(10.5), son: T.portekiz, ad: 'ispanya', damga: T.ispanyaInis},
	{bas: T.portekiz, son: T.britanyaZipla + 0.1, ad: 'portekiz', damga: T.portekiz + 0.12},
	{bas: b(14), son: T.isvicreZipla + 0.1, ad: 'britanya', damga: T.britanyaInis},
	{bas: b(18), son: T.almanya + 0.1, ad: 'isvicre', damga: T.isvicreInis},
	{bas: b(20.75), son: T.nein - 0.02, ad: 'almanya'},
];
const UstEtiket: React.FC<{t: number}> = ({t}) => {
	const k = ETIKETLER.find((x) => t >= x.bas && t < x.son + 0.15);
	if (!k) return null;
	const u = il(t, k.bas, 0.28, geriE) * (1 - il(t, k.son, 0.15, Easing.linear));
	if (u <= 0.01) return null;
	const ad = METIN.ulke[k.ad];
	const boyut = ad.length > 8 ? 104 : 140;
	const d = k.damga !== undefined ? il(t, k.damga, 0.16, Easing.out(Easing.quad)) : 0;
	const vur = 1 + 0.06 * atim(t);
	// Almanya: Roma itildikce etiket titrer
	const titre = k.ad === 'almanya' && t >= T.atilis ? Math.sin(t * 90) * 5 * il(t, T.geri1, 0.1) : 0;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 150, height: 260, textAlign: 'center', transform: `translateX(${titre}px) scale(${u * vur})`, transformOrigin: '50% 40%'}}>
			<div style={{position: 'absolute', left: 90, right: 90, top: -20, height: 260, background: 'radial-gradient(ellipse at 50% 45%, rgba(10,6,4,0.42) 0%, rgba(10,6,4,0.22) 45%, rgba(10,6,4,0) 72%)', filter: 'blur(6px)'}} />
			<div style={{position: 'relative', fontFamily: cinzel, fontWeight: 900, fontSize: boyut, lineHeight: 1.6, letterSpacing: '0.04em', color: '#FFFFFF', WebkitTextStroke: `9px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 26px rgba(255,255,255,0.45)'}}>{ad}</div>
			{d > 0 ? (
				<div
					style={{
						position: 'absolute',
						left: '50%',
						top: boyut * 1.34,
						transform: `translate(-50%, 0) rotate(-9deg) scale(${karis(2.3, 1, d)})`,
						opacity: Math.min(1, d * 1.6),
						border: `9px solid ${DAMGA}`,
						borderRadius: 14,
						padding: '2px 30px 0 34px',
						fontFamily: cinzel,
						fontWeight: 900,
						fontSize: 78,
						letterSpacing: '0.12em',
						color: DAMGA,
						background: 'rgba(255,255,255,0.88)',
						boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
						whiteSpace: 'nowrap',
					}}
				>
					{METIN.damga}
				</div>
			) : null}
		</div>
	);
};

// ---------------------------------------------------------------- kanca: Roma haritanin icinden yukselir
// altin catlak ve hale; (x, y) catlagin merkezi (Roma sehri), o olcek
const CATLAK_PARCA = ['M0,0 L-70,-18 L-120,6 L-188,-10', 'M0,0 L70,-22 L128,4 L202,-14', 'M0,0 L-20,34 L8,64', 'M0,0 L26,-34 L8,-60', 'M-70,-18 L-84,-46', 'M128,4 L150,38'];
const Catlak: React.FC<{x: number; y: number; o: number; t: number; opak: number}> = ({x, y, o, t, opak}) => {
	if (opak <= 0.01) return null;
	const g = 0.72 + 0.32 * atim(t);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: opak}}>
			<defs>
				<filter id="catlak-isik" x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="10" />
				</filter>
				<radialGradient id="catlak-hale" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#FFFBE0" stopOpacity={0.95} />
					<stop offset="0.35" stopColor={ALTIN} stopOpacity={0.6} />
					<stop offset="1" stopColor={ALTIN} stopOpacity={0} />
				</radialGradient>
			</defs>
			<g transform={`translate(${x} ${y}) scale(${o})`}>
				<ellipse cx={0} cy={0} rx={330 * g} ry={120 * g} fill="url(#catlak-hale)" />
				{CATLAK_PARCA.map((d, i) => (
					<g key={i}>
						<path d={d} fill="none" stroke={ALTIN} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" filter="url(#catlak-isik)" />
						<path d={d} fill="none" stroke="#FFFBE0" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
					</g>
				))}
			</g>
		</svg>
	);
};

const Isinlar: React.FC<{x: number; y: number; r: number; t: number; opak: number}> = ({x, y, r, t, opak}) => (
	<div
		style={{
			position: 'absolute',
			left: x - r,
			top: y - r,
			width: r * 2,
			height: r * 2,
			borderRadius: '50%',
			opacity: opak,
			background: `repeating-conic-gradient(from ${t * 40 + 6 * hat(t)}deg, rgba(255,240,190,0.75) 0deg 7deg, rgba(255,240,190,0) 7deg 22deg)`,
			WebkitMaskImage: 'radial-gradient(circle, black 0%, black 30%, transparent 70%)',
			maskImage: 'radial-gradient(circle, black 0%, black 30%, transparent 70%)',
			mixBlendMode: 'screen',
		}}
	/>
);

const YerelGolge: React.FC<{y: number; yukseklik: number; opaklik: number}> = ({y, yukseklik, opaklik}) => (
	<div style={{position: 'absolute', left: 90, right: 90, top: y, height: yukseklik, background: `radial-gradient(ellipse at 50% 50%, rgba(10,6,4,${opaklik}) 0%, rgba(10,6,4,${opaklik * 0.55}) 45%, rgba(10,6,4,0) 72%)`, filter: 'blur(6px)'}} />
);

const KancaYazisi: React.FC<{t: number}> = ({t}) => {
	const p = atim(t);
	// WHAT IF k0'da, ROME k1'de (snare), CAME BACK? k2'de vurur
	const vur = (k: number) => 1 + 0.14 * yay(t, b(k) - 0.02, 0.3);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', transform: `scale(${1 + 0.025 * p})`}}>
			<YerelGolge y={-40} yukseklik={420} opaklik={0.42} />
			<div style={{position: 'relative', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 58, letterSpacing: '0.3em', color: ALTIN, WebkitTextStroke: `5px ${KONTUR}`, paintOrder: 'stroke fill', transform: `scale(${vur(0)})`}}>{METIN.kancaUst}</div>
			<div style={{position: 'relative', marginTop: 4, fontFamily: cinzel, fontWeight: 900, fontSize: 128, lineHeight: 1.0, color: '#FFFFFF', WebkitTextStroke: `8px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 30px rgba(242,210,122,0.7)'}}>
				{METIN.kanca.map((s, i) => (
					<div key={i} style={{fontSize: i === 0 ? 168 : 104, color: i === 0 ? ALTIN_ACIK : '#FFFFFF', transform: `scale(${vur(i + 1)})`}}>
						{s}
					</div>
				))}
			</div>
		</div>
	);
};

// Ilk kare: bugunku bayraklarla dolu Bati Avrupa, Roma topu Italya'nin icinden (Roma sehrinin uzerindeki catlaktan) alt ucte
// biri gomulu halde cikiyor. k1 tamamen cikar (sok dalgasi ulkelere carpar), k1.5 Fransa'ya, k1.75 Almanya'ya bakar, k2 kamera
// yaklasir ve gozlerini kisar, k3 ziplar, k4 Italya'ya iner (toplar() devralir: ayni nokta, ayni cap).
const Kanca: React.FC<{t: number; e: E}> = ({t, e}) => {
	if (t >= T.drop) return null;
	const p = atim(t);
	const [zx, zy] = e(...R_ITALYA);
	const cikis = il(t, 0, T.cikis, Easing.out(Easing.cubic));
	const ucus = il(t, T.zipla, T.drop - T.zipla, Easing.linear);
	const cap = karis(360, 250, il(t, T.zipla, T.drop - T.zipla, Easing.inOut(Easing.quad)));
	const gomulu = 0.36 * cap * (1 - cikis);
	const dans = t >= T.cikis && t < T.zipla ? dansZipla(t, 16) : 0;
	const havada = t >= T.zipla ? Math.sin(ucus * Math.PI) * 330 : 0;
	const y = zy + gomulu - dans - havada;
	const ifade: GozIfadesi = t < T.cikis + VURUS * 0.5 ? 'iri' : t < T.yaklas ? 'normal' : 'kisik';
	const bakis: [number, number] = t < T.cikis ? [0, -0.35] : t < T.cikis + VURUS * 0.5 ? [-0.8, -0.3] : t < T.yaklas ? [0.75, -0.45] : t < T.zipla ? [0, 0.15] : [0.6, 0.35];
	const ez = t < T.cikis ? -0.06 * (1 - cikis) : t < T.zipla ? bas(t, T.cikis, 0.24, 0.3) : -0.14 * Math.sin(ucus * Math.PI);
	const egim = t >= T.zipla ? -8 * Math.sin(ucus * Math.PI) : t >= T.yaklas ? 3 : 0;
	const isik = 1 - 0.6 * ucus;
	const top = <Top d={{tur: 'roma', x: zx, y, cap, ifade, bakis, egim, ezilme: ez}} t={t} kimlik="kanca-roma" />;
	return (
		<AbsoluteFill>
			<Catlak x={zx} y={zy} o={0.62} t={t} opak={1 - il(t, T.zipla, 0.4)} />
			<Isinlar x={zx} y={y - cap * 0.5} r={620} t={t} opak={(0.5 + 0.3 * p) * isik} />
			{t < T.cikis + 0.05 ? <div style={{position: 'absolute', left: 0, top: 0, width: W, height: zy + 4, overflow: 'hidden'}}>{top}</div> : top}
			<KancaYazisi t={t} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- flas ve sarsinti
const Flas: React.FC<{t: number}> = ({t}) => {
	let o = 0;
	const tepe = (a: number, guc: number, sure = 0.22) => {
		o = Math.max(o, aralik(t, a - 0.01, a + sure, 0.02, sure - 0.02) * guc);
	};
	tepe(T.cikis, 0.45);
	tepe(T.yaklas, 0.3, 0.16);
	tepe(T.drop, 0.45, 0.2);
	for (const f of [T.fransaInis, T.ispanyaInis, T.britanyaInis, T.isvicreInis, T.atilis]) tepe(f, 0.2);
	tepe(T.nein, 0.45, 0.25);
	tepe(T.dusus, 0.3);
	if (o <= 0.01) return null;
	return <AbsoluteFill style={{background: '#FFFFFF', opacity: o}} />;
};
const sarsinti = (t: number): Nokta => {
	let s = 0;
	const ekle = (a: number, g: number, sure = 0.35) => {
		if (t >= a) s += Math.max(0, 1 - (t - a) / sure) * g;
	};
	ekle(T.cikis, 12);
	ekle(T.yaklas, 6, 0.25);
	ekle(T.drop, 16);
	for (const f of [T.fransaInis, T.ispanyaInis, T.britanyaInis, T.isvicreInis]) ekle(f, 9);
	ekle(T.atilis, 10);
	ekle(T.geri1, 7);
	ekle(T.itis2, 5);
	ekle(T.geri2, 7);
	ekle(T.nein, 26, 0.55);
	ekle(T.dusus, 15);
	if (s <= 0.01) return [0, 0];
	return [Math.sin(t * 91) * s, Math.cos(t * 77) * s];
};

// ---------------------------------------------------------------- ana kompozisyon
export const RomaGeriDonuyorVideo: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const kamera = kameraAl(t);
	const e = ekranDonusumu(kamera, ODAK);
	const [sx, sy] = sarsinti(t);
	// harita her kick'te nefes alir, melodi kabardikca yaklasir; NEIN'de yumruk gibi yaklasir
	const zum = 1.012 + 0.014 * kick(t) + 0.022 * dalga(t) + 0.07 * yay(t, T.nein, 0.45);
	const tl = t >= T.drop ? toplar(t, e) : [];
	// cizilmeyecek kadar kucuk ya da ekranin cok uzagindaki toplar atlanir (Chrome daire kirpmasi cok buyuk koordinatta coker)
	const sirali = [...tl].filter((d) => d.cap >= 2 && Number.isFinite(d.x) && Number.isFinite(d.y) && Math.abs(d.x - W / 2) < 3 * W && Math.abs(d.y - H / 2) < 3 * H).sort((p, q) => p.y - q.y);
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zum})`}}>
				<Harita t={t} kamera={kamera} />
				<Inisler t={t} e={e} />
				{t >= T.drop ? (
					<>
						<NeinDalgasi t={t} tl={sirali} />
						{sirali.map((x) => (
							<Top key={x.tur} d={x} t={t} kimlik={`top-${x.tur}`} />
						))}
						<Aksesuarlar tl={sirali} t={t} />
						<Balonlar tl={sirali} t={t} />
					</>
				) : null}
				<Kanca t={t} e={e} />
			</AbsoluteFill>
			<AbsoluteFill style={{transform: `translate(${sx * 0.5}px, ${sy * 0.5}px)`}}>
				<UstEtiket t={t} />
			</AbsoluteFill>
			<Flas t={t} />
			<Filigran />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapak (Kural 17: ilk tasarlanan)
// Bati Avrupa Roma kirmizisi ve altin amblemlerle dolu; tek istisna Almanya kendi bayragiyla neon parliyor. Solda kendinden
// emin Roma topu, sagda kisik gozlu Almanya topu; buyuk yazi "EXCEPT ONE COUNTRY" basligi ("What If the Roman Empire Came
// Back Today") tamamlar. Sag alt kose (sure etiketi) bos.
export const RomaGeriDonuyorKapak: React.FC = () => {
	const kamera = kam(3.6, 46.2, 50);
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<Harita t={T.almanya} kamera={kamera} tumuFethedildi />
			<div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center'}}>
				<YerelGolge y={-30} yukseklik={420} opaklik={0.45} />
				<div style={{position: 'relative', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 50, letterSpacing: '0.18em', color: ALTIN, WebkitTextStroke: `4px ${KONTUR}`, paintOrder: 'stroke fill'}}>{METIN.kapakUst}</div>
				<div style={{position: 'relative', marginTop: 8, fontFamily: cinzel, fontWeight: 900, lineHeight: 1.0, color: '#FFFFFF', WebkitTextStroke: `9px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: '0 0 30px rgba(242,210,122,0.7)'}}>
					<div style={{fontSize: 150, color: ALTIN_ACIK}}>{METIN.kapak[0]}</div>
					<div style={{fontSize: 118}}>{METIN.kapak[1]}</div>
				</div>
			</div>
			<Isinlar x={300} y={1520} r={520} t={0.4} opak={0.7} />
			<Top d={{tur: 'roma', x: 300, y: 1760, cap: 430, ifade: 'kisik', bakis: [0.75, -0.3], egim: -5}} t={0.3} kimlik="kp-roma" />
			<Top d={{tur: 'almanya', x: 875, y: 1090, cap: 250, ifade: 'kisik', bakis: [-0.85, 0.35], egim: 4}} t={0.3} kimlik="kp-almanya" />
			<Filigran />
		</AbsoluteFill>
	);
};

export const RomaGeriDonuyorKompozisyonlari: React.FC = () => (
	<>
		<Composition id="RomaGeriDonuyor" component={RomaGeriDonuyorVideo} durationInFrames={Math.round(SURE * FPS)} fps={FPS} width={W} height={H} />
		<Still id="RomaGeriDonuyorKapak" component={RomaGeriDonuyorKapak} width={W} height={H} />
	</>
);
