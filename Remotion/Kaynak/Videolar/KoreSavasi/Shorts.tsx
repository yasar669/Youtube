// Kore Savasi Shorts'u (9:16, 1080x1920): "tek gecede cizilen cizgi". Uzun videonun harita motoru (Harita.tsx) kendi dikey
// planiyla kullanilir. Anlatim kanal sesidir (Videolar/Shorts/KoreCizgi/Ses); kelime altyazisi Araclar/KelimeZamanla.py
// ciktisindan gelir. Ses Remotion'a girmez, FFmpeg ile birlestirilir (Kural 3, 6). Muzik Kural 7 geregi YouTube Shorts ses
// kutuphanesinden kanal sahibince eklenir. Son kare acilis karesine doner (dongu).
import React, {useMemo} from 'react';
import {AbsoluteFill, Composition, useCurrentFrame} from 'remotion';
import {yumusak} from '../../Ortak/Video/Anim';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {KelimeAltyazi, ZamanliKelime, obeklereBol} from '../../Ortak/Video/KelimeAltyazi';
import zamanlama from '../../../../Videolar/Shorts/KoreCizgi/Ses/Zamanlama.json';
import kelimeVerisi from '../../../../Videolar/Shorts/KoreCizgi/Ses/Kelimeler.json';
import {CepheAnahtari, HaritaPlani, KameraAnahtari, KoreHaritasi, MDL, ParalelDurumu, TabanAnahtari} from './Harita';
import {CEPHE, DENIZDEN, N} from './HaritaVeri';
import {harita1Plani} from './HaritaPlani';
import {KIS_UYDU, R, SAVAS_UYDU, Y} from './Stil';
import {SeulSayaci} from './Kartlar';

const FPS = 30;
type ZSahne = {id: string; bas: number; son: number; cumleler: {metin: string; bas: number; son: number}[]};
const Z = zamanlama as unknown as {toplam: number; sahneler: ZSahne[]};
const sh = (id: string) => Z.sahneler.find((s) => s.id === id)!;
const T = (id: string, c = 0, o = 0) => sh(id).cumleler[c].bas + o;
const TS = (id: string, c = 0, o = 0) => sh(id).cumleler[c].son + o;
const TK = (id: string, c: number, kelime: string, o = 0) => {
	const k = (kelimeVerisi as unknown as {kelimeler: (ZamanliKelime & {cumle: number})[]}).kelimeler;
	const once = Z.sahneler.slice(0, Z.sahneler.findIndex((s) => s.id === id)).reduce((n, s) => n + s.cumleler.length, 0) + c;
	const x = k.find((w) => w.cumle === once && w.k.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(kelime));
	return (x ? x.bas : T(id, c)) + o;
};
// Son kare acilisa doner: video toplam suresi anlatimdan 0.4 sn uzun
export const SHORTS_SN = Z.toplam + 0.4;

const k01 = (v: number) => Math.max(0, Math.min(1, v));
const yum = (v: number) => yumusak(k01(v));

// Dikey kadraj kutulari (bati, guney, dogu, kuzey): yarimada boyuna sigar
const DIKEY_KORE: [number, number, number, number] = [124.4, 33.6, 130.2, 42.9];
const DIKEY_ORTA: [number, number, number, number] = [125.0, 35.6, 129.6, 40.6];
const DIKEY_DMZ: [number, number, number, number] = [126.0, 37.0, 129.0, 39.4];

const shortsPlani = (): HaritaPlani => {
	const temel = harita1Plani();
	const P38 = CEPHE('1950-06-25');
	const kamera: KameraAnahtari[] = [
		{t: 0, kutu: DIKEY_KORE},
		{t: T('K1', 0, 1.0), kutu: DIKEY_ORTA, gecis: 3},
		{t: T('K2', 1, 0), kutu: DIKEY_KORE, gecis: 1.5},
		{t: T('K3', 0, 1.0), kutu: DIKEY_DMZ, gecis: 3},
		{t: T('K3', 1, 0.2), kutu: DIKEY_KORE, gecis: 2.5},
	];
	const taban: TabanAnahtari[] = [
		{t: 0, kagit: 0, gece: 1},
		{t: T('K1', 0, 1.2), kagit: 1, gece: 0, gecis: 0.8},
		{t: T('K2', 0, 0.6), kagit: 0, gece: 0, gecis: 0.8},
		{t: T('K3', 1, 0.0), kagit: 0, gece: 1, gecis: 1.2},
	];
	const salinim = T('K2', 1, 0);
	const cephe: CepheAnahtari[] = [
		{t: 0, cizgi: P38},
		{t: salinim, cizgi: P38},
		{t: salinim + 1.1, cizgi: DENIZDEN(CEPHE('1950-08-05')), gecis: 1.1},
		{t: salinim + 2.4, cizgi: CEPHE('1950-11-24'), gecis: 1.2},
		{t: salinim + 3.6, cizgi: CEPHE('1951-01-24'), gecis: 1.1},
		{t: salinim + 4.7, cizgi: CEPHE('1951-06-15'), gecis: 1.0},
		{t: T('K3', 0, 0.5), cizgi: MDL, gecis: 1.2},
	];
	const paralel = (t: number): ParalelDurumu => {
		// acilis karesi ve son kare: cizgi zaten cizili ve parliyor (dongu)
		if (t < T('K1', 0, 1.2)) return {ciz: 0, silinme: 0, kalinlik: 3.5, opaklik: 0, kalem: false};
		if (t < T('K3', 1, 0)) {
			const c = yum((t - TK('K1', 0, 'they', 0)) / 2.4);
			const s = yum((t - T('K2', 0, 1.2)) / 1.6);
			return {ciz: c, silinme: s, kalinlik: 4.5, opaklik: 1, kalem: c > 0 && c < 1};
		}
		return {ciz: 1, silinme: 1, kalinlik: 3.5, opaklik: 1 - yum((t - T('K3', 1, 0.2)) / 0.8), kalem: false};
	};
	return {
		...temel,
		kamera,
		taban,
		cephe,
		toprak: (t) => {
			const o = Math.min(yum((t - T('K2', 0, 0.8)) / 0.8), 1 - yum((t - T('K3', 1, 0.2)) / 1.0));
			return {kuzey: o, guney: o};
		},
		cepheCizgisi: (t) => Math.min(yum((t - T('K2', 1, -0.2)) / 0.5), 1 - yum((t - T('K3', 1, 0.0)) / 0.8)),
		paralel,
		dmz: (t) => Math.min(yum((t - TK('K3', 0, 'harder', 0)) / 0.8), 1 - yum((t - T('K3', 1, 0.2)) / 1)),
		mdl: (t) => yum((t - T('K3', 0, 0.6)) / 1.8),
		uydu: (t) => (t > T('K2', 0) ? SAVAS_UYDU : KIS_UYDU),
		ogeler: [
			{tur: 'etiket', bas: TK('K1', 1, 'chose', 0), son: T('K2', 0, 0.8), lonlat: [124.9, 38.25], metin: '38°', boyut: 54, aralik: 2, kagit: true},
			{tur: 'isaret', bas: T('K2', 1, 0), son: T('K3', 0, 0), lonlat: N('seoul'), etiket: 'Seoul', renk: R.altin, nabiz: true, yon: 'sag', boyut: 40},
			// acilis ve kapanis: bugunku sinir (ateskes hatti) karanlikla isik arasinda soluk altin bir cizgi
			{tur: 'ozel', bas: 0, son: T('K1', 0, 1.0), giris: 0.01, cikis: 0.6, ciz: (_t, d) => <AltinCizgi d={d} />},
			{tur: 'ozel', bas: T('K3', 1, 0.6), giris: 1.0, ciz: (_t, d) => <AltinCizgi d={d} />},
		],
	};
};

const AltinCizgi: React.FC<{d: (lon: number, lat: number) => [number, number]}> = ({d}) => {
	const yol = 'M' + [[125.9, 37.72] as [number, number], ...MDL, [129.0, 38.62] as [number, number]].map((q) => d(q[0], q[1]).map((v) => v.toFixed(1)).join(',')).join('L');
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<path d={yol} fill="none" stroke={R.altin} strokeOpacity={0.5} strokeWidth={18} strokeLinecap="round" style={{filter: 'blur(9px)'}} />
			<path d={yol} fill="none" stroke={R.altin} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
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
	merkezY: 1360,
	merkezX: 540,
	girisSn: 0.12,
	buyuklesme: 0.05,
};

export const KoreShorts: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const plan = useMemo(() => shortsPlani(), []);
	const obekler = useMemo(() => obeklereBol((kelimeVerisi as unknown as {kelimeler: ZamanliKelime[]}).kelimeler, ALTYAZI.enFazlaKarakter, ALTYAZI.enFazlaKelime), []);
	// acilis basligi: ilk karede konuyu soyler; son karede geri gelir (dongu)
	const baslikO = Math.max(1 - yum((t - 1.6) / 0.5), yum((t - (SHORTS_SN - 1.6)) / 0.6));
	const gecisler = [
		{t: T('K2', 1, 1.1), taraf: 'kuzey' as const},
		{t: T('K2', 1, 2.0), taraf: 'guney' as const},
		{t: T('K2', 1, 3.2), taraf: 'kuzey' as const},
		{t: T('K2', 1, 4.3), taraf: 'guney' as const},
	];
	const sayacO = Math.min(yum((t - T('K2', 1, 0.6)) / 0.4), 1 - yum((t - T('K3', 0, 0.4)) / 0.5));
	return (
		<AbsoluteFill style={{backgroundColor: R.zemin}}>
			<KoreHaritasi t={t} plan={plan} W={1080} H={1920} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,6,11,0.75) 0%, rgba(4,6,11,0) 26%, rgba(4,6,11,0) 62%, rgba(4,6,11,0.7) 100%)'}} />
			{baslikO > 0.001 ? (
				<div style={{position: 'absolute', left: 70, right: 70, top: 190, opacity: baslikO, textAlign: 'center'}}>
					<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 36, letterSpacing: 10, color: R.altin, textShadow: R.golge}}>KOREA · 1945</div>
					<div style={{marginTop: 14, fontFamily: Y.baslik, fontWeight: 800, fontSize: 104, lineHeight: 1.02, color: R.yazi, textShadow: '0 6px 30px rgba(0,0,0,0.9)'}}>
						Split in one night.
						<br />
						<span style={{color: R.altin}}>Never rejoined.</span>
					</div>
				</div>
			) : null}
			<div style={{position: 'absolute', inset: 0, transform: 'scale(1.15)', transformOrigin: '1010px 64px'}}>
				<SeulSayaci t={t} opaklik={sayacO} gecisler={gecisler} />
			</div>
			<KelimeAltyazi obekler={obekler} t={t} gorunum={ALTYAZI} opaklik={1 - baslikO} />
			<FilmGreni yogunluk={0.07} tohum={9} />
		</AbsoluteFill>
	);
};

export const KoreShortsKompozisyonu: React.FC = () => (
	<Composition id="KoreCizgi" component={KoreShorts} durationInFrames={Math.ceil(SHORTS_SN * FPS)} fps={FPS} width={1080} height={1920} />
);
