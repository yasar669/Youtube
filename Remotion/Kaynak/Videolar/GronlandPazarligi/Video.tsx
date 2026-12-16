// Gronland Pazarligi (Shorts, 1080x1920, 60 fps). Countryball kurgusu, anlatimsiz; muzik yuklemede YouTube kutuphanesinden
// eklenir (ABBA "Money, Money, Money", 0:45'ten; Kural 7). Ana fikir: ABD topraklari parayla aldi (Louisiana 1803 Fransa,
// Alaska 1867 Rusya, Danimarka Bati Hint Adalari 1917 Danimarka) ama Gronland icin her seferinde ret aldi (1946-47, 2019,
// 2024). Kapanis: Louisiana ile Gronland neredeyse ayni buyuklukte; "Very different answer."
// Gorsel dil (bu videoya ozgu): alisveris. Her satin alinan topraga marketteki gibi sari bir fiyat cikartmasi yapisir (keceli
// kalem yazisi); satis aninda ustune kirmizi "SOLD" damgasi vurulur ve bolge ABD'nin donem bayragiyla dolar. Gronland'da
// cikartmanin ustune "NOT FOR SALE" vurulur. Ekran yazilari sade tutulur (2026-11-29: fis, belge, kucuk yazi ve sayac
// cikarildi). Renkler: buz beyazi ve camgobegi, fosforlu sari cikartma, crimson damga, soluk altin (turuncu ve krem kagit yok,
// Kural 12). Karanlik katman yok; yazilar yalnizca yerel golgeyle okunur (Kural 14).
// Olgular: Videolar/Shorts/GronlandPazarligi/Arastirma/Kaynaklar.md. Zamanlama: Plan.ts. Yazilar: Metin.ts.
import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, Still, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as markerYukle} from '@remotion/google-fonts/PermanentMarker';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, SinirBolgesi, bolgeYolu} from '../../Ortak/Video/BayrakDolgu';
import {BAYRAKLAR, BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {GozIfadesi, TopZemini, UlkeTopu} from '../../Ortak/Video/UlkeTopu';
import {IkiKoseSapka} from '../../Ortak/Video/TopSapkalari';
import {Filigran} from '../../Ortak/Video/Filigran';
import SinirVerisi from '../../../Public/Videolar/GronlandPazarligi/Sinirlar.json';
import DunyaTamNgZ3 from '../../../Public/Ortak/Uydu/DunyaTamNgZ3.json';
import KuzeyAtlantikNgZ5 from '../../../Public/Ortak/Uydu/KuzeyAtlantikNgZ5.json';
import GronlandNgZ6 from '../../../Public/Ortak/Uydu/GronlandNgZ6.json';
import KarayiplerDoguNgZ8 from '../../../Public/Ortak/Uydu/KarayiplerDoguNgZ8.json';
import FOTOLAR from './Fotolar.json';
import {FPS, H, SURE, T, VURUS, W, b} from './Plan';
import {METIN, TopTuru} from './Metin';

// fiyat cikartmalarinin keceli kalem yazisi (SIL Open Font License)
const marker = markerYukle('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;

// ---------------------------------------------------------------- renkler (Kural 12: turuncu yok)
const KONTUR = '#0E1622';
const BUZ = '#EAF7FF';
const BUZ_ORTA = '#9ED4F2';
const CAMGOBEGI = '#35C6E8';
const DAMGA = '#D7263D'; // crimson
const YESIL = '#1F9D5C'; // dolar yesili (PAID)
const ALTIN = '#F2D27A';
const ALTIN_KOYU = '#B8902F';
const ALTIN_ACIK = '#FFF3C4';
const OKYANUS = '#1F5E9E';

// ---------------------------------------------------------------- yardimcilar
type LL = [number, number];
type Nokta = [number, number];
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const il = (t: number, a: number, s: number, e: (x: number) => number = yumusak) => (s <= 0 ? (t >= a ? 1 : 0) : interpolate(t, [a, a + s], [0, 1], {...kenet, easing: e}));
const karis = (a: number, c: number, u: number) => a + (c - a) * u;
const aralik = (t: number, a: number, c: number, giris = 0.2, cikis = 0.2) => il(t, a, giris) * (1 - il(t, c - cikis, cikis));
const geri = Easing.out(Easing.back(1.8));
const yay = (t: number, a: number, s: number) => (t < a || t > a + s ? 0 : Math.sin(((t - a) / s) * Math.PI));
// her vurusta yumusak yukselip sonen nabiz (tek karede sicrama yok; Moskova Kapisi'ndaki KareAtlama dersi)
const nabiz = (t: number, sure = 0.26) => {
	const n = Math.floor((t - b(0)) / VURUS);
	const x = t - b(n);
	if (x < 0) return 0;
	if (x < 0.07) {
		const u = x / 0.07;
		return u * u * (3 - 2 * u);
	}
	const v = (x - 0.07) / sure;
	return v < 1 ? (1 - v) * (1 - v) : 0;
};

// ---------------------------------------------------------------- harita
const M = (dosya: string, veri: unknown, ek: Partial<UyduMozaigi> = {}): UyduMozaigi => ({dosya: `Ortak/Uydu/${dosya}.jpg`, ...(veri as UyduMozaigi), ...ek});
const MOZAIKLER: UyduMozaigi[] = [
	M('DunyaTamNgZ3', DunyaTamNgZ3),
	M('KuzeyAtlantikNgZ5', KuzeyAtlantikNgZ5, {kenar: 1}),
	M('GronlandNgZ6', GronlandNgZ6, {kenar: 2, olcekAraligi: [11, 20]}),
	M('KarayiplerDoguNgZ8', KarayiplerDoguNgZ8, {kenar: 3, olcekAraligi: [60, 160]}),
];
const ODAK: Nokta = [540, 860];
const kam = (lon: number, lat: number, olcek: number): Kamera => {
	const [x, y] = lonLatDunya(lon, lat);
	return {x, y, olcek};
};
const K1803 = kam(-90.8, 38.6, 30);
const K1867 = kam(-122, 51, 12.5);
const K1917 = kam(-65.05, 18.22, 385);
const K1946 = kam(-38, 60.5, 12.5);
type KameraKaydi = {t: number; s: number; k: Kamera};
const KAMERA: KameraKaydi[] = [
	{t: 0, s: 0, k: K1803},
	{t: T.harita, s: T.gecis1867 - T.harita, k: kam(-91.5, 39.2, 31.5)},
	{t: T.gecis1867, s: 0.85, k: K1867},
	{t: T.rusyaEtiket, s: T.gecis1917 - T.rusyaEtiket, k: kam(-126, 53, 13.6)},
	{t: T.gecis1917, s: 0.75, k: K1917},
	{t: T.danimarkaEtiket, s: T.kucukYazi - T.danimarkaEtiket, k: kam(-65.05, 18.2, 470)},
	// kucuk yazi okunurken kamera Karayipler'den yavasca uzaklasir (durgunluk olmasin; bir sonraki sahneye hazirlik)
	{t: T.kucukYazi + 0.2, s: T.gecis1946 - T.kucukYazi - 0.2, k: kam(-66.3, 19.4, 215)},
	{t: T.gecis1946, s: 1.0, k: K1946},
	{t: T.gecis1946 + 1.0, s: T.gronlandEtiket - T.gecis1946 - 1.0, k: kam(-38.5, 61, 13.4)},
	// "Aha-ahaaa": ABD Gronland'a yaklasirken kamera da yaklasir; 1947 retten sonra geri cekilir
	{t: T.gronlandEtiket, s: T.sok - T.gronlandEtiket, k: kam(-37, 61.5, 14.6)},
	{t: T.y1947, s: T.y2019 - T.y1947, k: kam(-38.5, 61, 13.4)},
	{t: T.not2026 - 0.3, s: T.ayniBoyut - T.not2026 + 0.1, k: kam(-40, 62.5, 14.4)},
	{t: T.ayniBoyut - 0.2, s: 1.3, k: kam(-52, 56, 10.6)},
	{t: T.kapanis, s: T.bitis - T.kapanis, k: kam(-42, 61.5, 12.6)},
];
const kameraAl = (t: number): Kamera => {
	let k = KAMERA[0].k;
	for (const kayit of KAMERA) {
		if (t < kayit.t) break;
		const u = kayit.s <= 0 ? 1 : yumusak(Math.min(1, (t - kayit.t) / kayit.s));
		k = kameraYorumla(k, kayit.k, u);
	}
	return k;
};

const R = (id: string): SinirBolgesi => {
	const kartlar = (SinirVerisi as unknown as {kartlar: {id: string; bolgeler: SinirBolgesi[]}[]}).kartlar;
	const r = kartlar.flatMap((k) => k.bolgeler).find((x) => x.id === id);
	if (!r) throw new Error(`bolge yok: ${id}`);
	return r;
};
const ABD1800 = R('abd1800');
const LUISIANA = R('luisiana');
const ABD48 = R('abd48');
const ALASKA = R('alaska');
const VIR = R('vir');
const GRONLAND = R('gronland');
const DANIMARKA = R('danimarka');
// 1803 sonrasi ABD ve Louisiana ayni bayrak cercevesini paylasir (kanton kuzeybatida); 1803 oncesi ABD kendi kutusunda
const CERCEVE_ABD: [number, number, number, number] = [ABD48.kutu[0], ABD48.kutu[1], ABD48.kutu[2], ABD48.kutu[3]];

const NEON = {renk: 'rgba(255,255,255,0.95)', kalinlik: 3, bulaniklik: 10, opaklik: 0.85};
const dolguGorunum = (parlama = 1) => ({
	kenarRenk: '#FFFFFF',
	kenarKalinlik: 2.6,
	kenarOpaklik: 0.95,
	golge: {renk: 'rgba(0,0,0,0.38)', bulaniklik: 14, kayma: 8},
	icGolge: 0.12,
	isikGucu: 0.3,
	kenarParlama: {...NEON, opaklik: NEON.opaklik * parlama},
});

type DolguKaydi = {bolge: SinirBolgesi; bayrak: keyof typeof BAYRAKLAR; tanim?: BayrakTanimi; opak: number; acilma?: number; merkez?: LL; cerceve?: [number, number, number, number]; beyaz?: number; isik?: number};

const abdBayragi = (t: number): keyof typeof BAYRAKLAR => (t < T.gecis1867 ? 'abd1795' : t < T.gecis1917 ? 'abd1867' : t < T.y2019 ? 'abd1912Tam' : 'abd');

const dolgular = (t: number): DolguKaydi[] => {
	const d: DolguKaydi[] = [];
	const ab = abdBayragi(t);
	// 1803: ABD ve Fransa'nin Louisiana'si; satista Louisiana New Orleans'tan baslayarak ABD bayragina boyanir. Satistan sonra
	// butun ABD dolgulari kitasal ABD cercevesinde (ayni bayrak deseni; kanton kuzeybatida, Louisiana'nin ustunde gorunur).
	const s1803 = il(t, T.satis1803, 0.9);
	const a48 = il(t, T.gecis1867, 0.7);
	if (a48 < 1) {
		const cer: [number, number, number, number] = [
			karis(ABD1800.kutu[0], CERCEVE_ABD[0], s1803),
			karis(ABD1800.kutu[1], CERCEVE_ABD[1], s1803),
			karis(ABD1800.kutu[2], CERCEVE_ABD[2], s1803),
			karis(ABD1800.kutu[3], CERCEVE_ABD[3], s1803),
		];
		d.push({bolge: LUISIANA, bayrak: 'fransa', opak: 1 - il(t, T.satis1803 + 0.85, 0.1)});
		d.push({bolge: LUISIANA, bayrak: 'abd1795', opak: 1, acilma: s1803, merkez: lonLatDunya(-90.1, 29.95), cerceve: CERCEVE_ABD, beyaz: aralik(t, T.satis1803, T.satis1803 + 0.5, 0.05, 0.4)});
		d.push({bolge: ABD1800, bayrak: 'abd1795', opak: 1, cerceve: cer});
	}
	// 1867: kitasal ABD St. Louis'ten radyal acilir (aradaki genisleme bu videonun konusu degil; damga yalnizca uc satista)
	if (a48 > 0) d.push({bolge: ABD48, bayrak: ab, opak: 1, acilma: a48, merkez: lonLatDunya(-90.2, 38.6), cerceve: CERCEVE_ABD});
	// Alaska: Rusya, satista ABD
	if (t >= T.gecis1867) {
		const s = il(t, T.satis1867, 0.9);
		const g = il(t, T.gecis1867 + 0.2, 0.4);
		d.push({bolge: ALASKA, bayrak: 'rusya', opak: g * (1 - s)});
		d.push({bolge: ALASKA, bayrak: ab, opak: g, acilma: s, merkez: lonLatDunya(-135.3, 57.05), beyaz: aralik(t, T.satis1867, T.satis1867 + 0.5, 0.05, 0.4)});
	}
	// Virjin Adalari: Danimarka, satista ABD
	if (t >= T.gecis1917 - 0.3) {
		const s = il(t, T.satis1917, 0.5);
		d.push({bolge: VIR, bayrak: 'danimarka', opak: 1 - s});
		d.push({bolge: VIR, bayrak: ab, opak: s, beyaz: aralik(t, T.satis1917, T.satis1917 + 0.5, 0.05, 0.4)});
	}
	// Gronland: 1946'da Danimarka bayragi (1985 oncesi Gronland bayragi yok), 2019'dan itibaren Erfalasorput
	if (t >= T.gecis1946 - 0.2) {
		const g = il(t, T.gecis1946 + 0.3, 0.5);
		const gr = il(t, T.gronland2019 - 0.1, 0.6);
		d.push({bolge: GRONLAND, bayrak: 'danimarka', opak: g * (1 - gr), isik: (t - T.gecis1946) * 0.25});
		d.push({bolge: GRONLAND, bayrak: 'gronland', opak: g, acilma: gr, isik: (t - T.gecis1946) * 0.25, beyaz: aralik(t, T.gronland2019 - 0.1, T.gronland2019 + 0.45, 0.05, 0.4)});
		d.push({bolge: DANIMARKA, bayrak: 'danimarka', opak: g});
	}
	return d.filter((x) => x.opak > 0.01);
};

const Harita: React.FC<{t: number; kamera: Kamera; kapak?: boolean}> = ({t, kamera, kapak = false}) => {
	const donustur = ekranDonusumu(kamera, ODAK);
	const gorunum = {
		parlaklik: 1.32,
		kontrast: 1.06,
		doygunluk: 1.35,
		golgeKaldirma: 'rgb(30, 78, 140)', // Blue Marble okyanusunu acik maviye ceker (siyaha gomulmez)
	};
	return (
		<AbsoluteFill>
			<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={gorunum} />
			{/* berrak isik: soguk mavi bir yumusak isik (karartma degil) */}
			<AbsoluteFill style={{background: 'rgb(150, 210, 245)', mixBlendMode: 'soft-light', opacity: 0.35}} />
			{(kapak ? kapakDolgulari() : dolgular(t)).map((x, i) => (
				<BayrakDolgu
					key={`${x.bolge.id}-${x.bayrak}-${i}`}
					bolge={x.bolge}
					bayrak={x.tanim ?? BAYRAKLAR[x.bayrak]}
					donustur={donustur}
					olcek={kamera.olcek}
					opaklik={x.opak}
					acilma={x.acilma ?? 1}
					acilmaMerkezi={x.merkez}
					cerceve={x.cerceve}
					beyazlama={x.beyaz ?? 0}
					isik={x.isik === undefined ? undefined : x.isik % 1}
					gorunum={dolguGorunum(1 + 0.6 * nabiz(t))}
					kumas={{guc: 0.16, faz: t * 6, dalgaBoyu: 9}}
				/>
			))}
		</AbsoluteFill>
	);
};
// Kapakta Gronland bayragi kuzey yarisindaki bir cerceveye yerlesir: daire etiketin ustunde gorunur, guney beyaz kalir
const kapakDolgulari = (): DolguKaydi[] => [{bolge: GRONLAND, bayrak: 'gronland', opak: 1, isik: 0.62, cerceve: [74, 5, 122, 37]}];

// ---------------------------------------------------------------- Louisiana Gronland'in ustune (kapanis): kure uzerinde dondurme
// Bolge noktalari dunya biriminden enlem-boylama, birim vektore cevrilir, Louisiana'nin merkezini Gronland'in merkezine
// goturen donmeyle tasinir ve yeniden Web Mercator'a izdusurulur: sekil kuzeye kayarken haritanin gercek bozulmasiyla buyur
// (ayni alan, Mercator'da daha buyuk gorunur).
const dunyaLonLat = (x: number, y: number): LL => [(x / 256) * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / 256))) * 180) / Math.PI];
const vektor = ([lon, lat]: LL) => {
	const l = (lon * Math.PI) / 180;
	const f = (lat * Math.PI) / 180;
	return [Math.cos(f) * Math.cos(l), Math.cos(f) * Math.sin(l), Math.sin(f)];
};
const lonLatV = (v: number[]): LL => [(Math.atan2(v[1], v[0]) * 180) / Math.PI, (Math.asin(Math.max(-1, Math.min(1, v[2]))) * 180) / Math.PI];
const capraz = (a: number[], c: number[]) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
const nokta = (a: number[], c: number[]) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
const LUI_MERKEZ: LL = [-98.6, 41.6];
const GRL_MERKEZ: LL = [-40.5, 72.4];
const donmeEkseni = (() => {
	const a = vektor(LUI_MERKEZ);
	const c = vektor(GRL_MERKEZ);
	const k = capraz(a, c);
	const n = Math.hypot(k[0], k[1], k[2]);
	return {k: k.map((v) => v / n), aci: Math.acos(nokta(a, c))};
})();
const dondur = (v: number[], aci: number) => {
	// Rodrigues
	const k = donmeEkseni.k;
	const c = Math.cos(aci);
	const s = Math.sin(aci);
	const kv = capraz(k, v);
	const kd = nokta(k, v);
	return [0, 1, 2].map((i) => v[i] * c + kv[i] * s + k[i] * kd * (1 - c));
};
const TasinanLouisiana: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	if (t < T.ayniBoyut) return null;
	const u = il(t, T.ayniBoyut + 0.15, 1.5, Easing.bezier(0.5, 0, 0.25, 1));
	const kalkis = il(t, T.ayniBoyut, 0.3);
	const aci = donmeEkseni.aci * u;
	const d = ekranDonusumu(kamera, ODAK);
	const yol = LUISIANA.p
		.flatMap((poligon) => poligon)
		.map((halka) => {
			const noktalar = halka.map(([x, y]) => {
				const ll = lonLatV(dondur(vektor(dunyaLonLat(x, y)), aci));
				const [wx, wy] = lonLatDunya(ll[0], ll[1]);
				return d(wx, wy);
			});
			return 'M' + noktalar.map((q) => q.map((v) => v.toFixed(1)).join(',')).join('L') + 'Z';
		})
		.join('');
	// kaynakta kalan iz: Louisiana'nin bos sekli kesik cizgiyle
	const iz = bolgeYolu(LUISIANA, d);
	const opak = 1 - il(t, T.sonum, 0.6) * 0.0;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: opak}}>
			<defs>
				<pattern id="lui-serit" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)">
					<rect width="40" height="20" fill="#B31942" />
					<rect y="20" width="40" height="20" fill="#FFFFFF" />
				</pattern>
				<filter id="lui-neon" x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation="7" />
				</filter>
			</defs>
			<path d={iz} fill="rgba(255,255,255,0.12)" stroke="#FFFFFF" strokeWidth={3} strokeDasharray="10 8" opacity={kalkis} />
			<path d={yol} fill="none" stroke="#FFFFFF" strokeWidth={12} filter="url(#lui-neon)" opacity={0.95} />
			<path d={yol} fill="url(#lui-serit)" fillOpacity={0.72} stroke="#FFFFFF" strokeWidth={5} />
			{u > 0.6 ? (() => {
				const [ex, ey] = d(...lonLatDunya(-41, 76.5));
				return (
					<text x={ex} y={ey} textAnchor="middle" fontFamily={yaziTipleri.etiket} fontWeight={700} fontSize={44} letterSpacing="0.12em" fill="#FFFFFF" stroke={KONTUR} strokeWidth={6} paintOrder="stroke" opacity={il(t, T.ayniBoyut + 1.2, 0.3)}>
						LOUISIANA
					</text>
				);
			})() : null}
		</svg>
	);
};

// ---------------------------------------------------------------- toplar
type TopDurumu = {
	tur: TopTuru;
	x: number;
	y: number;
	cap: number;
	ifade?: GozIfadesi;
	bakis?: [number, number];
	egim?: number;
	ezilme?: number;
	ter?: number;
	opak?: number;
	kirpma?: number;
};

const TOP_ZEMIN: Record<Exclude<TopTuru, 'abd'>, TopZemini> = {
	fransa: {tur: 'resim', dosya: 'Ortak/Bayrak/FransaBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
	rusya: {tur: 'resim', dosya: 'Ortak/Bayrak/RusyaBayragi.svg', oran: 1.5, odak: [0.5, 0.5]},
	danimarka: {tur: 'resim', dosya: 'Ortak/Bayrak/DanimarkaBayragi.svg', oran: 37 / 28, olcek: 1.05, odak: [0.378, 0.5]},
	gronland: {tur: 'resim', dosya: 'Ortak/Bayrak/GronlandBayragi.svg', oran: 1.5, olcek: 1.0, odak: [0.39, 0.5]},
};
const abdZemin = (t: number): TopZemini => {
	const dosya = {abd1795: 'AbdBayragi1795.svg', abd1867: 'AbdBayragi1867.svg', abd1912Tam: 'AbdBayragi1912.png', abd: 'AbdBayragi.svg'}[abdBayragi(t) as 'abd1795' | 'abd1867' | 'abd1912Tam' | 'abd'];
	return {tur: 'resim', dosya: `Ortak/Bayrak/${dosya}`, oran: 1.9, olcek: 1.06, odak: [0.27, 0.46]};
};

const Top: React.FC<{d: TopDurumu; t: number; kimlik: string}> = ({d, t, kimlik}) => {
	const zemin = d.tur === 'abd' ? abdZemin(t) : TOP_ZEMIN[d.tur];
	const kirp = d.kirpma ?? (((t * 0.37 + d.x * 0.001) % 3.1) < 0.12 ? 1 : 0);
	return (
		<>
			<UlkeTopu
				x={d.x}
				y={d.y}
				cap={d.cap}
				zemin={zemin}
				ifade={d.ifade}
				bakis={d.bakis}
				egim={d.egim}
				ezilme={d.ezilme}
				ter={d.ter}
				opaklik={d.opak ?? 1}
				kirpma={d.ifade === 'normal' || d.ifade === undefined ? kirp : 0}
				kontur={{renk: '#FFFFFF', parlama: Math.max(8, d.cap * 0.08)}}
			/>
			{d.tur === 'fransa' ? <IkiKoseSapka x={d.x} y={d.y} cap={d.cap} egim={d.egim} ezilme={d.ezilme} opaklik={d.opak ?? 1} kimlik={kimlik} /> : null}
		</>
	);
};

// Top konumlari dunya koordinatina baglidir (kamera hareket ettikce haritada yerinde kalir)
const toplar = (t: number, e: (x: number, y: number) => Nokta, olcek: number): TopDurumu[] => {
	const L = (lon: number, lat: number) => {
		const [x, y] = lonLatDunya(lon, lat);
		return e(x, y);
	};
	const sonuc: TopDurumu[] = [];
	const giris = (a: number) => il(t, a, 0.35, geri);
	const zipla = (a: number, s = 0.45, h = 40) => yay(t, a, s) * h;
	const vurusZipla = (bas: number, bit: number, h = 10) => (t >= bas && t < bit ? nabiz(t) * h : 0);

	// 1803
	if (t >= T.harita && t < T.gecis1867 + 0.5) {
		const c = 1 - il(t, T.gecis1867, 0.4);
		const [ax, ay] = L(-79.5, 38.6);
		const buyu = 1 + 0.18 * il(t, T.iki1803, 0.4, geri);
		sonuc.push({tur: 'abd', x: ax, y: ay - zipla(T.satis1803, 0.5, 46) - vurusZipla(T.harita, T.satis1803, 8), cap: 165 * giris(T.harita) * buyu * c, ifade: t > T.satis1803 ? 'mutlu' : 'normal', bakis: [-0.7, -0.1], egim: -4});
		const [fx, fy] = L(-97.8, 37.2);
		sonuc.push({tur: 'fransa', x: fx, y: fy - zipla(T.fransaBalon, 0.4, 24), cap: 160 * giris(T.harita + 0.15) * c, ifade: t > T.satis1803 ? 'mutlu' : 'kisik', bakis: [0.6, -0.1], egim: 4});
	}
	// 1867
	if (t >= T.gecis1867 && t < T.gecis1917 + 0.4) {
		const c = 1 - il(t, T.gecis1917, 0.3);
		const [ax, ay] = L(-99, 40.5);
		sonuc.push({tur: 'abd', x: ax, y: ay - zipla(T.satis1867, 0.5, 40), cap: 150 * giris(T.gecis1867 + 0.3) * c, ifade: t > T.satis1867 ? 'mutlu' : 'normal', bakis: [-0.75, -0.5], egim: -3});
		const [rx, ry] = L(-159.5, 62.2);
		const titre = t < T.satis1867 ? Math.sin(t * 40) * 2.5 : 0;
		sonuc.push({tur: 'rusya', x: rx + titre, y: ry - zipla(T.rusyaBalon, 0.4, 22), cap: 150 * giris(T.gecis1867 + 0.45) * c, ifade: t > T.satis1867 ? 'mutlu' : 'kisik', bakis: [0.6, 0.3], egim: 3});
	}
	// 1917
	if (t >= T.gecis1917 && t < T.gecis1946 + 0.4) {
		const c = 1 - il(t, T.gecis1946, 0.3);
		const [ax, ay] = L(-66.2, 18.3);
		sonuc.push({tur: 'abd', x: ax, y: ay - zipla(T.satis1917, 0.5, 40), cap: 165 * giris(T.y1917) * c, ifade: t > T.satis1917 ? 'mutlu' : 'normal', bakis: [0.7, -0.2], egim: -3});
		const [dx, dy] = L(-64.9, 18.78);
		sonuc.push({tur: 'danimarka', x: dx, y: dy - zipla(T.danimarkaBalon, 0.4, 22), cap: 155 * giris(T.y1917 + 0.15) * c, ifade: t > T.satis1917 ? 'mutlu' : 'normal', bakis: [-0.6, -0.1], egim: 3});
	}
	// 1946 - 2024
	if (t >= T.gecis1946 + 0.3) {
		const [evx, evy] = L(-74.5, 41.5);
		const [lbx, lby] = L(-60.5, 53.2);
		const git = il(t, T.gronlandEtiket + 0.35, 0.9) * (1 - il(t, T.cokus, 0.8));
		const ax = karis(evx, lbx, git);
		const ay = karis(evy, lby, git) - yay(t, T.gronlandEtiket + 0.35, 0.9) * 70 - yay(t, T.cokus, 0.8) * 50;
		const sok = t >= T.sok && t < T.y2019;
		const cokus = il(t, T.cokus, 0.4);
		sonuc.push({
			tur: 'abd',
			x: ax,
			y: ay - zipla(T.abd1946, 0.45, 30) - zipla(T.abd2019, 0.45, 30) - zipla(T.abd2024, 0.45, 34) - vurusZipla(T.altinBasla, T.gronlandEtiket, 9),
			cap: 175 * giris(T.gecis1946 + 0.3),
			ifade: t >= T.y1947 && t < T.y2019 ? 'iri' : t >= T.gronland2024 + 0.4 ? 'iri' : 'normal',
			bakis: [0.75, -0.55],
			egim: -5 + 6 * cokus * (t < T.y2019 ? 1 : 0),
			ter: (t >= T.y1947 && t < T.y2019) || t >= T.gronland2024 + 0.3 ? 1 : 0,
		});
		const [dx, dy] = L(4.2, 57.6);
		sonuc.push({
			tur: 'danimarka',
			x: dx + (sok ? Math.sin(t * 50) * 3 * (1 - il(t, T.y1947, 0.3)) : 0),
			y: dy - zipla(T.sok, 0.35, 40) - zipla(T.danimarka2019, 0.4, 24) - zipla(b(62), 0.4, 26) - zipla(b(63), 0.4, 18),
			cap: 150 * giris(T.gecis1946 + 0.5),
			ifade: sok && t < T.y1947 ? 'iri' : t >= T.y1947 ? 'kisik' : 'normal',
			bakis: [-0.8, -0.3],
			egim: t >= T.y1947 && t < T.y2019 ? Math.sin((t - T.y1947) * 9) * 7 * (1 - il(t, T.y1947 + 1.0, 0.4)) : 4,
			ter: sok && t < T.y1947 ? 1 : 0,
		});
		if (t >= T.gronland2019 - 0.2) {
			const [gx, gy] = L(-44, 64.2);
			sonuc.push({tur: 'gronland', x: gx, y: gy - zipla(T.gronland2024, 0.45, 36) - zipla(b(62), 0.4, 30) - zipla(b(63), 0.4, 20), cap: 165 * giris(T.gronland2019 - 0.15), ifade: 'kisik', bakis: [-0.5, 0.35], egim: -2});
		}
	}
	return sonuc;
};

// ---------------------------------------------------------------- fiyat etiketi ve damga
// Satis damgasi: kirmizi lastik damga, cikartmanin ustune buyukten kuculerek vurulur.
const SatisDamgasi: React.FC<{metin: string[]; ilerleme: number; boyut: number; aci?: number; renk?: string; zemin?: boolean}> = ({metin, ilerleme, boyut, aci = -12, renk = DAMGA, zemin = false}) => {
	if (ilerleme <= 0) return null;
	// damga buyukten kuculerek iner ve hafifce seker
	const s = 1.9 - 0.9 * Math.min(1, ilerleme * 1.15) + 0.06 * Math.sin(Math.min(1, ilerleme) * Math.PI);
	const id = `murekkep-${metin.join('')}-${Math.round(boyut)}`;
	return (
		<div
			style={{
				position: 'absolute',
				left: '50%',
				top: '50%',
				transform: `translate(-50%, -50%) rotate(${aci}deg) scale(${s})`,
				opacity: Math.min(1, ilerleme * 3),
				pointerEvents: 'none',
			}}
		>
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<filter id={id}>
					<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={metin.join('').length} />
					<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.5" />
					<feComposite in="SourceGraphic" operator="in" />
				</filter>
			</svg>
			<div
				style={{
					filter: `url(#${id})`,
					border: `${boyut * 0.09}px solid ${renk}`,
					outline: `${boyut * 0.035}px solid ${renk}`,
					outlineOffset: boyut * 0.07,
					borderRadius: boyut * 0.12,
					padding: `${boyut * 0.08}px ${boyut * 0.34}px ${boyut * 0.04}px`,
					background: zemin ? 'rgba(255,255,255,0.88)' : 'transparent',
					color: renk,
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: boyut,
					lineHeight: 0.98,
					letterSpacing: '0.06em',
					textAlign: 'center',
					whiteSpace: 'nowrap',
				}}
			>
				{metin.map((s2, i) => (
					<div key={i}>{s2}</div>
				))}
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- fiyat cikartmasi (2026-11-29, kanal sahibinin secimi)
// Market rafindaki fosforlu fiyat cikartmasi: sari kagit, keceli kalemle elle yazilmis fiyat, sag alt kosesi kalkmis. ABD toprak
// "alisverisi" yapar; cikartma haritaya tokat gibi yapisir. Krem kagit, tirnakli yazi, pirinc halkali ip ve genis yumusak
// golge kullanilmaz (Kural 12: yapay zeka kokan tasarim yok).
// yazi boyunu cikartma genisligine sigdirir (k: yazi tipinin harf basina ortalama genisligi, em)
const sigdir = (metin: string, k: number, genislik: number, enCok: number) => Math.min(enCok, (genislik * 0.86) / (metin.length * k));

const Cikartma: React.FC<{w: number; h: number; buyuk: string; kucukUst?: string; kucukAlt?: string; buyukBoyut: number; kucukBoyut: number; kimlik: string}> = ({w, h, buyuk, kucukUst, kucukAlt, buyukBoyut, kucukBoyut, kimlik}) => {
	const r = h * 0.1;
	const c = h * 0.24;
	const d = `M${r},0 L${w - r},0 Q${w},0 ${w},${r} L${w},${h - c} L${w - c},${h} L${r},${h} Q0,${h} 0,${h - r} L0,${r} Q0,0 ${r},0 Z`;
	const kat = `M${w},${h - c} L${w - c},${h} L${w - c * 1.02},${h - c * 1.02} Z`;
	const kucuk = (m: string) => <div style={{fontFamily: marker, fontSize: sigdir(m, 0.6, w * 0.85, kucukBoyut), lineHeight: 1.15, color: '#1E1E1E', whiteSpace: 'nowrap'}}>{m}</div>;
	return (
		<div style={{position: 'absolute', left: -w * 0.5, top: 0, width: w, height: h, filter: 'drop-shadow(0 6px 3px rgba(0,0,0,0.38))'}}>
			<svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				<defs>
					<linearGradient id={`${kimlik}-p`} x1="0" y1="0" x2="0.35" y2="1">
						<stop offset="0" stopColor="#FFF56E" />
						<stop offset="1" stopColor="#FFE11A" />
					</linearGradient>
					<linearGradient id={`${kimlik}-f`} x1="1" y1="1" x2="0.55" y2="0.55">
						<stop offset="0" stopColor="#FFFFFF" />
						<stop offset="1" stopColor="#CFD1BE" />
					</linearGradient>
				</defs>
				<path d={d} fill={`url(#${kimlik}-p)`} />
				<path d={kat} fill={`url(#${kimlik}-f)`} />
			</svg>
			<div style={{position: 'absolute', inset: 0, paddingRight: c * 0.25, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
				{kucukUst ? kucuk(kucukUst) : null}
				<div style={{fontFamily: marker, fontSize: sigdir(buyuk, 0.55, w * 0.94, buyukBoyut), lineHeight: 1.1, color: '#141414', whiteSpace: 'nowrap', transform: 'rotate(-2deg)'}}>{buyuk}</div>
				{kucukAlt ? kucuk(kucukAlt) : null}
			</div>
		</div>
	);
};

// Haritadaki fiyat cikartmasi: (x, y) cikartmanin ust ortasi; vurusla hafifce nabiz atar, satista ustune damga vurulur.
const FiyatEtiketi: React.FC<{
	x: number;
	y: number;
	t: number;
	bas: number;
	bit: number;
	fiyat: string;
	alt: string;
	olcek?: number;
	damga?: {metin: string[]; bas: number; renk?: string; boyut?: number};
}> = ({x, y, t, bas, bit, fiyat, alt, olcek = 1, damga}) => {
	if (t < bas - 0.02 || t > bit + 0.3) return null;
	const yapis = il(t, bas, 0.18, Easing.out(Easing.quad));
	const cikis = il(t, bit, 0.3);
	const w = 430 * olcek;
	const h = 182 * olcek;
	const s = 1.45 - 0.45 * yapis + 0.03 * nabiz(t);
	const aci = -6 + ((Math.round(bas * 10) % 3) - 1) * 3;
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: (1 - cikis) * Math.min(1, yapis * 3), transform: `rotate(${aci}deg) scale(${s})`, transformOrigin: `0 ${h * 0.5}px`}}>
			<Cikartma w={w} h={h} buyuk={fiyat} kucukAlt={alt} buyukBoyut={74 * olcek} kucukBoyut={30 * olcek} kimlik={`etk-${Math.round(bas * 100)}`} />
			{damga ? (
				<div style={{position: 'absolute', left: -w * 0.5, top: 0, width: w, height: h}}>
					<SatisDamgasi metin={damga.metin} ilerleme={il(t, damga.bas, 0.16, Easing.in(Easing.quad))} boyut={(damga.boyut ?? 86) * olcek} renk={damga.renk} zemin />
				</div>
			) : null}
		</div>
	);
};

const Etiketler: React.FC<{t: number; e: (x: number, y: number) => Nokta}> = ({t, e}) => {
	const L = (lon: number, lat: number) => {
		const [x, y] = lonLatDunya(lon, lat);
		return e(x, y);
	};
	const [lx, ly] = L(-106.5, 47.8);
	const [ax, ay] = L(-124, 69.2); // Rusya topunun sagi (top fiyatin basini ortmesin)
	const [vx, vy] = L(-63.95, 18.86);
	const [gx, gy] = L(-40.5, 74.2);
	return (
		<>
			<FiyatEtiketi x={lx} y={ly} t={t} bas={T.fransaEtiket} bit={T.gecis1867} fiyat={METIN.etiketler.louisiana.fiyat} alt={METIN.etiketler.louisiana.alt} olcek={0.78} damga={{metin: ['SOLD'], bas: T.satis1803, renk: DAMGA, boyut: 96}} />
			<FiyatEtiketi x={ax} y={ay} t={t} bas={T.rusyaEtiket} bit={T.gecis1917} fiyat={METIN.etiketler.alaska.fiyat} alt={METIN.etiketler.alaska.alt} olcek={0.74} damga={{metin: ['SOLD'], bas: T.satis1867, renk: DAMGA, boyut: 96}} />
			<FiyatEtiketi x={vx} y={vy} t={t} bas={T.danimarkaEtiket} bit={T.kucukYazi + 0.45} fiyat={METIN.etiketler.vir.fiyat} alt={METIN.etiketler.vir.alt} olcek={0.72} damga={{metin: ['SOLD'], bas: T.satis1917, renk: DAMGA, boyut: 96}} />
			<FiyatEtiketi x={gx} y={gy} t={t} bas={T.gronlandEtiket} bit={T.y2019 + 0.15} fiyat={METIN.etiketler.gronland.fiyat} alt={METIN.etiketler.gronland.alt} olcek={0.86} damga={{metin: ['NOT FOR', 'SALE'], bas: T.damga1947, renk: DAMGA, boyut: 70}} />
		</>
	);
};

// ---------------------------------------------------------------- konusma balonlari
type BalonKaydi = {kim: TopTuru; metin: string; bas: number; bit: number; boyut?: number; yon?: 1 | -1};
const BALONLAR: BalonKaydi[] = [
	{kim: 'fransa', metin: METIN.balonlar.fransa, bas: T.fransaBalon, bit: T.satis1803 + 0.6, boyut: 50},
	{kim: 'rusya', metin: METIN.balonlar.rusya, bas: T.rusyaBalon, bit: T.satis1867 + 0.6, boyut: 50},
	{kim: 'danimarka', metin: METIN.balonlar.danimarka1917, bas: T.danimarkaBalon, bit: T.satis1917 + 0.5, boyut: 50},
	{kim: 'abd', metin: METIN.balonlar.abd1946, bas: T.abd1946, bit: T.gronlandEtiket - 0.1, boyut: 50},
	{kim: 'abd', metin: METIN.balonlar.abd2019, bas: T.abd2019, bit: T.danimarka2019 + 0.4, boyut: 46},
	{kim: 'danimarka', metin: METIN.balonlar.danimarka2019, bas: T.danimarka2019, bit: T.y2024 - 0.1, boyut: 50},
	{kim: 'abd', metin: METIN.balonlar.abd2024, bas: T.abd2024, bit: T.gronland2024 + 0.3, boyut: 50},
	{kim: 'gronland', metin: METIN.balonlar.gronland2024, bas: T.gronland2024, bit: T.ayniBoyut - 0.1, boyut: 46},
];

const Balon: React.FC<{x: number; y: number; metin: string; ilerleme: number; boyut: number; yon: 1 | -1}> = ({x, y, metin, ilerleme, boyut, yon}) => {
	if (ilerleme <= 0.01) return null;
	const s = 0.4 + 0.6 * ilerleme;
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(${yon === 1 ? '-16%' : '-84%'}, -100%) scale(${s})`, transformOrigin: `${yon === 1 ? '16%' : '84%'} 100%`, opacity: Math.min(1, ilerleme * 1.5)}}>
			<div
				style={{
					position: 'relative',
					padding: `${boyut * 0.3}px ${boyut * 0.52}px`,
					background: '#FFFFFF',
					border: `5px solid ${KONTUR}`,
					borderRadius: boyut * 0.62,
					boxShadow: `0 0 0 5px ${CAMGOBEGI}, 0 10px 24px rgba(0,0,0,0.32)`,
					fontFamily: yaziTipleri.metin,
					fontWeight: 700,
					fontSize: boyut,
					lineHeight: 1.08,
					color: KONTUR,
					whiteSpace: 'pre',
					textAlign: 'center',
				}}
			>
				{metin}
				<svg width={50} height={40} style={{position: 'absolute', left: yon === 1 ? '12%' : undefined, right: yon === -1 ? '12%' : undefined, bottom: -34, overflow: 'visible'}}>
					<path d={yon === 1 ? 'M4,0 L40,0 L8,34 Z' : 'M46,0 L10,0 L42,34 Z'} fill="#FFFFFF" stroke={KONTUR} strokeWidth={5} strokeLinejoin="round" />
					<rect x={0} y={-6} width={50} height={8} fill="#FFFFFF" />
				</svg>
			</div>
		</div>
	);
};

const Balonlar: React.FC<{t: number; toplar: TopDurumu[]}> = ({t, toplar}) => (
	<>
		{BALONLAR.map((bk, i) => {
			if (t < bk.bas - 0.05 || t > bk.bit + 0.2) return null;
			const top = [...toplar].reverse().find((d) => d.tur === bk.kim);
			if (!top) return null;
			const ilerleme = il(t, bk.bas, 0.22, geri) * (1 - il(t, bk.bit, 0.18));
			const yon = bk.yon ?? (top.x > W * 0.55 ? -1 : 1);
			return <Balon key={i} x={top.x} y={top.y - top.cap * 1.06 - (top.tur === 'fransa' ? top.cap * 0.2 : 0)} metin={bk.metin} ilerleme={ilerleme} boyut={bk.boyut ?? 50} yon={yon} />;
		})}
	</>
);

// ---------------------------------------------------------------- yil karti (ust)
const YerelGolge: React.FC<{y: number; yukseklik: number; opaklik?: number; genislik?: number}> = ({y, yukseklik, opaklik = 0.4, genislik = 62}) => (
	<div style={{position: 'absolute', left: -80, right: -80, top: y, height: yukseklik, background: `radial-gradient(ellipse ${genislik}% 50% at 50% 50%, rgba(5,16,34,${opaklik}) 0%, rgba(5,16,34,${opaklik * 0.5}) 45%, rgba(5,16,34,0) 76%)`}} />
);

const KART_ZAMANI: Record<string, [number, number]> = {
	y1803: [T.y1803, T.gecis1867],
	y1867: [T.y1867, T.gecis1917],
	y1917: [T.y1917, T.gecis1946],
	y1946: [T.y1946, T.y1947],
	y1947: [T.y1947, T.y2019],
	y2019: [T.y2019, T.y2024],
	y2024: [T.y2024, T.ayniBoyut],
};

const YilKarti: React.FC<{t: number}> = ({t}) => (
	<>
		{METIN.yillar.map((k) => {
			const [bas, bit] = KART_ZAMANI[k.anahtar];
			if (t < bas - 0.02 || t > bit + 0.2) return null;
			const g = il(t, bas, 0.28, geri);
			const c = 1 - il(t, bit - 0.12, 0.18);
			const vurgu = 1 + 0.035 * nabiz(t);
			return (
				<div key={k.anahtar} style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', opacity: c, transform: `translateY(${(1 - g) * -40}px) scale(${(0.8 + 0.2 * g) * vurgu})`}}>
					<YerelGolge y={-30} yukseklik={250} opaklik={0.44} />
					<div style={{position: 'relative', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 136, lineHeight: 0.92, color: '#FFFFFF', WebkitTextStroke: `6px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: `0 0 26px rgba(53,198,232,0.65)`}}>{k.yil}</div>
					<div style={{position: 'relative', marginTop: 4, fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 44, letterSpacing: '0.1em', color: k.anahtar === 'y1947' ? '#FFFFFF' : BUZ, WebkitTextStroke: `6px ${KONTUR}`, paintOrder: 'stroke fill'}}>{k.alt}</div>
				</div>
			);
		})}
	</>
);

// ---------------------------------------------------------------- gercek fotograflar
const FOTO = FOTOLAR as unknown as Record<string, {dosya: string; g: number; y: number}>;

// ---------------------------------------------------------------- 1946: altin kulce yigini
const Kulce: React.FC<{x: number; y: number; w: number; parlama: number}> = ({x, y, w, parlama}) => {
	const h = w * 0.42;
	return (
		<svg width={w} height={h} style={{position: 'absolute', left: x - w / 2, top: y - h, overflow: 'visible'}}>
			<defs>
				<linearGradient id="kulce-yuz" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={ALTIN_ACIK} />
					<stop offset="1" stopColor={ALTIN} />
				</linearGradient>
				<linearGradient id="kulce-on" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={ALTIN} />
					<stop offset="1" stopColor={ALTIN_KOYU} />
				</linearGradient>
			</defs>
			<polygon points={`${w * 0.16},0 ${w * 0.84},0 ${w},${h * 0.62} 0,${h * 0.62}`} fill="url(#kulce-yuz)" stroke={KONTUR} strokeWidth={3} strokeLinejoin="round" />
			<polygon points={`0,${h * 0.62} ${w},${h * 0.62} ${w},${h} 0,${h}`} fill="url(#kulce-on)" stroke={KONTUR} strokeWidth={3} strokeLinejoin="round" />
			<rect x={w * 0.3} y={h * 0.18} width={w * 0.4} height={h * 0.22} rx={3} fill="rgba(255,255,255,0.5)" opacity={0.4 + 0.6 * parlama} />
		</svg>
	);
};

const KULCE_DIZISI: [number, number][] = [
	[0, 0], [1, 0], [2, 0], [3, 0], [0.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2], [1.5, 3],
];
const AltinYigini: React.FC<{t: number; e: (x: number, y: number) => Nokta}> = ({t, e}) => {
	if (t < T.altinBasla - 0.05 || t > T.y2019 + 0.4) return null;
	const [bx0, by0] = (() => {
		const [x, y] = lonLatDunya(-66.5, 47.3);
		return e(x, y);
	})();
	const cokus = il(t, T.cokus, 0.5);
	const solma = 1 - il(t, T.y2019 - 0.1, 0.35);
	const w = 92;
	return (
		<div style={{position: 'absolute', inset: 0, opacity: solma}}>
			{KULCE_DIZISI.map(([cx, cy], i) => {
				const zaman = T.altinBasla + i * VURUS * 0.8;
				const g = il(t, zaman, 0.3, Easing.out(Easing.bounce));
				if (g <= 0) return null;
				const x = bx0 + (cx - 1.5) * w * 1.02 + cokus * (cx - 1.5) * 40;
				const y = by0 - cy * w * 0.4 - (1 - g) * 260 + cokus * cy * w * 0.4;
				return <Kulce key={i} x={x} y={y} w={w} parlama={nabiz(t)} />;
			})}
		</div>
	);
};

// ---------------------------------------------------------------- 1917: "Always sunny" gunes isinlari (Karayipler)
// Sag ustten yavasca donen soluk isinlar: soz eslesmesi ve duz okyanusta durgunluk olmasin diye surekli hareket. Renk soluk
// beyaz-sari (turuncu degil, Kural 12); screen ile yalnizca aydinlatir (Kural 14).
const GunesIsinlari: React.FC<{t: number}> = ({t}) => {
	const o = aralik(t, T.y1917 - 0.1, T.gecis1946 + 0.5, 0.4, 0.6);
	if (o <= 0.01) return null;
	const aci = (t - T.y1917) * 30;
	const isinlar = Array.from({length: 14}, (_, i) => `rgba(255,248,214,${i % 2 === 0 ? 0.55 : 0}) ${i * (360 / 14)}deg ${(i + 1) * (360 / 14)}deg`).join(', ');
	return (
		<AbsoluteFill style={{mixBlendMode: 'screen', opacity: o * (0.58 + 0.14 * nabiz(t)), pointerEvents: 'none'}}>
			<div style={{position: 'absolute', left: 860 - 1500, top: -160 - 1500, width: 3000, height: 3000, borderRadius: '50%', background: `conic-gradient(from ${aci}deg, ${isinlar})`, WebkitMaskImage: 'radial-gradient(circle, black 0%, black 18%, transparent 62%)'}} />
			<div style={{position: 'absolute', left: 860 - 340, top: -160 - 340, width: 680, height: 680, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,252,235,0.95) 0%, rgba(255,248,214,0.5) 30%, rgba(255,248,214,0) 70%)'}} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 1917: adalar halkasi
const AdaHalkasi: React.FC<{t: number; e: (x: number, y: number) => Nokta}> = ({t, e}) => {
	if (t < T.y1917 || t > T.gecis1946 + 0.2) return null;
	const [x, y] = (() => {
		const [wx, wy] = lonLatDunya(-64.85, 18.05);
		return e(wx, wy);
	})();
	const g = il(t, T.y1917 + 0.1, 0.4, geri);
	const c = 1 - il(t, T.kucukYazi + 0.3, 0.35);
	const r = 190 * g;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: c}}>
			<ellipse cx={x} cy={y} rx={r} ry={r * 0.9} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="16 10" opacity={0.95} />
			<ellipse cx={x} cy={y} rx={r} ry={r * 0.9} fill="none" stroke={CAMGOBEGI} strokeWidth={14} opacity={0.25 + 0.3 * nabiz(t)} />
		</svg>
	);
};

// ---------------------------------------------------------------- kapanis yazilari
const AyniBoyut: React.FC<{t: number}> = ({t}) => {
	if (t < T.ayniBoyutYazi - 0.05) return null;
	const g = il(t, T.ayniBoyutYazi, 0.3, geri);
	const c = 1 - il(t, T.kapanis - 0.1, 0.25);
	const g2 = il(t, T.kapanis, 0.3, geri);
	return (
		<>
			{c > 0.01 && g > 0.01 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', opacity: c, transform: `scale(${0.85 + 0.15 * g})`}}>
					<YerelGolge y={-30} yukseklik={250} opaklik={0.36} />
					<div style={{position: 'relative', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 82, lineHeight: 1, color: '#FFFFFF', WebkitTextStroke: `5px ${KONTUR}`, paintOrder: 'stroke fill'}}>{METIN.ayniBoyut}</div>
				</div>
			) : null}
			{g2 > 0.01 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', transform: `scale(${(0.8 + 0.2 * g2) * (1 + 0.03 * nabiz(t))})`}}>
					<YerelGolge y={-30} yukseklik={230} opaklik={0.36} />
					<div style={{position: 'relative', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 92, lineHeight: 1, color: '#FFFFFF', WebkitTextStroke: `6px ${KONTUR}`, paintOrder: 'stroke fill', textShadow: `0 0 26px rgba(215,38,61,0.55)`}}>{METIN.kapanis}</div>
				</div>
			) : null}
		</>
	);
};

const SonDamga: React.FC<{t: number; e: (x: number, y: number) => Nokta}> = ({t, e}) => {
	if (t < T.damgaSon - 0.02) return null;
	const [x, y] = (() => {
		const [wx, wy] = lonLatDunya(-40, 70.5);
		return e(wx, wy);
	})();
	return (
		<div style={{position: 'absolute', left: x - 260, top: y - 140, width: 520, height: 280}}>
			<SatisDamgasi metin={['NOT FOR', 'SALE']} ilerleme={il(t, T.damgaSon, 0.16, Easing.in(Easing.quad))} boyut={92} aci={-11} zemin />
		</div>
	);
};

// ---------------------------------------------------------------- kanca: Gronland'in gercek fotograflari
const KANCA_FOTO: {anahtar: string; bas: number; bit: number; odak: [number, number]; zum: [number, number]}[] = [
	{anahtar: 'Buzdagi', bas: 0, bit: T.foto2, odak: [0.5, 0.5], zum: [1.1, 1.16]},
	{anahtar: 'RenkliEvler', bas: T.foto2, bit: T.foto3, odak: [0.5, 0.55], zum: [1.06, 1.12]},
	{anahtar: 'Bayraklar', bas: T.foto3, bit: T.harita, odak: [0.5, 0.45], zum: [1.05, 1.13]},
];
const KancaFotograflari: React.FC<{t: number}> = ({t}) => {
	if (t >= T.harita) return null;
	return (
		<AbsoluteFill>
			{KANCA_FOTO.map((k) => {
				if (t < k.bas || t >= k.bit) return null;
				const f = FOTO[k.anahtar];
				const u = (t - k.bas) / (k.bit - k.bas);
				const z = karis(k.zum[0], k.zum[1], u) * (1 + 0.015 * nabiz(t));
				const olc = Math.max(W / f.g, H / f.y) * z;
				const gw = f.g * olc;
				const gh = f.y * olc;
				const ust = Math.min(0, Math.max(H - gh, H / 2 - gh * k.odak[1]));
				const sol = Math.min(0, Math.max(W - gw, W / 2 - gw * k.odak[0]));
				return <Img key={k.anahtar} src={staticFile(f.dosya)} style={{position: 'absolute', left: sol, top: ust, width: gw, height: gh, maxWidth: 'none', filter: 'saturate(1.12) contrast(1.04) brightness(1.04)'}} />;
			})}
		</AbsoluteFill>
	);
};

const KancaUstu: React.FC<{t: number}> = ({t}) => {
	if (t >= T.harita) return null;
	const yapis = il(t, 0.05, 0.18, Easing.out(Easing.quad));
	// toplar: ABD "Money," ile alttan firlar; Danimarka ve Gronland "money," ile sagdan
	const abd = il(t, T.foto2, 0.32, geri);
	const dk = il(t, T.foto3, 0.3, geri);
	const damga = il(t, T.kancaDamga, 0.14, Easing.in(Easing.quad));
	return (
		<AbsoluteFill>
			{/* "Money,": altin para yagmuru (vurus vurus); yazinin ve etiketin arkasinda */}
			<ParaYagmuru t={t} />
			{/* kanca yazisi: fotografin ustunde, yalnizca yazinin arkasinda yerel golge */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center'}}>
				<YerelGolge y={-50} yukseklik={330} opaklik={0.42} />
				<div style={{position: 'relative', marginTop: 4, fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 92, lineHeight: 1.0, color: '#FFFFFF', WebkitTextStroke: `6px ${KONTUR}`, paintOrder: 'stroke fill'}}>
					{METIN.kanca.map((s, i) => (
						<div key={i}>{s}</div>
					))}
				</div>
			</div>
			{/* fiyat cikartmasi: "GREENLAND / PRICE?" fotografa yapisir, "money"de ustune NOT FOR SALE vurulur */}
			<div style={{position: 'absolute', left: 540, top: 560, opacity: Math.min(1, yapis * 3), transform: `rotate(-5deg) scale(${1.45 - 0.45 * yapis + 0.03 * nabiz(t)})`, transformOrigin: '0 125px'}}>
				<Cikartma w={520} h={250} kucukUst={METIN.kancaUst} buyuk={METIN.kancaEtiket} buyukBoyut={130} kucukBoyut={46} kimlik="kanca-cikartma" />
				<div style={{position: 'absolute', left: -250, top: 40, width: 500, height: 230}}>
					<SatisDamgasi metin={['NOT FOR', 'SALE']} ilerleme={damga} boyut={118} aci={-11} zemin />
				</div>
			</div>
			{abd > 0.01 ? <Top d={{tur: 'abd', x: 230, y: 1570 + (1 - abd) * 520, cap: 330, ifade: 'iri', bakis: [0.6, -0.6], egim: -6}} t={T.y2019} kimlik="kanca-abd" /> : null}
			{dk > 0.01 ? (
				<>
					<Top d={{tur: 'danimarka', x: 860 + (1 - dk) * 500, y: 1520, cap: 260, ifade: 'kisik', bakis: [-0.7, -0.3], egim: 4}} t={t} kimlik="kanca-dk" />
					<Top d={{tur: 'gronland', x: 620 + (1 - dk) * 600, y: 1650, cap: 220, ifade: 'kisik', bakis: [-0.8, -0.4], egim: -3}} t={t} kimlik="kanca-gr" />
				</>
			) : null}
		</AbsoluteFill>
	);
};

const ParaYagmuru: React.FC<{t: number}> = ({t}) => {
	if (t < T.foto2 || t > T.harita + 0.3) return null;
	const paralar = Array.from({length: 26}, (_, i) => i);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			{paralar.map((i) => {
				const dalga = [T.foto2, b(2), b(3)][i % 3];
				const s = t - dalga - (i % 7) * 0.035;
				if (s < 0) return null;
				const x = ((i * 397) % 980) + 50;
				const y = -80 + s * 1500 + s * s * 900;
				if (y > H + 60) return null;
				const r = 26 + (i % 4) * 6;
				const don = Math.cos(s * 9 + i);
				return (
					<g key={i} transform={`translate(${x} ${y}) scale(${Math.abs(don) * 0.9 + 0.1} 1)`}>
						<circle r={r} fill={ALTIN} stroke={KONTUR} strokeWidth={3} />
						<circle r={r * 0.7} fill="none" stroke={ALTIN_KOYU} strokeWidth={2.5} />
						<text y={r * 0.35} textAnchor="middle" fontFamily={yaziTipleri.baslik} fontWeight={800} fontSize={r * 1.05} fill={ALTIN_KOYU}>
							$
						</text>
					</g>
				);
			})}
		</svg>
	);
};

// ---------------------------------------------------------------- odeme: ABD'den saticiya altin paralar (her satista)
const Para: React.FC<{x: number; y: number; r: number; don: number}> = ({x, y, r, don}) => (
	<g transform={`translate(${x} ${y}) scale(${Math.abs(don) * 0.85 + 0.15} 1)`}>
		<circle r={r} fill={ALTIN} stroke={KONTUR} strokeWidth={3} />
		<circle r={r * 0.7} fill="none" stroke={ALTIN_KOYU} strokeWidth={2.5} />
		<text y={r * 0.35} textAnchor="middle" fontFamily={yaziTipleri.baslik} fontWeight={800} fontSize={r * 1.05} fill={ALTIN_KOYU}>
			$
		</text>
	</g>
);
const ODEMELER: {bas: number; satici: TopTuru}[] = [
	{bas: b(6.5), satici: 'fransa'},
	{bas: b(14.5), satici: 'rusya'},
	{bas: b(21.5), satici: 'danimarka'},
];
const Odeme: React.FC<{t: number; toplar: TopDurumu[]}> = ({t, toplar}) => {
	const etkin = ODEMELER.filter((o) => t >= o.bas && t < o.bas + VURUS * 3.2);
	if (etkin.length === 0) return null;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{etkin.flatMap((o, oi) => {
				const abd = toplar.find((d) => d.tur === 'abd');
				const sat = toplar.find((d) => d.tur === o.satici);
				if (!abd || !sat) return [];
				const [x0, y0] = [abd.x, abd.y - abd.cap * 0.55];
				const [x1, y1] = [sat.x, sat.y - sat.cap * 0.55];
				return Array.from({length: 6}, (_, i) => {
					// her para yarim vurus arayla kalkar, 0.5 sn'de yay cizerek saticiya varir
					const u = (t - o.bas - i * VURUS * 0.5) / 0.5;
					if (u < 0 || u > 1) return null;
					const x = karis(x0, x1, u);
					const y = karis(y0, y1, u) - Math.sin(u * Math.PI) * 170;
					return <Para key={`${oi}-${i}`} x={x} y={y} r={26} don={Math.cos((t - o.bas) * 11 + i)} />;
				});
			})}
		</svg>
	);
};

// ---------------------------------------------------------------- flas ve sarsinti
const FLAS_ANLARI = [T.harita, T.satis1803, T.satis1867, T.satis1917, T.damga1947, T.gronland2019 - 0.1, T.damgaSon];
const Flas: React.FC<{t: number}> = ({t}) => {
	let o = 0;
	for (const a of FLAS_ANLARI) o = Math.max(o, aralik(t, a - 0.01, a + 0.2, 0.02, 0.18) * (a === T.harita ? 0.55 : 0.26));
	// "Always sunny": Karayipler'e geciste sicak degil berrak beyaz gunes isigi
	const gunes = aralik(t, T.y1917 - 0.05, T.y1917 + 0.5, 0.05, 0.45) * 0.55;
	const v = Math.max(o, gunes);
	if (v <= 0.01) return null;
	return <AbsoluteFill style={{background: gunes > o ? 'radial-gradient(circle at 70% 20%, #FFFFFF 0%, #FFFBEA 40%, rgba(255,255,255,0.6) 100%)' : '#FFFFFF', opacity: v}} />;
};
const sarsinti = (t: number): Nokta => {
	let s = 0;
	for (const a of [T.satis1803, T.satis1867, T.satis1917, T.damga1947, T.damgaSon, T.kancaDamga]) if (t >= a) s += Math.max(0, 1 - (t - a) / 0.35) * 9;
	if (s <= 0.01) return [0, 0];
	return [Math.sin(t * 91) * s, Math.cos(t * 77) * s];
};

// ---------------------------------------------------------------- ana kompozisyon
export const GronlandPazarligiVideo: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const kamera = kameraAl(t);
	const d = ekranDonusumu(kamera, ODAK);
	const [sx, sy] = sarsinti(t);
	const zum = 1.01 + 0.007 * nabiz(t);
	const sonus = 1 - il(t, T.sonum, T.bitis - T.sonum) * 0.0;
	const tl = toplar(t, d, kamera.olcek);
	const sirali = [...tl].sort((p, q) => p.y - q.y);
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zum})`, opacity: sonus}}>
				<Harita t={t} kamera={kamera} />
				<GunesIsinlari t={t} />
				<AdaHalkasi t={t} e={d} />
				<TasinanLouisiana t={t} kamera={kamera} />
				<AltinYigini t={t} e={d} />
				<Etiketler t={t} e={d} />
				{sirali.map((x, i) => (
					<Top key={`${x.tur}-${i}`} d={x} t={t} kimlik={`top-${x.tur}-${i}`} />
				))}
				<Odeme t={t} toplar={tl} />
				<Balonlar t={t} toplar={tl} />
				<SonDamga t={t} e={d} />
			</AbsoluteFill>
			<KancaFotograflari t={t} />
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>
				<KancaUstu t={t} />
				<YilKarti t={t} />
				<AyniBoyut t={t} />
			</AbsoluteFill>
			<Flas t={t} />
			<Filigran />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapak (Kural 17: ilk tasarlanan)
// Gronland kendi bayragiyla dolu, uydu haritasinda kahraman oge; ustune yapismis sari fiyat cikartmasi ($100,000,000,
// 1946'daki gizli ABD teklifi) ve etiketin ustune vurulmus kirmizi "NOT FOR SALE" damgasi (buyuk yazi). Sol altta altin
// kulceleriyle umutlu ABD topu, sagda kisik gozlu Danimarka ve Gronland toplari. Sag alt kose (sure etiketi) bos.
export const GronlandPazarligiKapak: React.FC = () => {
	// Gronland kadrajin ust uc ceyregini kaplar (kuzey ucu ~130 px, guney ucu ~1150 px)
	const kamera = kam(-42.5, 70.6, 16);
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<Harita t={0} kamera={kamera} kapak />
			{/* fiyat cikartmasi Gronland'in ustune yapismis; fiyat okunur, damga cikartmanin alt yarisina capraz vurulur ve tasar */}
			<div style={{position: 'absolute', left: 548, top: 420, transform: 'rotate(-5deg)', transformOrigin: '0 0'}}>
				<Cikartma w={820} h={340} buyuk={METIN.kapakEtiket} kucukAlt={METIN.kapakEtiketAlt} buyukBoyut={150} kucukBoyut={48} kimlik="kapak-cikartma" />
			</div>
			<div style={{position: 'absolute', left: 540 - 450, top: 900 - 230, width: 900, height: 460}}>
				<SatisDamgasi metin={METIN.kapakDamga} ilerleme={1} boyut={150} aci={-9} zemin />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center'}}>
				<YerelGolge y={-26} yukseklik={120} opaklik={0.42} />
				<div style={{position: 'relative', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 50, letterSpacing: '0.16em', color: '#FFFFFF', WebkitTextStroke: `3px ${KONTUR}`, paintOrder: 'stroke fill'}}>{METIN.kapakUst}</div>
			</div>
			{/* toplar: ABD altin kulceleriyle umutlu, Danimarka ve Gronland kisik gozle; sag alt kose bos */}
			<Top d={{tur: 'abd', x: 230, y: 1700, cap: 370, ifade: 'iri', bakis: [0.7, -0.65], egim: -5, ter: 1}} t={SURE} kimlik="kp-abd" />
			{KULCE_DIZISI.slice(0, 6).map(([cx, cy], i) => (
				<Kulce key={i} x={470 + (cx - 1) * 96} y={1712 - cy * 40} w={96} parlama={1} />
			))}
			<Top d={{tur: 'gronland', x: 690, y: 1640, cap: 230, ifade: 'kisik', bakis: [-0.85, -0.45], egim: -3}} t={0} kimlik="kp-gr" />
			<Top d={{tur: 'danimarka', x: 870, y: 1560, cap: 270, ifade: 'kisik', bakis: [-0.85, -0.3], egim: 4}} t={0} kimlik="kp-dk" />
			<Filigran />
		</AbsoluteFill>
	);
};

export const GronlandPazarligiKompozisyonlari: React.FC = () => (
	<>
		<Composition id="GronlandPazarligi" component={GronlandPazarligiVideo} durationInFrames={Math.round(SURE * FPS)} fps={FPS} width={W} height={H} />
		<Still id="GronlandPazarligiKapak" component={GronlandPazarligiKapak} width={W} height={H} />
	</>
);
