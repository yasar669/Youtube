// Imparatorluk Yarisi (Shorts, 1080x1920, 60 fps). Imparatorluklar haritada zirve buyuklukleriyle yarisir: ustte bir alan
// sayaci tirmanir (Roma 117 -> Mogollar c. 1300 -> Britanya 1920), Ispanya araya girer, sonra kamera dunyadan Roma'nin
// icindeki Vatikan'a iner: sayac 0.44 km²'ye duser, devler guler, ikinci guclu giriste "1.4 billion followers" gelir.
// Karakterler ortak UlkeTopu bileseniyle cizilir (bayrak dolgu + beyaz neon kontur; kapak dilimizle ayni). Topraklar
// BayrakDolgu ile kendi bayragiyla dolar: neon kenar, dalgalanan kumas isigi, belirirken beyaz parlama. Roma ve Mogol
// amblemleri kanalin kendi cizimidir (Ortak/Video/BayrakCizimleri; tarihi bayrak iddiasi tasimaz). Video anlatimsizdir:
// hikayeyi ekran yazilari tasir, muzik telefonda Shorts kutuphanesinden eklenir (Kural 7).
// Zamanlama: Plan.ts (muzik izgarasi). Olgular: Videolar/Shorts/ImparatorlukYarisi/Arastirma/Kaynaklar.md
import React from 'react';
import {AbsoluteFill, Composition, Easing, Still, interpolate, random, useCurrentFrame} from 'remotion';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, BayrakDolguGorunumu, SinirBolgesi} from '../../Ortak/Video/BayrakDolgu';
import {BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {GozIfadesi, TopZemini, UlkeTopu} from '../../Ortak/Video/UlkeTopu';
import {MogolAmblemi, RomaAmblemi} from '../../Ortak/Video/BayrakCizimleri';
import SinirVerisi from '../../../Public/Videolar/ImparatorlukYarisi/Sinirlar.json';
import DunyaTamNgZ3 from '../../../Public/Ortak/Uydu/DunyaTamNgZ3.json';
import DunyaZ4 from '../../../Public/Ortak/Uydu/DunyaZ4.json';
import AvrupaGenisNgZ5 from '../../../Public/Ortak/Uydu/AvrupaGenisNgZ5.json';
import AvrupaZ7 from '../../../Public/Ortak/Uydu/AvrupaZ7.json';
import ItalyaNgZ8 from '../../../Public/Ortak/Uydu/ItalyaNgZ8.json';
import RomaS2Z10 from '../../../Public/Ortak/Uydu/RomaS2Z10.json';
import RomaS2Z13 from '../../../Public/Ortak/Uydu/RomaS2Z13.json';
import VatikanS2Z15 from '../../../Public/Ortak/Uydu/VatikanS2Z15.json';
import {FPS, H, SAYAC, SURE, T, VURUS, FAZ, W} from './Plan';

const ALTIN = '#EDCB6B';
const KONTUR = '#141414';

// ---------------------------------------------------------------- harita
const M = (dosya: string, veri: unknown, ek: Partial<UyduMozaigi> = {}): UyduMozaigi => ({dosya: `Ortak/Uydu/${dosya}.jpg`, ...(veri as UyduMozaigi), ...ek});
const MOZAIKLER: UyduMozaigi[] = [
	M('DunyaTamNgZ3', DunyaTamNgZ3),
	M('DunyaZ4', DunyaZ4, {kenar: 2, olcekAraligi: [7, 10]}),
	M('AvrupaGenisNgZ5', AvrupaGenisNgZ5, {kenar: 3, olcekAraligi: [14, 20]}),
	M('AvrupaZ7', AvrupaZ7, {kenar: 3, olcekAraligi: [70, 110]}),
	M('ItalyaNgZ8', ItalyaNgZ8, {kenar: 4, olcekAraligi: [170, 250]}),
	M('RomaS2Z10', RomaS2Z10, {kenar: 4, olcekAraligi: [400, 650]}),
	M('RomaS2Z13', RomaS2Z13, {kenar: 4, olcekAraligi: [2600, 4200]}),
	M('VatikanS2Z15', VatikanS2Z15, {kenar: 5, olcekAraligi: [8000, 12000]}),
];
const GORUNUM = {parlaklik: 1.2, kontrast: 1.05, doygunluk: 1.28, golgeKaldirma: 'rgb(34, 70, 112)'};
// Sentinel-2 yakin planlari (sehir) gri ve soluk durur; olcek buyudukce goruntu canlandirilir (Kural 14)
const gorunumAl = (olcek: number) => {
	const u = Math.max(0, Math.min(1, (Math.log(olcek) - Math.log(150)) / (Math.log(900) - Math.log(150))));
	// koyu ton kaldirma (screen) Blue Marble'in siyah okyanusunu maviye acar; Sentinel-2 sehir goruntusu devraldikca (olcek
	// ~450 -> 900) sonumlenir, yoksa sehir puslu gorunur. Ani kapatma Italya mozaiginde siyah deniz birakir.
	const k = 1 - Math.max(0, Math.min(1, (u - 0.6) / 0.4));
	const golgeKaldirma = k > 0.001 ? `rgb(${Math.round(34 * k)}, ${Math.round(70 * k)}, ${Math.round(112 * k)})` : undefined;
	return {...GORUNUM, parlaklik: 1.2 - 0.04 * u, doygunluk: 1.28 + 0.32 * u, kontrast: 1.05 + 0.17 * u, golgeKaldirma};
};

type VeriKarti = {id: string; bolgeler: SinirBolgesi[]};
const KARTLAR = (SinirVerisi as unknown as {kartlar: VeriKarti[]}).kartlar;
const B = (kart: string, id: string): SinirBolgesi => {
	const k = KARTLAR.find((x) => x.id === kart);
	const r = k?.bolgeler.find((x) => x.id === id);
	if (!r) throw new Error(`bolge yok: ${kart}/${id}`);
	return r;
};
const VATIKAN = B('VATIKAN', 'vatikan');

// Daginik bir bolgeyi kitalara ayirir: her parca kendi kutusuna oturan tam bir bayrakla dolar (dunya capindaki tek bir
// kutuya yayilan bayrak parcalarda anlamsiz bir kesit birakir)
const dunyaLonLat = (x: number, y: number): [number, number] => [(x / 256) * 360 - 180, (Math.atan(Math.sinh(Math.PI - (2 * Math.PI * y) / 256)) * 180) / Math.PI];
const halkaKutusu = (noktalar: number[][]): [number, number, number, number] => {
	let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
	for (const [x, y] of noktalar) {
		x0 = Math.min(x0, x);
		y0 = Math.min(y0, y);
		x1 = Math.max(x1, x);
		y1 = Math.max(y1, y);
	}
	return [x0, y0, x1, y1];
};
const parcala = (bolge: SinirBolgesi, anahtar: (lon: number, lat: number) => string): SinirBolgesi[] => {
	const gruplar = new Map<string, number[][][][]>();
	for (const poligon of bolge.p) {
		const [x0, y0, x1, y1] = halkaKutusu(poligon[0]);
		const k = anahtar(...dunyaLonLat((x0 + x1) / 2, (y0 + y1) / 2));
		gruplar.set(k, [...(gruplar.get(k) ?? []), poligon]);
	}
	return [...gruplar.entries()].map(([k, p]) => {
		const kutu = halkaKutusu(p.flatMap((q) => q[0]));
		const enBuyuk = p.map((q) => halkaKutusu(q[0])).sort((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]))[0];
		return {
			id: `${bolge.id}-${k}`,
			p,
			kutu,
			anaKutu: enBuyuk,
			// bolgenin en genis ic noktasi bu parcadaysa o kullanilir, degilse en buyuk parcanin kutu ortasi
			merkez: (bolge.merkez[0] >= kutu[0] && bolge.merkez[0] <= kutu[2] && bolge.merkez[1] >= kutu[1] && bolge.merkez[1] <= kutu[3]
				? bolge.merkez
				: [(enBuyuk[0] + enBuyuk[2]) / 2, (enBuyuk[1] + enBuyuk[3]) / 2]) as [number, number],
			yaricap: (Math.min(enBuyuk[2] - enBuyuk[0], enBuyuk[3] - enBuyuk[1]) / 2) * 0.6,
		};
	});
};
const ISPANYA_PARCALARI = parcala(B('ISPANYA', 'ispanya'), (lon, lat) => (lon < -30 ? 'amerika' : lon > 90 ? 'asya' : lat < 36.5 ? 'afrika' : 'avrupa'));

const kam = (lon: number, lat: number, olcek: number): Kamera => {
	const [x, y] = lonLatDunya(lon, lat);
	return {x, y, olcek};
};
const K_ROMA = kam(17, 38.5, 21);
const K_ROMA2 = kam(17.5, 38.5, 23);
const K_MOGOL = kam(70, 45, 11.2);
const K_MOGOL2 = kam(71, 45, 11.9);
const K_DUNYA = kam(10, 22, 4.25);
const K_DUNYA2 = kam(12, 22, 4.6);
const K_VATIKAN: Kamera = {x: VATIKAN.merkez[0], y: VATIKAN.merkez[1] - 0.0004, olcek: 13000};
const K_VATIKAN2: Kamera = {x: VATIKAN.merkez[0], y: VATIKAN.merkez[1] - 0.0004, olcek: 14200};
const K_SEHIR = kam(12.476, 41.893, 2300);
const ODAK: [number, number] = [540, 830];

// Harita 83 K ile 56 G enlemleri arasinda kalir; disarisi okyanus rengine yumusakca gecer (Antarktika'nin beyaz kutlesi
// genis gorunumde karakterlerin arasina girmesin). Yakin planlarda bu enlemler ekran disinda kaldigi icin etkisizdir.
const OKYANUS = '#1E3F70';
const enlemMaskesi = (kamera: Kamera, odak: [number, number]) => {
	const d = ekranDonusumu(kamera, odak);
	const yUst = d(...lonLatDunya(0, 83))[1];
	const yAlt = d(...lonLatDunya(0, -56))[1];
	const m = `linear-gradient(180deg, rgba(0,0,0,0) ${yUst.toFixed(0)}px, #000 ${(yUst + 70).toFixed(0)}px, #000 ${(yAlt - 110).toFixed(0)}px, rgba(0,0,0,0) ${yAlt.toFixed(0)}px)`;
	return {maskImage: m, WebkitMaskImage: m} as React.CSSProperties;
};

const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const il = (t: number, a: number, s: number, e: (x: number) => number = yumusak) => (s <= 0 ? (t >= a ? 1 : 0) : interpolate(t, [a, a + s], [0, 1], {...kenet, easing: e}));

const kameraAl = (t: number): Kamera => {
	const m0 = T.mogolIner - 0.74;
	const m1 = T.mogolIner + 0.11;
	const d0 = T.britanyaIner - 1.03;
	if (t < m0) return kameraYorumla(K_ROMA, K_ROMA2, il(t, 0, m0, Easing.linear));
	if (t < m1) return kameraYorumla(K_ROMA2, K_MOGOL, il(t, m0, m1 - m0));
	if (t < d0) return kameraYorumla(K_MOGOL, K_MOGOL2, il(t, m1, d0 - m1, Easing.linear));
	if (t < T.britanyaIner) return kameraYorumla(K_MOGOL2, K_DUNYA, il(t, d0, T.britanyaIner - d0));
	if (t < T.kirilma) return kameraYorumla(K_DUNYA, K_DUNYA2, il(t, T.britanyaIner, T.kirilma - T.britanyaIner, Easing.linear));
	if (t < T.vatikanVaris) return kameraYorumla(K_DUNYA2, K_VATIKAN, il(t, T.kirilma, T.vatikanVaris - T.kirilma, Easing.bezier(0.5, 0, 0.18, 1)));
	if (t < T.romaBalon - 0.3) return kameraYorumla(K_VATIKAN, K_VATIKAN2, il(t, T.vatikanVaris, T.romaBalon - 0.3 - T.vatikanVaris, Easing.linear));
	return kameraYorumla(K_VATIKAN2, K_SEHIR, il(t, T.romaBalon - 0.3, 1.4));
};

// ekran sarsintisi: inisler ve ikinci guclu giris
const sarsinti = (t: number): [number, number] => {
	let dx = 0;
	let dy = 0;
	for (const [an, guc] of [
		[T.mogolIner, 10],
		[T.britanyaIner, 22],
		[T.ikinciGiris, 18],
	] as [number, number][]) {
		const d = t - an;
		if (d < 0 || d > 0.6) continue;
		const g = guc * Math.exp(-d * 8);
		dx += g * (random(`sx${an}${Math.round(d * 60)}`) - 0.5) * 2;
		dy += g * (random(`sy${an}${Math.round(d * 60)}`) - 0.5) * 2;
	}
	return [dx, dy];
};

// ---------------------------------------------------------------- bolge dolgulari
const ROMA_KIRMIZI = '#B3162A';
const MOGOL_MAVI = '#2C80D2';
const DOLGU: Record<string, BayrakTanimi> = {
	roma: {ad: 'Rome (channel emblem)', zemin: {tur: 'duz', renk: ROMA_KIRMIZI}, amblem: {dosya: 'Ortak/Bayrak/RomaAmblemi.png', oran: 1, boyut: 2.05, enAz: 30, enCok: 380}},
	mogol: {ad: 'Mongol Empire (channel emblem)', zemin: {tur: 'duz', renk: MOGOL_MAVI}, amblem: {dosya: 'Ortak/Bayrak/MogolAmblemi.png', oran: 1, boyut: 1.05, enAz: 30, enCok: 330}},
	britanya: {ad: 'Union Flag', zemin: {tur: 'resim', dosya: 'Ortak/Bayrak/BirlesikKrallikBayragi.png', oran: 1280 / 768, odak: [0.5, 0.5], renk: '#012169', yerlesim: 'sigdir', sigdirOlcek: 1}},
	ispanya: {ad: 'Cross of Burgundy', zemin: {tur: 'resim', dosya: 'Ortak/Bayrak/BurgonyaHaciBayragi.png', oran: 1.5, odak: [0.5, 0.5], renk: '#FFFFFF', yerlesim: 'sigdir', sigdirOlcek: 1.8, sigdirMerkez: 'merkez'}},
	vatikan: {ad: 'Vatican City', zemin: {tur: 'resim', dosya: 'Ortak/Bayrak/VatikanBayragi.svg', oran: 1, odak: [0.5, 0.5]}},
};
const NEON = {renk: '#FFFFFF', kalinlik: 8, bulaniklik: 7, opaklik: 0.9};
const DOLGU_GORUNUM: BayrakDolguGorunumu = {
	kenarRenk: '#FFFFFF',
	kenarKalinlik: 2.6,
	kenarOpaklik: 1,
	golge: {renk: 'rgba(0,0,0,0.4)', bulaniklik: 10, kayma: 6},
	icGolge: 0.12,
	isikGucu: 0.42,
	kenarParlama: NEON,
};

// Britanya parcalari: Avustralya kutusu Pasifik adalariyla tarih cizgisini astigi icin kitalara ayrilir
const BRITANYA_PARCALARI: [SinirBolgesi, number][] = (Object.entries(T.britanyaParcalari) as [string, number][]).flatMap(([id, an]) =>
	id === 'avustralya'
		? parcala(B('BRITANYA', id), (lon) => (lon > 100 && lon < 160 ? 'avustralya' : lon >= 160 ? 'yeniZelanda' : 'pasifik')).map((b) => [b, an] as [SinirBolgesi, number])
		: id === 'ada'
			? parcala(B('BRITANYA', id), (lon, lat) => (lat > 49 ? 'adalar' : 'akdeniz')).map((b) => [b, an] as [SinirBolgesi, number])
			: [[B('BRITANYA', id), an] as [SinirBolgesi, number]],
);

// guclu bolumlerde vurus nabzi (0-1): vurus aninda 1, hizla soner
const bolumGucu = (t: number) =>
	t < T.britanyaIner ? 0.55 : t < T.kirilma ? 1 : t < T.takipciEtiketi ? 0.35 : t < T.ikinciGiris ? 0.7 : 1;
const vurusNabzi = (t: number) => {
	const f = (((t - FAZ) % VURUS) + VURUS) % VURUS;
	return bolumGucu(t) * Math.exp(-f * 12);
};
// belirme: beyaz parlama ve isik bandi
const parlama = (t: number, an: number) => (t >= an && t < an + 0.7 ? 0.6 * Math.exp(-(t - an) * 7) : 0);
const isikBandi = (t: number, an: number) => (t >= an && t < an + 1.1 ? (t - an) / 1.1 : undefined);

const Topraklar: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	const d = ekranDonusumu(kamera, ODAK);
	const solus = 1 - il(t, T.kirilma, 0.9);
	const nabiz = vurusNabzi(t);
	const gorunum: BayrakDolguGorunumu = {...DOLGU_GORUNUM, kenarParlama: {...NEON, opaklik: 0.62 + 0.38 * nabiz, kalinlik: NEON.kalinlik + 5 * nabiz}};
	const kumas = {guc: 0.12, faz: t * 0.4, dalgaBoyu: 20};
	const dolgu = (bolge: SinirBolgesi, bayrak: BayrakTanimi, opaklik: number, acilma: number, an: number, ek: Partial<React.ComponentProps<typeof BayrakDolgu>> = {}) =>
		opaklik > 0.001 && acilma > 0.001 ? (
			<BayrakDolgu
				key={bolge.id}
				bolge={bolge}
				bayrak={bayrak}
				donustur={d}
				olcek={kamera.olcek}
				opaklik={opaklik}
				acilma={acilma}
				gorunum={gorunum}
				kumas={kumas}
				beyazlama={parlama(t, an)}
				isik={isikBandi(t, an)}
				{...ek}
			/>
		) : null;
	return (
		<AbsoluteFill>
			{dolgu(B('ROMA', 'roma'), DOLGU.roma, 0.94 * solus, 1, 0.25, {beyazlama: 0})}
			{dolgu(B('MOGOL', 'mogol'), DOLGU.mogol, 0.94 * solus, il(t, T.mogolIner + 0.05, 1.0, Easing.out(Easing.cubic)), T.mogolIner + 0.05, {
				acilmaMerkezi: lonLatDunya(102.8, 47.2),
			})}
			{BRITANYA_PARCALARI.map(([b, an]) => dolgu(b, DOLGU.britanya, 0.96 * solus, il(t, an, 0.32, Easing.out(Easing.cubic)), an))}
			{ISPANYA_PARCALARI.map((b) =>
				dolgu(b, DOLGU.ispanya, 0.94 * (1 - il(t, T.kirilma - 0.6, 0.6)), il(t, T.ispanyaGelir + 0.15, 0.7, Easing.out(Easing.cubic)), T.ispanyaGelir + 0.15),
			)}
			{dolgu(VATIKAN, DOLGU.vatikan, 0.95, il(t, T.vatikanVaris - 0.45, 0.45), T.vatikanVaris - 0.1, {
				gorunum: {...gorunum, kenarKalinlik: 4, golge: null, kenarParlama: {renk: '#FFF3B8', kalinlik: 12, bulaniklik: 9, opaklik: 0.95}},
				kumas: undefined,
			})}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- karakterler
const ZEMIN: Record<string, TopZemini> = {
	roma: {tur: 'duz', renk: ROMA_KIRMIZI},
	mogol: {tur: 'duz', renk: MOGOL_MAVI},
	britanya: {tur: 'resim', dosya: 'Ortak/Bayrak/BirlesikKrallikBayragi.png', oran: 1280 / 768, olcek: 1.02, odak: [0.5, 0.5], renk: '#012169'},
	ispanya: {tur: 'resim', dosya: 'Ortak/Bayrak/BurgonyaHaciBayragi.png', oran: 1.5, olcek: 1.05, odak: [0.5, 0.5], renk: '#FFFFFF'},
	vatikan: {tur: 'resim', dosya: 'Ortak/Bayrak/VatikanBayragi.svg', oran: 1, olcek: 1.0, odak: [0.5, 0.5], renk: '#FFFFFF'},
};

// Topun icindeki amblem: gozlerin altinda, kanalin cizdigi altin amblem (Ortak/Video/BayrakCizimleri)
const TopAmblemi: React.FC<{cap: number; tur: 'roma' | 'mogol'; kimlik: string}> = ({cap, tur, kimlik}) => {
	const olcu = cap * (tur === 'roma' ? 0.5 : 0.5);
	const merkezY = cap * (tur === 'roma' ? 0.71 : 0.72);
	const A = tur === 'roma' ? RomaAmblemi : MogolAmblemi;
	return (
		<div style={{position: 'absolute', left: cap / 2 - olcu / 2, top: merkezY - olcu / 2, width: olcu, height: olcu}}>
			<A boyut={olcu} kimlik={kimlik} />
		</div>
	);
};

type Durum = {x: number; y: number; cap: number};
type Kare = {t: number; d: Durum; sure?: number; ziplama?: number};

// anahtar karelerle konum: her kare kendi suresinde bir oncekinden gecis yapar; ziplama gecis sirasinda havaya kalkis
const konum = (t: number, kareler: Kare[]): Durum => {
	let d = kareler[0].d;
	for (let i = 1; i < kareler.length; i++) {
		const k = kareler[i];
		const s = k.sure ?? 0.3;
		if (t < k.t) break;
		const u = il(t, k.t, s);
		const zip = (k.ziplama ?? 0) * Math.sin(Math.PI * Math.min(1, (t - k.t) / s));
		d = {x: d.x + (k.d.x - d.x) * u, y: d.y + (k.d.y - d.y) * u - zip, cap: d.cap + (k.d.cap - d.cap) * u};
	}
	return d;
};

// yukaridan dusus ve yere degince yaylanma
const inis = (t: number, an: number, sure = 0.36): {dy: number; ez: number; gorunur: boolean} => {
	if (t < an - sure) return {dy: -2400, ez: 0, gorunur: false};
	if (t < an) {
		const u = (t - (an - sure)) / sure;
		return {dy: -1600 * (1 - u * u), ez: -0.14 * u, gorunur: true};
	}
	const d = t - an;
	return {dy: 0, ez: 0.3 * Math.exp(-d * 8) * Math.cos(d * 26), gorunur: true};
};

const kirp = (t: number, tohum: number) => {
	const per = 2.7 + tohum * 0.6;
	const f = (t + tohum * 1.7) % per;
	return f < 0.15 ? Math.sin((f / 0.15) * Math.PI) : 0;
};

// guclu bolumlerde vurusa hafif ezilme (muzik izgarasina bagli)
const vurusEzilme = (t: number) => {
	const f = (((t - FAZ) % VURUS) + VURUS) % VURUS;
	return 0.05 * bolumGucu(t) * Math.exp(-f * 18);
};

// gulme: hizli zipla
const gulmeZip = (t: number, tohum: number) => (t >= T.gulme && t < T.takipciEtiketi - 0.1 ? Math.abs(Math.sin((t - T.gulme) * 9 + tohum)) * 26 : 0);

type Ruh = {ifade: GozIfadesi; bakis: [number, number]; ter?: number};
const ruhAl = (t: number, tablo: [number, Ruh][]): Ruh => {
	let r = tablo[0][1];
	for (const [an, x] of tablo) if (t >= an) r = x;
	return r;
};

const ORTAK_SON: [number, Ruh][] = [
	[T.kirilma, {ifade: 'normal', bakis: [0, -1]}],
	[T.vatikanVaris, {ifade: 'iri', bakis: [0, -1]}],
	[T.gulme, {ifade: 'mutlu', bakis: [0, -0.5]}],
	[T.takipciEtiketi, {ifade: 'normal', bakis: [0, -1]}],
	[T.ikinciGiris, {ifade: 'iri', bakis: [0, -1], ter: 1}],
];
// onlooker bakis yonu: Vatikan ekranin ortasinda, topun konumuna gore
const bakisDuzelt = (r: Ruh, x: number, t: number): Ruh => (t >= T.kirilma ? {...r, bakis: [Math.max(-1, Math.min(1, (ODAK[0] - x) / 400)), r.bakis[1]]} : r);

const Etiket: React.FC<{x: number; y: number; metin: string; opaklik: number; boyut?: number}> = ({x, y, metin, opaklik, boyut = 30}) =>
	opaklik <= 0 ? null : (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: 'translate(-50%, 0)',
				padding: `${boyut * 0.18}px ${boyut * 0.55}px`,
				borderRadius: boyut,
				background: 'rgba(10, 14, 22, 0.78)',
				border: '2px solid rgba(255,255,255,0.85)',
				color: '#FFFFFF',
				fontFamily: yaziTipleri.etiket,
				fontWeight: 700,
				fontSize: boyut,
				letterSpacing: 2,
				whiteSpace: 'nowrap',
				opacity: opaklik,
			}}
		>
			{metin}
		</div>
	);

const Balon: React.FC<{x: number; y: number; genislik: number; ilerleme: number; kuyruk?: number; children: React.ReactNode; boyut?: number}> = ({
	x,
	y,
	genislik,
	ilerleme,
	kuyruk = 0.3,
	children,
	boyut = 46,
}) => {
	if (ilerleme <= 0) return null;
	const s = interpolate(ilerleme, [0, 0.7, 1], [0.2, 1.08, 1], kenet);
	return (
		<div style={{position: 'absolute', left: x - genislik * kuyruk, top: y, width: genislik, transform: `translateY(-100%) scale(${s})`, transformOrigin: `${kuyruk * 100}% 100%`, opacity: Math.min(1, ilerleme * 2)}}>
			<div
				style={{
					position: 'relative',
					marginBottom: 30,
					padding: '22px 30px',
					borderRadius: 34,
					background: '#FFFFFF',
					border: `5px solid ${KONTUR}`,
					boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
					fontFamily: yaziTipleri.metin,
					fontWeight: 700,
					fontSize: boyut,
					lineHeight: 1.12,
					color: KONTUR,
				}}
			>
				{children}
				<svg width={60} height={40} style={{position: 'absolute', left: genislik * kuyruk - 30, bottom: -36, overflow: 'visible'}}>
					<path d="M8,0 L30,34 L46,0" fill="#FFFFFF" stroke={KONTUR} strokeWidth={5} strokeLinejoin="round" />
					<rect x={6} y={-8} width={42} height={9} fill="#FFFFFF" />
				</svg>
			</div>
		</div>
	);
};

const Ha: React.FC<{x: number; y: number; an: number; t: number}> = ({x, y, an, t}) => {
	const u = il(t, an, 0.25, Easing.out(Easing.back(2)));
	const cik = 1 - il(t, an + 0.7, 0.25);
	if (u <= 0 || cik <= 0) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y - 30 * u,
				transform: `translate(-50%, -50%) scale(${u}) rotate(${(random(`ha${an}`) - 0.5) * 24}deg)`,
				fontFamily: yaziTipleri.metin,
				fontWeight: 700,
				fontSize: 84,
				color: '#FFFFFF',
				WebkitTextStroke: `4px ${KONTUR}`,
				textShadow: '0 6px 16px rgba(0,0,0,0.6)',
				opacity: cik,
			}}
		>
			HA!
		</div>
	);
};

const Karakterler: React.FC<{t: number; kamera: Kamera}> = ({t, kamera}) => {
	const etiketOpak = 1 - il(t, T.kirilma, 0.5);
	// Roma
	const romaK = konum(t, [
		{t: 0, d: {x: 540, y: 1560, cap: 300}},
		{t: T.mogolIner, d: {x: 205, y: 1560, cap: 270}, sure: 0.32, ziplama: 70},
		{t: T.britanyaIner, d: {x: 118, y: 1575, cap: 240}, sure: 0.3, ziplama: 80},
		{t: T.ispanyaGelir + 0.35, d: {x: 92, y: 1580, cap: 220}, sure: 0.3, ziplama: 40},
		{t: T.kirilma + 0.3, d: {x: 540, y: 1700, cap: 300}, sure: 1.0},
	]);
	const romaR = bakisDuzelt(
		ruhAl(t, [
			[0, {ifade: 'kisik', bakis: [0.2, -0.3]}],
			[T.mogolIner, {ifade: 'iri', bakis: [1, -0.4]}],
			[T.golgeBuyur, {ifade: 'iri', bakis: [0.4, -1]}],
			[T.britanyaIner, {ifade: 'iri', bakis: [1, -0.6], ter: 0.9}],
			[T.ispanyaGelir, {ifade: 'normal', bakis: [1, 0]}],
			...ORTAK_SON,
		]),
		romaK.x,
		t,
	);
	// Mogollar
	const mInis = inis(t, T.mogolIner);
	const mogolK = konum(t, [
		{t: 0, d: {x: 660, y: 1560, cap: 440}},
		{t: T.britanyaIner, d: {x: 968, y: 1575, cap: 400}, sure: 0.3, ziplama: 90},
		{t: T.ispanyaGelir + 0.3, d: {x: 1065, y: 1600, cap: 360}, sure: 0.35},
		{t: T.kirilma + 0.3, d: {x: 1040, y: 1760, cap: 520}, sure: 1.0},
	]);
	const mogolR = bakisDuzelt(
		ruhAl(t, [
			[0, {ifade: 'kisik', bakis: [-0.6, -0.2]}],
			[T.golgeBuyur, {ifade: 'iri', bakis: [-0.3, -1]}],
			[T.britanyaIner, {ifade: 'iri', bakis: [-1, -0.5], ter: 1}],
			...ORTAK_SON,
		]),
		mogolK.x,
		t,
	);
	// Britanya: once golgesi buyur, sonra iner
	const bInis = inis(t, T.britanyaIner, 0.32);
	const britK = konum(t, [
		{t: 0, d: {x: 560, y: 1585, cap: 560}},
		{t: T.ispanyaGelir + 0.3, d: {x: 840, y: 1620, cap: 480}, sure: 0.35, ziplama: 30},
		{t: T.kirilma + 0.3, d: {x: 60, y: 1780, cap: 600}, sure: 1.0},
	]);
	const britR = bakisDuzelt(
		ruhAl(t, [
			[0, {ifade: 'kisik', bakis: [0, -0.2]}],
			[T.ispanyaGelir + 0.4, {ifade: 'kisik', bakis: [-1, 0.1]}],
			...ORTAK_SON,
		]),
		britK.x,
		t,
	);
	const golgeBuyu = t >= T.golgeBuyur && t < T.britanyaIner ? il(t, T.golgeBuyur, T.britanyaIner - T.golgeBuyur, Easing.in(Easing.quad)) : 0;
	// Ispanya: soldan yuvarlanarak gelir (tam bir tur)
	const ispCap = 280;
	const ispHedef = 310;
	const ispBas = ispHedef - Math.PI * ispCap;
	const ispU = il(t, T.ispanyaGelir, 0.75, Easing.out(Easing.quad));
	const ispK = konum(t, [
		{t: 0, d: {x: ispBas + (ispHedef - ispBas) * ispU, y: 1610, cap: ispCap}},
		{t: T.kirilma + 0.3, d: {x: 760, y: 1800, cap: 210}, sure: 1.0},
	]);
	const ispX = t < T.kirilma + 0.3 ? ispBas + (ispHedef - ispBas) * ispU : ispK.x;
	const ispEgim = t < T.kirilma ? ((ispX - ispBas) / (Math.PI * ispCap)) * 360 : 0;
	const ispR = bakisDuzelt(
		ruhAl(t, [
			[0, {ifade: 'normal', bakis: [1, 0]}],
			[T.ispanyaGelir + 0.8, {ifade: 'kisik', bakis: [0.8, -0.3]}],
			...ORTAK_SON,
		]),
		ispX,
		t,
	);
	// Vatikan: haritanin uzerinde, sinirinin ortasinda
	const d = ekranDonusumu(kamera, ODAK);
	const [vx, vy] = d(VATIKAN.merkez[0], VATIKAN.merkez[1]);
	const vU = il(t, T.vatikanVaris + 0.15, 0.4, Easing.out(Easing.back(2.2)));
	const vCap = 50 * vU;
	const vR = ruhAl(t, [
		[0, {ifade: 'normal', bakis: [0, 0]}],
		[T.takipciEtiketi, {ifade: 'kisik', bakis: [0, 0]}],
	]);
	const halka = t >= T.vatikanVaris - 0.2 ? il(t, T.vatikanVaris - 0.2, 0.5) : 0;
	const halkaR = 92 + 8 * Math.sin(t * 6);

	const ezil = (t: number, tohum: number) => vurusEzilme(t) + 0.012 * Math.sin(t * 4.2 + tohum);
	const sok = (an: number) => (t >= an ? 60 * Math.exp(-(t - an) * 7) * Math.abs(Math.cos((t - an) * 14)) : 0);

	return (
		<AbsoluteFill>
			{/* Vatikan isinlari, halkasi ve topu */}
			<Isinlar t={t} x={vx} y={vy} />
			{halka > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<circle cx={vx} cy={vy} r={halkaR * (0.6 + 0.4 * halka)} fill="none" stroke={ALTIN} strokeWidth={14} opacity={0.35 * halka} style={{filter: 'blur(6px)'}} />
					<circle cx={vx} cy={vy} r={halkaR * (0.6 + 0.4 * halka)} fill="none" stroke={ALTIN} strokeWidth={5} opacity={halka} />
				</svg>
			) : null}
			{vU > 0 ? (
				<UlkeTopu x={vx} y={vy + vCap / 2} cap={vCap} zemin={ZEMIN.vatikan} ifade={vR.ifade} kirpma={kirp(t, 3)} golge={false} ezilme={ezil(t, 5)} gozOlcegi={1.05} />
			) : null}
			{/* Britanya golgesi (inmeden once) */}
			{golgeBuyu > 0 ? (
				<div
					style={{
						position: 'absolute',
						left: 560 - 300 * golgeBuyu,
						top: 1560,
						width: 600 * golgeBuyu,
						height: 90 * golgeBuyu,
						borderRadius: '50%',
						background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.25) 60%, rgba(0,0,0,0) 75%)',
					}}
				/>
			) : null}
			{/* Mogollar */}
			{mInis.gorunur ? (
				<UlkeTopu
					x={mogolK.x}
					y={mogolK.y + mInis.dy - gulmeZip(t, 1.3) - sok(T.ikinciGiris + 0.04)}
					cap={mogolK.cap}
					zemin={ZEMIN.mogol}
					icerik={<TopAmblemi cap={mogolK.cap} tur="mogol" kimlik="mogol-v" />}
					ifade={mogolR.ifade}
					bakis={mogolR.bakis}
					ter={mogolR.ter}
					kirpma={kirp(t, 1)}
					ezilme={mInis.ez + ezil(t, 1)}
				/>
			) : null}
			{/* Britanya */}
			{bInis.gorunur ? (
				<UlkeTopu
					x={britK.x}
					y={britK.y + bInis.dy - gulmeZip(t, 0.7) - sok(T.ikinciGiris + 0.02)}
					cap={britK.cap}
					zemin={ZEMIN.britanya}
					ifade={britR.ifade}
					bakis={britR.bakis}
					ter={britR.ter}
					kirpma={kirp(t, 4)}
					ezilme={bInis.ez + ezil(t, 4)}
				/>
			) : null}
			{/* Ispanya */}
			{t >= T.ispanyaGelir ? (
				<UlkeTopu
					x={ispX}
					y={ispK.y - gulmeZip(t, 2.1) - sok(T.ikinciGiris + 0.08)}
					cap={ispK.cap}
					zemin={ZEMIN.ispanya}
					ifade={ispR.ifade}
					bakis={ispR.bakis}
					ter={ispR.ter}
					egim={ispEgim}
					kirpma={kirp(t, 2)}
					ezilme={ezil(t, 2)}
				/>
			) : null}
			{/* Roma */}
			<UlkeTopu
				x={romaK.x}
				y={romaK.y - gulmeZip(t, 0) - sok(T.ikinciGiris)}
				cap={romaK.cap}
				zemin={ZEMIN.roma}
				icerik={<TopAmblemi cap={romaK.cap} tur="roma" kimlik="roma-v" />}
				ifade={romaR.ifade}
				bakis={romaR.bakis}
				ter={romaR.ter}
				kirpma={kirp(t, 0)}
				ezilme={ezil(t, 0) + (t >= 0 ? 0 : 0)}
			/>
			{/* isim etiketleri */}
			<Etiket x={romaK.x} y={romaK.y + 14} metin="ROME" opaklik={etiketOpak} />
			{mInis.gorunur ? <Etiket x={Math.min(mogolK.x, 900)} y={mogolK.y + 14} metin="MONGOLS" opaklik={etiketOpak * il(t, T.mogolIner, 0.2) * (1 - il(t, T.ispanyaGelir, 0.3))} /> : null}
			{bInis.gorunur ? <Etiket x={britK.x} y={britK.y + 14} metin="BRITAIN" opaklik={etiketOpak * il(t, T.britanyaIner, 0.2)} /> : null}
			{t >= T.ispanyaGelir ? <Etiket x={ispX} y={ispK.y + 14} metin="SPAIN" opaklik={etiketOpak * il(t, T.ispanyaGelir + 0.5, 0.2)} /> : null}
			{vU > 0 ? <Etiket x={vx} y={vy + halkaR + 14} metin="VATICAN CITY" opaklik={il(t, T.vatikanVaris + 0.3, 0.3)} boyut={28} /> : null}
			{/* gulme */}
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<Ha key={i} t={t} an={T.gulme + 0.05 + i * VURUS * 0.5} x={[300, 860, 560, 200, 760, 960][i]} y={[1200, 1250, 1330, 1300, 1520, 1180][i]} />
			))}
			{/* konusma balonlari */}
			<Balon x={ispHedef + 20} y={1610 - ispCap - 20} genislik={450} kuyruk={0.3} boyut={42} ilerleme={il(t, T.ispanyaBalon, 0.3) * (1 - il(t, T.kirilma - 0.3, 0.3))}>
				<span style={{fontStyle: 'italic'}}>“The sun never sets”</span>…
				<br />
				they said it about <span style={{color: '#B01E26'}}>ME</span> first.
			</Balon>
			<Balon x={romaK.x} y={romaK.y - romaK.cap - 24} genislik={560} kuyruk={0.42} ilerleme={il(t, T.romaBalon, 0.3)}>
				Wait… that’s <span style={{color: '#B01E26'}}>IN</span> Rome?
			</Balon>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- sayac
const bicim = (v: number) => (v >= 100 ? Math.round(v).toLocaleString('en-US') : v.toFixed(2));

const sayacDurumu = (t: number): {etiket: string; deger: number} => {
	if (t < T.mogolIner + 0.05) return {etiket: SAYAC.roma.etiket, deger: SAYAC.roma.deger};
	if (t < T.britanyaIner) return {etiket: SAYAC.mogol.etiket, deger: interpolate(il(t, T.mogolIner + 0.15, 1.3), [0, 1], [SAYAC.roma.deger, SAYAC.mogol.deger])};
	if (t < T.kirilma) return {etiket: SAYAC.britanya.etiket, deger: interpolate(il(t, T.britanyaIner + 0.12, T.britanyaTirmanis), [0, 1], [SAYAC.mogol.deger, SAYAC.britanya.deger])};
	if (t < T.vatikanVaris) return {etiket: 'AND THEN…', deger: SAYAC.britanya.deger};
	const u = il(t, T.sayacDuser, 1.3, Easing.inOut(Easing.cubic));
	const deger = Math.exp(Math.log(SAYAC.britanya.deger) + (Math.log(SAYAC.vatikan.deger) - Math.log(SAYAC.britanya.deger)) * u);
	return {etiket: SAYAC.vatikan.etiket, deger};
};

const Ust: React.FC<{t: number}> = ({t}) => {
	const s = sayacDurumu(t);
	const bitis = il(t, T.son - 0.2, 0.3);
	const kanca = 1 - il(t, T.kirilma, 0.4);
	const takipci = il(t, T.takipciEtiketi, 0.3);
	const vurus = il(t, T.ikinciGiris, 0.22, Easing.out(Easing.back(2.4)));
	// sayi degistiginde kucuk nabiz
	const nabiz = [T.mogolIner + 0.15, T.britanyaIner + 0.12, T.sayacDuser].reduce((a, an) => a + (t >= an && t < an + 0.5 ? 0.06 * Math.sin(((t - an) / 0.5) * Math.PI) : 0), 0);
	return (
		<AbsoluteFill style={{opacity: 1 - bitis}}>
			{/* yalnizca yazinin arkasinda yerel golge (Kural 14) */}
			<div style={{position: 'absolute', left: 0, top: 0, width: W, height: 760, background: 'linear-gradient(180deg, rgba(5,9,16,0.66) 0%, rgba(5,9,16,0.42) 48%, rgba(5,9,16,0) 100%)'}} />
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 128,
					textAlign: 'center',
					fontFamily: yaziTipleri.metin,
					fontWeight: 700,
					fontSize: 66,
					letterSpacing: 1,
					color: '#FFFFFF',
					textShadow: '0 4px 18px rgba(0,0,0,0.8)',
					opacity: kanca,
				}}
			>
				BIGGEST EMPIRE EVER?
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 232, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 42, letterSpacing: 5, color: ALTIN, textShadow: '0 3px 12px rgba(0,0,0,0.85)'}}>
				{s.etiket}
			</div>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 282,
					textAlign: 'center',
					fontFamily: yaziTipleri.metin,
					fontWeight: 700,
					fontSize: 122,
					lineHeight: 1,
					fontVariantNumeric: 'tabular-nums',
					color: '#FFFFFF',
					textShadow: `0 6px 26px rgba(0,0,0,0.85), 0 0 ${22 + 160 * nabiz}px rgba(237,203,107,${(0.45 + 4 * nabiz).toFixed(2)})`,
					transform: `scale(${1 + nabiz})`,
				}}
			>
				{bicim(s.deger)}
				<span style={{fontSize: 64, color: ALTIN, marginLeft: 14}}>km²</span>
			</div>
			{takipci > 0 ? (
				<>
					<div style={{position: 'absolute', left: 0, right: 0, top: 452, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 42, letterSpacing: 5, color: ALTIN, opacity: takipci, textShadow: '0 3px 12px rgba(0,0,0,0.85)'}}>
						FOLLOWERS
					</div>
					<div
						style={{
							position: 'absolute',
							left: 0,
							right: 0,
							top: 502,
							textAlign: 'center',
							fontFamily: yaziTipleri.metin,
							fontWeight: 700,
							fontSize: 122,
							lineHeight: 1,
							fontVariantNumeric: 'tabular-nums',
							color: vurus > 0 ? '#FFFFFF' : 'rgba(255,255,255,0.75)',
							textShadow: `0 6px 26px rgba(0,0,0,0.85)${vurus > 0 ? `, 0 0 ${30 * vurus}px rgba(237,203,107,0.85)` : ''}`,
							transform: `scale(${vurus > 0 ? 1 + 0.5 * (1 - vurus) + 0.04 * Math.sin(Math.min(1, (t - T.ikinciGiris) / 0.4) * Math.PI) : 1})`,
						}}
					>
						{vurus > 0 ? SAYAC.takipci.toLocaleString('en-US') : '?'.repeat(1 + Math.floor(((t - T.takipciEtiketi) / VURUS) % 4))}
					</div>
					{vurus > 0 ? (
						<div style={{position: 'absolute', left: 0, right: 0, top: 636, textAlign: 'center', fontFamily: yaziTipleri.metin, fontWeight: 500, fontSize: 30, color: 'rgba(255,255,255,0.92)', textShadow: '0 2px 10px rgba(0,0,0,0.9)', opacity: il(t, T.ikinciGiris + 0.3, 0.3)}}>
							Catholics worldwide (2024)
						</div>
					) : null}
				</>
			) : null}
		</AbsoluteFill>
	);
};

const Son: React.FC<{t: number}> = ({t}) => {
	const u = il(t, T.son, 0.3, Easing.out(Easing.back(1.8)));
	if (u <= 0) return null;
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: 0, top: 0, width: W, height: 720, background: 'linear-gradient(180deg, rgba(5,9,16,0.7) 0%, rgba(5,9,16,0.45) 50%, rgba(5,9,16,0) 100%)', opacity: Math.min(1, u)}} />
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 170,
					textAlign: 'center',
					fontFamily: yaziTipleri.baslik,
					fontWeight: 800,
					fontSize: 150,
					lineHeight: 0.98,
					color: '#FFFFFF',
					textShadow: '0 8px 34px rgba(0,0,0,0.9)',
					transform: `scale(${u})`,
				}}
			>
				WHO REALLY
				<br />
				<span style={{color: ALTIN}}>WON?</span>
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- efektler
// inis ve vurus anlarinda tum ekrana kisa beyaz flas (karartma degil, parlama; Kural 14)
const FLASLAR: [number, number][] = [
	[T.mogolIner, 0.32],
	[T.britanyaIner, 0.5],
	[T.ispanyaGelir + 0.15, 0.22],
	[T.vatikanVaris + 0.15, 0.3],
	[T.sayacDuser + 1.3, 0.22],
	[T.ikinciGiris, 0.55],
	[T.son, 0.3],
];
const Flas: React.FC<{t: number}> = ({t}) => {
	const o = FLASLAR.reduce((a, [an, g]) => a + (t >= an && t < an + 0.6 ? g * Math.exp(-(t - an) * 9) : 0), 0);
	return o > 0.004 ? <AbsoluteFill style={{background: '#FFFFFF', opacity: Math.min(0.7, o)}} /> : null;
};

// yere inen topun etrafinda genisleyen halka (sok dalgasi)
const SOKLAR: {an: number; x: number; y: number; r: number}[] = [
	{an: T.mogolIner, x: 660, y: 1560, r: 520},
	{an: T.britanyaIner, x: 560, y: 1585, r: 760},
];
const SokDalgasi: React.FC<{t: number}> = ({t}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
		{SOKLAR.map(({an, x, y, r}) => {
			const d = t - an;
			if (d < 0 || d > 0.75) return null;
			const u = Easing.out(Easing.cubic)(d / 0.75);
			return (
				<g key={an} opacity={1 - d / 0.75}>
					<ellipse cx={x} cy={y} rx={r * u} ry={r * u * 0.24} fill="none" stroke={ALTIN} strokeWidth={26} style={{filter: 'blur(10px)'}} />
					<ellipse cx={x} cy={y} rx={r * u} ry={r * u * 0.24} fill="none" stroke="#FFFFFF" strokeWidth={7} />
				</g>
			);
		})}
	</svg>
);

// sayac degistiginde altin kivilcimlar (merkezden disari sacilir, yercekimiyle duser)
const KIVILCIMLAR: {an: number; x: number; y: number}[] = [
	{an: T.mogolIner + 1.45, x: 540, y: 340},
	{an: T.britanyaIner + 0.12 + T.britanyaTirmanis, x: 540, y: 340},
	{an: T.sayacDuser + 1.3, x: 540, y: 340},
	{an: T.ikinciGiris, x: 540, y: 560},
];
const Kivilcim: React.FC<{t: number}> = ({t}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
		{KIVILCIMLAR.flatMap(({an, x, y}) => {
			const d = t - an;
			if (d < 0 || d > 1.1) return [];
			return Array.from({length: 34}, (_, i) => {
				const aci = random(`kv-a-${an}-${i}`) * Math.PI * 2;
				const hiz = 380 + random(`kv-h-${an}-${i}`) * 620;
				const px = x + Math.cos(aci) * hiz * d * 0.9;
				const py = y + Math.sin(aci) * hiz * d * 0.55 + 520 * d * d;
				const r = (5 + random(`kv-r-${an}-${i}`) * 9) * (1 - d / 1.1);
				const renk = i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#FFE79A' : ALTIN;
				return <path key={`${an}-${i}`} d={`M${px},${py - r * 1.6} L${px + r * 0.6},${py} L${px},${py + r * 1.6} L${px - r * 0.6},${py} Z`} fill={renk} style={{filter: 'drop-shadow(0 0 6px rgba(255,236,160,0.95))'}} />;
			});
		})}
	</svg>
);

// Vatikan'in arkasinda donen altin isinlar (ters kosenin "kutsal" isigi)
const Isinlar: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => {
	const o = il(t, T.vatikanVaris, 0.5) * (0.5 + 0.5 * il(t, T.ikinciGiris, 0.25)) * (1 - il(t, T.romaBalon - 0.3, 0.8));
	if (o <= 0) return null;
	const R = 760 + 140 * il(t, T.ikinciGiris, 0.4, Easing.out(Easing.back(2)));
	const don = t * 14;
	return (
		<div
			style={{
				position: 'absolute',
				left: x - R,
				top: y - R,
				width: R * 2,
				height: R * 2,
				borderRadius: '50%',
				opacity: o,
				background: `repeating-conic-gradient(from ${don}deg, rgba(255,236,160,0.55) 0deg 7deg, rgba(255,236,160,0) 7deg 18deg)`,
				maskImage: 'radial-gradient(circle, #000 6%, rgba(0,0,0,0.7) 30%, rgba(0,0,0,0) 70%)',
				WebkitMaskImage: 'radial-gradient(circle, #000 6%, rgba(0,0,0,0.7) 30%, rgba(0,0,0,0) 70%)',
				mixBlendMode: 'screen',
			}}
		/>
	);
};

const Filigran: React.FC = () => (
	<div style={{position: 'absolute', left: 0, right: 0, top: 1846, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 24, letterSpacing: '0.42em', color: '#F2EAD6', opacity: 0.42, textShadow: '0 2px 8px rgba(0,0,0,0.8)'}}>
		YASAR NIGIZ
	</div>
);

export const ImparatorlukVideo: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const kamera = kameraAl(t);
	const [sx, sy] = sarsinti(t);
	const zum = 1.02 + 0.014 * vurusNabzi(t);
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zum})`}}>
				<AbsoluteFill style={enlemMaskesi(kamera, ODAK)}>
					<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={ODAK} gorunum={gorunumAl(kamera.olcek)} />
					<Topraklar t={t} kamera={kamera} />
				</AbsoluteFill>
				<SokDalgasi t={t} />
				<Karakterler t={t} kamera={kamera} />
			</AbsoluteFill>
			<Ust t={t} />
			<Kivilcim t={t} />
			<Son t={t} />
			<Flas t={t} />
			<Filigran />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kapak (Kural 17: ilk tasarlanan)
// Dunya haritasinda imparatorluklarin renkli topraklari; Italya'daki buyutec halkasindan cikan icteki dairede Roma'nin uydu
// goruntusu ve minicik Vatikan topu. Altta dev toplar o daireye bakar. Yazi: "WHO REALLY WON?" (Kural 15: en fazla 4 kelime).
export const ImparatorlukKapak: React.FC = () => {
	const kamera = kam(30, 8, 5.1);
	const odak: [number, number] = [540, 930];
	const d = ekranDonusumu(kamera, odak);
	const [ix, iy] = d(...lonLatDunya(12.45, 41.9));
	const ic = {x: 760, y: 1085, r: 178};
	const icKamera: Kamera = {x: VATIKAN.merkez[0], y: VATIKAN.merkez[1] + 0.0012, olcek: 3600};
	const icOdak: [number, number] = [ic.r, ic.r];
	const icD = ekranDonusumu(icKamera, icOdak);
	const [vx, vy] = icD(VATIKAN.merkez[0], VATIKAN.merkez[1]);
	const dolgu = (bolge: SinirBolgesi, bayrak: BayrakTanimi, ek: Partial<React.ComponentProps<typeof BayrakDolgu>> = {}) => (
		<BayrakDolgu key={bolge.id} bolge={bolge} bayrak={bayrak} donustur={d} olcek={kamera.olcek} opaklik={0.96} gorunum={DOLGU_GORUNUM} kumas={{guc: 0.12, faz: 0.2, dalgaBoyu: 20}} {...ek} />
	);
	return (
		<AbsoluteFill style={{backgroundColor: OKYANUS}}>
			<AbsoluteFill style={enlemMaskesi(kamera, odak)}>
				<UyduTaban mozaikler={MOZAIKLER} kamera={kamera} odak={odak} gorunum={{...GORUNUM, parlaklik: 1.2, doygunluk: 1.2}} />
				{dolgu(B('ROMA', 'roma'), DOLGU.roma)}
				{dolgu(B('MOGOL', 'mogol'), DOLGU.mogol)}
				{BRITANYA_PARCALARI.map(([b]) => dolgu(b, DOLGU.britanya))}
			</AbsoluteFill>
			{/* buyutec: Italya'daki halka ve ic daire */}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<line x1={ix} y1={iy} x2={ic.x - ic.r * 0.72} y2={ic.y - ic.r * 0.69} stroke={ALTIN} strokeWidth={6} />
				<circle cx={ix} cy={iy} r={22} fill="none" stroke={ALTIN} strokeWidth={6} />
				<circle cx={ic.x} cy={ic.y} r={ic.r + 6} fill="none" stroke={ALTIN} strokeWidth={22} opacity={0.4} style={{filter: 'blur(9px)'}} />
			</svg>
			<div style={{position: 'absolute', left: ic.x - ic.r, top: ic.y - ic.r, width: ic.r * 2, height: ic.r * 2, borderRadius: '50%', overflow: 'hidden', border: `8px solid ${ALTIN}`, boxShadow: '0 14px 40px rgba(0,0,0,0.55)'}}>
				<UyduTaban mozaikler={MOZAIKLER} kamera={icKamera} odak={icOdak} gorunum={{...GORUNUM, parlaklik: 1.25, doygunluk: 1.3, kontrast: 1.08}} />
				<BayrakDolgu bolge={VATIKAN} bayrak={DOLGU.vatikan} donustur={icD} olcek={icKamera.olcek} opaklik={0.95} gorunum={{...DOLGU_GORUNUM, kenarKalinlik: 3, golge: null}} />
				<UlkeTopu x={vx} y={vy + 30} cap={60} zemin={ZEMIN.vatikan} ifade="kisik" golge={false} />
				<div style={{position: 'absolute', left: 0, right: 0, top: ic.r * 1.42, textAlign: 'center'}}>
					<span style={{padding: '4px 16px', borderRadius: 24, background: 'rgba(10,14,22,0.8)', color: '#FFFFFF', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 32, letterSpacing: 2}}>0.44 km²</span>
				</div>
			</div>
			{/* yazinin arkasinda yerel golge */}
			<div style={{position: 'absolute', left: 0, top: 0, width: W, height: 640, background: 'linear-gradient(180deg, rgba(5,9,16,0.7) 0%, rgba(5,9,16,0.45) 55%, rgba(5,9,16,0) 100%)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 44, letterSpacing: 7, color: ALTIN, textShadow: '0 3px 12px rgba(0,0,0,0.85)'}}>
				EMPIRES · BY SIZE
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 192, textAlign: 'center', fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 158, lineHeight: 0.96, color: '#FFFFFF', textShadow: '0 8px 34px rgba(0,0,0,0.9)'}}>
				WHO REALLY
				<br />
				<span style={{color: ALTIN}}>WON?</span>
			</div>
			{/* devler: hepsi icteki daireye bakar */}
			<UlkeTopu x={170} y={1990} cap={720} zemin={ZEMIN.britanya} ifade="iri" bakis={[1, -1]} ter={1} />
			<UlkeTopu x={1000} y={1990} cap={560} zemin={ZEMIN.mogol} icerik={<TopAmblemi cap={560} tur="mogol" kimlik="mogol-k" />} ifade="iri" bakis={[-0.5, -1]} ter={1} />
			<UlkeTopu x={600} y={1965} cap={400} zemin={ZEMIN.roma} icerik={<TopAmblemi cap={400} tur="roma" kimlik="roma-k" />} ifade="iri" bakis={[0.5, -1]} />
		</AbsoluteFill>
	);
};

export const ImparatorlukKompozisyonlari: React.FC = () => (
	<>
		<Composition id="ImparatorlukYarisi" component={ImparatorlukVideo} durationInFrames={Math.round(SURE * FPS)} fps={FPS} width={W} height={H} />
		<Still id="ImparatorlukKapak" component={ImparatorlukKapak} width={W} height={H} />
	</>
);
