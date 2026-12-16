// Kore Savasi ek Shorts'lari (9:16): "Seul dort kez el degistirdi" (KoreSeul) ve "taraf degistiren iki sehir" (KoreKaesong).
// Uzun videonun harita motoru (Harita.tsx) her Shorts'ta kendi dikey kurgusuyla kullanilir (Kural 9: her Shorts ayri
// kompozisyon ve akis). Anlatim kanal sesidir; kelime altyazisi Araclar/KelimeZamanla.py ciktisidir. Ses Remotion'a girmez
// (Kural 3, 6); muzik Kural 7 geregi YouTube Shorts ses kutuphanesinden eklenir. Son kare acilis karesine doner (dongu).
import React, {useMemo} from 'react';
import {AbsoluteFill, Composition, useCurrentFrame} from 'remotion';
import {yumusak} from '../../Ortak/Video/Anim';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {KelimeAltyazi, ZamanliKelime, obeklereBol} from '../../Ortak/Video/KelimeAltyazi';
import seulZaman from '../../../../Videolar/Shorts/KoreSeul/Ses/Zamanlama.json';
import seulKelime from '../../../../Videolar/Shorts/KoreSeul/Ses/Kelimeler.json';
import kaesongZaman from '../../../../Videolar/Shorts/KoreKaesong/Ses/Zamanlama.json';
import kaesongKelime from '../../../../Videolar/Shorts/KoreKaesong/Ses/Kelimeler.json';
import {CepheAnahtari, HaritaPlani, KoreHaritasi, MDL, Oge} from './Harita';
import {CEPHE, DENIZDEN, N} from './HaritaVeri';
import {harita1Plani} from './HaritaPlani';
import {KIS_UYDU, R, SAVAS_UYDU, Y} from './Stil';

const FPS = 30;
const k01 = (v: number) => Math.max(0, Math.min(1, v));
const yum = (v: number) => yumusak(k01(v));

type ZSahne = {id: string; bas: number; son: number; cumleler: {metin: string; bas: number; son: number}[]};
type Zaman = {toplam: number; sahneler: ZSahne[]};
type Kelimeler = {kelimeler: (ZamanliKelime & {cumle: number})[]};

// Zaman yardimcilari: T (cumle basi), TK (kelime ani, Whisper kelime zamanlarindan)
const zamanYardimcisi = (zv: unknown, kv: unknown) => {
	const Z = zv as Zaman;
	const K = kv as Kelimeler;
	const sh = (id: string) => Z.sahneler.find((s) => s.id === id)!;
	const T = (id: string, c = 0, o = 0) => sh(id).cumleler[c].bas + o;
	const TK = (id: string, c: number, kelime: string, o = 0) => {
		const once = Z.sahneler.slice(0, Z.sahneler.findIndex((s) => s.id === id)).reduce((n, s) => n + s.cumleler.length, 0) + c;
		const x = K.kelimeler.find((w) => w.cumle === once && w.k.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(kelime));
		return (x ? x.bas : T(id, c)) + o;
	};
	return {T, TK, toplam: Z.toplam + 0.4, kelimeler: K.kelimeler};
};

const ALTYAZI = {
	yaziTipi: Y.baslik,
	agirlik: 800,
	boyut: 74,
	renk: R.yazi,
	vurguRengi: R.altin,
	golge: '0 4px 18px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)',
	enFazlaKarakter: 18,
	enFazlaKelime: 3,
	genislik: 900,
	merkezY: 1400,
	merkezX: 540,
	girisSn: 0.12,
	buyuklesme: 0.05,
};

// Ortak dikey cerceve: harita, ust/alt karartma, acilis ve kapanis basligi (dongu), kelime altyazisi
const DikeyCerceve: React.FC<{t: number; plan: HaritaPlani; kelimeler: ZamanliKelime[]; toplam: number; ust: string; satir1: string; satir2: string; ek?: React.ReactNode}> = ({t, plan, kelimeler, toplam, ust, satir1, satir2, ek}) => {
	const obekler = useMemo(() => obeklereBol(kelimeler, ALTYAZI.enFazlaKarakter, ALTYAZI.enFazlaKelime), [kelimeler]);
	const baslikO = Math.max(1 - yum((t - 1.6) / 0.5), yum((t - (toplam - 1.6)) / 0.6));
	return (
		<AbsoluteFill style={{backgroundColor: R.zemin}}>
			<KoreHaritasi t={t} plan={plan} W={1080} H={1920} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,6,11,0.78) 0%, rgba(4,6,11,0) 26%, rgba(4,6,11,0) 62%, rgba(4,6,11,0.72) 100%)'}} />
			{ek}
			{baslikO > 0.001 ? (
				<div style={{position: 'absolute', left: 70, right: 70, top: 190, opacity: baslikO, textAlign: 'center'}}>
					<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 36, letterSpacing: 10, color: R.altin, textShadow: R.golge}}>{ust}</div>
					<div style={{marginTop: 14, fontFamily: Y.baslik, fontWeight: 800, fontSize: 104, lineHeight: 1.02, color: R.yazi, textShadow: '0 6px 30px rgba(0,0,0,0.9)'}}>
						{satir1}
						<br />
						<span style={{color: R.altin}}>{satir2}</span>
					</div>
				</div>
			) : null}
			<KelimeAltyazi obekler={obekler} t={t} gorunum={ALTYAZI} opaklik={1 - baslikO} />
			<FilmGreni yogunluk={0.07} tohum={11} />
		</AbsoluteFill>
	);
};

// Buyuk tarih ve sayac karti (Seul Shorts'u): el degistirme sirasi, tarih ve yeni sahip
const DegisimKarti: React.FC<{t: number; olaylar: {t: number; tarih: string; sahip: string; renk: string}[]}> = ({t, olaylar}) => {
	const aktif = olaylar.filter((o) => t >= o.t);
	if (!aktif.length) return null;
	const son = aktif[aktif.length - 1];
	const g = yum((t - son.t) / 0.35);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center'}}>
			<div style={{display: 'flex', justifyContent: 'center', gap: 22, marginBottom: 24}}>
				{olaylar.map((o, i) => (
					<div key={i} style={{width: 34, height: 34, borderRadius: 17, border: `3px solid ${t >= o.t ? o.renk : 'rgba(216,220,226,0.5)'}`, background: t >= o.t ? o.renk : 'transparent', boxShadow: t >= o.t ? `0 0 18px ${o.renk}` : 'none'}} />
				))}
			</div>
			<div style={{opacity: g, transform: `scale(${0.94 + 0.06 * g})`}}>
				<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 40, letterSpacing: 10, color: R.yazi, textShadow: R.golge}}>{son.tarih}</div>
				<div style={{marginTop: 8, fontFamily: Y.baslik, fontWeight: 800, fontSize: 76, color: son.renk, textShadow: '0 4px 24px rgba(0,0,0,0.9)'}}>{son.sahip}</div>
			</div>
		</div>
	);
};

// ---------- KoreSeul ----------
const SEUL = zamanYardimcisi(seulZaman, seulKelime);
const seulPlani = (): HaritaPlani => {
	const {T, TK} = SEUL;
	const temel = harita1Plani();
	const SEUL_KUTU: [number, number, number, number] = [126.1, 36.7, 127.9, 38.5];
	const P38 = CEPHE('1950-06-25');
	const cephe: CepheAnahtari[] = [
		{t: 0, cizgi: CEPHE('1953-07-27')},
		{t: 1.6, cizgi: P38, gecis: 0.8},
		{t: T('K1', 0, 1.2), cizgi: P38},
		{t: T('K1', 0, 3.2), cizgi: CEPHE('1950-07-05'), gecis: 2.0},
		{t: T('K2', 0, 0.4), cizgi: DENIZDEN(CEPHE('1950-09-15')), gecis: 1.0},
		{t: TK('K2', 0, 'took', 0.4), cizgi: CEPHE('1950-11-24'), gecis: 1.6},
		{t: TK('K3', 0, 'took', 0.4), cizgi: CEPHE('1951-01-24'), gecis: 1.6},
		{t: TK('K4', 0, 'raised', 0.4), cizgi: CEPHE('1951-03-31'), gecis: 1.6},
		{t: T('K5', 1, 2.0), cizgi: CEPHE('1953-07-27'), gecis: 2.5},
	];
	return {
		...temel,
		kamera: [{t: 0, kutu: SEUL_KUTU}, {t: SEUL.toplam, kutu: [126.15, 36.75, 127.85, 38.45], gecis: SEUL.toplam - 0.5}],
		taban: [{t: 0, kagit: 0, gece: 0}],
		cephe,
		toprak: () => ({kuzey: 1, guney: 1}),
		cepheCizgisi: (t) => yum((t - 0.2) / 0.5),
		paralel: (t) => ({ciz: 1, silinme: yum((t - T('K1', 0, 1.0)) / 1.2), kalinlik: 4, opaklik: 1 - yum((t - T('K5', 1, 0)) / 1), kalem: false}),
		dmz: () => 0,
		mdl: () => 0,
		uydu: () => SAVAS_UYDU,
		ogeler: [{tur: 'isaret', bas: 0, lonlat: N('seoul'), etiket: 'Seoul', renk: R.altin, nabiz: true, yon: 'sag', boyut: 54} as Oge],
	};
};
export const KoreSeulShorts: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const plan = useMemo(() => seulPlani(), []);
	const {TK} = SEUL;
	const olaylar = [
		{t: TK('K1', 0, 'fell', 0), tarih: '28 JUNE 1950', sahip: 'North Korea', renk: R.kuzey},
		{t: TK('K2', 0, 'took', 0), tarih: '28 SEPTEMBER 1950', sahip: 'UN forces', renk: R.guney},
		{t: TK('K3', 0, 'took', 0), tarih: '4 JANUARY 1951', sahip: 'China and North Korea', renk: R.cin},
		{t: TK('K4', 0, 'raised', 0), tarih: 'MID-MARCH 1951', sahip: 'UN forces', renk: R.guney},
	];
	const kartO = Math.min(yum((t - olaylar[0].t + 0.2) / 0.4), 1 - yum((t - (SEUL.toplam - 2.2)) / 0.5));
	return (
		<DikeyCerceve
			t={t}
			plan={plan}
			kelimeler={SEUL.kelimeler}
			toplam={SEUL.toplam}
			ust="SEOUL · 1950 – 1951"
			satir1="Lost and retaken."
			satir2="Twice."
			ek={<div style={{opacity: kartO}}><DegisimKarti t={t} olaylar={olaylar} /></div>}
		/>
	);
};

// ---------- KoreKaesong ----------
const KAESONG = zamanYardimcisi(kaesongZaman, kaesongKelime);
const kaesongPlani = (): HaritaPlani => {
	const {T, TK} = KAESONG;
	const temel = harita1Plani();
	const GENIS: [number, number, number, number] = [125.95, 36.8, 129.15, 39.3];
	const BATI: [number, number, number, number] = [126.15, 37.55, 127.0, 38.35];
	const DOGU: [number, number, number, number] = [128.2, 37.85, 128.9, 38.6];
	const P38 = CEPHE('1950-06-25');
	const isaretRengi = (sehir: 'kaesong' | 'sokcho', t: number) => {
		const degis = TK('K4', 0, sehir === 'kaesong' ? 'kaesong' : 'sokcho', 0);
		if (sehir === 'kaesong') return t < degis ? R.guney : R.kuzey;
		return t < degis ? R.kuzey : R.guney;
	};
	const sehirOgesi = (sehir: 'kaesong' | 'sokcho', ad: string, yon: 'sag' | 'sol'): Oge => ({
		tur: 'ozel',
		bas: 0,
		ciz: (t, d, olcek) => {
			const [x, y] = d(...(N(sehir) as [number, number]));
			const renk = isaretRengi(sehir, t);
			const degisti = t >= TK('K4', 0, sehir === 'kaesong' ? 'kaesong' : 'sokcho', 0);
			const alt = !degisti ? (sehir === 'kaesong' ? 'SOUTH KOREA · 1950' : 'NORTH KOREA · 1950') : sehir === 'kaesong' ? 'NOW IN THE NORTH' : 'NOW IN THE SOUTH';
			const s = Math.min(1.4, olcek);
			return (
				<div style={{position: 'absolute', left: x, top: y, transform: `translate(${yon === 'sag' ? '0' : '-100%'}, -50%)`}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 16, flexDirection: yon === 'sag' ? 'row' : 'row-reverse'}}>
						<div style={{width: 26 * s, height: 26 * s, borderRadius: 13 * s, background: renk, border: '3px solid rgba(0,0,0,0.6)', boxShadow: `0 0 24px ${renk}`}} />
						<div style={{textAlign: yon === 'sag' ? 'left' : 'right', textShadow: R.golge}}>
							<div style={{fontFamily: Y.baslik, fontWeight: 800, fontSize: 54, color: R.yazi, lineHeight: 1}}>{ad}</div>
							<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: renk}}>{alt}</div>
						</div>
					</div>
				</div>
			);
		},
	});
	return {
		...temel,
		kamera: [
			{t: 0, kutu: GENIS},
			{t: T('K1', 0, 1.5), kutu: BATI, gecis: 2.5},
			{t: T('K2', 0, 0.3), kutu: DOGU, gecis: 2.0},
			{t: T('K3', 0, 0.3), kutu: GENIS, gecis: 2.0},
			{t: T('K4', 1, 0.5), kutu: GENIS},
		],
		taban: [{t: 0, kagit: 0, gece: 0}],
		cephe: [{t: 0, cizgi: MDL}, {t: 1.6, cizgi: P38, gecis: 0.8}, {t: T('K3', 0, 1.5), cizgi: P38}, {t: TK('K3', 0, 'armies', 0.3), cizgi: MDL, gecis: 2.0}, {t: KAESONG.toplam - 1.2, cizgi: MDL}],
		toprak: () => ({kuzey: 1, guney: 1}),
		cepheCizgisi: () => 0,
		paralel: (t) => ({ciz: 1, silinme: 0, kalinlik: 4.5, opaklik: 1 - 0.6 * yum((t - TK('K3', 0, 'armies', 1.0)) / 1), kalem: false}),
		dmz: (t) => yum((t - T('K4', 0, 0)) / 1),
		mdl: (t) => yum((t - TK('K3', 0, 'armies', 0)) / 2),
		uydu: () => KIS_UYDU,
		ogeler: [sehirOgesi('kaesong', 'Kaesong', 'sag'), sehirOgesi('sokcho', 'Sokcho', 'sol'), {tur: 'etiket', bas: T('K1', 0, 3.0), son: T('K2', 0, 0.2), lonlat: [126.25, 38.03], metin: '38TH PARALLEL', boyut: 28, aralik: 5, renk: R.grafit, hiza: 'sol'} as Oge],
	};
};
export const KoreKaesongShorts: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const plan = useMemo(() => kaesongPlani(), []);
	return <DikeyCerceve t={t} plan={plan} kelimeler={KAESONG.kelimeler} toplam={KAESONG.toplam} ust="KOREA · 1953" satir1="Two towns." satir2="Swapped sides." />;
};

export const KoreShortsEkKompozisyonlari: React.FC = () => (
	<>
		<Composition id="KoreSeul" component={KoreSeulShorts} durationInFrames={Math.ceil(SEUL.toplam * FPS)} fps={FPS} width={1080} height={1920} />
		<Composition id="KoreKaesong" component={KoreKaesongShorts} durationInFrames={Math.ceil(KAESONG.toplam * FPS)} fps={FPS} width={1080} height={1920} />
	</>
);
