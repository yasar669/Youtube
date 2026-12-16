// Fransa tarihi YouTube Shorts (1080x1920, 60 fps): "Altigen nasil cizildi" - 843'ten bugune, bugunku sinirin parca parca
// dolmasi. Muzik: h6itam "FUNK SIGILO" (orijinal surum), 0:00'dan; izgara 125 BPM (vurus 0.48 sn, 0. vurus 7.186 sn).
// Video sessiz uretilir; muzik Shorts ses kutuphanesinden yukleme sirasinda eklenir (Kural 7).
// Ortak altyapi (Kural 9): UyduHarita, BayrakDolgu, Bayraklar, YilSayaci, MuzikIzgarasi, Kimlik, FilmGreni.
// Bu videoya ozgu kurgu: hedef altigen hep ekranda; katilan parca vurusla disaridan ucup yerine oturur, kaybedilen parca kopup
// gider; dolgu donemin armasi/bayragidir; her kartta katilis yolu, bugunku Fransa'ya oran ve kisa bilgi satiri.
import React from 'react';
import {AbsoluteFill, Composition, Easing, interpolate, useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, SinirBolgesi, SinirKarti, bolgeYolu} from '../../Ortak/Video/BayrakDolgu';
import {BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {YilSayaci} from '../../Ortak/Video/YilSayaci';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {MuzikVerisi, muzikIzgarasi} from '../../Ortak/Video/MuzikIzgarasi';
import {ALTIGEN, Adim, BITIS_VURUSU, KARTLAR, YOLLAR} from './Kartlar';
import SinirVerisi from '../../../Public/Videolar/FransaTarihi/Sinirlar.json';
import MuzikJson from '../../../Public/Videolar/FransaTarihi/Muzik.json';
import AvrupaAfrikaZ5 from '../../../Public/Ortak/Uydu/AvrupaAfrikaZ5.json';
import AvrupaZ7 from '../../../Public/Ortak/Uydu/AvrupaZ7.json';
import FransaZ8 from '../../../Public/Ortak/Uydu/FransaZ8.json';

export const FPS = 60;
const W = 1080;
const H = 1920;

// Muzik izgarasi (Videolar/Shorts/FransaTarihi/Arastirma/MuzikAnalizi.md)
const VURUS = 0.48;
const FAZ = 7.186;
const vurusSn = (n: number) => FAZ + n * VURUS;
const kareNo = (sn: number) => Math.round(sn * FPS);
const UCUS = 10; // katilan parcanin ucus suresi (kare); parca vurusta yere oturur
const IZGARA = muzikIzgarasi(MuzikJson as unknown as MuzikVerisi);

type ZamanliAdim = Adim & {kart: number; sira: number; L: number};
const ADIMLAR: ZamanliAdim[] = KARTLAR.flatMap((k, i) => k.adimlar.map((a, j) => ({...a, kart: i, sira: j, L: kareNo(vurusSn(a.vurus))})));
const KART_BAS = KARTLAR.map((k) => kareNo(vurusSn(k.adimlar[0].vurus)) - UCUS);
const BITIS = kareNo(vurusSn(BITIS_VURUSU));
const KARARMA = 44;
export const TOPLAM_KARE = BITIS + KARARMA + 12;

type VeriKarti = SinirKarti & {alanlar?: Record<string, number>};
type VeriBolgesi = SinirBolgesi & {alanKm2?: number};
const VERI = (SinirVerisi as unknown as {kartlar: VeriKarti[]}).kartlar;
const veriKarti = (id: string) => {
	const k = VERI.find((x) => x.id === id);
	if (!k) throw new Error(`Sinir karti yok: ${id}`);
	return k;
};
const bolgeBul = (k: VeriKarti, id: string) => k.bolgeler.find((b) => b.id === id) as VeriBolgesi | undefined;
const ZEMIN = veriKarti('ZEMIN');
const HEDEF = bolgeBul(ZEMIN, 'hedef') as VeriBolgesi;
const HEDEF_ALAN = HEDEF.alanKm2 ?? 1;
const RAKIPLER = ['ingiltere', 'burgonya', 'habsburg', 'almanya', 'isgal'];

const oran = (id: string) => {
	const k = veriKarti(id);
	return (100 * (k.alanlar?.icHedef ?? 0)) / HEDEF_ALAN;
};

// En altta genis kapsamli dusuk cozunurluklu mozaik: uzaklasan kameralarda kenarda siyah bosluk kalmasin
const MOZAIKLER: UyduMozaigi[] = [
	{dosya: 'Ortak/Uydu/AvrupaAfrikaZ5.jpg', ...AvrupaAfrikaZ5},
	{dosya: 'Ortak/Uydu/AvrupaZ7.jpg', ...AvrupaZ7},
	{dosya: 'Ortak/Uydu/FransaZ8.jpg', ...FransaZ8},
];

// Harita alani: baslik blogu ile alt bilgi arasinda
const ODAK: [number, number] = [W / 2, 962];
const ALAN_G = 900;
const ALAN_Y = 700;

const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const hizli = Easing.bezier(0.16, 0.84, 0.24, 1);
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const ivmeli = Easing.bezier(0.55, 0, 0.9, 0.45);
const ilerle = (x: number, sure: number, e = hizli) => interpolate(x, [0, sure], [0, 1], {...kenet, easing: e});

const KREM = renkler.kagit;
const ALTIN = renkler.elektronAcik;
const METIN_GOLGE = '0 4px 18px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.9)';

const aktifAdim = (f: number) => {
	let k = -1;
	for (let i = 0; i < ADIMLAR.length; i++) if (f >= ADIMLAR[i].L - UCUS) k = i;
	return k;
};
const aktifKart = (f: number) => {
	let i = -1;
	for (let j = 0; j < KART_BAS.length; j++) if (f >= KART_BAS[j]) i = j;
	return i;
};
const kartSonu = (i: number) => (i + 1 < KART_BAS.length ? KART_BAS[i + 1] : BITIS);

// ---- Kamera -------------------------------------------------------------------------------------------------------
const lonLatKutu = (k: [number, number, number, number]): [number, number, number, number] => {
	const [x0, y0] = lonLatDunya(k[0], k[3]);
	const [x1, y1] = lonLatDunya(k[2], k[1]);
	return [x0, y0, x1, y1];
};
const payli = (k: [number, number, number, number], p: number): [number, number, number, number] => {
	const dx = (k[2] - k[0]) * p;
	const dy = (k[3] - k[1]) * p;
	return [k[0] - dx, k[1] - dy, k[2] + dx, k[3] + dy];
};
const FRANSA_KUTU = payli(HEDEF.kutu, 0.05);

const kartKamerasi = (i: number, yerel: number): Kamera => {
	const kart = KARTLAR[i];
	const kutu = kart.kamera?.kutu ? lonLatKutu(kart.kamera.kutu) : FRANSA_KUTU;
	const k = kutuyaSigdir(kutu, ALAN_G, ALAN_Y);
	const sure = Math.max(1, kartSonu(i) - KART_BAS[i]);
	return {...k, olcek: k.olcek * (kart.kamera?.yakinlik ?? 1) * (1 + 0.022 * Math.min(1, yerel / sure))};
};

const kamera = (f: number): Kamera => {
	const i = aktifKart(Math.min(f, BITIS - 1));
	if (i < 0) {
		// acilis: Fransa kutusuna yavas yaklasma
		const k = kutuyaSigdir(FRANSA_KUTU, ALAN_G, ALAN_Y);
		return {...k, olcek: k.olcek * (0.93 + 0.07 * ilerle(f, KART_BAS[0], yumusak))};
	}
	const yerel = f - KART_BAS[i];
	const hedef = kartKamerasi(i, yerel);
	const onceki = i === 0 ? {...kutuyaSigdir(FRANSA_KUTU, ALAN_G, ALAN_Y)} : kartKamerasi(i - 1, kartSonu(i - 1) - KART_BAS[i - 1]);
	let k = kameraYorumla(onceki, hedef, ilerle(yerel, 26, yumusak));
	if (f >= BITIS) k = {...k, olcek: k.olcek * (1 - 0.08 * ilerle(f - BITIS, KARARMA, yumusak))};
	return k;
};

// Parcanin yere oturdugu anda kisa sarsinti (ekran pikseli)
const sarsinti = (f: number): [number, number] => {
	let dx = 0;
	let dy = 0;
	for (const a of ADIMLAR) {
		const t = f - a.L;
		if (t < 0 || t > 22) continue;
		const g = 5 * Math.exp(-t / 5);
		dx += g * Math.sin(t * 1.9);
		dy += g * Math.cos(t * 2.3) * 0.7;
	}
	return [dx, dy];
};

// ---- Harita katmanlari ---------------------------------------------------------------------------------------------
type Donustur = (x: number, y: number) => [number, number];

const dolguGorunumu = {kenarRenk: '#F4E7C6', kenarKalinlik: 2.4, kenarOpaklik: 0.92, icGolge: 0.22, isikGucu: 0.2};

// Parcayi ekranda bir yone kaydirip olcekleyen sarmalayici (dolgu ekran koordinatinda cizildigi icin CSS donusumu yeterli)
const Tasima: React.FC<{merkez: [number, number]; dx: number; dy: number; olcek: number; aci?: number; children: React.ReactNode}> = ({
	merkez,
	dx,
	dy,
	olcek,
	aci = 0,
	children,
}) => (
	<AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) rotate(${aci}deg) scale(${olcek})`, transformOrigin: `${merkez[0]}px ${merkez[1]}px`}}>
		{children}
	</AbsoluteFill>
);

const yonu = (donustur: Donustur, b: SinirBolgesi): [number, number, [number, number]] => {
	const c = donustur(b.merkez[0], b.merkez[1]);
	const m = donustur(HEDEF.merkez[0], HEDEF.merkez[1]);
	let vx = c[0] - m[0];
	let vy = c[1] - m[1];
	const u = Math.hypot(vx, vy);
	if (u < 30) {
		vx = 0;
		vy = -1;
	} else {
		vx /= u;
		vy /= u;
	}
	return [vx, vy, c];
};

const Cizgi: React.FC<{d: string; renk: string; kalinlik: number; opaklik: number; kesik?: string; parilti?: number}> = ({d, renk, kalinlik, opaklik, kesik, parilti = 0}) =>
	opaklik <= 0 ? null : (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{parilti > 0 ? (
				<path d={d} fill="none" stroke={renk} strokeOpacity={opaklik * parilti} strokeWidth={kalinlik * 4} strokeLinejoin="round" style={{filter: 'blur(7px)'}} />
			) : null}
			<path d={d} fill="none" stroke={renk} strokeOpacity={opaklik} strokeWidth={kalinlik} strokeDasharray={kesik} strokeLinejoin="round" strokeLinecap="round" />
		</svg>
	);

const Harita: React.FC<{f: number}> = ({f}) => {
	const kam = kamera(f);
	const [sx, sy] = sarsinti(f);
	const odak: [number, number] = [ODAK[0] + sx, ODAK[1] + sy];
	const donustur = ekranDonusumu(kam, odak);
	const k = aktifAdim(Math.min(f, BITIS - 1));
	const bitis = f >= BITIS ? 1 - ilerle(f - BITIS, KARARMA, yumusak) : 1;
	const tSn = f / FPS;
	const bas = IZGARA.vurgu(tSn, 'bas', 0.25, 0.3);
	const hedefYolu = bolgeYolu(HEDEF, donustur);

	const taban = (
		<UyduTaban
			mozaikler={MOZAIKLER}
			kamera={kam}
			odak={odak}
			gorunum={{
				parlaklik: 1.38,
				kontrast: 1.1,
				doygunluk: 0.72,
				vinyet: 0.78,
				ustKarartma: 0.93,
				altKarartma: 0.86,
				renkKatmani: 'linear-gradient(180deg, rgba(62,38,16,0.85) 0%, rgba(150,108,54,0.45) 55%, rgba(44,28,14,0.85) 100%)',
			}}
		/>
	);

	// Acilis kancasi: yalnizca hedef altigen kendini cizer
	if (k < 0) {
		const p = 0.18 + 0.82 * ilerle(f, KART_BAS[0] - 14, yumusak); // ilk karede de cizginin bir kismi gorunur
		return (
			<AbsoluteFill>
				{taban}
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<path d={hedefYolu} fill="none" stroke={ALTIN} strokeOpacity={0.55 * p} strokeWidth={14} strokeLinejoin="round" style={{filter: 'blur(9px)'}} />
					<path d={hedefYolu} fill="none" stroke={ALTIN} strokeWidth={4} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
				</svg>
			</AbsoluteFill>
		);
	}

	const a = ADIMLAR[k];
	const onceki = k > 0 ? ADIMLAR[k - 1] : null;
	const kart = KARTLAR[a.kart];
	const cur = veriKarti(a.id);
	const prev = onceki ? veriKarti(onceki.id) : null;
	const curB = kart.bayrak;
	const prevB = onceki ? KARTLAR[onceki.kart].bayrak : null;
	const t = f - a.L; // negatif: ucus suresi
	const yerelKart = f - KART_BAS[a.kart];

	// Fransa dolgulari bugunku Fransa cercevesine hizalanir: seritler ve zambak dokusu kart kart ayni yerde kalir
	const dolgu = (b: VeriBolgesi, bayrak: BayrakTanimi | undefined, ek: {opaklik?: number; acilma?: number; anahtar: string; isik?: number; fr?: boolean}) =>
		bayrak ? (
			<BayrakDolgu
				key={ek.anahtar}
				bolge={b}
				bayrak={bayrak}
				donustur={donustur}
				olcek={kam.olcek}
				opaklik={ek.opaklik ?? 1}
				acilma={ek.acilma ?? 1}
				isik={ek.isik}
				gorunum={dolguGorunumu}
				cerceve={ek.fr ? HEDEF.kutu : undefined}
			/>
		) : null;

	const katmanlar: React.ReactNode[] = [];
	const isik = Math.min(1, Math.max(0, (f - (a.L - UCUS)) / Math.max(1, kartSonu(a.kart) - KART_BAS[a.kart])));

	if (t < 0) {
		// Ucus: taban onceki durum, katilan parca disaridan gelir
		if (prev && prevB) {
			const pf = bolgeBul(prev, 'fransa');
			if (pf) katmanlar.push(dolgu(pf, prevB.fransa, {anahtar: `pf-${prev.id}`, fr: true}));
			for (const r of RAKIPLER) {
				const b = bolgeBul(prev, r);
				if (b) katmanlar.push(dolgu(b, prevB[r], {anahtar: `pr-${prev.id}-${r}`}));
			}
		}
		const parca = prev ? bolgeBul(cur, 'yeni') : bolgeBul(cur, 'fransa');
		if (parca) {
			const p = ilerle(t + UCUS, UCUS, ivmeli);
			const [vx, vy, c] = yonu(donustur, parca);
			const uzak = prev ? 150 : 0;
			katmanlar.push(
				<Tasima key="ucus" merkez={c} dx={vx * uzak * (1 - p)} dy={vy * uzak * (1 - p)} olcek={1 + (prev ? 0.16 : 0.08) * (1 - p)}>
					<AbsoluteFill style={{opacity: Math.min(1, 0.25 + p * 1.2)}}>{dolgu(parca, curB.fransa, {anahtar: `u-${cur.id}`, fr: true})}</AbsoluteFill>
				</Tasima>,
			);
		}
	} else {
		const cf = bolgeBul(cur, 'fransa');
		if (cf) katmanlar.push(dolgu(cf, curB.fransa, {anahtar: `cf-${cur.id}`, isik, fr: true}));
		// Rejim/arma degisimi: onceki dolgu ustte solar
		if (prev && prevB && prevB.fransa !== curB.fransa) {
			const pf = bolgeBul(prev, 'fransa');
			const o = 1 - ilerle(t, 16, yumusak);
			if (pf && o > 0) katmanlar.push(dolgu(pf, prevB.fransa, {anahtar: `gecis-${prev.id}`, opaklik: o, fr: true}));
		}
		for (const r of RAKIPLER) {
			const b = bolgeBul(cur, r);
			const pb = prev ? bolgeBul(prev, r) : undefined;
			const ayni = !!(b && pb && prevB && prevB[r] === curB[r] && Math.abs((b as VeriBolgesi).alanKm2! - (pb as VeriBolgesi).alanKm2!) < 50);
			if (b) katmanlar.push(dolgu(b, curB[r], {anahtar: `cr-${cur.id}-${r}`, acilma: ayni ? 1 : ilerle(t, 16)}));
			if (pb && prevB && !ayni) {
				const o = 1 - ilerle(t, 14, yumusak);
				if (o > 0) katmanlar.push(dolgu(pb, prevB[r], {anahtar: `pr2-${prev!.id}-${r}`, opaklik: o * (b ? 0.6 : 1)}));
			}
		}
		// Kaybedilen parca kopup gider
		const kayip = bolgeBul(cur, 'kayip');
		if (kayip && prevB) {
			const q = ilerle(t, 30, ivmeli);
			if (q < 1) {
				const [vx, vy, c] = yonu(donustur, kayip);
				const d = bolgeYolu(kayip, donustur);
				katmanlar.push(
					<Tasima key="kayip" merkez={c} dx={vx * 120 * q} dy={vy * 120 * q + 40 * q * q} olcek={1 - 0.06 * q} aci={(vx >= 0 ? 4 : -4) * q}>
						<AbsoluteFill style={{opacity: 1 - q}}>
							{dolgu(kayip, prevB.fransa, {anahtar: `k-${cur.id}`, fr: true})}
							<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
								<path d={d} fill="rgba(150,24,16,0.42)" fillRule="evenodd" stroke="#FF6A4D" strokeWidth={3} strokeLinejoin="round" />
							</svg>
						</AbsoluteFill>
					</Tasima>,
				);
			}
		}
		// Yere oturan parcanin kenarinda altin parilti
		const yeni = prev ? bolgeBul(cur, 'yeni') : bolgeBul(cur, 'fransa');
		if (yeni) {
			const g = 1 - ilerle(t, 40, yumusak);
			if (g > 0) katmanlar.push(<Cizgi key="parilti" d={bolgeYolu(yeni, donustur)} renk={ALTIN} kalinlik={3.5} opaklik={g} parilti={0.9} />);
		}
	}

	// Kagit ustundeki krallik (987)
	const krallik = bolgeBul(cur, 'krallik');
	const krallikCizgi = krallik ? <Cizgi d={bolgeYolu(krallik, donustur)} renk={KREM} kalinlik={3} opaklik={0.85 * ilerle(yerelKart - 4, 16)} kesik="14 10" /> : null;

	// Hedef altigen: hep ekranda, bas vurgusuyla hafif parlar
	const hedefCizgi = <Cizgi d={hedefYolu} renk={ALTIN} kalinlik={3} opaklik={0.78} kesik="2 9" parilti={0.16 + 0.35 * Math.min(1, bas)} />;

	// Etiketler ve olay yerleri
	const etiketler = (kart.etiketler ?? []).map((e) => {
		const b = bolgeBul(cur, e.bolge);
		if (!b) return null;
		const [x, y] = donustur(b.merkez[0], b.merkez[1]);
		const g = ilerle(yerelKart - UCUS - 6, 14);
		// bolgenin dolgusunda arma varsa etiket armanin ustune kayar (BayrakDolgu ile ayni boy hesabi)
		const am = curB[e.bolge]?.amblem;
		const amH = am ? Math.min(am.enCok ?? 9999, Math.max(am.enAz ?? 0, b.yaricap * kam.olcek * 2 * am.boyut)) : 0;
		const dy = e.dy ?? (am ? -(amH / 2 + 30) : 0);
		return (
			<div
				key={e.metin}
				style={{
					position: 'absolute',
					left: x + (e.dx ?? 0),
					top: y + dy,
					transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * g})`,
					opacity: g,
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: 30,
					letterSpacing: '0.2em',
					color: KREM,
					textShadow: '0 2px 10px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9)',
					whiteSpace: 'nowrap',
				}}
			>
				{e.metin}
			</div>
		);
	});

	const yerler = (kart.yerler ?? []).map((y, j) => {
		const [x, yy] = donustur(...lonLatDunya(y.lon, y.lat));
		const tt = yerelKart - UCUS - 4 - j * 5;
		const pop = ilerle(tt, 12, Easing.bezier(0.3, 1.6, 0.5, 1));
		if (pop <= 0) return null;
		const halka = ilerle(tt, 36, yumusak);
		return (
			<React.Fragment key={y.ad}>
				<div
					style={{
						position: 'absolute',
						left: x - 26,
						top: yy - 26,
						width: 52,
						height: 52,
						border: `2.5px solid ${ALTIN}`,
						transform: `rotate(45deg) scale(${0.35 + halka * 1.1})`,
						opacity: (1 - halka) * 0.9,
					}}
				/>
				<div
					style={{
						position: 'absolute',
						left: x - 10,
						top: yy - 10,
						width: 20,
						height: 20,
						background: ALTIN,
						border: `3px solid ${KREM}`,
						boxShadow: '0 0 0 2px rgba(0,0,0,0.6), 0 3px 10px rgba(0,0,0,0.7)',
						transform: `rotate(45deg) scale(${pop})`,
					}}
				/>
				<div
					style={{
						position: 'absolute',
						left: y.hiza === 'sag' ? x + 22 : x - 22,
						top: yy,
						transform: y.hiza === 'sag' ? 'translate(0, -50%)' : 'translate(-100%, -50%)',
						opacity: Math.min(1, pop),
						fontFamily: yaziTipleri.etiket,
						fontWeight: 700,
						fontSize: 26,
						letterSpacing: '0.16em',
						color: '#1C1408',
						whiteSpace: 'nowrap',
						padding: '4px 12px 5px 13px',
						background: `linear-gradient(180deg, ${KREM}, #E2D3AE)`,
						borderLeft: y.hiza === 'sag' ? `4px solid ${renkler.elektron}` : undefined,
						borderRight: y.hiza === 'sol' ? `4px solid ${renkler.elektron}` : undefined,
						boxShadow: '0 3px 12px rgba(0,0,0,0.55)',
					}}
				>
					{y.ad}
				</div>
			</React.Fragment>
		);
	});

	// Son kart: altigenin alti kenari cizilir
	let altigen: React.ReactNode = null;
	if (a.id === 'K2026') {
		const p = ilerle(t - 8, 40, yumusak);
		const noktalar = ALTIGEN.map(([lon, lat]) => donustur(...lonLatDunya(lon, lat)));
		const d = 'M' + noktalar.map((q) => q.map((v) => v.toFixed(1)).join(',')).join('L') + 'Z';
		altigen = (
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<path d={d} fill="none" stroke={ALTIN} strokeOpacity={0.5 * p} strokeWidth={16} strokeLinejoin="round" style={{filter: 'blur(10px)'}} />
				<path d={d} fill="none" stroke={ALTIN} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
				{noktalar.map((q, j) => {
					const s = ilerle(t - 8 - j * 6, 10, Easing.bezier(0.3, 1.6, 0.5, 1));
					return <circle key={j} cx={q[0]} cy={q[1]} r={9 * s} fill={KREM} stroke={renkler.elektron} strokeWidth={3} />;
				})}
			</svg>
		);
	}

	return (
		<AbsoluteFill>
			{taban}
			<AbsoluteFill style={{opacity: bitis}}>
				{katmanlar}
				{krallikCizgi}
				{hedefCizgi}
				{altigen}
				{etiketler}
				{yerler}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---- Baslik, gosterge, bilgi ----------------------------------------------------------------------------------------
const baslikBoyutu = (s: string) => Math.min(54, Math.floor(960 / (s.length * 0.72)));

const Ust: React.FC<{f: number}> = ({f}) => {
	const bitis = f >= BITIS ? 1 - ilerle(f - BITIS, 30, yumusak) : 1;
	const kanca = 1 - ilerle(f - KART_BAS[0] + 4, 12, yumusak);
	const i = aktifKart(Math.min(f, BITIS - 1));

	const kancaBlok =
		kanca > 0 ? (
			<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: kanca, transform: `translateY(${-30 * (1 - kanca)}px)`}}>
				<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: '0.34em', color: ALTIN, textShadow: METIN_GOLGE}}>IT TOOK</div>
				<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 150, lineHeight: 1.0, color: KREM, textShadow: METIN_GOLGE, letterSpacing: '-0.01em'}}>
					1,104 YEARS
				</div>
				<div style={{fontFamily: yaziTipleri.baslikItalik, fontStyle: 'italic', fontWeight: 500, fontSize: 52, color: KREM, textShadow: METIN_GOLGE, marginTop: 4}}>
					to draw this shape
				</div>
			</div>
		) : null;

	if (i < 0) return <AbsoluteFill>{kancaBlok}</AbsoluteFill>;

	const kart = KARTLAR[i];
	const yerel = f - KART_BAS[i];
	const giris = ilerle(yerel, 16);
	const k = aktifAdim(Math.min(f, BITIS - 1));
	const a = ADIMLAR[k];
	const onceki = k > 0 ? ADIMLAR[k - 1] : null;

	// Yil sayaci ileri sayar
	const sayacT = onceki ? ilerle(f - (a.L - UCUS), 26, Easing.bezier(0.3, 0.6, 0.15, 1)) : 1;
	const t2 = onceki ? ilerle(f + 1 - (a.L - UCUS), 26, Easing.bezier(0.3, 0.6, 0.15, 1)) : 1;
	const yilOnce = onceki ? onceki.yil : a.yil;
	const deger = yilOnce + (a.yil - yilOnce) * sayacT;
	const hiz = Math.abs((a.yil - yilOnce) * (t2 - sayacT)) * FPS;
	const sayacGiris = ilerle(f - KART_BAS[0], 14);

	// Katilis yolu etiketi: her adimda yeniden belirir
	const yol = YOLLAR[a.yol];
	const yolPop = ilerle(f - (a.L - UCUS), 12, Easing.bezier(0.3, 1.5, 0.5, 1));

	// Bugunku Fransa'ya oran
	const oranOnce = onceki ? oran(onceki.id) : 0;
	const oranT = ilerle(f - (a.L - 4), 22, yumusak);
	const yuzde = oranOnce + (oran(a.id) - oranOnce) * oranT;
	const yuzdeMetni = yuzde >= 99.5 ? '100%' : yuzde < 1 ? `${yuzde.toFixed(1)}%` : `${Math.round(yuzde)}%`;
	const nabiz = 1 + 0.03 * Math.min(1, IZGARA.vurgu(f / FPS, 'bas', 0.2, 0.35));

	const boyut = baslikBoyutu(kart.baslik);
	const bilgiGiris = ilerle(yerel - 6, 18);

	return (
		<AbsoluteFill style={{opacity: bitis}}>
			{kancaBlok}
			<div style={{position: 'absolute', left: 0, right: 0, top: 150, opacity: sayacGiris}}>
				<YilSayaci
					deger={deger}
					basamak={4}
					boyut={176}
					hiz={hiz}
					stil={{fontFamily: yaziTipleri.baslik, fontWeight: 800, color: KREM, textShadow: METIN_GOLGE, letterSpacing: '-0.01em'}}
				/>
			</div>
			<div
				style={{
					position: 'absolute',
					left: W / 2 - 90 * giris,
					top: 340,
					width: 180 * giris,
					height: 4,
					borderRadius: 2,
					background: `linear-gradient(90deg, rgba(201,162,58,0), ${renkler.elektron} 22%, ${ALTIN} 50%, ${renkler.elektron} 78%, rgba(201,162,58,0))`,
					boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					left: 40,
					right: 40,
					top: 356,
					textAlign: 'center',
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: boyut,
					letterSpacing: '0.1em',
					lineHeight: 1.05,
					color: KREM,
					textShadow: METIN_GOLGE,
					whiteSpace: 'nowrap',
					opacity: giris,
					transform: `translateY(${(1 - giris) * 22}px)`,
				}}
			>
				{kart.baslik}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 432, display: 'flex', justifyContent: 'center'}}>
				<div
					style={{
						fontFamily: yaziTipleri.etiket,
						fontWeight: 700,
						fontSize: 25,
						letterSpacing: '0.24em',
						color: '#FBF4E2',
						padding: '8px 22px 9px 26px',
						borderRadius: 26,
						background: `linear-gradient(180deg, ${yol.renk}F2, ${yol.renk}D0)`,
						border: '1.5px solid rgba(255,240,205,0.55)',
						boxShadow: '0 4px 14px rgba(0,0,0,0.55)',
						transform: `scale(${0.82 + 0.18 * yolPop})`,
						opacity: Math.min(1, yolPop * 1.4),
						whiteSpace: 'nowrap',
					}}
				>
					{yol.metin}
				</div>
			</div>
			{/* Bugunku Fransa'ya oran */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 1318, textAlign: 'center', opacity: sayacGiris}}>
				<div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 14}}>
					<span
						style={{
							fontFamily: yaziTipleri.baslik,
							fontWeight: 800,
							fontSize: 54,
							color: ALTIN,
							textShadow: METIN_GOLGE,
							display: 'inline-block',
							transform: `scale(${nabiz})`,
							minWidth: 150,
							textAlign: 'right',
						}}
					>
						{yuzdeMetni}
					</span>
					<span style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 24, letterSpacing: '0.2em', color: KREM, textShadow: METIN_GOLGE, textAlign: 'left'}}>
						{kart.olcuEtiketi ?? 'OF TODAY’S FRANCE'}
					</span>
				</div>
				<div style={{margin: '8px auto 0', width: 560, height: 7, borderRadius: 4, background: 'rgba(242,234,214,0.18)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.6)'}}>
					<div
						style={{
							width: `${Math.min(100, yuzde)}%`,
							height: '100%',
							borderRadius: 4,
							background: `linear-gradient(90deg, ${renkler.elektron}, ${ALTIN})`,
							boxShadow: '0 0 10px rgba(230,201,119,0.6)',
						}}
					/>
				</div>
			</div>
			{/* Bilgi satiri */}
			<div
				style={{
					position: 'absolute',
					left: 70,
					right: 70,
					top: 1416,
					textAlign: 'center',
					fontFamily: yaziTipleri.baslikItalik,
					fontStyle: 'italic',
					fontWeight: 500,
					fontSize: 38,
					lineHeight: 1.18,
					color: KREM,
					textShadow: METIN_GOLGE,
					opacity: 0.95 * bilgiGiris,
					transform: `translateY(${(1 - bilgiGiris) * 12}px)`,
					...({textWrap: 'balance'} as React.CSSProperties),
				}}
			>
				{kart.bilgi}
			</div>
		</AbsoluteFill>
	);
};

export const FransaVideo: React.FC = () => {
	const f = useCurrentFrame();
	const kararma = f >= BITIS ? ilerle(f - BITIS, KARARMA, yumusak) : 0;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Harita f={f} />
			<Ust f={f} />
			<FilmGreni yogunluk={0.06} olcek={1.1} />
			{/* Kanal filigrani: video boyunca soluk ve sabit */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 1600,
					textAlign: 'center',
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: 26,
					letterSpacing: '0.42em',
					color: KREM,
					opacity: 0.46,
					textShadow: '0 2px 8px rgba(0,0,0,0.8)',
				}}
			>
				YASAR NIGIZ
			</div>
			{kararma > 0 ? <AbsoluteFill style={{backgroundColor: '#000', opacity: kararma}} /> : null}
		</AbsoluteFill>
	);
};

export const FransaKompozisyonlari: React.FC = () => (
	<Composition id="FransaTarihi" component={FransaVideo} durationInFrames={TOPLAM_KARE} fps={FPS} width={W} height={H} />
);
