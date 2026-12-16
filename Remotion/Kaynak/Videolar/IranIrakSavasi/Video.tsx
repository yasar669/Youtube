// Iran-Irak Savasi (Shorts, 1080x1920, 60 fps). Countryball kurgusu, anlatimsiz; sarki yuklemede YouTube kutuphanesinden
// eklenir (Yungatita "7 Weeks & 3 Days", 0:00'dan; Kural 7). Videonun kendi sesi yalnizca kanalin bas katmanidir.
// Ana fikir: Irak 1980'de 1975 Cezayir Anlasmasi'ni (Sattularap'ta sinir nehrin ortasi) yirtip savasa girdi; sekiz yil sonra
// sinir ayni yerdeydi; 1990'da Kuveyt'i isgal ettikten sonra ayni siniri bir mektupla kabul etti; 1991'de Amerika geldi.
// Gorsel dil (bu videoya ozgu): sinir hatti bir "cephe ipi" gibi davranir. 1975'te nehrin ortasinda parlar, 1980'de yirtilir,
// sekiz yil boyunca muzigin vuruslariyla bir Iran'a bir Irak'a bukulur, 1988'de ayni yere doner, 1990 mektubuyla yeniden
// parlar. Toplar ilk olcude ulkelerinin ustunde durur, ikinci olcuden itibaren ritimle dalgalanir; ulkeler vurus vurus
// bayraklarla dolar. Renkler: bayrak renkleri, nehir icin camgobegi isik, Irak kirmizisi seritler; turuncu ve krem kagit yok
// (Kural 12). Karanlik katman yok; yazilar yalnizca yerel seritle okunur (Kural 14).
// Olgular: Videolar/Shorts/IranIrakSavasi/Arastirma/Kaynaklar.md. Zamanlama: Plan.ts. Yazilar: Metin.ts.
import React from 'react';
import {AbsoluteFill, Composition, Easing, Still, interpolate, useCurrentFrame} from 'remotion';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, SinirBolgesi} from '../../Ortak/Video/BayrakDolgu';
import {BAYRAKLAR} from '../../Ortak/Video/Bayraklar';
import {GozIfadesi, TopZemini, UlkeTopu} from '../../Ortak/Video/UlkeTopu';
import {Filigran} from '../../Ortak/Video/Filigran';
import SinirVerisi from '../../../Public/Videolar/IranIrakSavasi/Sinirlar.json';
import Hatlar from '../../../Public/Videolar/IranIrakSavasi/Hatlar.json';
import DunyaTamNgZ3 from '../../../Public/Ortak/Uydu/DunyaTamNgZ3.json';
import OrtaDoguNgZ5 from '../../../Public/Ortak/Uydu/OrtaDoguNgZ5.json';
import OrtaDoguNgZ6 from '../../../Public/Ortak/Uydu/OrtaDoguNgZ6.json';
import IrakNgZ7 from '../../../Public/Ortak/Uydu/IrakNgZ7.json';
import IrakNgZ8 from '../../../Public/Ortak/Uydu/IrakNgZ8.json';
import {FPS, H, SURE, T, VURUS, W, o, v} from './Plan';
import {METIN, TopTuru} from './Metin';

// ---------------------------------------------------------------- renkler (Kural 12: turuncu ve krem yok)
const KONTUR = '#0E1622';
const NEHIR = '#3FE0FF';
const NEHIR_ACIK = '#E6FBFF';
const IRAK_KIRMIZI = '#CE1126';
const IRAN_YESIL = '#239F40';
const ABD_LACIVERT = '#0A3161';
const GECE = '#13233D';
const OKYANUS = '#1E5A92';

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
// her vurusta yumusak yukselip sonen nabiz (tek karede sicrama yok)
const nabiz = (t: number, sure = 0.24) => {
	const n = Math.floor((t - v(0)) / VURUS);
	const x = t - v(n);
	if (x < 0) return 0;
	if (x < 0.06) {
		const u = x / 0.06;
		return u * u * (3 - 2 * u);
	}
	const y = (x - 0.06) / sure;
	return y < 1 ? (1 - y) * (1 - y) : 0;
};

// ---------------------------------------------------------------- harita ve kamera
const M = (dosya: string, veri: unknown, ek: Partial<UyduMozaigi> = {}): UyduMozaigi => ({dosya: `Ortak/Uydu/${dosya}.jpg`, ...(veri as UyduMozaigi), ...ek});
const MOZAIKLER: UyduMozaigi[] = [
	M('DunyaTamNgZ3', DunyaTamNgZ3),
	M('OrtaDoguNgZ5', OrtaDoguNgZ5, {kenar: 2}),
	M('OrtaDoguNgZ6', OrtaDoguNgZ6, {kenar: 3}),
	M('IrakNgZ7', IrakNgZ7, {kenar: 3, olcekAraligi: [60, 100]}),
	M('IrakNgZ8', IrakNgZ8, {kenar: 3, olcekAraligi: [140, 220]}),
];
const ODAK: Nokta = [540, 900];
const kam = (lon: number, lat: number, olcek: number): Kamera => {
	const [x, y] = lonLatDunya(lon, lat);
	return {x, y, olcek};
};
const GENIS = kam(50.9, 32.4, 62);
const NEHIR_KAM = kam(48.2, 30.4, 520);
const SAVAS_KAM = kam(47.5, 31.7, 150);
const KUVEYT_KAM = kam(47.75, 29.75, 215);
type KameraKaydi = {t: number; s: number; k: Kamera};
const KAMERA: KameraKaydi[] = [
	{t: 0, s: 0, k: GENIS},
	// giris: harita yavasca yaklasir (durgunluk olmasin), 3. olcude Sattularap'a dalis
	{t: 0, s: T.y1975, k: kam(50.2, 32.0, 78)},
	{t: T.y1975, s: 0.85, k: NEHIR_KAM},
	{t: T.y1975 + 0.85, s: T.savas - T.y1975 - 0.85, k: kam(48.22, 30.38, 580)},
	{t: T.savas, s: 0.8, k: SAVAS_KAM},
	{t: T.savas + 0.8, s: T.y1990 - 0.55 - T.savas - 0.8, k: kam(47.3, 31.6, 165)},
	// 1990: Irak Kuveyt'e atlarken kamera guneye kayar
	{t: T.y1990 - 0.55, s: 0.75, k: KUVEYT_KAM},
	{t: T.y1990 + 0.2, s: T.golge - T.y1990 - 0.2, k: kam(48.1, 30.05, 235)},
	{t: T.golge, s: T.abdIner - T.golge, k: kam(47.7, 29.75, 175)},
	{t: T.abdIner, s: T.iranTepki - T.abdIner, k: kam(47.6, 29.95, 205)},
	// Iran'in sorusu: nehre dogru hafif yaklasma
	{t: T.iranTepki, s: T.kapanis - T.iranTepki, k: kam(47.85, 30.15, 226)},
	// kapanis: genis plana hizli acilis (toplar hedeflerine giderken kadrajdan tasmasin), sonra yavas suzulme
	{t: T.kapanis, s: 0.85, k: kam(49.3, 31.4, 92)},
	{t: T.kapanis + 0.85, s: T.bitis - T.kapanis - 0.85, k: kam(49.1, 31.3, 100)},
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
const IRAK = R('irak');
const IRAN = R('iran');
const KUVEYT = R('kuveyt');

const dolguGorunum = (parlama = 1) => ({
	kenarRenk: '#FFFFFF',
	kenarKalinlik: 2.4,
	kenarOpaklik: 0.95,
	golge: {renk: 'rgba(0,0,0,0.34)', bulaniklik: 12, kayma: 7},
	icGolge: 0.1,
	isikGucu: 0.28,
	kenarParlama: {renk: 'rgba(255,255,255,0.95)', kalinlik: 3, bulaniklik: 10, opaklik: 0.8 * parlama},
});

type DolguKaydi = {bolge: SinirBolgesi; bayrak: keyof typeof BAYRAKLAR; opak: number; acilma?: number; merkez?: LL; beyaz?: number; cerceve?: [number, number, number, number]};
// Yakin planda bayrak ulkenin tamamina gore degil gorunen bolgeye gore yerlesir: Irak'in yildizli beyaz bandi Basra'ya, Iran'in
// kirmizi bandi Abadan'a gelir (siyah bant ekrani karartmasin, Kural 14). Kamera yaklastikca cerceve yumusakca kayar.
const YAKIN: Record<'irak' | 'iran' | 'kuveyt', [number, number, number, number]> = {
	irak: [44.6, 28.9, 48.0, 32.2],
	iran: [47.9, 29.1, 52.6, 33.1],
	kuveyt: [46.5, 28.5, 48.5, 30.1],
};
const dunyaKutu = ([b, g, d, k]: [number, number, number, number]): [number, number, number, number] => {
	const [x0, y1] = lonLatDunya(b, g);
	const [x1, y0] = lonLatDunya(d, k);
	return [x0, y0, x1, y1];
};
const cerceveAl = (bolge: SinirBolgesi, ad: 'irak' | 'iran' | 'kuveyt', olcek: number): [number, number, number, number] => {
	const u = Math.max(0, Math.min(1, (olcek - 85) / (190 - 85)));
	const a = bolge.kutu as [number, number, number, number];
	const c = dunyaKutu(YAKIN[ad]);
	return [karis(a[0], c[0], u), karis(a[1], c[1], u), karis(a[2], c[2], u), karis(a[3], c[3], u)];
};
const irakBayragi = (t: number): 'irak1963' | 'irak1991' => (t < T.y1991 ? 'irak1963' : 'irak1991');

const dolgular = (t: number, olcek: number): DolguKaydi[] => {
	const d: DolguKaydi[] = [];
	const ik = il(t, T.irakDolgu, 0.45);
	const ir = il(t, T.iranDolgu, 0.45);
	const kw = il(t, T.kuveytDolgu, 0.35);
	// Irak: 1991'de tekbirli bayraga gecer (Ocak 1991)
	const g91 = il(t, T.y1991, 0.25);
	d.push({bolge: IRAK, bayrak: 'irak1963', opak: 1 - g91, acilma: ik, merkez: [44.37, 33.31], beyaz: aralik(t, T.irakDolgu, T.irakDolgu + 0.4, 0.05, 0.35)});
	if (g91 > 0) d.push({bolge: IRAK, bayrak: 'irak1991', opak: g91, beyaz: aralik(t, T.y1991, T.y1991 + 0.5, 0.05, 0.45)});
	// Iran: 1975'te Sah donemi Aslan ve Gunes bayragi; 1980'de (29 Temmuz'da kabul) bugunku bayrak
	const g80 = il(t, T.y1980, 0.25);
	d.push({bolge: IRAN, bayrak: 'iranSah', opak: 1 - g80, acilma: ir, merkez: [51.39, 35.69], beyaz: aralik(t, T.iranDolgu, T.iranDolgu + 0.4, 0.05, 0.35)});
	if (g80 > 0) d.push({bolge: IRAN, bayrak: 'iran', opak: g80, beyaz: aralik(t, T.y1980, T.y1980 + 0.5, 0.05, 0.45)});
	// Kuveyt: 1990'da isgalcinin bayragiyla (kuzeyden), kurtulusta vurus vurus kendi bayragina doner
	const isgal = il(t, T.kuveytIsgal + 0.05, 0.45);
	const kurt = il(t, T.kurtulus, 3 * VURUS, Easing.inOut(Easing.quad));
	d.push({bolge: KUVEYT, bayrak: 'kuveyt', opak: 1, acilma: kw, merkez: [47.98, 29.37], beyaz: aralik(t, T.kuveytDolgu, T.kuveytDolgu + 0.35, 0.05, 0.3)});
	if (isgal > 0) d.push({bolge: KUVEYT, bayrak: irakBayragi(t), opak: 1 - kurt, acilma: isgal, merkez: [47.68, 30.08], beyaz: aralik(t, T.kuveytIsgal, T.kuveytIsgal + 0.45, 0.05, 0.4)});
	if (kurt > 0) d.push({bolge: KUVEYT, bayrak: 'kuveyt', opak: 1, acilma: kurt, merkez: [47.98, 29.37], beyaz: aralik(t, T.kurtulus, T.kurtulus + 0.5, 0.05, 0.4)});
	for (const x of d) x.cerceve = cerceveAl(x.bolge, x.bolge.id as 'irak' | 'iran' | 'kuveyt', olcek);
	return d.filter((x) => x.opak > 0.01 && (x.acilma === undefined || x.acilma > 0.001));
};

const GORUNUM = {parlaklik: 1.26, kontrast: 1.05, doygunluk: 1.3, golgeKaldirma: 'rgb(34, 74, 128)'};
const Harita: React.FC<{t: number; kamera: Kamera; dolgu: DolguKaydi[]}> = ({t, kamera, dolgu}) => {
	const donustur = ekranDonusumu(kamera, ODAK);
	return (
		<AbsoluteFill>
			<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={GORUNUM} />
			<AbsoluteFill style={{background: 'rgb(150, 205, 240)', mixBlendMode: 'soft-light', opacity: 0.3}} />
			{dolgu.map((x, i) => (
				<BayrakDolgu
					key={`${x.bolge.id}-${x.bayrak}-${i}`}
					bolge={x.bolge}
					bayrak={BAYRAKLAR[x.bayrak]}
					donustur={donustur}
					olcek={kamera.olcek}
					opaklik={x.opak}
					acilma={x.acilma ?? 1}
					acilmaMerkezi={x.merkez ? lonLatDunya(x.merkez[0], x.merkez[1]) : undefined}
					cerceve={x.cerceve}
					beyazlama={x.beyaz ?? 0}
					gorunum={dolguGorunum(1 + 0.5 * nabiz(t))}
					kumas={{guc: 0.14, faz: t * 6, dalgaBoyu: 9}}
				/>
			))}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- sinir hatti: nehir ve cephe
const SINIR = Hatlar.iranIrak as LL[];
const SATT = Hatlar.sattularap as LL[];
// Sattularap'in Kurna'dan sinira kadar olan kesimi (Irak icinde, yaklasik elle; Dicle-Firat birlesimi -> Basra -> Hurremsehr)
const NEHIR_YOLU: LL[] = [[47.43, 31.0], [47.52, 30.88], [47.63, 30.72], [47.78, 30.56], [47.88, 30.48], ...SATT];
// Savasin yillari (yarim vurusta bir yil); deger cephenin bukulmesi (derece, + Iran'a dogru, - Irak'a dogru). Temsilidir:
// 1980-81 Irak Huzistan'a girer, 1982 Iran geri alir ve Irak'a gecer, 1986 Fav, 1988 Irak Fav'i geri alir, ateskes ayni hat.
const YILLAR = [1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988];
const CEPHE = [0.95, 0.85, -0.35, -0.45, -0.5, -0.4, -0.75, -0.55, 0];
// yil degisimleri (savas basindan vurus): 1980-87 yarim vurusta bir (5. olcu), 1988 ateskes (T.ateskes) 6. olcunun basinda
const YIL_VURUSU = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
const savasYili = (t: number) => {
	const b = (t - T.savas) / VURUS;
	let i = 0;
	for (let k = 0; k < YIL_VURUSU.length; k++) if (b >= YIL_VURUSU[k]) i = k;
	return Math.min(7, i);
};
const cepheBukulmesi = (t: number) => {
	if (t < T.savas) return 0;
	const b = (t - T.savas) / VURUS;
	let i = 0;
	for (let k = 0; k < YIL_VURUSU.length; k++) if (b >= YIL_VURUSU[k]) i = k;
	const u = geri(Math.min(1, (b - YIL_VURUSU[i]) * 2.2));
	const once = i === 0 ? 0 : CEPHE[i - 1];
	return karis(once, CEPHE[i], u) * (1 - il(t, T.ateskes + 0.6, 0.6));
};
const bukulmusSinir = (t: number): LL[] => {
	const A = cepheBukulmesi(t);
	if (Math.abs(A) < 1e-4) return SINIR;
	return SINIR.map(([lon, lat]) => {
		const w = Math.exp(-(((lat - 31.4) / 1.35) ** 2));
		return [lon + A * w, lat] as LL;
	});
};
const yolCiz = (p: LL[], e: (lon: number, lat: number) => Nokta) => p.map(([lon, lat], i) => `${i ? 'L' : 'M'}${e(lon, lat).map((n) => n.toFixed(1)).join(',')}`).join(' ');

const SinirHatti: React.FC<{t: number; e: (lon: number, lat: number) => Nokta; olcek: number}> = ({t, e, olcek}) => {
	const k = Math.max(0.6, Math.min(1.6, olcek / 150));
	// kanca ve dalga: nehir kucuk ama parlak (izleyiciye "bu nehir")
	const kancaIsik = 1 - il(t, T.y1975, 0.3);
	// 1975: nehrin ortasindaki sinir cizilir; 1980'de yirtilir
	const ciz75 = il(t, T.cizgi1975, 0.5, Easing.inOut(Easing.quad));
	const yirt = il(t, T.yirtik, 0.55, Easing.out(Easing.cubic));
	const nehirGorunur = t >= T.cizgi1975 && t < T.savas + 0.4 ? 1 - il(t, T.savas, 0.4) : 0;
	// savas: butun sinir cephe gibi parlar ve bukulur
	const cephe = aralik(t, T.savas - 0.1, T.y1990 - 0.2, 0.3, 0.4);
	// 1990 mektubu: nehir yeniden parlar ("1975 siniri") ve kapanista kalir
	const geriDon = il(t, T.nehirGeri, 0.6, Easing.inOut(Easing.quad));
	const satt = yolCiz(SATT, e);
	const nehirUst = yolCiz(NEHIR_YOLU.slice(0, 6), e);
	const orta = SATT[Math.floor(SATT.length / 2)];
	const [ox, oy] = e(orta[0], orta[1]);
	// yirtilan iki yari nehirden ayrilip kayar
	const ust = SATT.slice(0, Math.floor(SATT.length / 2) + 1);
	const alt = SATT.slice(Math.floor(SATT.length / 2));
	const ayril = yirt * 46 * k;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<defs>
				<filter id="nehir-isik" x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation={6 * k} />
				</filter>
			</defs>
			{kancaIsik > 0.01 ? (
				<g opacity={kancaIsik * (0.8 + 0.2 * nabiz(t))}>
					<path d={satt} stroke={NEHIR} strokeWidth={16} fill="none" strokeLinecap="round" filter="url(#nehir-isik)" />
					<path d={satt} stroke={NEHIR_ACIK} strokeWidth={5} fill="none" strokeLinecap="round" />
				</g>
			) : null}
			{nehirGorunur > 0.01 ? (
				<g opacity={nehirGorunur}>
					{/* nehrin ust kesimi Irak icinde: sinir degil, yalnizca ince nehir cizgisi */}
					<path d={nehirUst} stroke={NEHIR} strokeWidth={6 * k} fill="none" strokeLinecap="round" opacity={0.55 * ciz75} />
					{yirt < 0.01 ? (
						<>
							<path d={satt} stroke={NEHIR} strokeWidth={18 * k} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${ciz75} 1`} filter="url(#nehir-isik)" />
							<path d={satt} stroke={NEHIR_ACIK} strokeWidth={7 * k} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${ciz75} 1`} />
						</>
					) : (
						<>
							{[ust, alt].map((p, i) => (
								<g key={i} transform={`translate(${(i ? 1 : -1) * ayril * 0.7} ${(i ? 1 : -1) * ayril}) rotate(${(i ? 1 : -1) * 9 * yirt} ${ox} ${oy})`} opacity={1 - il(t, T.yirtik + 0.9, 0.8)}>
									<path d={yolCiz(p, e)} stroke={IRAK_KIRMIZI} strokeWidth={18 * k} fill="none" strokeLinecap="round" filter="url(#nehir-isik)" />
									<path d={yolCiz(p, e)} stroke="#FFFFFF" strokeWidth={7 * k} fill="none" strokeLinecap="round" />
								</g>
							))}
							{/* yirtilma kivilcimi */}
							<circle cx={ox} cy={oy} r={(20 + 140 * yirt) * k} fill="none" stroke="#FFFFFF" strokeWidth={6 * (1 - yirt)} opacity={1 - yirt} />
						</>
					)}
				</g>
			) : null}
			{cephe > 0.01 ? (
				<g opacity={cephe}>
					<path d={yolCiz(bukulmusSinir(t), e)} stroke={IRAK_KIRMIZI} strokeWidth={22 * k * (1 + 0.25 * nabiz(t))} fill="none" strokeLinejoin="round" strokeLinecap="round" filter="url(#nehir-isik)" opacity={0.9} />
					<path d={yolCiz(bukulmusSinir(t), e)} stroke="#FFFFFF" strokeWidth={6.5 * k} fill="none" strokeLinejoin="round" strokeLinecap="round" />
				</g>
			) : null}
			{geriDon > 0.01 ? (
				<g opacity={0.85 + 0.15 * nabiz(t)}>
					<path d={satt} stroke={NEHIR} strokeWidth={20 * k * (1 + 0.7 * yay(t, T.iranTepki, 0.8))} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${geriDon} 1`} filter="url(#nehir-isik)" />
					<path d={satt} stroke={NEHIR_ACIK} strokeWidth={7 * k} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${geriDon} 1`} />
				</g>
			) : null}
		</svg>
	);
};

// ---------------------------------------------------------------- toplar
type TopDurumu = {tur: TopTuru; x: number; y: number; cap: number; ifade?: GozIfadesi; bakis?: [number, number]; egim?: number; ezilme?: number; ter?: number; opak?: number};
const zemin = (tur: TopTuru, t: number): TopZemini => {
	switch (tur) {
		case 'irak':
			// uc yildiz gozlerin altinda kalsin (ortadaki yildiz gozlerin arkasinda kalirsa bayrak iki yildizli Suriye bayragina benzer)
			return {tur: 'resim', dosya: `Ortak/Bayrak/${t < T.y1991 ? 'IrakBayragi1963.svg' : 'IrakBayragi1991.svg'}`, oran: 1.5, olcek: 1.08, odak: [0.5, 0.36], renk: IRAK_KIRMIZI};
		case 'iran':
			return {tur: 'resim', dosya: `Ortak/Bayrak/${t < T.y1980 ? 'IranBayragi1964.svg' : 'IranBayragi.svg'}`, oran: 1.75, olcek: 1.08, odak: [0.5, 0.5]};
		case 'kuveyt':
			return {tur: 'resim', dosya: 'Ortak/Bayrak/KuveytBayragi.svg', oran: 2, olcek: 1.12, odak: [0.42, 0.5]};
		default:
			return {tur: 'resim', dosya: 'Ortak/Bayrak/AbdBayragi.svg', oran: 1.9, olcek: 1.06, odak: [0.27, 0.46]};
	}
};
const Top: React.FC<{d: TopDurumu; t: number}> = ({d, t}) => {
	const kirp = ((t * 0.41 + d.x * 0.0013) % 2.9) < 0.11 ? 1 : 0;
	return (
		<UlkeTopu
			x={d.x}
			y={d.y}
			cap={d.cap}
			zemin={zemin(d.tur, t)}
			ifade={d.ifade}
			bakis={d.bakis}
			egim={d.egim}
			ezilme={d.ezilme}
			ter={d.ter}
			opaklik={d.opak ?? 1}
			kirpma={d.ifade === 'normal' || d.ifade === undefined ? kirp : 0}
			kontur={{renk: '#FFFFFF', parlama: Math.max(8, d.cap * 0.08)}}
		/>
	);
};

// Dalga: 2. olcuden itibaren toplar ritimle sallanir (yukari-asagi + egim); ilk olcude yalnizca goz kirpar
const dalga = (t: number, faz: number) => {
	const g = il(t, T.dalga, 0.5);
	const s = Math.sin(((t - T.dalga) / (2 * VURUS)) * Math.PI * 2 + faz);
	return {dy: -g * (Math.abs(s) * 26 + nabiz(t) * 10), egim: g * s * 8};
};

const toplar = (t: number, e: (lon: number, lat: number) => Nokta): TopDurumu[] => {
	const r: TopDurumu[] = [];
	const P = (lon: number, lat: number) => e(lon, lat);
	const dI = dalga(t, 0);
	const dR = dalga(t, Math.PI / 2);
	const dK = dalga(t, Math.PI);
	const zipla = (a: number, s = 0.4, h = 40) => yay(t, a, s) * h;
	// --- Irak
	{
		let [x, y] = P(43.9, 33.1);
		let cap = 280;
		let ifade: GozIfadesi = 'normal';
		let bakis: [number, number] = [0.6, 0];
		let ezilme = 0;
		let ter = 0;
		if (t >= T.y1975) {
			const u = il(t, T.y1975, 0.85);
			const [nx, ny] = P(47.6, 30.58);
			x = karis(x, nx, u);
			y = karis(y, ny, u);
			cap = karis(cap, 240, u);
			bakis = [1, 0.2];
		}
		if (t >= T.yirtik - 0.3 && t < T.savas) {
			ezilme = 0.25 * yay(t, T.yirtik - 0.3, 0.5) - 0.15 * yay(t, T.yirtik - 0.05, 0.3);
			ifade = t > T.yirtik ? 'mutlu' : 'normal';
		}
		if (t >= T.savas) {
			const u = il(t, T.savas, 0.8);
			const A = cepheBukulmesi(t);
			const [nx, ny] = P(45.7 + A * 0.75, 31.9);
			x = karis(x, nx, u);
			y = karis(y, ny, u);
			cap = karis(240, 210, u);
			ifade = t > T.savas + 2 * VURUS ? 'kisik' : 'iri';
			ter = il(t, T.savas + 3 * VURUS, 2 * VURUS);
			ezilme = 0.18 * nabiz(t);
		}
		if (t >= T.y1990 - 0.55) {
			// Kuveyt'e atlayis
			const u = il(t, T.y1990 - 0.55, 0.55, Easing.inOut(Easing.quad));
			const [ax, ay] = P(45.7, 31.9);
			const [bx, by] = P(47.55, 29.45);
			x = karis(ax, bx, u);
			y = karis(ay, by, u) - Math.sin(u * Math.PI) * 260;
			cap = 210;
			ifade = t >= T.y1990 ? 'mutlu' : 'iri';
			ter = 0;
			ezilme = 0.45 * yay(t, T.y1990, 0.35);
			bakis = [0.6, 0.3];
		}
		if (t >= T.mektup) {
			bakis = [1, -0.2];
			ifade = 'normal';
		}
		if (t >= T.golge) {
			ifade = 'iri';
			bakis = [0, -1];
			ter = il(t, T.golge, 1.2);
		}
		if (t >= T.abdIner) {
			// Amerika iner: Irak geri, kuzeye itilir (vurus vurus)
			const u = il(t, T.kurtulus, 3 * VURUS, Easing.out(Easing.cubic));
			const [ax, ay] = P(47.55, 29.45);
			const [bx, by] = P(46.9, 30.85);
			x = karis(ax, bx, u);
			y = karis(ay, by, u) - zipla(T.abdIner, 0.35, 70);
			ezilme = 0.3 * yay(t, T.abdIner + 0.3, 0.3);
			bakis = [0.4, 0.5];
		}
		if (t >= T.iranTepki) {
			// Iran'in sorusuna terleyerek bakar
			ifade = 'iri';
			bakis = [1, -0.1];
			ter = 1;
		}
		if (t >= T.kapanis) {
			ifade = 'kisik';
			bakis = [1, 0];
		}
		r.push({tur: 'irak', x, y: y + dI.dy, cap, ifade, bakis, egim: dI.egim, ezilme, ter});
	}
	// --- Iran
	{
		let [x, y] = P(54.2, 32.7);
		let cap = 300;
		let ifade: GozIfadesi = 'normal';
		let bakis: [number, number] = [-0.6, 0];
		let ter = 0;
		let ezilme = 0;
		if (t >= T.y1975) {
			const u = il(t, T.y1975, 0.85);
			const [nx, ny] = P(48.78, 30.58);
			x = karis(x, nx, u);
			y = karis(y, ny, u);
			cap = karis(cap, 240, u);
			bakis = [-1, 0.2];
		}
		if (t >= T.yirtik) ifade = 'iri';
		if (t >= T.savas) {
			const u = il(t, T.savas, 0.8);
			const A = cepheBukulmesi(t);
			const [nx, ny] = P(49.3 + A * 0.75, 31.8);
			x = karis(x, nx, u);
			y = karis(y, ny, u);
			cap = karis(240, 210, u);
			ifade = t > T.savas + 2 * VURUS ? 'kisik' : 'iri';
			ter = il(t, T.savas + 3 * VURUS, 2 * VURUS);
			ezilme = 0.18 * nabiz(t);
		}
		if (t >= T.y1990 - 0.55) {
			const u = il(t, T.y1990 - 0.55, 0.75);
			const [nx, ny] = P(49.25, 30.7);
			x = karis(P(49.3, 31.8)[0], nx, u);
			y = karis(P(49.3, 31.8)[1], ny, u);
			cap = 190;
			ifade = 'kisik';
			bakis = [-1, 0.2];
		}
		if (t >= T.mektup + 2 * VURUS) {
			ifade = 'iri';
			bakis = [-0.6, -0.4];
		}
		if (t >= T.iranTepki) ifade = 'kisik';
		if (t >= T.golge) bakis = [-0.6, 0.4];
		if (t >= T.kapanis) {
			ifade = 'mutlu';
			bakis = [-0.5, 0];
		}
		r.push({tur: 'iran', x, y: y + dR.dy, cap, ifade, bakis, egim: dR.egim, ter, ezilme});
	}
	// --- Kuveyt: ilk sahnede kendi topraginda; 1990'da kacar (Suudi Arabistan'a), 1991'de doner
	{
		let [x, y] = P(47.6, 29.4);
		let cap = 150;
		let ifade: GozIfadesi = 'normal';
		let bakis: [number, number] = [-0.2, -0.3];
		let opak = 1 - il(t, T.y1975, 0.3);
		let ezilme = 0;
		if (t >= T.y1990 - 0.4) {
			const u = il(t, T.y1990, 0.5, Easing.out(Easing.cubic));
			const [ax, ay] = P(47.85, 29.3);
			const [bx, by] = P(48.0, 27.15);
			x = karis(ax, bx, u);
			y = karis(ay, by, u) - zipla(T.y1990, 0.45, 90);
			cap = 150;
			ifade = 'iri';
			bakis = [0.8, -0.6];
			opak = il(t, T.y1990 - 0.4, 0.25);
			ezilme = -0.2 * yay(t, T.y1990, 0.4);
		}
		if (t >= T.kurtulus) {
			const u = il(t, T.kurtulus + 2 * VURUS, 2 * VURUS, geri);
			const [ax, ay] = P(48.0, 27.15);
			const [bx, by] = P(47.95, 29.35);
			x = karis(ax, bx, u);
			y = karis(ay, by, u) - zipla(T.kurtulus + 2 * VURUS, 0.5, 80);
			cap = 160;
			ifade = 'mutlu';
			bakis = [0.3, -0.2];
		}
		if (opak > 0.01) r.push({tur: 'kuveyt', x, y: y + dK.dy * 0.7, cap, ifade, bakis, egim: dK.egim, opak, ezilme});
	}
	// --- Amerika: golgeden iner (9. olcu, sarkinin bas girisi), Suudi Arabistan'a (koalisyon batidan, Hafr el-Batin yonunden)
	if (t >= T.golge + 2 * VURUS) {
		const u = il(t, T.abdIner - 0.42, 0.42, Easing.in(Easing.quad));
		const [bx, by] = P(46.55, 28.05);
		const y = karis(by - 1400, by, u);
		const ezilme = 0.32 * yay(t, T.abdIner, 0.3);
		const ileri = il(t, T.kurtulus, 3 * VURUS, Easing.out(Easing.cubic));
		const [cx, cy] = P(45.45, 28.55);
		let ifade: GozIfadesi = 'kisik';
		if (t >= T.kurtulus + 4 * VURUS) ifade = 'normal';
		const dA = dalga(t, Math.PI * 0.3);
		if (t >= T.abdIner - 0.42) r.push({tur: 'abd', x: karis(bx, cx, ileri), y: karis(y, cy, ileri) + (t > T.abdIner + 0.3 ? dA.dy : 0), cap: 260 * (1 - 0.2 * il(t, T.kapanis, 0.5)), ifade, bakis: [0.5, -0.3], egim: t > T.abdIner + 0.3 ? dA.egim : 0, ezilme});
	}
	// kapanis: genis planda her top kendi ulkesinde/yerinde (ust uste binmez)
	if (t >= T.kapanis) {
		const u = il(t, T.kapanis, 0.85);
		const HEDEF: Record<TopTuru, [number, number, number]> = {irak: [44.6, 32.6, 230], iran: [52.2, 32.4, 250], kuveyt: [47.7, 29.25, 140], abd: [50.2, 27.4, 190]};
		for (const d of r) {
			const [lon, lat, cap] = HEDEF[d.tur];
			const [hx, hy] = P(lon, lat);
			d.x = karis(d.x, hx, u);
			d.y = karis(d.y, hy, u);
			d.cap = karis(d.cap, cap, u);
		}
	}
	return r;
};

// ---------------------------------------------------------------- golge ve inis halkasi (Amerika)
const AbdGolgesi: React.FC<{t: number; e: (lon: number, lat: number) => Nokta}> = ({t, e}) => {
	if (t < T.golge || t > T.abdIner + 1.2) return null;
	const [x, y] = e(46.55, 28.05);
	const b = il(t, T.golge, T.abdIner - T.golge, Easing.in(Easing.quad));
	const halka = il(t, T.abdIner, 0.9, Easing.out(Easing.cubic));
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			{t < T.abdIner + 0.1 ? <ellipse cx={x} cy={y + 120} rx={40 + 170 * b} ry={(40 + 170 * b) * 0.32} fill="rgba(8,16,32,0.42)" /> : null}
			{t >= T.abdIner ? <ellipse cx={x} cy={y + 110} rx={120 + 520 * halka} ry={(120 + 520 * halka) * 0.36} fill="none" stroke="#FFFFFF" strokeWidth={14 * (1 - halka)} opacity={1 - halka} /> : null}
		</svg>
	);
};

// ---------------------------------------------------------------- mektup (Agustos 1990)
const Mektup: React.FC<{t: number; toplar: TopDurumu[]}> = ({t, toplar: tl}) => {
	if (t < T.mektup || t > T.nehirGeri + 0.5) return null;
	const irak = tl.find((d) => d.tur === 'irak');
	const iran = tl.find((d) => d.tur === 'iran');
	if (!irak || !iran) return null;
	const u = il(t, T.mektup + 0.1, 2 * VURUS - 0.1, Easing.inOut(Easing.quad));
	const x = karis(irak.x + 60, iran.x - 60, u);
	const y = karis(irak.y - 120, iran.y - 120, u) - Math.sin(u * Math.PI) * 220;
	const c = 1 - il(t, T.nehirGeri, 0.3);
	const s = 1 + 0.08 * Math.sin(t * 18);
	return (
		<div style={{position: 'absolute', left: x - 75, top: y - 50, width: 150, height: 100, opacity: c, transform: `rotate(${-12 + 24 * u}deg) scale(${s})`}}>
			<svg width={150} height={100} style={{overflow: 'visible'}}>
				<rect x={3} y={3} width={144} height={94} rx={6} fill="#FFFFFF" stroke={KONTUR} strokeWidth={6} />
				<path d="M6,8 L75,58 L144,8" fill="none" stroke={KONTUR} strokeWidth={6} strokeLinejoin="round" />
				<circle cx={75} cy={58} r={13} fill={IRAK_KIRMIZI} stroke={KONTUR} strokeWidth={4} />
			</svg>
		</div>
	);
};

// ---------------------------------------------------------------- balonlar
type BalonKaydi = {kim: TopTuru; metin: string; bas: number; bit: number; boyut?: number; yon?: 1 | -1};
const BALONLAR: BalonKaydi[] = [
	{kim: 'irak', metin: METIN.balonlar.irak1975, bas: T.anlasma, bit: T.y1980 - 0.05, boyut: 50, yon: 1},
	{kim: 'iran', metin: METIN.balonlar.iran1975, bas: T.anlasma + 0.12, bit: T.y1980 - 0.05, boyut: 50, yon: -1},
	{kim: 'irak', metin: METIN.balonlar.irak1980, bas: T.yirtik + 0.15, bit: T.savas - 0.1, boyut: 52, yon: 1},
	{kim: 'irak', metin: METIN.balonlar.irakMektup, bas: T.mektup, bit: T.abdIner - 0.45, boyut: 46, yon: 1},
	{kim: 'kuveyt', metin: METIN.balonlar.kuveyt1991, bas: T.kurtulus + 3 * VURUS, bit: T.iranTepki - 0.05, boyut: 46, yon: 1},
	{kim: 'iran', metin: METIN.balonlar.iranTepki, bas: T.iranTepki, bit: T.kapanis - 0.05, boyut: 46, yon: -1},
];
const Balon: React.FC<{x: number; y: number; metin: string; ilerleme: number; boyut: number; yon: 1 | -1}> = ({x, y, metin, ilerleme, boyut, yon}) => {
	if (ilerleme <= 0.01) return null;
	const s = 0.45 + 0.55 * ilerleme;
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(${yon === 1 ? '-14%' : '-86%'}, -100%) scale(${s})`, transformOrigin: `${yon === 1 ? '14%' : '86%'} 100%`, opacity: Math.min(1, ilerleme * 1.5)}}>
			<div style={{position: 'relative', padding: `${boyut * 0.26}px ${boyut * 0.46}px`, background: '#FFFFFF', border: `5px solid ${KONTUR}`, borderRadius: 10, boxShadow: `6px 7px 0 ${KONTUR}`, fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: boyut, lineHeight: 1.08, color: KONTUR, whiteSpace: 'pre', textAlign: 'center'}}>
				{metin}
				<svg width={46} height={36} style={{position: 'absolute', left: yon === 1 ? '10%' : undefined, right: yon === -1 ? '10%' : undefined, bottom: -31, overflow: 'visible'}}>
					<path d={yon === 1 ? 'M4,0 L38,0 L6,30 Z' : 'M42,0 L8,0 L40,30 Z'} fill="#FFFFFF" stroke={KONTUR} strokeWidth={5} strokeLinejoin="round" />
					<rect x={0} y={-7} width={46} height={9} fill="#FFFFFF" />
				</svg>
			</div>
		</div>
	);
};
const Balonlar: React.FC<{t: number; toplar: TopDurumu[]}> = ({t, toplar: tl}) => (
	<>
		{BALONLAR.map((b, i) => {
			if (t < b.bas - 0.05 || t > b.bit + 0.2) return null;
			const top = tl.find((d) => d.tur === b.kim);
			if (!top) return null;
			const ilerleme = il(t, b.bas, 0.22, geri) * (1 - il(t, b.bit, 0.18));
			return <Balon key={i} x={top.x} y={top.y - top.cap * 0.62} metin={b.metin} ilerleme={ilerleme} boyut={b.boyut ?? 48} yon={b.yon ?? 1} />;
		})}
	</>
);

// ---------------------------------------------------------------- yil kartlari (ust): buyuk rakam, altinda ulke renginde serit
type KartKaydi = {anahtar: string; bas: number; bit: number; renk: string};
const KARTLAR: KartKaydi[] = [
	{anahtar: 'y1975', bas: T.y1975 + 0.1, bit: T.y1980, renk: GECE},
	{anahtar: 'y1980', bas: T.y1980, bit: T.savas, renk: IRAK_KIRMIZI},
	{anahtar: 'y1988', bas: T.ateskes, bit: T.y1990 - 0.55, renk: GECE},
	{anahtar: 'y1990', bas: T.y1990, bit: T.mektup, renk: IRAK_KIRMIZI},
	{anahtar: 'mektup', bas: T.mektup, bit: T.abdIner - 0.05, renk: '#0E7C86'},
	{anahtar: 'y1991', bas: T.abdIner, bit: T.iranTepki, renk: ABD_LACIVERT},
];
const YilKarti: React.FC<{t: number}> = ({t}) => {
	return (
		<>
			{KARTLAR.map((k) => {
				if (t < k.bas - 0.02 || t > k.bit + 0.2) return null;
				const m = METIN.yillar.find((y) => y.anahtar === k.anahtar);
				if (!m) return null;
				const g = il(t, k.bas, 0.25, geri);
				const c = 1 - il(t, k.bit - 0.1, 0.16);
				const s = (0.82 + 0.18 * g) * (1 + 0.03 * nabiz(t));
				return (
					<div key={k.anahtar} style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', opacity: c * Math.min(1, g * 2), transform: `translateY(${(1 - g) * -36}px) scale(${s})`}}>
						<div style={{display: 'block', margin: '0 auto', width: 'fit-content', padding: '0 26px 6px', background: KONTUR, borderRadius: 12, transform: 'rotate(1deg)', boxShadow: `6px 7px 0 rgba(14,22,34,0.45)`, fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: m.yil.length > 4 ? 92 : 124, lineHeight: 1.05, color: '#FFFFFF', letterSpacing: '0.01em'}}>{m.yil}</div>
						<div style={{display: 'inline-block', marginTop: 12, padding: '8px 22px 10px', background: k.renk, border: `4px solid ${KONTUR}`, borderRadius: 8, transform: 'rotate(-1.5deg)', fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 44, color: '#FFFFFF', boxShadow: `5px 6px 0 ${KONTUR}`}}>{m.alt}</div>
					</div>
				);
			})}
		</>
	);
};

// savas yillari sayaci: yarim vurusta bir yil (1980 -> 1987), 1988 ateskes karti
const YilSayaci: React.FC<{t: number}> = ({t}) => {
	if (t < T.savas - 0.02 || t > T.ateskes + 0.1) return null;
	const y = YILLAR[savasYili(t)];
	const g = il(t, T.savas, 0.25, geri);
	const c = 1 - il(t, T.ateskes - 0.05, 0.12);
	const vur = nabiz(t);
	const m = METIN.yillar.find((x) => x.anahtar === 'savas');
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', opacity: c * Math.min(1, g * 2)}}>
			<div style={{display: 'block', margin: '0 auto', width: 'fit-content', padding: '0 26px 6px', background: KONTUR, borderRadius: 12, transform: `rotate(-1deg) scale(${1 + 0.07 * vur})`, boxShadow: `6px 7px 0 rgba(14,22,34,0.45)`, fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 124, lineHeight: 1.05, color: '#FFFFFF', fontVariantNumeric: 'tabular-nums'}}>{y}</div>
			<div style={{display: 'inline-block', marginTop: 12, padding: '8px 22px 10px', background: IRAK_KIRMIZI, border: `4px solid ${KONTUR}`, borderRadius: 8, transform: 'rotate(1.5deg)', fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 44, color: '#FFFFFF', boxShadow: `5px 6px 0 ${KONTUR}`}}>{m?.alt}</div>
		</div>
	);
};

// ---------------------------------------------------------------- kanca: yazi + nehri gosteren ok
const Kanca: React.FC<{t: number; e: (lon: number, lat: number) => Nokta}> = ({t, e}) => {
	if (t >= T.y1975 + 0.3) return null;
	const c = 1 - il(t, T.y1975 - 0.15, 0.4);
	const [nx, ny] = e(48.3, 30.25);
	const ok = il(t, 0.3, 0.6, Easing.out(Easing.cubic));
	const ux = 700;
	const uy = 470;
	const kx = (ux + nx) / 2 + 160;
	const ky = (uy + ny) / 2;
	return (
		<AbsoluteFill style={{opacity: c}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center'}}>
				{METIN.kanca.map((s, i) => (
					<div key={i} style={{display: 'block', margin: '0 auto 10px', width: 'fit-content', padding: '4px 24px 10px', background: i === 0 ? GECE : IRAK_KIRMIZI, border: `5px solid ${KONTUR}`, borderRadius: 10, transform: `rotate(${i === 0 ? -1.5 : 1.2}deg)`, boxShadow: `6px 7px 0 ${KONTUR}`, fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 76, lineHeight: 1.08, color: '#FFFFFF'}}>
						{s}
					</div>
				))}
			</div>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<path d={`M${ux},${uy} Q${kx},${ky} ${nx + 26},${ny - 30}`} fill="none" stroke={KONTUR} strokeWidth={15} strokeLinecap="round" pathLength={1} strokeDasharray={`${ok} 1`} />
				<path d={`M${ux},${uy} Q${kx},${ky} ${nx + 26},${ny - 30}`} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${ok} 1`} />
				{ok > 0.97 ? <circle cx={nx} cy={ny} r={30 + 10 * nabiz(t)} fill="none" stroke={NEHIR_ACIK} strokeWidth={6} /> : null}
			</svg>
			<div style={{position: 'absolute', left: nx + 40, top: ny + 18, padding: '4px 12px', background: '#FFFFFF', border: `4px solid ${KONTUR}`, borderRadius: 8, fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 30, color: KONTUR, opacity: il(t, 0.7, 0.3)}}>{METIN.nehir}</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapanis
const Kapanis: React.FC<{t: number}> = ({t}) => {
	if (t < T.kapanis - 0.02) return null;
	const g = il(t, T.kapanis, 0.3, geri);
	const g2 = il(t, T.kapanis + 4 * VURUS, 0.3, geri);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center'}}>
			{[g, g2].map((x, i) =>
				x > 0.01 ? (
					<div key={i} style={{display: 'block', margin: '0 auto 12px', width: 'fit-content', padding: '4px 26px 10px', background: i === 0 ? IRAK_KIRMIZI : '#0E7C86', border: `5px solid ${KONTUR}`, borderRadius: 10, transform: `rotate(${i === 0 ? -1.8 : 1.4}deg) scale(${(0.8 + 0.2 * x) * (1 + 0.03 * nabiz(t))})`, opacity: Math.min(1, x * 2), boxShadow: `6px 7px 0 ${KONTUR}`, fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 92, lineHeight: 1.05, color: '#FFFFFF'}}>
						{METIN.kapanis[i]}
					</div>
				) : null,
			)}
		</div>
	);
};

// ---------------------------------------------------------------- flas ve sarsinti
const FLASLAR = [T.irakDolgu, T.iranDolgu, T.kuveytDolgu, T.yirtik, T.y1990, T.abdIner];
const Flas: React.FC<{t: number}> = ({t}) => {
	let f = 0;
	for (const a of FLASLAR) if (t >= a) f = Math.max(f, (1 - Math.min(1, (t - a) / 0.22)) * (a === T.abdIner ? 0.6 : a === T.y1990 ? 0.35 : 0.22));
	return f > 0.005 ? <AbsoluteFill style={{background: '#FFFFFF', opacity: f}} /> : null;
};
const sarsinti = (t: number): Nokta => {
	let s = 0;
	for (const [a, g] of [[T.yirtik, 8], [T.y1990, 10], [T.abdIner, 18]] as [number, number][]) if (t >= a) s += Math.max(0, 1 - (t - a) / 0.4) * g;
	if (s <= 0.01) return [0, 0];
	return [Math.sin(t * 93) * s, Math.cos(t * 71) * s];
};

// ---------------------------------------------------------------- ana kompozisyon
export const IranIrakSavasiVideo: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const kamera = kameraAl(t);
	const d = ekranDonusumu(kamera, ODAK);
	const e = (lon: number, lat: number) => {
		const [x, y] = lonLatDunya(lon, lat);
		return d(x, y);
	};
	const [sx, sy] = sarsinti(t);
	// ilk olcude toplar durur ama harita vuruslarla cok hafif nabiz atar (durgun gorunmesin); dalgada guclenir
	const zum = 1.008 + (0.004 + 0.004 * il(t, T.dalga, 0.5)) * nabiz(t);
	const tl = toplar(t, e);
	const sirali = [...tl].sort((p, q) => p.y - q.y);
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zum})`}}>
				<Harita t={t} kamera={kamera} dolgu={dolgular(t, kamera.olcek)} />
				<SinirHatti t={t} e={e} olcek={kamera.olcek} />
				<AbdGolgesi t={t} e={e} />
				{sirali.map((x, i) => (
					<Top key={`${x.tur}-${i}`} d={x} t={t} />
				))}
				<Mektup t={t} toplar={tl} />
				<Balonlar t={t} toplar={tl} />
			</AbsoluteFill>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>
				<Kanca t={t} e={e} />
				<YilKarti t={t} />
				<YilSayaci t={t} />
				<Kapanis t={t} />
			</AbsoluteFill>
			<Flas t={t} />
			<Filigran />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapak (Kural 17: ilk tasarlanan)
// Sattularap yakin plan: Irak (1963 bayragi) solda, Iran sagda, Kuveyt guneybatida; nehirdeki sinir camgobegi isikla
// kahraman oge. Irak topu terli ve iri gozlu, Iran topu kisik gozlu. Buyuk yazi "THEN GAVE IT BACK" basligi tamamlar
// ("Iraq Fought Eight Years for This River"). Sag alt kose (sure etiketi) bos.
export const IranIrakSavasiKapak: React.FC = () => {
	const kamera = kam(47.95, 30.35, 290);
	const d = ekranDonusumu(kamera, ODAK);
	const e = (lon: number, lat: number) => {
		const [x, y] = lonLatDunya(lon, lat);
		return d(x, y);
	};
	const satt = yolCiz(SATT, e);
	const dolgu: DolguKaydi[] = [
		// kapakta uc yildizin ucu de Irak topragina duser
		{bolge: IRAK, bayrak: 'irak1963', opak: 1, cerceve: dunyaKutu([45.3, 29.2, 47.9, 31.7])},
		{bolge: IRAN, bayrak: 'iran', opak: 1, cerceve: dunyaKutu(YAKIN.iran)},
		{bolge: KUVEYT, bayrak: 'kuveyt', opak: 1, cerceve: dunyaKutu(YAKIN.kuveyt)},
	];
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<Harita t={0} kamera={kamera} dolgu={dolgu} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<filter id="kapak-isik" x="-50%" y="-50%" width="200%" height="200%">
						<feGaussianBlur stdDeviation={14} />
					</filter>
				</defs>
				<path d={satt} stroke={NEHIR} strokeWidth={84} fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#kapak-isik)" opacity={0.95} />
				<path d={satt} stroke={KONTUR} strokeWidth={40} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<path d={satt} stroke={NEHIR} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<path d={satt} stroke={NEHIR_ACIK} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center'}}>
				<div style={{display: 'inline-block', padding: '6px 22px 10px', background: GECE, border: `5px solid ${KONTUR}`, borderRadius: 10, boxShadow: `6px 7px 0 ${KONTUR}`, fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 46, color: '#FFFFFF', letterSpacing: '0.02em'}}>{METIN.kapakUst}</div>
			</div>
			<Top d={{tur: 'irak', ...xy(e(46.55, 31.3)), cap: 320, ifade: 'iri', bakis: [0.9, 0.3], egim: -6, ter: 1}} t={0} />
			<Top d={{tur: 'iran', ...xy(e(49.25, 31.05)), cap: 300, ifade: 'kisik', bakis: [-0.9, 0.3], egim: 5}} t={T.y1980 + 1} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 1290, textAlign: 'center'}}>
				{METIN.kapakBuyuk.map((s, i) => (
					<div key={i} style={{display: 'block', margin: '0 auto 14px', width: 'fit-content', padding: '0 30px 14px', background: i === 0 ? IRAK_KIRMIZI : GECE, border: `6px solid ${KONTUR}`, borderRadius: 12, transform: `rotate(${i === 0 ? -2 : 1.5}deg)`, boxShadow: `8px 9px 0 ${KONTUR}`, fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 132, lineHeight: 1.05, color: '#FFFFFF'}}>
						{s}
					</div>
				))}
			</div>
			<Filigran />
		</AbsoluteFill>
	);
};
const xy = ([x, y]: Nokta) => ({x, y});

export const IranIrakSavasiKompozisyonlari: React.FC = () => (
	<>
		<Composition id="IranIrakSavasi" component={IranIrakSavasiVideo} durationInFrames={Math.round(SURE * FPS)} fps={FPS} width={W} height={H} />
		<Still id="IranIrakSavasiKapak" component={IranIrakSavasiKapak} width={W} height={H} />
	</>
);
