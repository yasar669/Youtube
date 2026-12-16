// Mogol Imparatorlugu: tek bir "hayir" (Shorts, 1080x1920, 60 fps, 18 sn). Anlatimsiz countryball ve harita komedisi (Kural 24);
// muzik yuklemede YouTube kutuphanesinden eklenir: RAIZHELL & KUTE "OSIRIS", 0:07.6'dan (Kural 7, Plan.ts).
// Fikir: Mogollar dunyanin en buyuk bitisik kara imparatorlugunu kurdu; bati seferini baslatan sey Harezm'e gonderilen bir ticaret
// kervaninin Otrar'da yok edilmesiydi (1218). "Sadece ticaret istediler" ironisi ilk karede, cevabi drop'ta.
// Kurgu: ilk kareden 1279 imparatorlugu tam haliyle ("THEY ONLY WANTED TO TRADE.") -> imparatorluk Karakurum'a geri sarilir,
// yil 1279'dan 1206'ya doner -> cowbell girisinde 1206 Mogol platosu, her vurusta bir ok: Xi Xia (1209), Pekin (1215), Kara Hitay
// (1218) -> kamera batiya ucar: Harezm. Mogol "TRADE?" der, kervan Otrar'a yurur; Harezm "NO." (kervan Otrar'da dagilir), "SURE?"
// "VERY." -> Mogol'un gozleri kisilir, ufukta atlilar birikir, break'te sessizlik, Harezm terler -> DROP: atli akini ve ok
// yagmuru, Harezm Mogol mavisine doner ("WRONG ANSWER.", 1219-1221) -> hiz montaji: Kyiv 1240, Bagdat 1258, Song 1279 -> tam
// imparatorluk, "~24 MILLION KM²" -> kamera Avrupa'yi kadraja alir: Mogol yeni bir kervanla "TRADE?", Fransa "OUI!", Ingiltere
// "YES!", Kutsal Roma "JA!".
// Gorsel dil (yalnizca bu video): her fetih Karakurum'dan atilan altin bir okla baslar, ok saplandigi yerde halka acar ve bolge
// Mogol gok mavisiyle dolar; atli okcu siluetleri (AskeriSimgeler 'atli'); kervan develeri; Anton basliklar, sol altta yil seridi.
// Turuncu ve krem kagit yok (Kural 12); karartma yok, yazilar yalnizca yerel golgeyle okunur (Kural 14).
// Olgular ve kaynaklar: Videolar/Shorts/MogolImparatorlugu/Arastirma/Kaynaklar.md. Zamanlama: Plan.ts. Yazilar: Metin.ts.
import React from 'react';
import {AbsoluteFill, Composition, Easing, Still, useCurrentFrame} from 'remotion';
import {loadFont as antonYukle} from '@remotion/google-fonts/Anton';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {ilerleme as il, yumusak} from '../../Ortak/Video/Anim';
import {Kamera, UyduMozaigi, UyduTaban, UyduGorunumu, ekranDonusumu, kameraYorumla, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, BayrakDolguGorunumu, SinirBolgesi} from '../../Ortak/Video/BayrakDolgu';
import {BAYRAKLAR, BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {GozIfadesi, TopZemini, UlkeTopu} from '../../Ortak/Video/UlkeTopu';
import {AskeriSimge} from '../../Ortak/Video/AskeriSimgeler';
import {HaritaOku} from '../../Ortak/Video/HaritaKatmanlari';
import {HarezmAmblemi, MogolAmblemi} from '../../Ortak/Video/BayrakCizimleri';
import {YilSayaci} from '../../Ortak/Video/YilSayaci';
import {Filigran} from '../../Ortak/Video/Filigran';
import {MuzikVerisi, muzikIzgarasi} from '../../Ortak/Video/MuzikIzgarasi';
import SinirVerisi from '../../../Public/Videolar/MogolImparatorlugu/Sinirlar.json';
import MuzikJson from '../../../Public/Videolar/MogolImparatorlugu/Muzik.json';
import DunyaTamNgZ3 from '../../../Public/Ortak/Uydu/DunyaTamNgZ3.json';
import AfroAsyaNgZ5 from '../../../Public/Ortak/Uydu/AfroAsyaNgZ5.json';
import AvrupaGenisNgZ5 from '../../../Public/Ortak/Uydu/AvrupaGenisNgZ5.json';
import DoguAsyaNgZ5 from '../../../Public/Ortak/Uydu/DoguAsyaNgZ5.json';
import OrtaAsyaNgZ6 from '../../../Public/Ortak/Uydu/OrtaAsyaNgZ6.json';
import {DROP, FPS, H, SURE, T, W, b} from './Plan';
import {METIN} from './Metin';

const anton = antonYukle('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']}).fontFamily;

type Nokta = [number, number];
const IZGARA = muzikIzgarasi(MuzikJson as unknown as MuzikVerisi);
const nabiz = (t: number, sure = 0.28) => IZGARA.nabiz(t, sure);
const basVurgu = (t: number) => Math.min(1.2, IZGARA.vurgu(t, 'bas', 0.24, 0.3));

// ---------------------------------------------------------------- renkler
const MOGOL_MAVI = '#3E8FE6';
const MOGOL_KOYU = '#0E2F63';
const ALTIN = '#FFD45E';
const ALTIN_ACIK = '#FFF0B8';
const HAREZM_KIZIL = '#B4233C';
const SILUET = '#0D1B36';

// ---------------------------------------------------------------- harita
const M = (dosya: string, veri: unknown, ek: Partial<UyduMozaigi> = {}): UyduMozaigi => ({dosya: `Ortak/Uydu/${dosya}.jpg`, ...(veri as UyduMozaigi), ...ek});
const MOZAIKLER: UyduMozaigi[] = [
	M('DunyaTamNgZ3', DunyaTamNgZ3),
	M('AfroAsyaNgZ5', AfroAsyaNgZ5, {kenar: 2, olcekAraligi: [7, 11]}),
	M('AvrupaGenisNgZ5', AvrupaGenisNgZ5, {kenar: 2, olcekAraligi: [7, 11]}),
	M('DoguAsyaNgZ5', DoguAsyaNgZ5, {kenar: 3, olcekAraligi: [7, 11]}),
	M('OrtaAsyaNgZ6', OrtaAsyaNgZ6, {kenar: 2, olcekAraligi: [24, 32]}),
];
const ODAK: Nokta = [540, 960];
const GORUNUM: UyduGorunumu = {parlaklik: 1.3, kontrast: 1.04, doygunluk: 1.18, golgeKaldirma: '#123a5c', vinyet: 0};

type Kart = {id: string; bolgeler: SinirBolgesi[]};
const bolgeBul = (id: string): SinirBolgesi => {
	for (const k of (SinirVerisi as unknown as {kartlar: Kart[]}).kartlar) {
		const r = k.bolgeler.find((x) => x.id === id);
		if (r) return r;
	}
	throw new Error(`Bolge yok: ${id}`);
};

// yerler (boylam, enlem)
const YER = {
	karakurum: [102.8, 47.2] as Nokta,
	otrar: [68.3, 42.85] as Nokta,
	harezmTopu: [61.2, 36.6] as Nokta,
	kiev: [30.5, 50.45] as Nokta,
	bagdat: [44.4, 33.3] as Nokta,
	song: [114.0, 27.5] as Nokta,
	pekin: [116.4, 39.9] as Nokta,
	xixia: [104.0, 38.5] as Nokta,
	karaHitay: [83.0, 43.2] as Nokta,
	kipcak: [60.0, 48.0] as Nokta,
	iran: [56.0, 36.5] as Nokta,
};
const D = (p: Nokta) => lonLatDunya(p[0], p[1]);

// Bayragi olmayan devletler (Kural 24, 25): kanalin amblemini tekrar eden desen dokusu (Araclar/AmblemDeseni.py ->
// Public/Ortak/Bayrak/Desen); kabartma, isik ve kumas BayrakDolgu'dan gelir. Amblemler tarihi bir bayrak iddiasi tasimaz.
// Desen bolgenin kutusuna degil sabit bir dunya olcegine baglanir (karo kenari KARO dunya birimi); Mogol'un butun adimlari ayni
// cerceveyi kullanir, boylece genisleyen imparatorlukta desen kaymaz.
type Desen = {bayrak: BayrakTanimi; karo: number};
const DESEN = (ad: string, dosya: string, renk: string, karo: number): Desen => ({
	bayrak: {ad, zemin: {tur: 'resim', dosya: `Ortak/Bayrak/Desen/${dosya}.png`, oran: 1, odak: [0.5, 0.5], renk, doku: true, dokuGenislik: 1}},
	karo,
});
const MOGOL_DESEN = DESEN('Mongol Empire (channel emblem pattern)', 'MogolDeseni', MOGOL_MAVI, 8);
const DEVLETLER: {id: string; desen: Desen; bitis?: number}[] = [
	{id: 'xixia', desen: DESEN('Xi Xia (channel emblem)', 'XiXiaDeseni', '#9C6B2E', 5.5), bitis: T.xixia + 0.6},
	{id: 'jin', desen: DESEN('Jin (channel emblem)', 'JinDeseni', '#3F8F52', 5.5), bitis: T.cin + 0.6},
	{id: 'karaHitay', desen: DESEN('Kara Khitai (channel emblem)', 'KaraHitayDeseni', '#6A58C2', 5.5), bitis: T.karaHitay + 0.6},
	{id: 'rus', desen: DESEN("Rus' principalities (channel emblem)", 'RusDeseni', '#23968A', 5.5)},
	{id: 'bagdat', desen: DESEN('Abbasid Caliphate (channel emblem)', 'AbbasiDeseni', '#2E2E38', 5.5), bitis: T.bagdat + 0.6},
	{id: 'song', desen: DESEN('Song (channel emblem)', 'SongDeseni', '#A8417E', 5.5), bitis: T.cin + 0.6},
	{id: 'harezm', desen: DESEN('Khwarazmian Empire (channel emblem)', 'HarezmDeseni', HAREZM_KIZIL, 7), bitis: DROP + 1.0},
];
// Avrupa (1279): donem sancaklari. France ancien dokusu Fransa'nin kutusuna gore olceklenir (zambaklar okunur buyuklukte)
const FRANSA: BayrakTanimi = {...(BAYRAKLAR.fransaAncien as BayrakTanimi), zemin: {...((BAYRAKLAR.fransaAncien as BayrakTanimi).zemin as Extract<BayrakTanimi['zemin'], {tur: 'resim'}>), dokuGenislik: 1.6}};
const AVRUPA: {id: string; bayrak: BayrakTanimi; cerceve?: boolean}[] = [
	{id: 'fransa', bayrak: FRANSA, cerceve: true},
	{id: 'kutsalRoma', bayrak: BAYRAKLAR.kutsalRomaTekBasli as BayrakTanimi},
	{id: 'ingiltere', bayrak: BAYRAKLAR.ingiltere1198 as BayrakTanimi},
];
// desen cercevesi: kutunun sol ustunden baslayan ve genisligi karo kadar olan cerceve (dokuGenislik 1 = bir karo)
const desenCercevesi = (kutu: [number, number, number, number], karo: number): [number, number, number, number] => [kutu[0], kutu[1], kutu[0] + karo, kutu[1] + karo];

// Mogol fetih adimlari: ok saplandigi anda yeni parca acilir, sonra kumulatif bolgeye gecilir (KartTanimi.py)
const ADIMLAR: {t: number; parca: string; kum: string; kaynak: Nokta; hedef: Nokta; etiket?: string}[] = [
	{t: T.xixia, parca: 'fXixia', kum: 'k1', kaynak: YER.karakurum, hedef: YER.xixia, etiket: METIN.devletler.xixia},
	{t: T.jin, parca: 'fJinKuzey', kum: 'k2', kaynak: YER.karakurum, hedef: YER.pekin, etiket: METIN.devletler.jin},
	{t: T.karaHitay, parca: 'fKaraHitay', kum: 'k3', kaynak: YER.karakurum, hedef: YER.karaHitay, etiket: METIN.devletler.karaHitay},
	{t: DROP + 0.12, parca: 'fHarezm', kum: 'k4', kaynak: YER.otrar, hedef: [69.5, 41.5]},
	{t: T.rus, parca: 'fRus', kum: 'k5', kaynak: [64, 44], hedef: YER.kiev, etiket: METIN.devletler.rus},
	{t: T.bagdat, parca: 'fBagdat', kum: 'k6', kaynak: [62, 38], hedef: YER.bagdat, etiket: METIN.devletler.bagdat},
	{t: T.cin, parca: 'fCin', kum: 'k7', kaynak: YER.karakurum, hedef: YER.song, etiket: METIN.devletler.song},
	{t: T.tam, parca: 'fKalan', kum: 'mogolTam', kaynak: YER.karakurum, hedef: YER.karakurum},
];
const ACILMA = 0.42;

// ---------------------------------------------------------------- kamera
type KK = {t: number; lon: number; lat: number; o: number};
const KAMERA: KK[] = [
	{t: 0, lon: 88, lat: 46.5, o: 16.5},
	{t: T.geriSar, lon: 89.5, lat: 46.5, o: 17.6},
	{t: T.m1206 - 0.04, lon: 103.5, lat: 44.6, o: 44},
	{t: T.xixia, lon: 103.8, lat: 44.0, o: 46},
	{t: T.jin, lon: 107.5, lat: 43.2, o: 42},
	{t: T.karaHitay, lon: 103, lat: 43.2, o: 38},
	{t: (T.karaHitay + T.harezm) / 2, lon: 87, lat: 42.5, o: 25},
	{t: T.harezm + 0.06, lon: 68.5, lat: 40.6, o: 34},
	{t: T.ofke, lon: 68, lat: 40.6, o: 37},
	{t: DROP - 0.06, lon: 70.5, lat: 41.3, o: 44},
	{t: DROP + 0.1, lon: 68.2, lat: 40.6, o: 37},
	{t: T.rus - 0.42, lon: 64, lat: 42, o: 32},
	{t: T.rus + 0.02, lon: 45, lat: 49.5, o: 21},
	{t: T.bagdat - 0.42, lon: 46, lat: 48.6, o: 22},
	{t: T.bagdat + 0.02, lon: 51, lat: 37.6, o: 25},
	{t: T.cin - 0.55, lon: 52, lat: 38.2, o: 25.5},
	{t: T.cin - 0.25, lon: 80, lat: 38, o: 16},
	{t: T.cin + 0.02, lon: 109, lat: 33, o: 22},
	{t: T.tam - 0.5, lon: 110, lat: 33.5, o: 23},
	{t: T.tam + 0.04, lon: 86, lat: 46.5, o: 14.6},
	{t: T.avrupa - 0.42, lon: 84, lat: 46.8, o: 15.1},
	{t: T.avrupa + 0.04, lon: 32, lat: 48.6, o: 15.4},
	{t: SURE, lon: 33.5, lat: 48.6, o: 14.6},
];
const kk = (k: KK): Kamera => {
	const [x, y] = lonLatDunya(k.lon, k.lat);
	return {x, y, olcek: k.o};
};
const kameraAt = (t: number): Kamera => {
	if (t <= KAMERA[0].t) return kk(KAMERA[0]);
	for (let i = 0; i < KAMERA.length - 1; i++) {
		const a = KAMERA[i];
		const c = KAMERA[i + 1];
		if (t <= c.t) return kameraYorumla(kk(a), kk(c), yumusak((t - a.t) / Math.max(1e-6, c.t - a.t)));
	}
	return kk(KAMERA[KAMERA.length - 1]);
};
// sarsinti: drop ve ok saplanmalarinda
const sarsinti = (t: number): Nokta => {
	let g = 0;
	const s = t - DROP;
	if (s >= 0 && s < 0.55) g += 22 * (1 - s / 0.55) ** 2;
	for (const a of ADIMLAR) {
		const u = t - a.t;
		if (u >= 0 && u < 0.25 && a.parca !== 'fKalan') g += 6 * (1 - u / 0.25);
	}
	return [Math.sin(t * 93) * g, Math.cos(t * 71) * g * 0.8];
};

// ---------------------------------------------------------------- yardimcilar
const kenet = (v: number, a = 0, c = 1) => Math.max(a, Math.min(c, v));
const lerp = (a: number, c: number, u: number) => a + (c - a) * u;
const gorun = (t: number, bas: number, bitis: number, giris = 0.14, cikis = 0.18) =>
	kenet((t - bas) / giris) * (1 - kenet((t - (bitis - cikis)) / cikis));
const zipla = (t: number, bas: number, sure = 0.3) => {
	const u = (t - bas) / sure;
	if (u < 0 || u > 1) return 0;
	return Math.sin(Math.PI * u) * (1 - u * 0.4);
};
const pop = (t: number, bas: number, sure = 0.2) => {
	const u = kenet((t - bas) / sure);
	return u <= 0 ? 0 : Easing.out(Easing.back(2.2))(u);
};
// deterministik rastgele
const rnd = (i: number, k = 1) => {
	const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
	return x - Math.floor(x);
};

const YAZI_GOLGE = '0 4px 16px rgba(0,0,0,0.62), 0 0 3px rgba(0,0,0,0.75)';

// ---------------------------------------------------------------- dolgular
const DOLGU_GORUNUM: BayrakDolguGorunumu = {
	kenarRenk: '#FFFFFF',
	kenarKalinlik: 2.2,
	kenarOpaklik: 0.75,
	golge: {renk: 'rgba(0,0,0,0.42)', bulaniklik: 14, kayma: 8},
	icGolge: 0.16,
	isikGucu: 0.2,
};
const MOGOL_GORUNUM: BayrakDolguGorunumu = {
	kenarRenk: ALTIN_ACIK,
	kenarKalinlik: 3,
	kenarOpaklik: 0.95,
	golge: {renk: 'rgba(0,10,40,0.5)', bulaniklik: 18, kayma: 10},
	icGolge: 0.12,
	isikGucu: 0.28,
	kenarParlama: {renk: '#BFE2FF', kalinlik: 12, bulaniklik: 9, opaklik: 0.75},
};

const MOGOL_CERCEVE = desenCercevesi(bolgeBul('mogolTam').kutu, MOGOL_DESEN.karo);
const Dolgular: React.FC<{t: number; kamera: Kamera; donustur: (x: number, y: number) => Nokta; kapak?: 'k3'}> = ({t, kamera, donustur, kapak}) => {
	const olcek = kamera.olcek;
	const kumas = {guc: 0.045, faz: t * 0.45, dalgaBoyu: 7};
	const isik = ((t * 0.18) % 1.6) - 0.3;
	const katmanlar: React.ReactNode[] = [];
	// fetih oncesi devletler
	for (const d of DEVLETLER) {
		// 1279 acilisinda 1200 devletleri gorunmez (Harezm'in Sind kiyisi gibi kalintilar 1279 haritasina ait degil); geri sarmada belirir
		const giris = kapak ? 1 : kenet((t - T.geriSar) / 0.35);
		const opaklik = giris * (kapak || d.bitis === undefined ? 1 : 1 - kenet((t - d.bitis) / 0.4));
		if (opaklik <= 0) continue;
		const bolge = bolgeBul(d.id);
		katmanlar.push(
			<BayrakDolgu key={d.id} bolge={bolge} bayrak={d.desen.bayrak} donustur={donustur} olcek={olcek} gorunum={DOLGU_GORUNUM} opaklik={opaklik} cerceve={desenCercevesi(bolge.kutu, d.desen.karo)} kumas={kumas} />,
		);
	}
	for (const d of AVRUPA) {
		const bolge = bolgeBul(d.id);
		katmanlar.push(<BayrakDolgu key={d.id} bolge={bolge} bayrak={d.bayrak} donustur={donustur} olcek={olcek} gorunum={DOLGU_GORUNUM} cerceve={d.cerceve ? bolge.kutu : undefined} />);
	}
	const mogol = (id: string, ek: Partial<React.ComponentProps<typeof BayrakDolgu>> = {}) => (
		<BayrakDolgu key={`m-${id}`} bolge={bolgeBul(id)} bayrak={MOGOL_DESEN.bayrak} donustur={donustur} olcek={olcek} gorunum={MOGOL_GORUNUM} kumas={kumas} isik={isik} cerceve={MOGOL_CERCEVE} {...ek} />
	);
	if (kapak) {
		katmanlar.push(mogol(kapak));
		return <>{katmanlar}</>;
	}
	// Mogol: kumulatif temel + acilan yeni parca
	let temel = 'k0';
	let acilan: {id: string; u: number; merkez: Nokta} | null = null;
	for (let i = 0; i < ADIMLAR.length; i++) {
		const a = ADIMLAR[i];
		if (t < a.t) break;
		const u = kenet((t - a.t) / (a.parca === 'fHarezm' ? 0.95 : ACILMA));
		if (u < 1) {
			temel = i === 0 ? 'k0' : ADIMLAR[i - 1].kum;
			acilan = {id: a.parca, u: Easing.out(Easing.cubic)(u), merkez: D(a.hedef)};
		} else {
			temel = a.kum;
			acilan = null;
		}
	}
	const parlama = (bas: number) => 0.55 * Math.max(0, 1 - (t - bas) / 0.35) * (t >= bas ? 1 : 0);
	katmanlar.push(mogol(temel, {beyazlama: parlama(T.m1206)}));
	if (acilan) katmanlar.push(mogol(acilan.id, {acilma: acilan.u, acilmaMerkezi: acilan.merkez, beyazlama: 0.5 * (1 - acilan.u)}));
	// acilis: tam imparatorluk; geri sarmada Karakurum'a cekilir
	if (t < T.m1206) {
		const u = Easing.inOut(Easing.cubic)(kenet((t - T.geriSar) / (T.m1206 - 0.05 - T.geriSar)));
		katmanlar.push(mogol('mogolTam', {acilma: 1 - u, acilmaMerkezi: D(YER.karakurum)}));
	}
	return <>{katmanlar}</>;
};

// ---------------------------------------------------------------- oklar
const okYolu = (kaynak: Nokta, hedef: Nokta): number[][] => {
	const [x0, y0] = D(kaynak);
	const [x1, y1] = D(hedef);
	const d = Math.hypot(x1 - x0, y1 - y0);
	return [
		[x0, y0],
		[lerp(x0, x1, 0.5), lerp(y0, y1, 0.5) - d * 0.32],
		[x1, y1],
	];
};
const OK_SURE = 0.24;
const Oklar: React.FC<{t: number; donustur: (x: number, y: number) => Nokta}> = ({t, donustur}) => (
	<>
		{ADIMLAR.filter((a) => a.parca !== 'fKalan' && a.parca !== 'fHarezm').map((a) => {
			const bas = a.t - OK_SURE;
			if (t < bas || t > a.t + 0.7) return null;
			const ilerleme = kenet((t - bas) / OK_SURE);
			const opaklik = 1 - kenet((t - a.t - 0.25) / 0.45);
			const [hx, hy] = donustur(...D(a.hedef));
			const h = kenet((t - a.t) / 0.4);
			return (
				<React.Fragment key={a.parca}>
					<HaritaOku
						noktalar={okYolu(a.kaynak, a.hedef)}
						donustur={donustur}
						ilerleme={Easing.in(Easing.quad)(ilerleme)}
						gorunum={{renk: ALTIN, kalinlik: 7, basBoyu: 30, basGenisligi: 26, kontur: 'rgba(40,20,0,0.55)', konturKalinlik: 1.5, opaklik, parilti: {renk: '#FFF6CF', bulaniklik: 8, kalinlik: 10}}}
					/>
					{t >= a.t ? (
						<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
							<circle cx={hx} cy={hy} r={20 + 150 * Easing.out(Easing.cubic)(h)} fill="none" stroke={ALTIN_ACIK} strokeWidth={10 * (1 - h)} opacity={1 - h} />
							<circle cx={hx} cy={hy} r={10 + 60 * h} fill="#FFFFFF" opacity={0.7 * (1 - h) ** 2} />
						</svg>
					) : null}
				</React.Fragment>
			);
		})}
	</>
);

// ---------------------------------------------------------------- devlet etiketleri
const Etiket: React.FC<{x: number; y: number; metin: string; opaklik: number; boyut?: number; renk?: string}> = ({x, y, metin, opaklik, boyut = 40, renk = '#FFFFFF'}) => {
	if (opaklik <= 0.01) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: x - 400,
				top: y - boyut * 0.6,
				width: 800,
				textAlign: 'center',
				fontFamily: yaziTipleri.etiket,
				fontWeight: 700,
				fontSize: boyut,
				letterSpacing: '0.08em',
				color: renk,
				opacity: opaklik,
				textShadow: YAZI_GOLGE,
				transform: `translateY(${(1 - opaklik) * 14}px)`,
			}}
		>
			{metin}
		</div>
	);
};

const Etiketler: React.FC<{t: number; donustur: (x: number, y: number) => Nokta}> = ({t, donustur}) => {
	const ek: React.ReactNode[] = [];
	for (const a of ADIMLAR) {
		if (!a.etiket) continue;
		const op = gorun(t, a.t - 0.05, a.t + 0.95, 0.1, 0.25);
		if (op <= 0) continue;
		const [x, y] = donustur(...D(a.hedef));
		ek.push(<Etiket key={a.parca} x={x} y={y + 70} metin={a.etiket} opaklik={op} />);
	}
	// Harezm sahnesi: Harezm ve Otrar
	const hop = gorun(t, T.harezm, DROP + 0.2, 0.2, 0.2);
	if (hop > 0) {
		const [hx, hy] = donustur(...D([60.8, 30.6]));
		ek.push(<Etiket key="harezm" x={hx} y={hy} metin={METIN.devletler.harezm} opaklik={hop} boyut={44} />);
	}
	const oop = gorun(t, T.kervan, DROP, 0.2, 0.2);
	if (oop > 0) {
		const [ox, oy] = donustur(...D(YER.otrar));
		ek.push(
			<React.Fragment key="otrar">
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: oop}}>
					<circle cx={ox} cy={oy} r={11} fill={ALTIN} stroke="#2A1600" strokeWidth={3} />
				</svg>
				<Etiket x={ox} y={oy - 40} metin={METIN.devletler.otrar} opaklik={oop} boyut={34} renk={ALTIN_ACIK} />
			</React.Fragment>,
		);
	}
	// acilis: buyuk ad
	const aop = gorun(t, -1, T.geriSar + 0.3, 0.1, 0.3);
	if (aop > 0) {
		const [ax, ay] = donustur(...D([86, 52]));
		ek.push(
			<div
				key="ad"
				style={{
					position: 'absolute',
					left: ax - 500,
					top: ay - 60,
					width: 1000,
					textAlign: 'center',
					fontFamily: anton,
					fontSize: 96,
					letterSpacing: '0.04em',
					color: '#FFFFFF',
					opacity: aop,
					textShadow: '0 6px 22px rgba(0,20,60,0.7), 0 0 3px rgba(0,0,0,0.6)',
				}}
			>
				{METIN.ad}
			</div>,
		);
	}
	return <>{ek}</>;
};

// ---------------------------------------------------------------- kervan
const DEVE =
	'M-0.48,0.02 C-0.46,-0.06 -0.4,-0.1 -0.36,-0.16 L-0.3,-0.34 C-0.28,-0.4 -0.2,-0.42 -0.17,-0.36 L-0.16,-0.3 L-0.22,-0.14 ' +
	'C-0.2,-0.08 -0.14,-0.06 -0.08,-0.1 C-0.02,-0.26 0.1,-0.3 0.16,-0.2 C0.2,-0.28 0.32,-0.26 0.36,-0.14 C0.44,-0.1 0.48,0.0 0.44,0.06 ' +
	'L0.4,0.1 L0.42,0.42 L0.36,0.42 L0.33,0.14 L0.24,0.14 L0.24,0.42 L0.18,0.42 L0.16,0.12 L-0.16,0.1 L-0.18,0.42 L-0.24,0.42 ' +
	'L-0.26,0.08 L-0.34,0.06 L-0.36,0.42 L-0.42,0.42 L-0.42,0.04 Z';
const Kervan: React.FC<{t: number; bas: number; sure: number; yol: Nokta[]; donustur: (x: number, y: number) => Nokta; dagil?: number; boy: number; opaklik?: number}> = ({
	t,
	bas,
	sure,
	yol,
	donustur,
	dagil,
	boy,
	opaklik = 1,
}) => {
	if (t < bas || opaklik <= 0) return null;
	const [a, c] = yol.map((p) => donustur(...D(p)));
	const ilerle = kenet((t - bas) / sure);
	const parcalar: React.ReactNode[] = [];
	const n = 4;
	const yon = Math.sign(c[0] - a[0]) || 1;
	for (let i = 0; i < n; i++) {
		const u = kenet(ilerle - i * 0.07);
		const x = lerp(a[0], c[0], u);
		const y = lerp(a[1], c[1], u) + Math.sin((t - bas) * 18 + i) * 3;
		let op = opaklik * kenet((t - bas - i * 0.06) / 0.12);
		let olc = 1;
		if (dagil !== undefined && t >= dagil) {
			const d = kenet((t - dagil) / 0.35);
			op *= 1 - d;
			olc = 1 + d * 0.4;
		}
		if (op <= 0.01) continue;
		parcalar.push(
			<g key={i} transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${(-yon * boy * olc).toFixed(2)},${(boy * olc).toFixed(2)}) rotate(${Math.sin((t - bas) * 18 + i) * 3})`} opacity={op}>
				<path d={DEVE} fill="#E8C987" stroke="#3A2410" strokeWidth={2.2 / boy} strokeLinejoin="round" />
				<path d="M-0.06,-0.24 L0.2,-0.24 L0.22,-0.1 L-0.08,-0.1 Z" fill="#9C3D2E" stroke="#3A2410" strokeWidth={2 / boy} />
			</g>,
		);
	}
	// dagilma: toz bulutu
	let toz: React.ReactNode = null;
	if (dagil !== undefined && t >= dagil && t < dagil + 0.6) {
		const d = kenet((t - dagil) / 0.6);
		toz = (
			<g opacity={1 - d}>
				{Array.from({length: 9}, (_, k) => {
					const aci = (k / 9) * Math.PI * 2;
					return <circle key={k} cx={c[0] + Math.cos(aci) * 70 * d} cy={c[1] + Math.sin(aci) * 40 * d} r={18 + 30 * d} fill="#E9D7B0" opacity={0.8} />;
				})}
			</g>
		);
	}
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{parcalar}
			{toz}
		</svg>
	);
};

// ---------------------------------------------------------------- atli akini
const Atlilar: React.FC<{t: number}> = ({t}) => {
	if (t < T.ofke || t > DROP + 1.6) return null;
	const n = 34;
	const ogeler: React.ReactNode[] = [];
	for (let i = 0; i < n; i++) {
		const sira = rnd(i, 1);
		const y0 = 640 + rnd(i, 2) * 640;
		const boy = 92 + rnd(i, 3) * 46;
		// birikme: ofke aninda sag kenarda belirir, break'te durur
		const bekle = 1000 + (i % 7) * 24 + rnd(i, 4) * 40;
		const belir = kenet((t - T.ofke - sira * 0.9) / 0.25);
		let x = bekle;
		let op = belir * 0.9;
		const gecik = sira * 0.32;
		if (t >= DROP + gecik) {
			const s = t - DROP - gecik;
			x = bekle - s * 1700 - s * s * 400;
			op = 1;
		}
		if (x < -160 || op <= 0.01) continue;
		const zip = t >= DROP ? Math.abs(Math.sin((t - DROP) * 16 + i)) * 10 : Math.abs(Math.sin(t * 6 + i)) * 2;
		ogeler.push(
			<React.Fragment key={i}>
				{t >= DROP ? <ellipse cx={x + boy * 0.5} cy={y0 + boy * 0.32} rx={boy * 0.7} ry={boy * 0.16} fill="#E6D3A8" opacity={0.35} /> : null}
				<AskeriSimge tur="atli" x={x} y={y0 - zip} boy={boy} renk={SILUET} kontur="rgba(220,235,255,0.85)" konturKalinlik={1.6} opaklik={op} />
			</React.Fragment>,
		);
	}
	// ok yagmuru
	const oklar: React.ReactNode[] = [];
	if (t >= DROP - 0.05 && t < DROP + 0.75) {
		for (let i = 0; i < 26; i++) {
			const bas = DROP - 0.05 + rnd(i, 5) * 0.3;
			const s = (t - bas) / 0.32;
			if (s < 0 || s > 1) continue;
			const xh = 170 + rnd(i, 6) * 420;
			const yh = 860 + rnd(i, 7) * 360;
			const x = lerp(xh + 520, xh, s);
			const y = lerp(yh - 520, yh, s);
			oklar.push(<line key={i} x1={x + 30} y1={y - 30} x2={x} y2={y} stroke={ALTIN_ACIK} strokeWidth={4} strokeLinecap="round" opacity={1 - s * 0.3} />);
		}
	}
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{ogeler}
			{oklar}
		</svg>
	);
};

// ---------------------------------------------------------------- toplar
// Top zemini (Kural 12 secenek A, Cikti/Secenekler.png): amblem deseni topun tamamina yayilir, bayrak gibi. Doku 2x2 karo
// (8 amblem); olcek 1.6 ve odak, bir amblemi alna (0.5, 0.12), ikisini yanaklarin disina (0.1 ve 0.9, 0.52) ve birini alta
// (0.5, 0.92) oturtur; gozlerle cakismaz.
const desenTopu = (dosya: string, renk: string): TopZemini => ({tur: 'resim', dosya: `Ortak/Bayrak/Desen/${dosya}.png`, oran: 1, olcek: 1.6, odak: [0.375, 0.6125], renk});
const MOGOL_ZEMIN: TopZemini = desenTopu('MogolDeseniTop', MOGOL_MAVI);
const HAREZM_ZEMIN: TopZemini = desenTopu('HarezmDeseniTop', HAREZM_KIZIL);
const resimZemin = (dosya: string, oran: number, renk: string, olcek = 1): TopZemini => ({tur: 'resim', dosya: `Ortak/Bayrak/${dosya}`, oran, olcek, odak: [0.5, 0.5], renk});

type TopAnahtar = {t: number; ekran?: Nokta; yer?: Nokta; cap: number};
const topKonumu = (t: number, anahtar: TopAnahtar[], donustur: (x: number, y: number) => Nokta): {x: number; y: number; cap: number} => {
	const ek = (a: TopAnahtar): Nokta => (a.ekran ? a.ekran : donustur(...D(a.yer as Nokta)));
	if (t <= anahtar[0].t) {
		const [x, y] = ek(anahtar[0]);
		return {x, y, cap: anahtar[0].cap};
	}
	for (let i = 0; i < anahtar.length - 1; i++) {
		const a = anahtar[i];
		const c = anahtar[i + 1];
		if (t <= c.t) {
			const u = yumusak((t - a.t) / Math.max(1e-6, c.t - a.t));
			const pa = ek(a);
			const pc = ek(c);
			return {x: lerp(pa[0], pc[0], u), y: lerp(pa[1], pc[1], u), cap: lerp(a.cap, c.cap, u)};
		}
	}
	const son = anahtar[anahtar.length - 1];
	const [x, y] = ek(son);
	return {x, y, cap: son.cap};
};

// Avrupa toplari (final): ekran konumlari kendi ulkelerinin haritadaki yerine yakindir (kamera lon 32, olcek ~15)
const AVRUPA_CAP = 150;
const AVRUPA_TOP: Record<string, Nokta> = {ingiltere: [150, 760], fransa: [230, 1150], kutsalRoma: [420, 870]};
const AVRUPA_AD: Record<string, string> = {ingiltere: METIN.devletler.ingiltere, fransa: METIN.devletler.fransa, kutsalRoma: 'HOLY ROMAN EMP.'};

const MOGOL_TOP: TopAnahtar[] = [
	{t: 0, ekran: [540, 1610], cap: 380},
	{t: T.geriSar, ekran: [540, 1620], cap: 392},
	{t: T.m1206 - 0.02, yer: [103.2, 46.4], cap: 168},
	{t: T.karaHitay + 0.05, yer: [103.2, 46.4], cap: 168},
	{t: T.harezm + 0.1, yer: [86, 45.4], cap: 200},
	{t: T.mogolGelir, yer: [81.5, 44.6], cap: 230},
	{t: DROP - 0.05, yer: [81.0, 44.6], cap: 236},
	{t: DROP + 0.6, yer: [72.5, 43.6], cap: 270},
	{t: T.rus + 0.05, yer: [62, 47.6], cap: 250},
	{t: T.bagdat + 0.05, yer: [58, 41.5], cap: 240},
	{t: T.cin + 0.05, yer: [103, 41.5], cap: 230},
	{t: T.tam + 0.1, ekran: [560, 1620], cap: 400},
	{t: T.avrupa + 0.1, ekran: [800, 1560], cap: 380},
	{t: SURE, ekran: [800, 1560], cap: 380},
];
const HAREZM_TOP: TopAnahtar[] = [
	{t: T.harezm, yer: YER.harezmTopu, cap: 250},
	{t: SURE, yer: YER.harezmTopu, cap: 250},
];

const anahtarDeger = <V,>(t: number, liste: [number, V][]): V => {
	let v = liste[0][1];
	for (const [bas, d] of liste) if (t >= bas) v = d;
	return v;
};

const Balon: React.FC<{x: number; y: number; metin: string; bas: number; bitis: number; t: number; yon?: 1 | -1; boyut?: number; renk?: string}> = ({
	x,
	y,
	metin,
	bas,
	bitis,
	t,
	yon = 1,
	boyut = 70,
	renk = '#111111',
}) => {
	if (t < bas || t > bitis) return null;
	const p = pop(t, bas, 0.2);
	const cik = 1 - kenet((t - (bitis - 0.12)) / 0.12);
	const genislik = metin.length * boyut * 0.52 + boyut * 0.9;
	const yuk = boyut * 1.42;
	const kx = x + yon * 30;
	const kutuSol = yon === 1 ? x + 10 : x - 10 - genislik;
	const kutuUst = y - 50 - yuk;
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: cik, transformOrigin: `${x}px ${y}px`, transform: `scale(${p})`}}>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<path
					d={`M${x},${y} L${kx + yon * 4},${kutuUst + yuk - 6} L${kx + yon * 46},${kutuUst + yuk - 6} Z`}
					fill="#FFFFFF"
					stroke="#111111"
					strokeWidth={5}
					strokeLinejoin="round"
				/>
				<rect x={kutuSol} y={kutuUst} width={genislik} height={yuk} rx={yuk * 0.36} fill="#FFFFFF" stroke="#111111" strokeWidth={5} />
				<path d={`M${kx + yon * 8},${kutuUst + yuk - 2.5} L${kx + yon * 42},${kutuUst + yuk - 2.5}`} stroke="#FFFFFF" strokeWidth={6} />
			</svg>
			<div
				style={{
					position: 'absolute',
					left: kutuSol,
					top: kutuUst,
					width: genislik,
					height: yuk,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontFamily: anton,
					fontSize: boyut,
					color: renk,
					letterSpacing: '0.02em',
				}}
			>
				{metin}
			</div>
		</div>
	);
};

const Toplar: React.FC<{t: number; donustur: (x: number, y: number) => Nokta}> = ({t, donustur}) => {
	const ogeler: React.ReactNode[] = [];
	// Harezm
	if (t >= T.harezm - 0.05 && t < DROP + 0.7) {
		const p = topKonumu(t, HAREZM_TOP, donustur);
		const giris = Easing.out(Easing.back(1.8))(kenet((t - T.harezm) / 0.3));
		const pof = kenet((t - DROP - 0.28) / 0.22);
		const cap = p.cap * giris * (pof > 0 ? (1 + pof * 0.25) * (1 - pof) : 1);
		const ifade = anahtarDeger<GozIfadesi>(t, [
			[T.harezm, 'normal'],
			[T.hayir, 'kapali'],
			[T.ofke + 0.2, 'normal'],
			[T.sessiz, 'iri'],
		]);
		if (cap > 1) {
			ogeler.push(
				<UlkeTopu
					key="harezm"
					x={p.x}
					y={p.y - zipla(t, T.hayir, 0.25) * 26 - nabiz(t) * 6}
					cap={cap}
					zemin={HAREZM_ZEMIN}
					ifade={ifade}
					bakis={t >= T.sessiz ? [0.6, -0.1] : [0.45, -0.35]}
					ter={kenet((t - T.sessiz) / 0.3)}
					egim={t >= T.sessiz ? Math.sin(t * 40) * 2 : -4}
				/>,
			);
		}
		if (pof > 0 && pof < 1) {
			ogeler.push(
				<svg key="pof" width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<AskeriSimge tur="patlama" x={p.x} y={p.y - p.cap * 0.5} boy={p.cap * (1 + pof * 1.4)} renk="#FFF3D1" kontur="rgba(120,80,20,0.5)" opaklik={1 - pof} />
				</svg>,
			);
		}
	}
	// Avrupa toplari (1241'i hatirlayip terli)
	if (t >= T.avrupa - 0.05) {
		const avrupa: [string, TopZemini, Nokta, number, number][] = [
			['ingiltere', resimZemin('IngiltereSancagi1198.png', 1920 / 1152, '#C8102E', 1.05), AVRUPA_TOP.ingiltere, 0.12, T.evet2],
			['fransa', resimZemin('FransaAncienDokusu.png', 1920 / 1497, '#0B216A', 3.4), AVRUPA_TOP.fransa, 0.0, T.evet1],
			['kutsalRoma', resimZemin('KutsalRomaSancagiTekBasli.png', 1.5, '#FFCC33', 1.0), AVRUPA_TOP.kutsalRoma, 0.06, T.evet3],
		];
		for (const [id, zemin, [x, y], gec, evet] of avrupa) {
			const g = Easing.out(Easing.back(1.8))(kenet((t - T.avrupa - gec) / 0.3));
			if (g <= 0) continue;
			const mutlu = t >= evet;
			ogeler.push(
				<UlkeTopu
					key={id}
					x={x}
					y={y - zipla(t, evet, 0.3) * 34 - (mutlu ? nabiz(t) * 8 : 0)}
					cap={AVRUPA_CAP * g}
					zemin={zemin}
					ifade={mutlu ? 'mutlu' : 'iri'}
					bakis={[0.7, 0.1]}
					ter={mutlu ? 0 : 0.9}
					kontur={{kalinlik: 3, parlama: 8}}
				/>,
			);
			ogeler.push(<Etiket key={`ad-${id}`} x={x} y={y + 30} metin={AVRUPA_AD[id]} opaklik={kenet(g)} boyut={30} />);
		}
	}
	// Mogol
	{
		const p = topKonumu(t, MOGOL_TOP, donustur);
		const ifade = anahtarDeger<GozIfadesi>(t, [
			[0, 'normal'],
			[T.m1206, 'mutlu'],
			[T.harezm, 'normal'],
			[T.kervan, 'mutlu'],
			[T.hayir, 'iri'],
			[T.emin, 'normal'],
			[T.ofke, 'kisik'],
			[T.tam, 'normal'],
			[T.ticaret, 'mutlu'],
		]);
		const bakis = anahtarDeger<Nokta>(t, [
			[0, [0.15, -0.15]],
			[T.harezm, [-0.6, 0.05]],
			[T.tam, [0.0, -0.2]],
			[T.avrupa, [-0.75, -0.15]],
		]);
		const atis = ADIMLAR.reduce((s, a) => s + zipla(t, a.t - OK_SURE, 0.32), 0);
		const yukari = (t >= DROP ? nabiz(t, 0.22) * 14 : nabiz(t) * 7) + zipla(t, T.m1206, 0.3) * 30 + zipla(t, T.ticaret, 0.3) * 24;
		ogeler.push(
			<UlkeTopu
				key="mogol"
				x={p.x}
				y={p.y - yukari}
				cap={p.cap}
				zemin={MOGOL_ZEMIN}
				ifade={ifade}
				bakis={bakis}
				egim={-atis * 10 + (t >= T.ofke && t < DROP ? Math.sin(t * 30) * 1.2 : 0)}
				ezilme={t >= DROP && t < DROP + 0.2 ? 0.12 * (1 - (t - DROP) / 0.2) : 0}
				kontur={{parlama: p.cap * 0.09}}
			/>,
		);
		// balonlar
		const mx = p.x - p.cap * 0.28;
		const my = p.y - p.cap * 1.02;
		ogeler.push(<Balon key="b1" t={t} x={mx} y={my} metin={METIN.balon.ticaret} bas={T.kervan} bitis={T.hayir - 0.02} yon={-1} />);
		ogeler.push(<Balon key="b3" t={t} x={mx} y={my} metin={METIN.balon.emin} bas={T.emin} bitis={T.ofke} yon={-1} />);
		ogeler.push(<Balon key="b5" t={t} x={mx} y={my - 10} metin={METIN.balon.ticaret} bas={T.ticaret} bitis={SURE + 1} yon={-1} boyut={64} />);
	}
	// Harezm balonlari
	if (t >= T.harezm && t < DROP) {
		const p = topKonumu(t, HAREZM_TOP, donustur);
		const hx = p.x + p.cap * 0.26;
		const hy = p.y - p.cap * 1.02;
		ogeler.push(<Balon key="b2" t={t} x={hx} y={hy} metin={METIN.balon.hayir} bas={T.hayir} bitis={T.emin + 0.25} yon={1} boyut={84} renk={HAREZM_KIZIL} />);
		ogeler.push(<Balon key="b4" t={t} x={hx} y={hy} metin={METIN.balon.cevap} bas={T.cevap} bitis={T.ofke + 0.35} yon={1} boyut={74} />);
	}
	// Avrupa balonlari
	const ab = (id: string): Nokta => [AVRUPA_TOP[id][0] + AVRUPA_CAP * 0.22, AVRUPA_TOP[id][1] - AVRUPA_CAP * 1.0];
	ogeler.push(<Balon key="e1" t={t} x={AVRUPA_TOP.fransa[0] - AVRUPA_CAP * 0.22} y={ab('fransa')[1]} metin={METIN.balon.fransa} bas={T.evet1} bitis={SURE + 1} yon={-1} boyut={60} />);
	ogeler.push(<Balon key="e2" t={t} x={ab('ingiltere')[0]} y={ab('ingiltere')[1]} metin={METIN.balon.ingiltere} bas={T.evet2} bitis={SURE + 1} yon={1} boyut={60} />);
	ogeler.push(<Balon key="e3" t={t} x={ab('kutsalRoma')[0]} y={ab('kutsalRoma')[1]} metin={METIN.balon.kutsalRoma} bas={T.evet3} bitis={SURE + 1} yon={1} boyut={60} />);
	return <>{ogeler}</>;
};

// ---------------------------------------------------------------- yazilar
const Kanca: React.FC<{t: number}> = ({t}) => {
	const cik = kenet((t - (T.xixia - 0.2)) / 0.25);
	if (cik >= 1) return null;
	const [s1, s2] = METIN.kanca;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: 1 - cik, transform: `translateY(${-cik * 60}px)`}}>
			<div style={{position: 'absolute', left: 140, right: 140, top: -40, height: 340, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(3,10,26,0.5) 0%, rgba(3,10,26,0) 100%)'}} />
			<div style={{position: 'relative', fontFamily: anton, fontSize: 104, lineHeight: 1.04, color: '#FFFFFF', textShadow: YAZI_GOLGE, letterSpacing: '0.01em'}}>{s1}</div>
			<div style={{position: 'relative', fontFamily: anton, fontSize: 136, lineHeight: 1.0, color: ALTIN, textShadow: YAZI_GOLGE, transform: `scale(${1 + nabiz(t, 0.2) * 0.03})`}}>{s2}</div>
		</div>
	);
};

// geri sarma sayaci: 1279 -> 1206
const GeriSayac: React.FC<{t: number}> = ({t}) => {
	const op = gorun(t, T.geriSar - 0.08, T.m1206 + 0.04, 0.1, 0.1);
	if (op <= 0) return null;
	const u = Easing.inOut(Easing.cubic)(kenet((t - T.geriSar) / (T.m1206 - 0.06 - T.geriSar)));
	const deger = lerp(1279, 1206, u);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 470, opacity: op}}>
			<YilSayaci deger={deger} basamak={4} boyut={190} hiz={u > 0 && u < 1 ? 300 : 0} stil={{fontFamily: anton, color: ALTIN_ACIK, textShadow: YAZI_GOLGE}} />
		</div>
	);
};

const TarihSeridi: React.FC<{t: number}> = ({t}) => {
	const zaman: Record<string, number> = {
		m1206: T.m1206,
		xixia: T.xixia,
		jin: T.jin,
		karaHitay: T.karaHitay,
		hayir: T.hayir,
		drop: DROP,
		rus: T.rus,
		bagdat: T.bagdat,
		cin: T.cin,
	};
	const liste = METIN.tarihler.map((d) => ({...d, t: zaman[d.id]}));
	const bitis = T.tam - 0.1;
	if (t < T.m1206 || t > bitis + 0.3) return null;
	const genelOp = 1 - kenet((t - bitis) / 0.25);
	let aktif = 0;
	for (let i = 0; i < liste.length; i++) if (t >= liste[i].t) aktif = i;
	// Harezm sahnesinde (1218 -> Otrar) serit yukari kaymasin diye "karaHitay" ile "hayir" arasindaki bosluk yazilarla dolar
	const ogeler = liste.map((d, i) => {
		if (i < aktif - 1 || i > aktif) return null;
		const g = Easing.out(Easing.cubic)(kenet((t - d.t - (i > 0 ? 0.07 : 0)) / 0.16));
		const sonraki = liste[i + 1];
		const c = sonraki ? kenet((t - sonraki.t) / 0.07) : 0;
		const op = g * (1 - c);
		if (op <= 0.01) return null;
		const dy = (1 - g) * 46 - c * 30;
		const vurgu = 1 + nabiz(t, 0.18) * 0.02;
		return (
			<div key={d.id} style={{position: 'absolute', left: 64, top: 1560 + dy, opacity: op}}>
				<div style={{fontFamily: anton, fontSize: 122, lineHeight: 1, color: ALTIN, textShadow: YAZI_GOLGE, transformOrigin: 'left bottom', transform: `scale(${vurgu})`}}>{d.yil}</div>
				<div style={{marginTop: 10, fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: '0.06em', color: '#FFFFFF', textShadow: YAZI_GOLGE}}>{d.anlam}</div>
			</div>
		);
	});
	return (
		<div style={{position: 'absolute', inset: 0, opacity: genelOp}}>
			<div style={{position: 'absolute', left: -120, top: 1480, width: 980, height: 380, background: 'radial-gradient(ellipse 50% 50% at 40% 55%, rgba(3,10,26,0.5) 0%, rgba(3,10,26,0) 100%)'}} />
			{ogeler}
		</div>
	);
};

const DropYazisi: React.FC<{t: number}> = ({t}) => {
	const op = gorun(t, DROP, T.rus + 0.1, 0.05, 0.25);
	if (op <= 0) return null;
	const s = 1 + 0.35 * Math.max(0, 1 - (t - DROP) / 0.18);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: op}}>
			<div style={{position: 'absolute', left: 120, right: 120, top: -30, height: 220, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(3,10,26,0.5) 0%, rgba(3,10,26,0) 100%)'}} />
			<div style={{position: 'relative', fontFamily: anton, fontSize: 140, color: '#FFFFFF', textShadow: `${YAZI_GOLGE}, 0 0 30px rgba(62,143,230,0.8)`, transform: `scale(${s}) rotate(-3deg)`}}>
				{METIN.drop}
			</div>
		</div>
	);
};

const AlanSayaci: React.FC<{t: number}> = ({t}) => {
	const op = gorun(t, T.tam, T.avrupa + 0.2, 0.15, 0.3);
	if (op <= 0) return null;
	const u = Easing.out(Easing.cubic)(kenet((t - T.tam) / 0.6));
	const deger = Math.round(24 * u);
	// rakam, hemen altinda birimi ve anlami (Kural 25)
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', opacity: op}}>
			<div style={{position: 'absolute', left: 90, right: 90, top: -40, height: 470, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(3,10,26,0.5) 0%, rgba(3,10,26,0) 100%)'}} />
			<div style={{position: 'relative', fontFamily: anton, fontSize: 210, lineHeight: 1, color: ALTIN, textShadow: YAZI_GOLGE}}>~{deger}</div>
			<div style={{position: 'relative', marginTop: 6, fontFamily: anton, fontSize: 76, lineHeight: 1, color: '#FFFFFF', textShadow: YAZI_GOLGE}}>{METIN.alan.birim}</div>
			<div style={{position: 'relative', marginTop: 14, fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 38, letterSpacing: '0.05em', color: '#FFFFFF', textShadow: YAZI_GOLGE}}>
				{METIN.alan.anlam}
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- video
export const MogolImparatorluguVideo: React.FC = () => {
	const kare = useCurrentFrame();
	const t = kare / FPS;
	const temel = kameraAt(t);
	// drop sonrasi her vurusta hafif yaklasma
	const darbe = 1 + (t >= DROP ? nabiz(t, 0.2) * 0.018 : basVurgu(t) * 0.006);
	const kamera: Kamera = {...temel, olcek: temel.olcek * darbe};
	const [sx, sy] = sarsinti(t);
	const donustur = ekranDonusumu(kamera, [ODAK[0] + sx, ODAK[1] + sy]);
	const kervan1: Nokta[] = [
		[80.2, 44.0],
		[68.9, 42.85],
	];
	const kervan2: Nokta[] = [
		[47, 47.5],
		[18, 48.5],
	];
	return (
		<AbsoluteFill style={{backgroundColor: '#0A1A2E'}}>
			<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={[ODAK[0] + sx, ODAK[1] + sy]} gorunum={GORUNUM} />
			<Dolgular t={t} kamera={kamera} donustur={donustur} />
			<Oklar t={t} donustur={donustur} />
			<Etiketler t={t} donustur={donustur} />
			<Kervan t={t} bas={T.kervan} sure={T.hayir - T.kervan} yol={kervan1} donustur={donustur} dagil={T.hayir} boy={74} opaklik={t < DROP ? 1 : 0} />
			<Kervan t={t} bas={T.ticaret} sure={SURE - T.ticaret} yol={kervan2} donustur={donustur} boy={62} />
			<Atlilar t={t} />
			<Toplar t={t} donustur={donustur} />
			<Kanca t={t} />
			<GeriSayac t={t} />
			<TarihSeridi t={t} />
			<DropYazisi t={t} />
			<AlanSayaci t={t} />
			{t >= DROP && t < DROP + 0.12 ? <AbsoluteFill style={{backgroundColor: '#FFFFFF', opacity: 0.5 * (1 - (t - DROP) / 0.12)}} /> : null}
			<Filigran />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapak (Kural 17: ilk tasarlanan oge)
export const MogolImparatorluguKapak: React.FC = () => {
	const kamera: Kamera = (() => {
		const [x, y] = lonLatDunya(76, 40.2);
		return {x, y, olcek: 27};
	})();
	const donustur = ekranDonusumu(kamera, ODAK);
	const [ox, oy] = donustur(...D(YER.otrar));
	return (
		<AbsoluteFill style={{backgroundColor: '#0A1A2E'}}>
			<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={{...GORUNUM, doygunluk: 0.9, parlaklik: 1.22}} />
			<Dolgular t={4} kamera={kamera} donustur={donustur} kapak="k3" />
			{/* ana ogenin arkasindaki isik */}
			<AbsoluteFill style={{background: 'radial-gradient(circle 560px at 690px 1270px, rgba(255,230,150,0.55) 0%, rgba(120,190,255,0.22) 45%, rgba(0,0,0,0) 72%)'}} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<circle cx={ox} cy={oy} r={12} fill={ALTIN} stroke="#2A1600" strokeWidth={3} />
			</svg>
			<Kervan t={1} bas={0} sure={1} yol={[[74, 43.6], [69.2, 42.9]]} donustur={donustur} boy={44} />
			<Etiket x={ox} y={oy - 42} metin={METIN.devletler.otrar} opaklik={1} boyut={34} renk={ALTIN_ACIK} />
			<UlkeTopu x={250} y={1250} cap={250} zemin={HAREZM_ZEMIN} ifade="kapali" bakis={[0.5, -0.4]} egim={-5} />
			<Balon t={1} x={316} y={995} metin={METIN.balon.hayir} bas={0} bitis={2} yon={1} boyut={92} renk={HAREZM_KIZIL} />
			<UlkeTopu x={720} y={1640} cap={560} zemin={MOGOL_ZEMIN} ifade="kisik" bakis={[-0.65, 0.05]} kontur={{parlama: 50, kalinlik: 7}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}>
				<div style={{position: 'absolute', left: 60, right: 60, top: -30, height: 520, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(3,10,26,0.5) 0%, rgba(3,10,26,0) 100%)'}} />
				<div style={{position: 'relative', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 44, letterSpacing: '0.12em', color: ALTIN_ACIK, textShadow: YAZI_GOLGE}}>{METIN.kapak.ust}</div>
				<div style={{position: 'relative', marginTop: 8, fontFamily: anton, fontSize: 182, lineHeight: 0.98, color: '#FFFFFF', textShadow: YAZI_GOLGE}}>{METIN.kapak.satir[0]}</div>
				<div style={{position: 'relative', fontFamily: anton, fontSize: 210, lineHeight: 0.98, color: ALTIN, textShadow: YAZI_GOLGE}}>{METIN.kapak.satir[1]}</div>
			</div>
		</AbsoluteFill>
	);
};

// Kural 12 secenekleri (tek karede): ust satir Mogol topunda amblemin yeri (A desen, secilen; B alinda tek amblem; C yanakta tek
// amblem), alt satir Harezm topunun rengi (A koyu kizil, secilen; B firuze; C yesil).
const SecenekEtiketi: React.FC<{x: number; y: number; metin: string}> = ({x, y, metin}) => (
	<div style={{position: 'absolute', left: x - 170, width: 340, top: y, textAlign: 'center', fontFamily: anton, fontSize: 46, color: '#FFFFFF'}}>{metin}</div>
);
export const MogolImparatorluguSecenekler: React.FC = () => {
	const cap = 270;
	const tekAmblem = (boyut: number, sol: number, ust: number) => (
		<div style={{position: 'absolute', left: sol * cap, top: ust * cap, width: boyut * cap, height: boyut * cap}}>
			<MogolAmblemi boyut={boyut * cap} kimlik={`sec-${sol}-${ust}`} />
		</div>
	);
	const mogol: [string, TopZemini, React.ReactNode][] = [
		['A (SEÇİLEN)', MOGOL_ZEMIN, null],
		['B', {tur: 'duz', renk: MOGOL_MAVI}, tekAmblem(0.34, 0.33, -0.02)],
		['C', {tur: 'duz', renk: MOGOL_MAVI}, tekAmblem(0.36, 0.5, 0.5)],
	];
	const harezm: [string, string][] = [
		['A (SEÇİLEN)', 'HarezmDeseniTop'],
		['B', 'HarezmDeseniFiruzeTop'],
		['C', 'HarezmDeseniYesilTop'],
	];
	const renkler: Record<string, string> = {HarezmDeseniTop: HAREZM_KIZIL, HarezmDeseniFiruzeTop: '#178F86', HarezmDeseniYesilTop: '#2F6B3A'};
	return (
		<AbsoluteFill style={{backgroundColor: '#1D3A5C'}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: anton, fontSize: 64, color: '#FFFFFF'}}>MONGOL BALL: EMBLEM</div>
			{mogol.map(([ad, zemin, icerik], i) => (
				<React.Fragment key={ad}>
					<UlkeTopu x={190 + i * 350} y={720} cap={cap} zemin={zemin} bakis={[0.2, -0.1]} icerik={icerik} />
					<SecenekEtiketi x={190 + i * 350} y={760} metin={ad} />
				</React.Fragment>
			))}
			<div style={{position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', fontFamily: anton, fontSize: 64, color: '#FFFFFF'}}>KHWAREZM BALL: COLOUR</div>
			{harezm.map(([ad, dosya], i) => (
				<React.Fragment key={ad}>
					<UlkeTopu
						x={190 + i * 350}
						y={1490}
						cap={cap}
						zemin={i === 0 ? HAREZM_ZEMIN : {...(HAREZM_ZEMIN as Extract<TopZemini, {tur: 'resim'}>), dosya: `Videolar/MogolImparatorlugu/${dosya}.png`, renk: renkler[dosya]}}
						bakis={[0.2, -0.1]}
					/>
					<SecenekEtiketi x={190 + i * 350} y={1530} metin={ad} />
				</React.Fragment>
			))}
		</AbsoluteFill>
	);
};

export const MogolImparatorluguKompozisyonlari: React.FC = () => (
	<>
		<Composition id="MogolImparatorlugu" component={MogolImparatorluguVideo} durationInFrames={Math.round(SURE * FPS)} fps={FPS} width={W} height={H} />
		<Still id="MogolImparatorluguKapak" component={MogolImparatorluguKapak} width={W} height={H} />
		<Still id="MogolImparatorluguSecenekler" component={MogolImparatorluguSecenekler} width={W} height={H} />
	</>
);

// b() Plan.ts'den: zamanlamanin vurus izgarasina bagli kaldigini belgelemek icin disari aktarilir
export const vurusSaniyesi = b;
