// Kore Savasi videosu: surekli harita katmani (bu videoya ozgu kurgu; ortak altyapi UyduHarita ve HaritaKatmanlari).
// Katmanlar asagidan yukari:
//   1) taban: 1945 kagit haritasi, gunduz uydu (NASA Blue Marble) ve gece isiklari (NASA Black Marble) arasinda gecis
//   2) toprak: cephe hattinin kuzeyi ve guneyi, Kore kara poligonuna kirpilmis yari saydam dolgu
//   3) 38. paralel: grafit kalem cizgisi (cizilir, silinir, kalinlasarak yeniden cizilir)
//   4) cephe hatti, DMZ seridi
//   5) zamanli ogeler: ok, isaret, etiket, birlik isareti, simge, bolge
// Ogelerin zamanlari ve icerigi HaritaPlani.tsx'tedir. Koordinatlar boylam-enlem (WGS84).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CizgiGorunumu, HaritaCizgisi, HaritaIsareti, HaritaOku, OkGorunumu, cizgiYolu} from '../../Ortak/Video/HaritaKatmanlari';
import {Kamera, UyduGorunumu, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {AskeriSimge, AskeriSimgeTuru, BirlikIsareti} from '../../Ortak/Video/AskeriSimgeler';
import {yumusak} from '../../Ortak/Video/Anim';
import KK from '../../../../Videolar/Uzun/KoreSavasi/Veri/KoreKara.json';
import KM from '../../../../Videolar/Uzun/KoreSavasi/Veri/Komsular.json';
import {GrafitCizgi} from './Grafit';
import {GECE_UYDU, R, Y} from './Stil';

export type LonLat = [number, number];
export type Zaman = {bas: number; son?: number; giris?: number; cikis?: number};
export type Oge =
	| (Zaman & {tur: 'bolge'; halkalar: LonLat[][]; dolgu: string; kontur?: string; konturKalinlik?: number; kesikli?: number[]; karaKirp?: boolean})
	| (Zaman & {tur: 'cizgi'; noktalar: LonLat[]; gorunum: CizgiGorunumu; ciz?: number})
	| (Zaman & {tur: 'ok'; noktalar: LonLat[]; gorunum: OkGorunumu; ciz?: number})
	| (Zaman & {tur: 'isaret'; lonlat: LonLat; etiket?: string; altEtiket?: string; renk?: string; yon?: 'sag' | 'sol' | 'ust' | 'alt'; nabiz?: boolean; boyut?: number})
	| (Zaman & {tur: 'etiket'; lonlat: LonLat; metin: string; boyut?: number; renk?: string; hiza?: 'sol' | 'orta' | 'sag'; italik?: boolean; aralik?: number; dx?: number; dy?: number; kagit?: boolean})
	| (Zaman & {tur: 'birlik'; lonlat: LonLat; renk: string; numara?: string; kademe?: string; zirhli?: boolean; dusman?: boolean; genislik?: number; hareket?: {hedef: LonLat; bas: number; sure: number}})
	| (Zaman & {tur: 'simge'; noktalar: LonLat[]; renk: string; sekil: AskeriSimgeTuru; aci?: number | number[]; boyut?: number; hareket?: {hedefler: LonLat[]; bas: number; sure: number}})
	| (Zaman & {tur: 'ozel'; ciz: (t: number, d: (lon: number, lat: number) => [number, number], olcek: number) => React.ReactNode});

export type KameraAnahtari = {t: number; kutu: [number, number, number, number]; gecis?: number};
// Taban agirliklari (0-1): kagit, gunduz uydu, gece isiklari; ustteki alttakinin uzerine biner
export type TabanAnahtari = {t: number; kagit: number; gece: number; gecis?: number};
// Cephe anahtari: o anda cephe hatti (batidan doguya, kiyidan kiyiya veya denizden denize)
export type CepheAnahtari = {t: number; cizgi: LonLat[] | null; gecis?: number};
// 38. paralelin grafit durumu
export type ParalelDurumu = {ciz: number; silinme: number; kalinlik: number; opaklik: number; kalem: boolean};

export type HaritaPlani = {
	mozaikler: UyduMozaigi[];
	geceMozaikleri: UyduMozaigi[];
	kamera: KameraAnahtari[];
	taban: TabanAnahtari[];
	cephe: CepheAnahtari[];
	toprak: (t: number) => {kuzey: number; guney: number}; // dolgu opakligi
	cepheCizgisi: (t: number) => number; // cephe cizgisinin opakligi
	paralel: (t: number) => ParalelDurumu;
	dmz: (t: number) => number; // DMZ seridi opakligi
	mdl: (t: number) => number; // ateskes hatti (grafit) cizim ilerlemesi
	uydu: (t: number) => UyduGorunumu;
	ogeler: Oge[];
};

const k01 = (v: number) => Math.max(0, Math.min(1, v));
const yum = (v: number) => yumusak(k01(v));
export const gorunur = (t: number, z: Zaman) => {
	const g = z.giris ?? 0.6;
	const c = z.cikis ?? 0.6;
	const a = yum((t - z.bas) / g);
	const b = z.son === undefined ? 1 : yum((z.son - t) / c);
	return Math.min(a, b);
};

// ---------- veri ----------
type Halka = LonLat[];
const KARA = KK as unknown as {guneyKore: Halka[][]; kuzeyKore: Halka[][]; mdl: LonLat[]; dmzKuzey: LonLat[]; dmzGuney: LonLat[]; cinSiniri: LonLat[]; rusSiniri: LonLat[]};
export const MDL = KARA.mdl;
export const DMZ_KUZEY = KARA.dmzKuzey;
export const DMZ_GUNEY = KARA.dmzGuney;
export const KORE_HALKALARI: Halka[] = [...KARA.guneyKore, ...KARA.kuzeyKore].map((p) => p[0]);
const KOMSU = KM as unknown as Record<string, Halka[]>;
const KOMSU_HALKALARI: Halka[] = ['CHN', 'RUS', 'JPN', 'MNG'].flatMap((k) => KOMSU[k] ?? []);
// 38. paralel: Ongjin yarimadasinin batisindaki denizden dogu kiyisinin otesine (kara disi kisim kirpilmaz; cizgi denizde de devam eder,
// 1945 haritasindaki gibi). Gosterimde yalnizca kara uzerindeki kisim kalin, denizdeki kisim kesikli cizilir.
export const PARALEL_38: LonLat[] = [[124.45, 38], [129.0, 38]];

// ---------- cizgi orneklemesi ve yorumlama ----------
export const yenidenOrnekle = (p: LonLat[], n = 160): LonLat[] => {
	if (p.length < 2) return p;
	const u: number[] = [0];
	for (let i = 1; i < p.length; i++) u.push(u[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
	const top = u[u.length - 1];
	const s: LonLat[] = [];
	let j = 1;
	for (let k = 0; k < n; k++) {
		const h = (top * k) / (n - 1);
		while (j < p.length - 1 && u[j] < h) j++;
		const a = p[j - 1], b = p[j];
		const r = (h - u[j - 1]) / Math.max(1e-9, u[j] - u[j - 1]);
		s.push([a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]);
	}
	return s;
};
const cizgiYorumla = (a: LonLat[], b: LonLat[], r: number): LonLat[] => a.map((q, i) => [q[0] + (b[i][0] - q[0]) * r, q[1] + (b[i][1] - q[1]) * r]);

const anahtarBul = <A extends {t: number; gecis?: number}>(L: A[], t: number, varsayilan = 2.5): {a: A; b: A; r: number} => {
	let i = L.findIndex((x) => x.t > t);
	if (i === -1) return {a: L[L.length - 1], b: L[L.length - 1], r: 0};
	if (i === 0) return {a: L[0], b: L[0], r: 0};
	const a = L[i - 1];
	const b = L[i];
	const g = b.gecis ?? varsayilan;
	return {a, b, r: yum((t - (b.t - g)) / g)};
};

// Cephe hatti iki tarih arasinda bicim donusturerek (morph) degil, capraz gecisle degisir: iki hattin bicimi cok farkli
// oldugunda (duz hat ile Pusan cevresi gibi) ara karelerde anlamsiz kivrimlar olusuyordu (2026-11-22 revizyonu).
const cepheBul = (plan: HaritaPlani, t: number): {a: LonLat[] | null; b: LonLat[] | null; r: number} => {
	const {a, b, r} = anahtarBul(plan.cephe, t, 3);
	if (r <= 0 || a === b) return {a: a.cizgi, b: null, r: 0};
	if (r >= 1) return {a: b.cizgi, b: null, r: 0};
	return {a: a.cizgi, b: b.cizgi, r};
};
void cizgiYorumla;
// Harita yazilarinin buyutme carpani (2026-11-22: 1080p'de okunurluk)
const YAZI_OLCEK = 1.35;

const kameraBul = (plan: HaritaPlani, t: number, W: number, H: number): Kamera => {
	const kam = (k: KameraAnahtari) => {
		const [b, g, d, n] = k.kutu;
		const [x0, y0] = lonLatDunya(b, n);
		const [x1, y1] = lonLatDunya(d, g);
		return kutuyaSigdir([x0, y0, x1, y1], W, H);
	};
	const {a, b, r} = anahtarBul(plan.kamera, t);
	return a === b ? kam(a) : kameraYorumla(kam(a), kam(b), r);
};

const tabanBul = (plan: HaritaPlani, t: number) => {
	const {a, b, r} = anahtarBul(plan.taban, t, 2);
	return {kagit: a.kagit + (b.kagit - a.kagit) * r, gece: a.gece + (b.gece - a.gece) * r};
};

// ---------- 1945 kagit haritasi ----------
const KagitTaban: React.FC<{d: (lon: number, lat: number) => [number, number]; W: number; H: number}> = ({d, W, H}) => {
	const yolu = (h: Halka) => cizgiYolu(h, d, true);
	const kore = KORE_HALKALARI.map(yolu).join('');
	const komsu = KOMSU_HALKALARI.map(yolu).join('');
	// enlem ve boylam agi: her derece
	const enlemler = [33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43];
	const boylamlar = [122, 123, 124, 125, 126, 127, 128, 129, 130, 131];
	return (
		<AbsoluteFill style={{backgroundColor: R.deniz1945, overflow: 'hidden'}}>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<filter id="kagitLif">
						<feTurbulence type="fractalNoise" baseFrequency="0.8 0.55" numOctaves={3} seed={11} result="g" />
						<feColorMatrix in="g" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.43  0 0 0 0 0.32  0 0 0 0.2 0" />
					</filter>
					<pattern id="denizTarama" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">
						<line x1="0" y1="4.5" x2="9" y2="4.5" stroke="rgba(60,90,100,0.16)" strokeWidth="1" />
					</pattern>
				</defs>
				<rect width={W} height={H} fill="url(#denizTarama)" />
				<path d={komsu} fill="#E9E1CB" stroke={R.kagitMurekkep} strokeWidth={1.1} strokeOpacity={0.75} fillRule="evenodd" />
				<path d={kore} fill={R.kagit} stroke={R.kagitMurekkep} strokeWidth={1.6} fillRule="evenodd" />
				{enlemler.map((e) => {
					const [x0, y] = d(115, e);
					const [x1] = d(140, e);
					return <line key={`e${e}`} x1={x0} y1={y} x2={x1} y2={y} stroke="rgba(40,40,40,0.28)" strokeWidth={0.9} />;
				})}
				{boylamlar.map((b) => {
					const [x, y0] = d(b, 46);
					const [, y1] = d(b, 30);
					return <line key={`b${b}`} x1={x} y1={y0} x2={x} y2={y1} stroke="rgba(40,40,40,0.28)" strokeWidth={0.9} />;
				})}
				<rect width={W} height={H} filter="url(#kagitLif)" style={{mixBlendMode: 'multiply'}} />
			</svg>
			{enlemler.map((e) => {
				const [, y] = d(124, e);
				if (y < 30 || y > H - 30) return null;
				return (
					<div key={`et${e}`} style={{position: 'absolute', left: 26, top: y - 16, fontFamily: Y.baslik, fontSize: 24, color: e === 38 ? R.kagitMurekkep : 'rgba(43,42,39,0.6)', fontWeight: e === 38 ? 700 : 500}}>
						{e}°
					</div>
				);
			})}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 72% 70% at 52% 48%, rgba(0,0,0,0) 55%, rgba(50,36,18,0.42) 100%)'}} />
		</AbsoluteFill>
	);
};

// ---------- harita ----------
export const KoreHaritasi: React.FC<{t: number; plan: HaritaPlani; W?: number; H?: number}> = ({t, plan, W = 1920, H = 1080}) => {
	const k = kameraBul(plan, t, W, H);
	const odak: [number, number] = [W / 2, H / 2];
	const dun = ekranDonusumu(k, odak);
	const d = (lon: number, lat: number) => {
		const [x, y] = lonLatDunya(lon, lat);
		return dun(x, y);
	};
	const donustur = (x: number, y: number) => dun(x, y);
	const ll = (p: LonLat[]) => p.map(([lon, lat]) => lonLatDunya(lon, lat));
	const taban = tabanBul(plan, t);
	const uydu = plan.uydu(t);
	// zum seviyesi: 1080p'de bir derece enlemin piksel karsiligi (cizgi kalinliklarini olceklemek icin)
	const dereceP = Math.abs(d(127, 37)[1] - d(127, 38)[1]);
	const olcekCarpani = Math.max(0.7, Math.min(2.2, dereceP / 95));

	// toprak dolgulari: cephe hattinin kuzeyi ve guneyi, Kore karasina kirpili. Iki hat arasinda capraz gecis maskeyle yapilir:
	// iki tarihte de ayni tarafta kalan bolge sabit durur, el degistiren bolge yavasca solar veya dolar.
	const cepheC = cepheBul(plan, t);
	const cephe = cepheC.a ?? cepheC.b;
	const toprak = plan.toprak(t);
	const karaYolu = KORE_HALKALARI.map((h) => cizgiYolu(ll(h), donustur, true)).join('');
	const taraflar = (c: LonLat[] | null) => {
		if (!c || c.length < 2) return null;
		const bas = c[0];
		const son = c[c.length - 1];
		const kuzey: LonLat[] = [...c, [son[0] + 3, son[1]], [son[0] + 3, 47], [118, 47], [118, bas[1]]];
		const guney: LonLat[] = [...c, [son[0] + 3, son[1]], [son[0] + 3, 31], [118, 31], [118, bas[1]]];
		return {kuzey: cizgiYolu(ll(kuzey), donustur, true), guney: cizgiYolu(ll(guney), donustur, true)};
	};
	const tA = taraflar(cepheC.a);
	const tB = taraflar(cepheC.b);
	const rC = cepheC.r;
	const maske = (id: string, yolA: string | undefined, yolB: string | undefined) => (
		<mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
			{yolA ? <path d={yolA} fill="#fff" fillOpacity={yolB ? 1 - rC : 1} /> : null}
			{yolB ? <path d={yolB} fill="#fff" fillOpacity={rC} /> : null}
			{yolA && yolB ? <path d={yolA} fill="#fff" clipPath={`url(#${id}B)`} /> : null}
		</mask>
	);
	const cepheOpak = plan.cepheCizgisi(t);
	const par = plan.paralel(t);
	const dmzO = plan.dmz(t);
	const mdlCiz = plan.mdl(t);
	const ogeler = plan.ogeler.map((o) => ({o, g: gorunur(t, o)})).filter((x) => x.g > 0.002);
	const ekranCizgi = (p: LonLat[]) => p.map((q) => d(q[0], q[1]));

	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: R.zemin}}>
			{taban.kagit < 0.999 ? <UyduTaban mozaikler={plan.mozaikler} kamera={k} odak={odak} gorunum={uydu} /> : null}
			{taban.gece > 0.001 ? (
				<AbsoluteFill style={{opacity: taban.gece}}>
					<UyduTaban mozaikler={plan.geceMozaikleri} kamera={k} odak={odak} gorunum={GECE_UYDU} />
					{/* gece goruntusunde kara ile deniz ayirt edilmiyor: Kore kiyisi ince acik bir cizgiyle verilir */}
					<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
						<path d={karaYolu} fill="none" stroke="rgba(214, 228, 246, 0.6)" strokeWidth={1.6 * olcekCarpani} strokeLinejoin="round" />
					</svg>
				</AbsoluteFill>
			) : null}
			{taban.kagit > 0.001 ? (
				<AbsoluteFill style={{opacity: taban.kagit}}>
					<KagitTaban d={d} W={W} H={H} />
				</AbsoluteFill>
			) : null}

			{/* toprak dolgulari */}
			{cephe && (toprak.kuzey > 0.001 || toprak.guney > 0.001) ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<defs>
						<clipPath id="koreKara">
							<path d={karaYolu} />
						</clipPath>
						{tB ? (
							<clipPath id="tKuzeyB">
								<path d={tB.kuzey} />
							</clipPath>
						) : null}
						{tB ? (
							<clipPath id="tGuneyB">
								<path d={tB.guney} />
							</clipPath>
						) : null}
						{maske('tKuzey', tA?.kuzey, tB?.kuzey)}
						{maske('tGuney', tA?.guney, tB?.guney)}
					</defs>
					<g clipPath="url(#koreKara)">
						<rect width={W} height={H} fill={R.kuzeyDolgu} fillOpacity={toprak.kuzey} mask="url(#tKuzey)" />
						<rect width={W} height={H} fill={R.guneyDolgu} fillOpacity={toprak.guney} mask="url(#tGuney)" />
					</g>
				</svg>
			) : null}

			{/* DMZ seridi: kuzey ve guney sinirlari arasinda koyu, taranmis serit */}
			{dmzO > 0.001 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: dmzO}}>
					<defs>
						<pattern id="dmzTarama" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
							<line x1="0" y1="0" x2="0" y2="7" stroke="rgba(40,44,52,0.5)" strokeWidth="1.4" />
						</pattern>
					</defs>
					<path d={cizgiYolu(ll([...KARA.dmzKuzey, ...KARA.dmzGuney.slice().reverse()]), donustur, true)} fill="rgba(238,240,244,0.62)" stroke="rgba(40,44,52,0.7)" strokeWidth={1.2 * olcekCarpani} />
					<path d={cizgiYolu(ll([...KARA.dmzKuzey, ...KARA.dmzGuney.slice().reverse()]), donustur, true)} fill="url(#dmzTarama)" />
				</svg>
			) : null}

			{/* 38. paralel: grafit */}
			{par.opaklik > 0.001 && par.ciz > 0.001 ? (
				<GrafitCizgi
					noktalar={ekranCizgi(PARALEL_38)}
					kalinlik={par.kalinlik * olcekCarpani}
					ciz={par.ciz}
					silinme={par.silinme}
					opaklik={par.opaklik}
					kalem={par.kalem}
					renk={taban.kagit > 0.5 ? R.grafitKoyu : R.grafit}
					parilti={taban.kagit > 0.5 ? 0 : 0.6}
					tohum={38}
				/>
			) : null}
			{/* 1953 ateskes hatti: grafit, kalin */}
			{mdlCiz > 0.001 ? <GrafitCizgi noktalar={ekranCizgi(MDL)} kalinlik={5.5 * olcekCarpani} ciz={mdlCiz} kalem={mdlCiz < 1} tohum={53} parilti={0.7} /> : null}

			{/* cephe hatti */}
			{cephe && cepheOpak > 0.001
				? ([cepheC.a, cepheC.b] as (LonLat[] | null)[]).map((c, i) =>
						c ? (
							<HaritaCizgisi
								key={`cephe${i}`}
								cizgiler={[ll(c[0][0] === 127.4 && c[0][1] === 33.85 ? c.slice(2) : c)]}
								donustur={donustur}
								gorunum={{renk: '#FFFFFF', kalinlik: 4 * olcekCarpani, opaklik: cepheOpak * (cepheC.b ? (i === 0 ? 1 - rC : rC) : 1), parilti: {renk: 'rgba(0,0,0,0.7)', bulaniklik: 3, kalinlik: 8 * olcekCarpani}}}
							/>
						) : null,
					)
				: null}

			{ogeler.map(({o, g}, i) => {
				switch (o.tur) {
					case 'bolge': {
						const yol = o.halkalar.map((h) => cizgiYolu(ll(h), donustur, true)).join('');
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
									{o.karaKirp ? (
										<defs>
											<clipPath id={`bk${i}`}>
												<path d={karaYolu} />
											</clipPath>
										</defs>
									) : null}
									<path d={yol} clipPath={o.karaKirp ? `url(#bk${i})` : undefined} fill={o.dolgu} fillRule="evenodd" stroke={o.kontur ?? 'none'} strokeWidth={o.konturKalinlik ?? 2} strokeDasharray={o.kesikli?.join(' ')} strokeLinejoin="round" />
								</svg>
							</AbsoluteFill>
						);
					}
					case 'cizgi': {
						const ciz = o.ciz === undefined ? 1 : yum((t - o.bas) / o.ciz);
						return <HaritaCizgisi key={i} cizgiler={[ll(o.noktalar)]} donustur={donustur} gorunum={{...o.gorunum, opaklik: (o.gorunum.opaklik ?? 1) * g}} ilerleme={ciz} />;
					}
					case 'ok': {
						const ciz = o.ciz === undefined ? 1 : yum((t - o.bas) / o.ciz);
						return <HaritaOku key={i} noktalar={ll(o.noktalar)} donustur={donustur} gorunum={{...o.gorunum, kalinlik: o.gorunum.kalinlik * olcekCarpani, opaklik: (o.gorunum.opaklik ?? 1) * g}} ilerleme={ciz} />;
					}
					case 'isaret': {
						const [x, y] = d(o.lonlat[0], o.lonlat[1]);
						const nabiz = o.nabiz ? ((t - o.bas) % 1.6) / 1.6 : 0;
						return <HaritaIsareti key={i} x={x} y={y} etiket={o.etiket} altEtiket={o.altEtiket} gorunurluk={g} nabiz={nabiz} renk={o.renk ?? R.altin} yaziRengi={R.yazi} yaziTipi={Y.baslik} etiketTipi={Y.etiket} boyut={(o.boyut ?? 30) * YAZI_OLCEK} etiketYonu={o.yon} />;
					}
					case 'etiket': {
						const [x, y] = d(o.lonlat[0], o.lonlat[1]);
						const hiza = o.hiza ?? 'orta';
						const tx = hiza === 'orta' ? '-50%' : hiza === 'sag' ? '-100%' : '0';
						return (
							<div
								key={i}
								style={{
									position: 'absolute',
									left: x + (o.dx ?? 0),
									top: y + (o.dy ?? 0),
									transform: `translate(${tx}, -50%)`,
									whiteSpace: 'nowrap',
									opacity: g,
									fontFamily: o.italik ? Y.baslikItalik : Y.etiket,
									fontSize: (o.boyut ?? 26) * YAZI_OLCEK,
									letterSpacing: (o.aralik ?? 4) * 0.6,
									color: o.renk ?? (o.kagit ? R.kagitMurekkep : R.yazi),
									textShadow: o.kagit ? 'none' : R.golge,
									fontWeight: 700,
								}}
							>
								{o.metin}
							</div>
						);
					}
					case 'birlik': {
						let p = o.lonlat;
						if (o.hareket) {
							const r = yum((t - o.hareket.bas) / o.hareket.sure);
							p = [p[0] + (o.hareket.hedef[0] - p[0]) * r, p[1] + (o.hareket.hedef[1] - p[1]) * r];
						}
						const [x, y] = d(p[0], p[1]);
						return (
							<svg key={i} width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
								<BirlikIsareti x={x} y={y} genislik={(o.genislik ?? 58) * Math.min(1.3, olcekCarpani)} renk={o.renk} kademe={o.kademe ?? 'XX'} numara={o.numara} zirhli={o.zirhli} dusman={o.dusman} opaklik={g} yaziTipi={Y.etiket} />
							</svg>
						);
					}
					case 'simge': {
						const r = o.hareket ? yum((t - o.hareket.bas) / o.hareket.sure) : 0;
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
									{o.noktalar.map((q, j) => {
										const h = o.hareket?.hedefler[j];
										const pp: LonLat = h ? [q[0] + (h[0] - q[0]) * r, q[1] + (h[1] - q[1]) * r] : q;
										const [x, y] = d(pp[0], pp[1]);
										const aci = Array.isArray(o.aci) ? o.aci[j % o.aci.length] : o.aci ?? 0;
										return <AskeriSimge key={j} tur={o.sekil} x={x} y={y} boy={(o.boyut ?? 26) * Math.min(1.4, olcekCarpani)} aci={aci} renk={o.renk} />;
									})}
								</svg>
							</AbsoluteFill>
						);
					}
					case 'ozel':
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								{o.ciz(t, d, olcekCarpani)}
							</AbsoluteFill>
						);
					default:
						return null;
				}
			})}
		</AbsoluteFill>
	);
};
