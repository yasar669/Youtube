// Osmanli Geri Donuyor (Shorts, 1080x1920, 60 fps, 16.2 sn). Anlatimsiz countryball ve harita komedisi (Kural 24); muzik
// yuklemede YouTube kutuphanesinden eklenir: The Neighbourhood "Softcore" (slowed + reverb), 3:06.0'dan (Kural 7, Plan.ts). Ekranda "WHAT IF" ile hayali
// oldugu belli olan bir "ya olsaydi" kurgusudur (Kural 23).
// Fikir: Osmanli 2026'da uyanir, eski sinirlarini (hayalet cizgi) birkac vurusta geri doldurur ve aliskanlikla Viyana'ya
// ucuncu kez yurur; ama bu kez onu bir ordu degil sinir kapisi durdurur: Schengen vizesi reddedilir. Turkiye topu: "WELCOME TO
// MY LIFE."
// Kurgu: ilk kareden bugunku harita, Turkiye bayrakla dolu, Osmanli'nin c. 1683 sinirlari altin kesikli hayalet cizgi; Istanbul'da
// kavuklu Osmanli topu uyur, yil sayaci 1922 -> k1.5'te 2026, top uyanir -> Turkiye "GRANDPA?!" -> "MY LANDS.", kamera geri
// cekilir -> vurus vurus Balkanlar ("OXI!"), Macaristan ("NEM!"), Orta Dogu ("LA!") ve Kuzey Afrika Osmanli bayragiyla dolar,
// imparatorluk parlar -> kamera Viyana'ya ucar: 1529 ve 1683 ustu cizilir, "2026: ATTEMPT #3", atlilar yurur, Avusturya
// "AGAIN?!" -> sinir kapisi iner (SCHENGEN AREA), "PASSPORT?", kirmizi Osmanli pasaportu -> son nakarat girisinde "VISA REJECTED" damgasi ->
// dolgular vurus vurus soner, kamera Anadolu'ya doner, Turkiye: "WELCOME TO MY LIFE.".
// Gorsel dil (yalnizca bu video): altin kesikli, akan hayalet sinir; Rakkas (Arap hattindan esinli Latin harf) basliklar;
// Osmanli dolgularinda altin neon kenar; AB mavisi sinir tabelasi ve kirmizi murekkep damgasi. Turuncu ve krem kagit yok
// (Kural 12); karartma yok, yazilar yalnizca yerel golgeyle okunur (Kural 14).
// Olgular ve kaynaklar: Videolar/Shorts/OsmanliGeriDonuyor/Arastirma/Kaynaklar.md. Zamanlama: Plan.ts. Yazilar: Metin.ts.
import React from 'react';
import {AbsoluteFill, Composition, Easing, Still, useCurrentFrame} from 'remotion';
import {loadFont as rakkasYukle} from '@remotion/google-fonts/Rakkas';
import {loadFont as lilitaYukle} from '@remotion/google-fonts/LilitaOne';
import {loadFont as rubikYukle} from '@remotion/google-fonts/Rubik';
import {ilerleme as il} from '../../Ortak/Video/Anim';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, SinirBolgesi, bolgeYolu} from '../../Ortak/Video/BayrakDolgu';
import {BAYRAKLAR, BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {GozIfadesi, TopZemini, UlkeTopu} from '../../Ortak/Video/UlkeTopu';
import {GeneralKasketi, Kavuk} from '../../Ortak/Video/TopSapkalari';
import {AskeriSimge} from '../../Ortak/Video/AskeriSimgeler';
import {Filigran} from '../../Ortak/Video/Filigran';
import {MuzikVerisi, muzikIzgarasi} from '../../Ortak/Video/MuzikIzgarasi';
import SinirVerisi from '../../../Public/Videolar/OsmanliGeriDonuyor/Sinirlar.json';
import MuzikJson from '../../../Public/Videolar/OsmanliGeriDonuyor/Muzik.json';
import DunyaTamNgZ3 from '../../../Public/Ortak/Uydu/DunyaTamNgZ3.json';
import AvrupaGenisNgZ5 from '../../../Public/Ortak/Uydu/AvrupaGenisNgZ5.json';
import AvrupaZ7 from '../../../Public/Ortak/Uydu/AvrupaZ7.json';
import OrtaDoguNgZ6 from '../../../Public/Ortak/Uydu/OrtaDoguNgZ6.json';
import OrtaAvrupaZ8 from '../../../Public/Ortak/Uydu/OrtaAvrupaZ8.json';
import {FPS, H, KAYMA, OLCEK, SURE, T, VIDEO_SURESI, W} from './Plan';
import {METIN} from './Metin';

// Yazi tipleri (Google Fonts, SIL Open Font License): Rakkas basliklar, Lilita One balonlar, Rubik etiketler
const rakkas = rakkasYukle('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']}).fontFamily;
const lilita = lilitaYukle('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
const rubik = rubikYukle('normal', {weights: ['500', '700', '800'], subsets: ['latin', 'latin-ext']}).fontFamily;

// ---------------------------------------------------------------- renkler (Kural 12: turuncu ve krem kagit yok)
const OSMANLI = '#D10F1F';
const OSMANLI_KOYU = '#5C0710';
const ALTIN = '#FFD34D';
const ALTIN_KOYU = '#B8860B';
const AB_MAVI = '#0A3A9E';
const MUREKKEP = '#14161C';
const DAMGA = '#E0142B';

// ---------------------------------------------------------------- yardimcilar
type LL = [number, number];
type Nokta = [number, number];
type E = (x: number, y: number) => Nokta;
const aralik = (t: number, a: number, c: number, giris = 0.15, cikis = 0.15) => il(t, a, giris) * (1 - il(t, c - cikis, cikis));
const geriE = Easing.out(Easing.back(1.8));
const yay = (t: number, a: number, s: number) => (t < a || t > a + s ? 0 : Math.sin(((t - a) / s) * Math.PI));
const karis = (a: number, c: number, u: number) => a + (c - a) * u;
const dunya = (ll: LL): Nokta => lonLatDunya(ll[0], ll[1]);
const kam = (lon: number, lat: number, olcek: number): Kamera => {
	const [x, y] = lonLatDunya(lon, lat);
	return {x, y, olcek};
};
const rastgele = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const golgeYazi = (g = 0.7) => `0 4px 10px rgba(0,0,0,${g}), 0 0 2px rgba(0,0,0,${g})`;

// ---------------------------------------------------------------- muzik: sarkinin gercek vurgulari
const IZGARA = muzikIzgarasi(MuzikJson as unknown as MuzikVerisi);
// vurgunun atagi uc kareye yayilir: nabiz tek karede ziplamaz (KareAtlama, 2026-12-03: ilk vurusta 0.03 sn'de sicrama)
const yumusat = (f: (t: number) => number) => (t: number) => (f(t) + f(t - 1 / 60) + f(t - 2 / 60)) / 3;
const kick = yumusat((t) => Math.min(1, IZGARA.vurgu(t, 'bas', 0.24, 0.5)));
const melodi = yumusat((t) => Math.min(1, IZGARA.vurgu(t, 'orta', 0.22, 0.6)));
const hat = yumusat((t) => Math.min(1, IZGARA.vurgu(t, 'tiz', 0.12, 0.55)));

// ---------------------------------------------------------------- harita
const M = (dosya: string, veri: unknown, ek: Partial<UyduMozaigi> = {}): UyduMozaigi => ({dosya: `Ortak/Uydu/${dosya}.jpg`, ...(veri as UyduMozaigi), ...ek});
const MOZAIKLER: UyduMozaigi[] = [
	M('DunyaTamNgZ3', DunyaTamNgZ3),
	M('AvrupaGenisNgZ5', AvrupaGenisNgZ5, {kenar: 1, olcekAraligi: [9, 14]}),
	M('OrtaDoguNgZ6', OrtaDoguNgZ6, {kenar: 1, olcekAraligi: [22, 34]}),
	M('AvrupaZ7', AvrupaZ7, {kenar: 1, olcekAraligi: [30, 46]}),
	M('OrtaAvrupaZ8', OrtaAvrupaZ8, {kenar: 1, olcekAraligi: [90, 130]}),
];
const ODAK: Nokta = [540, 1000];
// Blue Marble denizi golge kaldirmayla Iznik turkuazina yakin acik maviye cekilir (Kural 14: karanlik yok)
const HARITA_GORUNUMU = {parlaklik: 1.3, kontrast: 1.06, doygunluk: 1.3, golgeKaldirma: 'rgb(26, 98, 138)'};

const bolgeBul = (id: string): SinirBolgesi => {
	for (const k of (SinirVerisi as unknown as {kartlar: {id: string; bolgeler: SinirBolgesi[]}[]}).kartlar) {
		const r = k.bolgeler.find((x) => x.id === id);
		if (r) return r;
	}
	throw new Error(`Bolge yok: ${id}`);
};
const R = {
	turkiye: bolgeBul('turkiye'),
	hayalet: bolgeBul('hayalet'),
	balkan: bolgeBul('balkan'),
	macaristan: bolgeBul('macaristan'),
	ortadogu: bolgeBul('ortadogu'),
	afrika: bolgeBul('afrika'),
	avusturya: bolgeBul('avusturya'),
};

const YER = {
	istanbul: [28.98, 41.01] as LL,
	karadeniz: [32.6, 42.9] as LL,
	ankara: [32.86, 39.93] as LL,
	turkiyeTop: [35.4, 38.6] as LL,
	atina: [23.73, 37.98] as LL,
	egeTop: [23.6, 35.9] as LL,
	macarTop: [19.6, 48.4] as LL,
	budin: [19.04, 47.5] as LL,
	amman: [35.93, 31.95] as LL,
	bagdat: [44.36, 33.31] as LL,
	kahire: [31.24, 30.04] as LL,
	cezayir: [3.06, 36.75] as LL,
	viyana: [16.37, 48.21] as LL,
	edirne: [26.56, 41.68] as LL,
	belgrad: [20.46, 44.82] as LL,
	antakya: [36.16, 36.2] as LL,
};

const AVUSTURYA: BayrakTanimi = {ad: 'Austria', zemin: {tur: 'yatay', renkler: ['#C8102E', '#FFFFFF', '#C8102E']}};

// ---------------------------------------------------------------- kamera
type KameraAnahtari = {t: number; k: Kamera; e?: (x: number) => number};
const yumusakGecis = Easing.inOut(Easing.cubic);
const KAMERA: KameraAnahtari[] = [
	{t: 0, k: kam(30.4, 41.3, 60)},
	{t: T.topraklar, k: kam(30.2, 41.1, 67), e: Easing.linear},
	{t: T.genisTam, k: kam(24.0, 36.6, 28.2), e: yumusakGecis},
	{t: T.ortadogu, k: kam(25.0, 36.8, 29.0), e: yumusakGecis},
	{t: T.afrika, k: kam(22.6, 35.2, 28.6), e: yumusakGecis},
	{t: T.viyanaGecis, k: kam(23.2, 37.0, 30.0), e: yumusakGecis},
	{t: T.viyanaVaris, k: kam(17.7, 47.7, 118), e: Easing.inOut(Easing.quad)},
	{t: T.bariyer, k: kam(17.35, 47.9, 182), e: yumusakGecis},
	{t: T.drop, k: kam(17.3, 47.9, 214), e: Easing.in(Easing.quad)},
	{t: T.geri, k: kam(17.3, 47.9, 205), e: Easing.out(Easing.quad)},
	{t: T.sonKamera, k: kam(32.6, 39.6, 54), e: yumusakGecis},
	{t: SURE, k: kam(32.7, 39.65, 58), e: Easing.linear},
];
const kameraAl = (t: number): Kamera => {
	let i = 0;
	while (i < KAMERA.length - 2 && t >= KAMERA[i + 1].t) i++;
	const a = KAMERA[i];
	const c = KAMERA[i + 1];
	const u = Math.max(0, Math.min(1, (t - a.t) / (c.t - a.t)));
	const k = kameraYorumla(a.k, c.k, (c.e ?? yumusakGecis)(u));
	// her kick'te hafif nabiz; drop'ta zum darbesi
	const nabiz = 1 + 0.012 * kick(t) + 0.05 * yay(t, T.drop - 0.02, 0.32);
	return {...k, olcek: k.olcek * nabiz};
};
// drop ve kapi carpmasinda sarsinti (ekran pikseli)
const sarsinti = (t: number): Nokta => {
	const g = 22 * Math.max(0, 1 - (t - T.drop) / 0.45) * (t >= T.drop ? 1 : 0) + 12 * Math.max(0, 1 - (t - T.bariyer) / 0.3) * (t >= T.bariyer ? 1 : 0);
	if (g <= 0) return [0, 0];
	return [g * Math.sin(t * 91), g * Math.cos(t * 77)];
};

// ---------------------------------------------------------------- dolgular
type Blok = {id: keyof typeof R; acilis: number; sonus: number; merkez: LL};
const BLOKLAR: Blok[] = [
	{id: 'balkan', acilis: T.balkan, sonus: T.sonusBalkan, merkez: YER.edirne},
	{id: 'macaristan', acilis: T.macaristan, sonus: T.sonusMacaristan, merkez: YER.belgrad},
	{id: 'ortadogu', acilis: T.ortadogu, sonus: T.sonusOrtadogu, merkez: YER.antakya},
	{id: 'afrika', acilis: T.afrika, sonus: T.sonusAfrika, merkez: YER.kahire},
];
const OSMANLI_BAYRAK: BayrakTanimi = BAYRAKLAR.osmanli1844;

const Harita: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	const donustur = ekranDonusumu(kamera, ODAK);
	const nabiz = 0.55 + 0.45 * Math.max(kick(t), melodi(t));
	const imparatorlukIsik = yay(t, T.imparatorluk - 0.05, 0.7);
	return (
		<AbsoluteFill>
			<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={HARITA_GORUNUMU} />
			<AbsoluteFill style={{background: 'rgb(170, 220, 240)', mixBlendMode: 'soft-light', opacity: 0.3}} />
			{/* Avusturya: Viyana'ya ucarken bugunku bayragiyla belirir */}
			<BayrakDolgu
				bolge={R.avusturya}
				bayrak={AVUSTURYA}
				donustur={donustur}
				olcek={kamera.olcek}
				opaklik={aralik(t, T.viyanaGecis + 0.3, T.sonKamera - 0.1, 0.5, 0.5)}
				gorunum={{kenarRenk: '#FFFFFF', kenarKalinlik: 2.5, golge: {renk: 'rgba(0,0,0,0.4)', bulaniklik: 12, kayma: 7}, icGolge: 0.14}}
				kumas={{guc: 0.12, faz: t * 1.5, dalgaBoyu: 2}}
			/>
			{/* Turkiye her zaman kendi bayragiyla (konu ulke, Kural 24) */}
			<BayrakDolgu
				bolge={R.turkiye}
				bayrak={BAYRAKLAR.turkiye}
				donustur={donustur}
				olcek={kamera.olcek}
				gorunum={{kenarRenk: '#FFFFFF', kenarKalinlik: 2.6, golge: {renk: 'rgba(0,0,0,0.45)', bulaniklik: 14, kayma: 8}, icGolge: 0.16, kenarParlama: {renk: '#FFFFFF', kalinlik: 8, bulaniklik: 8, opaklik: 0.35}}}
				kumas={{guc: 0.12, faz: t * 1.5, dalgaBoyu: 6}}
			/>
			{BLOKLAR.map((x) => {
				const ac = il(t, x.acilis, 0.42, Easing.inOut(Easing.quad));
				const kapan = il(t, x.sonus, 0.32, Easing.in(Easing.quad));
				const acilma = t < x.sonus ? ac : 1 - kapan;
				if (acilma <= 0) return null;
				return (
					<BayrakDolgu
						key={x.id}
						bolge={R[x.id]}
						bayrak={OSMANLI_BAYRAK}
						donustur={donustur}
						olcek={kamera.olcek}
						acilma={acilma}
						acilmaMerkezi={dunya(x.merkez)}
						beyazlama={0.28 * aralik(t, x.acilis + 0.18, x.acilis + 0.55, 0.06, 0.25) + 0.12 * imparatorlukIsik}
						gorunum={{
							kenarRenk: '#FFFFFF',
							kenarKalinlik: 1.6,
							kenarOpaklik: 0.7,
							golge: {renk: 'rgba(0,0,0,0.4)', bulaniklik: 12, kayma: 7},
							icGolge: 0.14,
							kenarParlama: {renk: ALTIN, kalinlik: 10, bulaniklik: 10, opaklik: Math.min(1, 0.5 * nabiz + 0.5 * imparatorlukIsik)},
						}}
						kumas={{guc: 0.13, faz: t * 1.6, dalgaBoyu: 6}}
					/>
				);
			})}
			<HayaletSinir t={t} donustur={donustur} />
		</AbsoluteFill>
	);
};

// Osmanli'nin c. 1683 sinirlari: altin kesikli, akan "hayalet" cizgi; uyanista ve imparatorluk aninda parlar, drop'tan sonra solar
const HayaletSinir: React.FC<{t: number; donustur: E}> = ({t, donustur}) => {
	const d = bolgeYolu(R.hayalet, donustur);
	const parla = yay(t, T.uyan - 0.03, 0.7) + 0.8 * yay(t, T.imparatorluk - 0.05, 0.7) + 0.35 * kick(t);
	const opak = 1 - 0.65 * il(t, T.geri, 0.8);
	const ic = 0.1 + 0.18 * yay(t, T.uyan - 0.03, 0.9);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: opak}}>
			<path d={d} fill={ALTIN} fillOpacity={ic * (1 - il(t, T.balkan, 3))} fillRule="evenodd" />
			<path d={d} fill="none" stroke={ALTIN} strokeOpacity={0.45 + 0.4 * Math.min(1, parla)} strokeWidth={14 + 10 * Math.min(1, parla)} strokeLinejoin="round" style={{filter: 'blur(9px)'}} />
			<path d={d} fill="none" stroke={OSMANLI_KOYU} strokeWidth={8.5} strokeLinejoin="round" strokeDasharray="22 12" strokeDashoffset={-t * 70} opacity={0.75} />
			<path d={d} fill="none" stroke={ALTIN} strokeWidth={5.5} strokeLinejoin="round" strokeDasharray="22 12" strokeDashoffset={-t * 70} />
		</svg>
	);
};

// ---------------------------------------------------------------- toplar
type TopTuru = 'osmanli' | 'turkiye' | 'yunanistan' | 'macaristan' | 'urdun' | 'avusturya';
const TOP_ZEMIN: Record<TopTuru, TopZemini> = {
	osmanli: {tur: 'resim', dosya: 'Ortak/Bayrak/OsmanliBayragi1844.svg', oran: 1.5, olcek: 1.0, odak: [0.42, 0.5], renk: '#E30A17'},
	turkiye: {tur: 'resim', dosya: 'Ortak/Bayrak/TurkiyeBayragi.svg', oran: 1.5, olcek: 1.0, odak: [0.42, 0.5], renk: '#E30A17'},
	yunanistan: {tur: 'resim', dosya: 'Ortak/Bayrak/YunanistanBayragi.svg', oran: 1.5, olcek: 1.0, odak: [0.3, 0.42]},
	macaristan: {tur: 'resim', dosya: 'Ortak/Bayrak/MacaristanBayragi.svg', oran: 1.5, olcek: 1.0, odak: [0.5, 0.5]},
	urdun: {tur: 'resim', dosya: 'Ortak/Bayrak/UrdunBayragi.svg', oran: 2, olcek: 1.0, odak: [0.26, 0.5]},
	avusturya: {tur: 'resim', dosya: 'Ortak/Bayrak/AvusturyaBayragi.svg', oran: 1.5, olcek: 1.0, odak: [0.5, 0.5]},
};

type TopDurumu = {tur: TopTuru; x: number; y: number; cap: number; ifade: GozIfadesi; bakis: [number, number]; egim: number; ezilme: number; ter: number; opak: number};

// Ekran konumu: haritaya bagli (donustur) ya da sahneye sabit; u ile ikisi arasinda gecis
const konum = (donustur: E, ll: LL, sahne: Nokta, u: number): Nokta => {
	const [hx, hy] = donustur(...dunya(ll));
	return [karis(hx, sahne[0], u), karis(hy, sahne[1], u)];
};
const LLkaris = (a: LL, c: LL, u: number): LL => [karis(a[0], c[0], u), karis(a[1], c[1], u)];
// pop: 0 -> 1 geri sekmeli belirme
const pop = (t: number, a: number, s = 0.28) => (t < a ? 0 : geriE(Math.min(1, (t - a) / s)));
const zipla = (t: number, a: number, h: number, s = 0.32) => h * yay(t, a, s);

const OSM_SAHNE: Nokta = [800, 1300];
const OSM_SON: Nokta = [395, 1255];
const AVU_SAHNE: Nokta = [285, 1290];
const TUR_SON: Nokta = [745, 1320];

const osmanliDurumu = (t: number, donustur: E): TopDurumu => {
	// harita konumu: Istanbul -> geri cekilirken Karadeniz'e (geniste topun Balkanlari ortmemesi icin)
	const llU = il(t, T.topraklar, T.genisTam - T.topraklar, yumusakGecis);
	const ll = LLkaris(YER.istanbul, YER.karadeniz, llU);
	const sahneU = il(t, T.viyanaGecis, T.viyanaVaris - T.viyanaGecis, yumusakGecis);
	let [x, y] = konum(donustur, ll, OSM_SAHNE, sahneU);
	const sonU = il(t, T.geri, T.sonKamera - T.geri, yumusakGecis);
	x = karis(x, OSM_SON[0], sonU);
	y = karis(y, OSM_SON[1], sonU);
	const cap = karis(karis(karis(290, 182, llU), 255, sahneU), 245, sonU);
	// uyku: hafif nefes; uyanis: sicrama; olcu vurgularinda kucuk ziplama
	const nefes = t < T.uyan ? 0.03 * Math.sin(t * 5) : 0;
	let zip = zipla(t, T.uyan, 70, 0.4) + zipla(t, T.balkan, 26) + zipla(t, T.macaristan, 26) + zipla(t, T.ortadogu, 26) + zipla(t, T.afrika, 30) + zipla(t, T.imparatorluk, 60, 0.42);
	zip += zipla(t, T.deneme, 34) + zipla(t, T.pasaportVer, 22);
	// drop: sok, geri sekme
	const sok = yay(t, T.drop, 0.5);
	y -= zip;
	x += 40 * sok;
	const ifade: GozIfadesi = t < T.uyan ? 'kapali' : t < T.drop ? (t > T.bakis && t < T.bariyer ? 'kisik' : t > T.bariyer ? 'normal' : 'mutlu') : t < T.geri + 0.35 ? 'iri' : 'kisik';
	const bakis: [number, number] = t < T.torun ? [0.2, -0.3] : t < T.topraklar ? [0.8, 0.2] : t < T.bakis ? [-0.5, -0.2] : t < T.drop ? [-1, -0.1] : t < T.geri + 0.4 ? [-0.6, -0.5] : [0.7, 0.1];
	const ezilme = nefes + 0.16 * yay(t, T.uyan - 0.06, 0.16) + 0.1 * kick(t) * (t > T.balkan && t < T.viyanaGecis ? 1 : 0) - 0.14 * yay(t, T.uyan + 0.05, 0.35) + 0.2 * yay(t, T.drop, 0.18);
	const egim = t < T.uyan ? -6 + 2 * Math.sin(t * 2.4) : t > T.drop ? 8 * yay(t, T.drop, 0.6) - 6 * il(t, T.geri + 0.4, 0.5) : 3 * Math.sin(t * 3.2);
	const ter = t > T.drop ? il(t, T.drop + 0.15, 0.3) : 0;
	return {tur: 'osmanli', x, y, cap, ifade, bakis, egim, ezilme, ter, opak: 1};
};

const turkiyeDurumu = (t: number, donustur: E): TopDurumu | null => {
	const giris = t < T.viyanaGecis;
	if (giris) {
		const cikis = il(t, T.topraklar + 0.6, 0.9, Easing.in(Easing.quad));
		if (cikis >= 1) return null;
		const [x, y] = konum(donustur, YER.turkiyeTop, [0, 0], 0);
		const zip = zipla(t, T.torun, 80, 0.36);
		return {
			tur: 'turkiye',
			x: x + 260 * cikis,
			y: y - zip + 120 * cikis,
			cap: 220,
			ifade: t < T.torun ? 'normal' : 'iri',
			bakis: [-0.9, -0.2],
			egim: -10 * yay(t, T.torun, 0.4),
			ezilme: -0.12 * yay(t, T.torun, 0.36) + 0.12 * yay(t, T.torun + 0.34, 0.15),
			ter: t > T.torun ? 1 : 0,
			opak: 1 - cikis,
		};
	}
	// son sahne: sagdan ziplayarak girer
	const g = il(t, T.geri + 0.25, 0.6, Easing.out(Easing.quad));
	if (g <= 0) return null;
	const x = karis(W + 180, TUR_SON[0], g);
	const groove = t > T.sonKamera ? 14 * Math.abs(Math.sin(Math.PI * IZGARA.vurusNo(t))) : 0;
	const y = TUR_SON[1] - 160 * yay(t, T.geri + 0.25, 0.6) - groove;
	return {tur: 'turkiye', x, y, cap: 210, ifade: 'kisik', bakis: [-0.9, -0.1], egim: -8 * yay(t, T.geri + 0.25, 0.6) + 4 * Math.sin(t * 5), ezilme: 0.14 * yay(t, T.geri + 0.8, 0.18) + 0.06 * kick(t), ter: 0, opak: 1};
};

// Tepki toplari: kendi topraklari dolarken belirir, "hayir" der ve kuculur
const tepkiDurumu = (t: number, donustur: E, tur: TopTuru, ll: LL, a: number, cap: number): TopDurumu | null => {
	const p = pop(t, a - 0.12);
	const cik = il(t, a + 0.95, 0.25, Easing.in(Easing.quad));
	if (p <= 0 || cik >= 1) return null;
	const [x, y] = donustur(...dunya(ll));
	return {tur, x, y: y - zipla(t, a, 30, 0.3), cap: cap * p * (1 - cik), ifade: 'kisik', bakis: [0.6, -0.3], egim: -8 * yay(t, a, 0.4), ezilme: 0.18 * yay(t, a, 0.2), ter: 0, opak: 1};
};

const avusturyaDurumu = (t: number): TopDurumu | null => {
	const g = il(t, T.avusturyaGiris, 0.4, Easing.out(Easing.quad));
	const cik = il(t, T.geri + 0.1, 0.45, Easing.in(Easing.quad));
	if (g <= 0 || cik >= 1) return null;
	const zip = zipla(t, T.deneme + 0.1, 46, 0.34) + zipla(t, T.pasaportSor, 24) + zipla(t, T.drop, 40, 0.3);
	const ifade: GozIfadesi = t < T.deneme ? 'normal' : t < T.bariyer ? 'iri' : t < T.drop ? 'kisik' : 'kisik';
	return {
		tur: 'avusturya',
		x: karis(-150, AVU_SAHNE[0], g) - 420 * cik,
		y: AVU_SAHNE[1] - zip,
		cap: 250,
		ifade,
		bakis: t < T.pasaportVer ? [0.9, -0.1] : [0.5, -0.6],
		egim: 6 * yay(t, T.deneme, 0.5) - 5 * yay(t, T.drop, 0.3),
		ezilme: 0.15 * yay(t, T.drop - 0.02, 0.2),
		ter: t > T.deneme && t < T.bariyer ? 1 : 0,
		opak: 1,
	};
};

const Top: React.FC<{d: TopDurumu; kimlik: string; t: number}> = ({d, kimlik, t}) => {
	if (d.cap <= 2 || d.opak <= 0.01) return null;
	const s = {x: d.x, y: d.y, cap: d.cap, egim: d.egim, ezilme: d.ezilme, opaklik: d.opak, kimlik};
	return (
		<>
			<UlkeTopu x={d.x} y={d.y} cap={d.cap} zemin={TOP_ZEMIN[d.tur]} ifade={d.ifade} bakis={d.bakis} egim={d.egim} ezilme={d.ezilme} ter={d.ter} opaklik={d.opak} />
			{d.tur === 'osmanli' ? <Kavuk {...s} tuyDalga={Math.sin(t * 7) * 0.6 + (t > T.drop ? -1 : 0)} /> : null}
			{d.tur === 'avusturya' && t > T.bariyer - 0.3 ? (
				<GeneralKasketi {...s} opaklik={d.opak * il(t, T.bariyer - 0.3, 0.2)} tepe="#1F2E52" tepeAcik="#3C5590" bant="#C8102E" siper="#0C1222" kordon="#F2D27A" />
			) : null}
		</>
	);
};

// ---------------------------------------------------------------- balon ve yazilar
const Balon: React.FC<{metin: string; x: number; y: number; t: number; a: number; c: number; boyut?: number; kuyruk?: 'sol' | 'sag' | 'alt'; aci?: number}> = ({
	metin,
	x,
	y,
	t,
	a,
	c,
	boyut = 66,
	kuyruk = 'alt',
	aci = -3,
}) => {
	if (t < a || t > c) return null;
	const p = pop(t, a, 0.26);
	const o = 1 - il(t, c - 0.14, 0.14);
	const kx = kuyruk === 'sol' ? '18%' : kuyruk === 'sag' ? '82%' : '50%';
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) scale(${p}) rotate(${aci}deg)`, transformOrigin: `${kx} 100%`, opacity: o}}>
			<div
				style={{
					position: 'relative',
					background: '#FFFFFF',
					border: `6px solid ${MUREKKEP}`,
					borderRadius: 34,
					padding: `${boyut * 0.16}px ${boyut * 0.42}px ${boyut * 0.1}px`,
					fontFamily: lilita,
					fontSize: boyut,
					lineHeight: 1.05,
					color: MUREKKEP,
					whiteSpace: 'pre',
					textAlign: 'center',
					boxShadow: '0 10px 22px rgba(0,0,0,0.35)',
				}}
			>
				{metin}
				<svg width={60} height={44} style={{position: 'absolute', left: `calc(${kx} - 30px)`, bottom: -40, overflow: 'visible'}}>
					<path d={kuyruk === 'sol' ? 'M8,0 L2,40 L40,0' : kuyruk === 'sag' ? 'M20,0 L58,40 L52,0' : 'M14,0 L30,40 L46,0'} fill="#FFFFFF" stroke={MUREKKEP} strokeWidth={6} strokeLinejoin="round" />
					<rect x={6} y={-8} width={48} height={10} fill="#FFFFFF" />
				</svg>
			</div>
		</div>
	);
};

const Etiket: React.FC<{metin: string; x: number; y: number; o: number; boyut?: number; nokta?: boolean; renk?: string}> = ({metin, x, y, o, boyut = 34, nokta = true, renk = '#FFFFFF'}) => {
	if (o <= 0.01) return null;
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, 0)', opacity: o, textAlign: 'center'}}>
			{nokta ? <div style={{width: 16, height: 16, borderRadius: 8, background: '#FFFFFF', border: `4px solid ${MUREKKEP}`, margin: '0 auto 6px', boxShadow: `0 0 12px ${ALTIN}`}} /> : null}
			<div style={{fontFamily: rubik, fontWeight: 800, fontSize: boyut, letterSpacing: '0.08em', color: renk, textShadow: golgeYazi(0.85), whiteSpace: 'nowrap'}}>{metin}</div>
		</div>
	);
};

const Kanca: React.FC<{t: number}> = ({t}) => {
	const cik = il(t, T.topraklar - 0.1, 0.45, Easing.in(Easing.quad));
	if (cik >= 1) return null;
	const nabiz = 1 + 0.04 * melodi(t) + 0.06 * yay(t, T.uyan, 0.3);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 168 - 120 * cik, textAlign: 'center', opacity: 1 - cik}}>
			<div style={{fontFamily: rubik, fontWeight: 800, fontSize: 46, letterSpacing: '0.14em', color: ALTIN, textShadow: golgeYazi(0.9)}}>{METIN.ustEtiket}</div>
			<div style={{transform: `scale(${nabiz})`, transformOrigin: '50% 30%'}}>
				{METIN.kanca.map((s, i) => (
					<div
						key={s}
						style={{
							fontFamily: rakkas,
							fontSize: i === 0 ? 128 : 150,
							lineHeight: 1.02,
							marginTop: i === 0 ? 6 : -6,
							color: i === 0 ? '#FFFFFF' : ALTIN,
							WebkitTextStroke: `14px ${OSMANLI_KOYU}`,
							paintOrder: 'stroke fill',
							textShadow: '0 10px 22px rgba(0,0,0,0.5)',
						}}
					>
						{s}
					</div>
				))}
			</div>
		</div>
	);
};

// 1922 -> 2026 yil sayaci (sayinin anlami altinda, Kural 25)
const YilSayaci: React.FC<{t: number}> = ({t}) => {
	const o = t < 0.5 ? 1 : aralik(t, 0, T.topraklar + 0.2, 0.01, 0.3);
	if (o <= 0) return null;
	const u = il(t, T.sayac, T.uyan - T.sayac, Easing.inOut(Easing.cubic));
	const yil = Math.round(karis(1922, 2026, u));
	const yeni = t >= T.uyan - 0.02;
	const darbe = 1 + 0.25 * yay(t, T.uyan - 0.02, 0.3);
	return (
		<div style={{position: 'absolute', left: 820, top: 610, transform: `translate(-50%, 0) scale(${darbe})`, opacity: o, textAlign: 'center'}}>
			<div style={{fontFamily: rakkas, fontSize: 112, lineHeight: 1, color: yeni ? ALTIN : '#FFFFFF', WebkitTextStroke: `12px ${OSMANLI_KOYU}`, paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,0.5)'}}>
				{yil}
			</div>
			<div style={{fontFamily: rubik, fontWeight: 800, fontSize: 32, letterSpacing: '0.06em', color: '#FFFFFF', textShadow: golgeYazi(0.9), marginTop: 2}}>
				{yeni ? METIN.sayac.yeniAnlam : u > 0.02 ? '...' : METIN.sayac.eskiAnlam}
			</div>
		</div>
	);
};

const ImparatorlukAdi: React.FC<{t: number}> = ({t}) => {
	const o = aralik(t, T.imparatorluk - 0.05, T.viyanaGecis + 0.35, 0.12, 0.3);
	if (o <= 0) return null;
	const p = pop(t, T.imparatorluk - 0.05, 0.3);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: o, transform: `scale(${0.6 + 0.4 * p})`}}>
			<div style={{fontFamily: rakkas, fontSize: 120, lineHeight: 1, color: '#FFFFFF', WebkitTextStroke: `13px ${OSMANLI_KOYU}`, paintOrder: 'stroke fill', textShadow: `0 0 30px ${ALTIN}, 0 10px 20px rgba(0,0,0,0.45)`}}>
				{METIN.imparatorluk.ad}
			</div>
			<div style={{fontFamily: rubik, fontWeight: 800, fontSize: 34, letterSpacing: '0.1em', color: ALTIN, textShadow: golgeYazi(0.9), marginTop: 8}}>{METIN.imparatorluk.not}</div>
		</div>
	);
};

// Viyana kusatmalari: yil ve hemen altinda anlami (Kural 25); ilk ikisinin ustu kirmizi cizilir
const Kusatmalar: React.FC<{t: number}> = ({t}) => {
	const o = 1 - il(t, T.bariyer - 0.12, 0.2);
	if (t < T.k1529 - 0.1 || o <= 0) return null;
	const anlar = [T.k1529, T.k1683, T.deneme];
	return (
		<div style={{position: 'absolute', left: 640, top: 470, width: 400, opacity: o}}>
			{METIN.kusatmalar.map((k, i) => {
				const a = anlar[i];
				const p = pop(t, a - 0.06, 0.24);
				if (p <= 0) return null;
				const ciz = i < 2 ? il(t, a + 0.12, 0.2) : 0;
				const yanip = i === 2 ? 0.75 + 0.25 * Math.sin(t * 14) : 1;
				return (
					<div key={k.yil} style={{position: 'relative', height: 132, transform: `scale(${p})`, transformOrigin: '20% 50%', opacity: yanip}}>
						<div style={{fontFamily: rakkas, fontSize: 92, lineHeight: 0.95, color: i === 2 ? ALTIN : '#FFFFFF', WebkitTextStroke: `11px ${OSMANLI_KOYU}`, paintOrder: 'stroke fill', textShadow: '0 6px 14px rgba(0,0,0,0.45)'}}>
							{k.yil}
							{i === 2 ? '?' : ''}
						</div>
						<div style={{fontFamily: rubik, fontWeight: 800, fontSize: 31, letterSpacing: '0.06em', color: '#FFFFFF', textShadow: golgeYazi(0.9)}}>{k.anlam}</div>
						{ciz > 0 ? (
							<svg width={260} height={110} style={{position: 'absolute', left: -14, top: 4, overflow: 'visible'}}>
								<path d="M4,86 L230,16" stroke={DAMGA} strokeWidth={13} strokeLinecap="round" strokeDasharray={240} strokeDashoffset={240 * (1 - ciz)} />
							</svg>
						) : null}
					</div>
				);
			})}
		</div>
	);
};

// ---------------------------------------------------------------- Viyana sahnesi: ordu, sinir kapisi, pasaport, damga
const Ordu: React.FC<{t: number}> = ({t}) => {
	if (t < T.deneme - 0.05 || t > T.geri + 0.8) return null;
	const geri = il(t, T.drop + 0.1, 0.6, Easing.in(Easing.quad));
	const items: React.ReactNode[] = [];
	for (let i = 0; i < 9; i++) {
		const a = T.deneme + i * 0.09;
		const u = il(t, a, T.bariyer - a, Easing.out(Easing.quad));
		const sira = i % 3;
		const sutun = Math.floor(i / 3);
		const durX = 660 + sutun * 120 + sira * 26;
		const x = karis(1220 + sutun * 140, durX, u) + 600 * geri;
		const y = 1395 + sira * 64 - 10 * Math.abs(Math.sin(t * 11 + i));
		const tur = i % 4 === 3 ? 'top' : 'atli';
		items.push(
			<AskeriSimge key={i} tur={tur} x={x} y={y} boy={tur === 'top' ? 104 : 122} aci={tur === 'top' ? -90 : 0} renk="#22160F" kontur={ALTIN} konturKalinlik={5} opaklik={pop(t, a, 0.2) * (1 - geri)} />,
		);
	}
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{items}
		</svg>
	);
};

const YILDIZ = 'M0,-1 L0.2245,-0.309 L0.951,-0.309 L0.3633,0.118 L0.5878,0.809 L0,0.382 L-0.5878,0.809 L-0.3633,0.118 L-0.951,-0.309 L-0.2245,-0.309 Z';

const SinirKapisi: React.FC<{t: number; sx: number; sy: number; tabela?: boolean}> = ({t, sx, sy, tabela = true}) => {
	if (t < T.bariyer - 0.25) return null;
	const in_ = Easing.bounce(Math.min(1, Math.max(0, (t - (T.bariyer - 0.25)) / 0.3)));
	const cik = il(t, T.geri + 0.05, 0.4, Easing.in(Easing.quad));
	if (cik >= 1) return null;
	const kol = il(t, T.bariyer - 0.05, 0.16, Easing.in(Easing.cubic)); // kol dikeyden yataya kapanir
	const X = 520 + sx;
	const kac = il(t, T.drop + 0.02, 0.3, Easing.in(Easing.cubic));
	const yTabela = karis(-400, 470, in_) + sy - 700 * Math.max(cik, kac);
	const direkUst = 900;
	const direkAlt = 1380;
	return (
		<div style={{position: 'absolute', inset: 0, opacity: 1 - cik}}>
			{/* direk ve kol */}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<rect x={X - 16} y={direkUst + sy} width={32} height={direkAlt - direkUst} rx={8} fill="#E9EDF4" stroke={MUREKKEP} strokeWidth={5} />
				<rect x={X - 34} y={direkAlt - 40 + sy} width={68} height={52} rx={10} fill="#3A4458" stroke={MUREKKEP} strokeWidth={5} />
				<g transform={`translate(${X} ${1180 + sy}) rotate(${-90 + 90 * kol})`}>
					{[0, 1, 2, 3, 4, 5, 6].map((i) => (
						<rect key={i} x={i * 56} y={-20} width={56} height={40} fill={i % 2 ? '#FFFFFF' : DAMGA} stroke={MUREKKEP} strokeWidth={4} />
					))}
					<circle cx={0} cy={0} r={26} fill="#C9D1DE" stroke={MUREKKEP} strokeWidth={5} />
				</g>
			</svg>
			{/* tabela */}
			{tabela ? (
			<div
				style={{
					position: 'absolute',
					left: X,
					top: yTabela,
					transform: 'translate(-50%, 0)',
					width: 700,
					padding: '22px 28px 20px',
					background: `linear-gradient(180deg, #1650C8 0%, ${AB_MAVI} 100%)`,
					border: '7px solid #FFFFFF',
					outline: `5px solid ${MUREKKEP}`,
					borderRadius: 22,
					boxShadow: '0 16px 30px rgba(0,0,0,0.4)',
					display: 'flex',
					alignItems: 'center',
					gap: 24,
				}}
			>
				<svg width={150} height={150} viewBox="-1.25 -1.25 2.5 2.5">
					{Array.from({length: 12}, (_, i) => {
						const a = (i / 12) * Math.PI * 2;
						return <path key={i} d={YILDIZ} fill={ALTIN} transform={`translate(${Math.cos(a).toFixed(4)} ${Math.sin(a).toFixed(4)}) scale(0.17)`} />;
					})}
				</svg>
				<div style={{textAlign: 'left'}}>
					<div style={{fontFamily: rubik, fontWeight: 800, fontSize: 58, lineHeight: 1.0, color: '#FFFFFF', letterSpacing: '0.02em'}}>{METIN.tabela.ust}</div>
					<div style={{fontFamily: rubik, fontWeight: 700, fontSize: 36, color: ALTIN, letterSpacing: '0.1em', marginTop: 8}}>{METIN.tabela.alt}</div>
				</div>
			</div>
			) : null}
		</div>
	);
};

const Pasaport: React.FC<{t: number; donustur: E}> = ({t}) => {
	if (t < T.pasaportVer - 0.05) return null;
	const u = il(t, T.pasaportVer - 0.05, 0.4, Easing.out(Easing.back(1.4)));
	const son = il(t, T.geri, T.sonKamera - T.geri, yumusakGecis);
	// sahne: Osmanli'nin onunden kapinin onune; son: Osmanli'nin yanina kuculur
	const x = karis(karis(OSM_SAHNE[0] - 60, 560, u), OSM_SON[0] + 150, son);
	const y = karis(karis(1150, 900, u), 1190, son) + 120 * il(t, T.drop, 0.14, Easing.out(Easing.quad)) * (1 - son);
	const s = karis(karis(0.25, 1, u), 0.5, son);
	const titre = t > T.inceleme && t < T.drop ? (2 + 6 * hat(t)) * Math.sin(t * 60) * il(t, T.inceleme, 1) : 0;
	const aci = karis(-14, -5, u) + titre + 10 * son;
	const damgaVar = t >= T.geri + 0.4;
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${aci}deg) scale(${s})`}}>
			<div
				style={{
					width: 300,
					height: 410,
					borderRadius: 18,
					background: 'linear-gradient(160deg, #A3182A 0%, #7A0E1C 100%)',
					border: `6px solid ${MUREKKEP}`,
					boxShadow: '0 16px 30px rgba(0,0,0,0.45), inset 0 0 0 10px rgba(255,211,77,0.35)',
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'space-between',
					padding: '34px 0 30px',
					boxSizing: 'border-box',
					position: 'relative',
				}}
			>
				<div style={{fontFamily: rubik, fontWeight: 800, fontSize: 30, letterSpacing: '0.08em', color: ALTIN, textAlign: 'center', lineHeight: 1.1}}>{METIN.pasaport.ust}</div>
				<svg width={150} height={150} viewBox="0 0 100 100">
					<circle cx={44} cy={50} r={30} fill={ALTIN} />
					<circle cx={52} cy={50} r={24} fill="#8E1222" />
					<path d={YILDIZ} transform="translate(73 50) scale(11) rotate(-18)" fill={ALTIN} />
				</svg>
				<div style={{fontFamily: rubik, fontWeight: 800, fontSize: 36, letterSpacing: '0.14em', color: ALTIN}}>{METIN.pasaport.alt}</div>
				{damgaVar ? <MurekkepDamga t={t} a={T.geri + 0.2} boyut={0.36} x={150} y={215} /> : null}
			</div>
		</div>
	);
};

// Kirmizi murekkep damgasi: cift cerceve, egik, puruzlu murekkep dokusu (yalnizca bu video)
const MurekkepDamga: React.FC<{t: number; a: number; boyut: number; x: number; y: number; aci?: number}> = ({t, a, boyut, x, y, aci = -11}) => {
	const u = Math.min(1, Math.max(0, (t - a) / 0.12));
	const s = karis(2.4, 1, Easing.in(Easing.quad)(u));
	const o = Math.min(1, u * 1.6);
	const f = `doku-${Math.round(boyut * 100)}`;
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${aci}deg) scale(${s * boyut})`, opacity: o}}>
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<filter id={f}>
					<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} result="g" />
					<feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.55" result="m" />
					<feComposite in="SourceGraphic" in2="m" operator="in" />
				</filter>
			</svg>
			<div
				style={{
					filter: `url(#${f})`,
					border: `14px solid ${DAMGA}`,
					outline: `6px solid ${DAMGA}`,
					outlineOffset: -26,
					borderRadius: 16,
					padding: '10px 40px 6px',
					textAlign: 'center',
					fontFamily: rubik,
					fontWeight: 800,
					color: DAMGA,
					lineHeight: 0.95,
					whiteSpace: 'nowrap',
					background: 'rgba(255,255,255,0.93)',
					boxShadow: '0 14px 30px rgba(0,0,0,0.35)',
				}}
			>
				<div style={{fontSize: 120, letterSpacing: '0.08em'}}>{METIN.damga[0]}</div>
				<div style={{fontSize: 128, letterSpacing: '0.02em'}}>{METIN.damga[1]}</div>
			</div>
		</div>
	);
};

// Drop: ekranin ortasina carpan buyuk damga; sonra kuculerek pasaportun ustune iner
const BuyukDamga: React.FC<{t: number}> = ({t}) => {
	if (t < T.drop - 0.01) return null;
	const in_ = il(t, T.geri + 0.05, 0.4, Easing.inOut(Easing.cubic));
	if (in_ >= 1) return null;
	const x = karis(540, OSM_SON[0] + 150, in_);
	const y = karis(690, 1190 + 10, in_);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: in_ < 0.8 ? 1 : 1 - (in_ - 0.8) / 0.2}}>
			{/* murekkep sicramasi */}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: 1 - il(t, T.drop + 0.1, 0.5)}}>
				{Array.from({length: 14}, (_, i) => {
					const a = (i / 14) * Math.PI * 2 + rastgele(i) * 0.4;
					const r = 300 + 140 * rastgele(i + 9);
					const u = il(t, T.drop, 0.2, Easing.out(Easing.cubic));
					return <circle key={i} cx={540 + Math.cos(a) * r * u} cy={690 + Math.sin(a) * r * 0.75 * u} r={8 + 14 * rastgele(i + 3)} fill={DAMGA} opacity={0.85} />;
				})}
			</svg>
			<MurekkepDamga t={t} a={T.drop - 0.01} boyut={karis(1, 0.3, in_)} x={x} y={y} />
		</div>
	);
};

// Damga sapi: hi-hat rulosunda Avusturya topunun ustunde yukselir, drop'ta iner
const DamgaSapi: React.FC<{t: number}> = ({t}) => {
	if (t < T.inceleme - 0.1 || t > T.drop + 0.35) return null;
	const kalk = il(t, T.inceleme - 0.1, T.drop - T.inceleme - 0.1, Easing.inOut(Easing.quad));
	const in_ = il(t, T.drop - 0.08, 0.08, Easing.in(Easing.cubic));
	const o = 1 - il(t, T.drop + 0.12, 0.2);
	const x = karis(AVU_SAHNE[0] + 80, 560, in_);
	const y = karis(AVU_SAHNE[1] - 330, 900, in_) - 140 * kalk * (1 - in_);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: o}}>
			<g transform={`translate(${x} ${y}) rotate(${-14 * (1 - in_) + 3 * Math.sin(t * 40) * kalk * (1 - in_)})`}>
				<ellipse cx={0} cy={-170} rx={44} ry={40} fill="#8A5A2B" stroke={MUREKKEP} strokeWidth={6} />
				<rect x={-20} y={-150} width={40} height={110} rx={10} fill="#A26B33" stroke={MUREKKEP} strokeWidth={6} />
				<rect x={-90} y={-46} width={180} height={50} rx={10} fill="#3A3F4B" stroke={MUREKKEP} strokeWidth={6} />
				<rect x={-84} y={2} width={168} height={20} rx={4} fill={DAMGA} stroke={MUREKKEP} strokeWidth={5} />
			</g>
		</svg>
	);
};

// ---------------------------------------------------------------- video
const OsmanliGeriDonuyorVideo: React.FC = () => {
	const kare = useCurrentFrame();
	const t = (kare / FPS - KAYMA) / OLCEK; // kurgu ekseni (SlowedA); aria surumune yeniden zamanlama, Plan.ts
	const kamera = kameraAl(t);
	const donustur = ekranDonusumu(kamera, ODAK);
	const [sx, sy] = sarsinti(t);
	const ekran = (ll: LL) => donustur(...dunya(ll));

	const osm = osmanliDurumu(t, donustur);
	const tur = turkiyeDurumu(t, donustur);
	const avu = avusturyaDurumu(t);
	const tepkiler = [
		tepkiDurumu(t, donustur, 'yunanistan', YER.egeTop, T.balkan + 0.1, 132),
		tepkiDurumu(t, donustur, 'macaristan', YER.macarTop, T.macaristan + 0.1, 126),
		tepkiDurumu(t, donustur, 'urdun', YER.amman, T.ortadogu + 0.1, 126),
	];
	const tepkiBalon = ['oxi', 'nem', 'la'] as const;
	const tepkiAn = [T.balkan + 0.12, T.macaristan + 0.12, T.ortadogu + 0.12];

	// sehir etiketleri: bloklar dolarken (Kural 25: en az 30 px)
	const sehir = (ll: LL, metin: string, a: number, c: number, dy = 14) => {
		const [x, y] = ekran(ll);
		return <Etiket key={metin} metin={metin} x={x} y={y + dy} o={aralik(t, a, c, 0.15, 0.25)} boyut={32} />;
	};

	return (
		<AbsoluteFill style={{backgroundColor: '#0A2A44', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>
				<Harita t={t} kamera={kamera} />
				{/* sehirler */}
				{sehir(YER.istanbul, METIN.yerler.istanbul, 0, T.topraklar + 0.3, 22)}
				{sehir(YER.atina, METIN.yerler.atina, T.balkan + 0.15, T.viyanaGecis + 0.1, 8)}
				{sehir(YER.budin, METIN.yerler.budin, T.macaristan + 0.15, T.viyanaGecis + 0.1, 8)}
				{sehir(YER.bagdat, METIN.yerler.bagdat, T.ortadogu + 0.15, T.viyanaGecis + 0.1, 8)}
				{sehir(YER.kahire, METIN.yerler.kahire, T.afrika + 0.1, T.viyanaGecis + 0.1, 8)}
				{sehir(YER.cezayir, METIN.yerler.cezayir, T.afrika + 0.25, T.viyanaGecis + 0.1, 8)}
				{sehir(YER.viyana, METIN.yerler.viyana, T.viyanaGecis + 0.2, T.bariyer + 0.1, 8)}
				<Ordu t={t} />
				{/* tepki toplari ve balonlari */}
				{tepkiler.map((d, i) =>
					d ? (
						<React.Fragment key={i}>
							<Top d={d} kimlik={`tepki${i}`} t={t} />
							<Balon metin={METIN.balon[tepkiBalon[i]]} x={d.x + 30} y={d.y - d.cap - 8} t={t} a={tepkiAn[i]} c={tepkiAn[i] + 0.85} boyut={56} kuyruk="sol" aci={i === 1 ? 4 : -4} />
						</React.Fragment>
					) : null,
				)}
				{avu ? <Top d={avu} kimlik="avusturya" t={t} /> : null}
				{tur ? <Top d={tur} kimlik="turkiye" t={t} /> : null}
				<Top d={osm} kimlik="osmanli" t={t} />
				<SinirKapisi t={t} sx={0} sy={0} />
				{/* uyku: Zzz */}
				{t < T.uyan ? (
					<div style={{position: 'absolute', left: osm.x - osm.cap * 0.95, top: osm.y - osm.cap * 1.05 - 20 * Math.sin(t * 4), fontFamily: lilita, fontSize: 64, color: '#FFFFFF', WebkitTextStroke: `8px ${MUREKKEP}`, paintOrder: 'stroke fill', opacity: 0.9}}>
						Zzz
					</div>
				) : null}
				<YilSayaci t={t} />
				<Kusatmalar t={t} />
				<DamgaSapi t={t} />
				<Pasaport t={t} donustur={donustur} />
				{/* balonlar */}
				{tur ? <Balon metin={METIN.balon.torun} x={tur.x + 20} y={tur.y - tur.cap - 20} t={t} a={T.torun} c={T.topraklar + 0.55} boyut={68} kuyruk="sol" aci={3} /> : null}
				<Balon metin={METIN.balon.topraklar} x={osm.x - 30} y={osm.y - osm.cap * 1.58} t={t} a={T.topraklar} c={T.balkan + 0.05} boyut={70} kuyruk="alt" aci={-4} />
				{avu ? <Balon metin={METIN.balon.yine} x={avu.x + 40} y={avu.y - avu.cap - 70} t={t} a={T.deneme + 0.12} c={T.bariyer - 0.1} boyut={66} kuyruk="sol" aci={-5} /> : null}
				{avu ? <Balon metin={METIN.balon.pasaport} x={avu.x + 70} y={avu.y - avu.cap - 90} t={t} a={T.pasaportSor} c={T.drop - 0.02} boyut={60} kuyruk="sol" aci={-3} /> : null}
				{tur ? <Balon metin={METIN.balon.hosgeldin} x={tur.x + 20} y={tur.y - tur.cap - 26} t={t} a={T.son + 0.12} c={SURE + 1} boyut={62} kuyruk="sol" aci={-3} /> : null}
				<ImparatorlukAdi t={t} />
				<Kanca t={t} />
				<BuyukDamga t={t} />
			</AbsoluteFill>
			<Filigran />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapak (Kural 15, 17, 26): ana oge kavuklu Osmanli topu ve sinir kapisi
const OsmanliGeriDonuyorKapak: React.FC = () => {
	const kamera = kam(17.5, 47.8, 176);
	const t = T.pasaportSor + 0.4;
	return (
		<AbsoluteFill style={{backgroundColor: '#0A2A44', overflow: 'hidden'}}>
			<Harita t={t} kamera={kamera} />
			<UlkeTopu x={200} y={1330} cap={230} zemin={TOP_ZEMIN.avusturya} ifade="iri" bakis={[0.9, -0.2]} egim={-6} ter={1} />
			<GeneralKasketi x={200} y={1330} cap={230} egim={-6} kimlik="kapakAvu" tepe="#1F2E52" tepeAcik="#3C5590" bant="#C8102E" siper="#0C1222" kordon="#F2D27A" />
			<UlkeTopu x={745} y={1400} cap={560} zemin={TOP_ZEMIN.osmanli} ifade="kisik" bakis={[-0.9, -0.15]} egim={-5} kontur={{parlama: 26}} />
			<Kavuk x={745} y={1400} cap={560} egim={-5} kimlik="kapakOsm" tuyDalga={0.4} />
			<SinirKapisi t={T.bariyer + 1} sx={-150} sy={150} tabela={false} />
			{/* direk tepesinde AB yildiz levhasi */}
			<svg width={170} height={170} viewBox="-1.35 -1.35 2.7 2.7" style={{position: 'absolute', left: 370 - 85, top: 900, filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.4))'}}>
				<circle r={1.3} fill={AB_MAVI} stroke="#FFFFFF" strokeWidth={0.12} />
				{Array.from({length: 12}, (_, i) => {
					const a = (i / 12) * Math.PI * 2;
					return <path key={i} d={YILDIZ} fill={ALTIN} transform={`translate(${(0.85 * Math.cos(a)).toFixed(4)} ${(0.85 * Math.sin(a)).toFixed(4)}) scale(0.15)`} />;
				})}
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center'}}>
				<div style={{fontFamily: rubik, fontWeight: 800, fontSize: 52, letterSpacing: '0.12em', color: ALTIN, textShadow: golgeYazi(0.95)}}>{METIN.kapak.ust}</div>
				{METIN.kapak.satir.map((s, i) => (
					<div key={s} style={{fontFamily: rakkas, fontSize: 200, lineHeight: 0.98, marginTop: i === 0 ? 10 : -10, color: i === 0 ? '#FFFFFF' : ALTIN, WebkitTextStroke: `18px ${OSMANLI_KOYU}`, paintOrder: 'stroke fill', textShadow: '0 12px 26px rgba(0,0,0,0.5)'}}>
						{s}
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

// Kural 12: yeni oge (Osmanli topunun basligi) icin ayni karede secenekler; videoda A kullanildi
const Fes: React.FC<{x: number; y: number; cap: number}> = ({x, y, cap: D}) => (
	<svg width={D} height={D} style={{position: 'absolute', left: x - D / 2, top: y - D, overflow: 'visible', filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.55))'}}>
		<path d={`M${D * 0.3},${D * 0.1} L${D * 0.36},${-D * 0.28} L${D * 0.64},${-D * 0.28} L${D * 0.7},${D * 0.1} Z`} fill="#B5121B" stroke="#FFFFFF" strokeWidth={D * 0.05} strokeLinejoin="round" />
		<path d={`M${D * 0.3},${D * 0.1} L${D * 0.36},${-D * 0.28} L${D * 0.64},${-D * 0.28} L${D * 0.7},${D * 0.1} Z`} fill="#B5121B" stroke="#3A0508" strokeWidth={D * 0.018} strokeLinejoin="round" />
		<path d={`M${D * 0.5},${-D * 0.28} Q${D * 0.66},${-D * 0.26} ${D * 0.7},${-D * 0.02}`} fill="none" stroke="#141414" strokeWidth={D * 0.035} strokeLinecap="round" />
	</svg>
);
const OsmanliGeriDonuyorSecenekler: React.FC = () => {
	const kamera = kam(28.5, 41.2, 70);
	const xs = [190, 540, 890];
	const adlar = ['A: KAVUK + SORGUÇ (VİDEODA)', 'B: SADE KAVUK', 'C: FES (1829 SONRASI)'];
	return (
		<AbsoluteFill style={{backgroundColor: '#0A2A44', overflow: 'hidden'}}>
			<Harita t={0.2} kamera={kamera} />
			{xs.map((x, i) => (
				<React.Fragment key={i}>
					<UlkeTopu x={x} y={1150} cap={260} zemin={TOP_ZEMIN.osmanli} ifade="kisik" bakis={[0.2, -0.2]} />
					{i === 0 ? <Kavuk x={x} y={1150} cap={260} kimlik="secA" /> : i === 1 ? <Kavuk x={x} y={1150} cap={260} kimlik="secB" sorguc={false} /> : <Fes x={x} y={1150} cap={260} />}
					<div style={{position: 'absolute', left: x, top: 1190, transform: 'translate(-50%, 0)', width: 330, textAlign: 'center', fontFamily: rubik, fontWeight: 800, fontSize: 30, color: '#FFFFFF', textShadow: golgeYazi(0.95)}}>{adlar[i]}</div>
				</React.Fragment>
			))}
			<div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: rakkas, fontSize: 96, color: '#FFFFFF', WebkitTextStroke: `11px ${OSMANLI_KOYU}`, paintOrder: 'stroke fill'}}>OSMANLI BAŞLIĞI</div>
		</AbsoluteFill>
	);
};

export const OsmanliGeriDonuyorKompozisyonlari: React.FC = () => (
	<>
		<Composition id="OsmanliGeriDonuyor" component={OsmanliGeriDonuyorVideo} durationInFrames={Math.round(VIDEO_SURESI * FPS)} fps={FPS} width={W} height={H} />
		<Still id="OsmanliGeriDonuyorKapak" component={OsmanliGeriDonuyorKapak} width={W} height={H} />
		<Still id="OsmanliGeriDonuyorSecenekler" component={OsmanliGeriDonuyorSecenekler} width={W} height={H} />
	</>
);

