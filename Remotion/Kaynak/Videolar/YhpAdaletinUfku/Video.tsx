// YHP Konya "Adaletin Ufku" Reels (9:16, 56.6 sn): Yenilikci Hukukcular Platformu Konya Il Baskani Hasan'in Adaletin Ufku
// Hukuk Kongresi acilis konusmasindan kesitler. Muzik: Freedom (enstrumantal), 95 BPM.
// Kurgu: piyano girisinde genis plandan Hasan'a yavas itme ve acilis sorusu ("Bugun burada neden bir aradayiz?"); zil
// girisinde "Emek, dayanisma, fikir, fedakarlik" kelime kesimleri; yukseliste siyah-beyaz cevap ("Cunku hukuk yalnizca
// kanun maddelerini bilmekten ibaret degil"); muzigin sustugu anda "Bu ikisi birlikte anlam kazanir"; ritmin tam
// girisinde etkinligin kendi gorselleri ve Drive fotograflariyla vurus basina montaj (panorama, Hukuk ve Ceza Gunu afisleri,
// salon, konusmacilar, plaketler, ekip); son olarak sinematik isik gecisiyle YHP Konya kapak gorseli.
// Zamanlar ve cekimler Videolar/Reels/YhpAdaletinUfku/Veri/KurguPlani.py'den gelir (Public/.../Kurgu.json).
// Ortak altyapi (Kural 9): CekimPlakasi, FotoKesit, KelimeAltyazi, FilmGreni, MuzikIzgarasi, Anim. Turuncu kullanilmaz (Kural 12).
import React from 'react';
import {AbsoluteFill, Composition, Easing, Sequence, useCurrentFrame} from 'remotion';
import {loadFont as tinosYukle} from '@remotion/google-fonts/Tinos';
import {loadFont as montserratYukle} from '@remotion/google-fonts/Montserrat';
import {CekimPlakasi, PlakaBilgisi, pencereKamerasi} from '../../Ortak/Video/CekimPlakasi';
import {FotoKesit, FotoYerlesim, odakYorumla} from '../../Ortak/Video/FotoKesit';
import {KelimeAltyazi, KelimeAltyaziGorunumu, Obek, ZamanliKelime, obeklereBol} from '../../Ortak/Video/KelimeAltyazi';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {MuzikVerisi, muzikIzgarasi} from '../../Ortak/Video/MuzikIzgarasi';
import KurguJson from '../../../Public/Videolar/YhpAdaletinUfku/Kurgu.json';
import MuzikJson from '../../../Public/Videolar/YhpAdaletinUfku/Muzik.json';
import Genis from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Genis.json';
import Tecrube1 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Tecrube1.json';
import Tecrube2 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Tecrube2.json';
import Tecrube3 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Tecrube3.json';
import Emek1 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Emek1.json';
import Emek2 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Emek2.json';
import Emek3 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Emek3.json';
import Emek4 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Emek4.json';
import Emek5 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Emek5.json';
import Emek6 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Emek6.json';
import Kanun from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Kanun.json';
import Hayat1 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Hayat1.json';
import Hayat2 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Hayat2.json';
import Hayat3 from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/Hayat3.json';
import DorukHasan from '../../../Public/Videolar/YhpAdaletinUfku/Plaka/DorukHasan.json';

const W = 1080;
const H = 1920;

// YHP afislerindeki yazi dili: Times benzeri kalin serif (Tinos)
const tinos = tinosYukle('normal', {weights: ['700'], subsets: ['latin', 'latin-ext']}).fontFamily;
const montserrat = montserratYukle('normal', {weights: ['500', '700', '800'], subsets: ['latin', 'latin-ext']}).fontFamily;

// Renkler: YHP afislerindeki altin vurgu ve beyaz. Turuncu yok (Kural 12).
const ALTIN = '#E6C977';
const ALTIN_GECIS = 'linear-gradient(180deg, #F6E7AE 0%, #E6C977 45%, #C9A24A 100%)';
const BEYAZ = '#F7F5F0';

type Cekim = {
	ad: string;
	tur: 'hasan' | 'foto';
	plaka?: string;
	bas: number;
	son: number;
	renk: string;
	dosya?: string;
	iw?: number;
	ih?: number;
	yerlesim?: FotoYerlesim;
	odak?: number[][];
};
type Kurgu = {
	fps: number;
	sure: number;
	olcu: Record<string, number>;
	bolum: {zil: number; yukselis: number; sessizlik: number[]; onVurus: number[]; dorok: number; kapanis: number; muzikSonu: number};
	cekimler: Cekim[];
	altyazi: {parca: string; kelimeler: ZamanliKelime[]}[];
};
const K = KurguJson as unknown as Kurgu;
const FPS = K.fps;
const B = K.bolum;
const M = muzikIzgarasi(MuzikJson as unknown as MuzikVerisi);
const PLAKALAR = {Genis, Tecrube1, Tecrube2, Tecrube3, Emek1, Emek2, Emek3, Emek4, Emek5, Emek6, Kanun, Hayat1, Hayat2, Hayat3, DorukHasan} as unknown as Record<
	string,
	PlakaBilgisi
>;
const cekim = (ad: string) => K.cekimler.find((c) => c.ad === ad) as Cekim;

// ---------- zaman yardimcilari ----------
const kenet = (x: number) => Math.max(0, Math.min(1, x));
const cikisEgri = Easing.bezier(0.16, 1, 0.3, 1);
const ara = (t: number, a: number, b: number, e: (x: number) => number = (x) => x) => e(kenet((t - a) / Math.max(1e-6, b - a)));
const sonum = (t: number, a: number, sure: number) => (t >= a && t < a + sure ? (1 - (t - a) / sure) ** 2 : 0);

// Kesimlerdeki vurus zumu (cekim basinda bu oranda buyuk baslar, 7 karede oturur)
const VURUS_ZUMU: Record<string, number> = {
	Tecrube2: 0.035, Tecrube3: 0.045, Salon: 0.03, Emek1: 0.05, Emek2: 0.09, Emek3: 0.07, Emek4: 0.08, Emek5: 0.1, Emek6: 0.05,
	Ekip: 0.04, Kanun: 0.06, Hayat1: 0.06, Hayat2: 0.08, Hayat3: 0.05, DorukBaslik: 0.16, DorukHasan: 0.1,
};
// doruk montajindaki her kesit vurusunda buyuk baslar (son olcudeki yarim vuruslarda daha kisa)
const montajZumu = (c: Cekim) => (c.ad.startsWith('Doruk') ? (VURUS_ZUMU[c.ad] ?? (c.son - c.bas < 0.4 ? 0.07 : 0.1)) : (VURUS_ZUMU[c.ad] ?? 0));
const FILTRE: Record<string, string> = {
	renkli: 'contrast(1.1) saturate(0.86) brightness(1.06)',
	siyahbeyaz: 'grayscale(1) contrast(1.24) brightness(1.08)',
};

// Beyaz flas: [an, guc]
const FLASLAR: [number, number][] = [
	[B.zil, 0.3],
	[B.yukselis, 0.42],
	[cekim('Emek3').bas, 0.14],
	[cekim('Emek5').bas, 0.18],
	[B.onVurus[0], 0.2],
	[B.onVurus[1], 0.3],
	[B.dorok, 0.95],
	[K.olcu['17'], 0.38],
	[K.olcu['18'], 0.38],
	[K.olcu['19'], 0.38],
	[cekim('DorukHasan').bas, 0.3],
];
const flas = (t: number) => FLASLAR.reduce((m, [a, g]) => Math.max(m, g * sonum(t, a, 0.16)), 0);

// El kamerasi sarsintisi: yukseliste yavasca artar, dorukta bas vuruslarina baglanir
const sarsinti = (t: number) => {
	const yuk = t < B.sessizlik[0] ? ara(t, B.yukselis, B.sessizlik[0]) * 4.5 : 0;
	const dorok = t >= B.dorok && t < B.kapanis ? 2.5 + 15 * M.vurgu(t, 'bas', 0.2, 0.3) : 0;
	const onv = B.onVurus.reduce((s, v) => s + 9 * sonum(t, v, 0.22), 0);
	const g = yuk + dorok + onv;
	return {
		x: g * (0.6 * Math.sin(t * 41.3) + 0.4 * Math.sin(t * 17.9 + 1.3)),
		y: g * (0.6 * Math.sin(t * 37.7 + 0.7) + 0.4 * Math.sin(t * 13.1 + 2.1)),
		donme: g * 0.035 * Math.sin(t * 23.7),
	};
};

// ---------- cekim ----------
// kapak gecisinden onceki son kesit: itme hizlanir, goruntu parlayip bulaniklasir (isik gecisine baglanir)
const GECIS_SURE = 0.32;
const CekimGorunumu: React.FC<{c: Cekim}> = ({c}) => {
	const f = useCurrentFrame();
	const t = c.bas + f / FPS;
	const sure = Math.max(1, Math.round((c.son - c.bas) * FPS) - 1);
	let zum = 1 + montajZumu(c) * (1 - cikisEgri(kenet(f / 7)));
	// muzigin on vuruslarinda iki kisa zum
	zum *= 1 + B.onVurus.reduce((s, v) => s + 0.05 * sonum(t, v, 0.25), 0);
	// dorukta bas vuruslariyla nefes alan zum
	if (t >= B.dorok && t < B.kapanis) zum *= 1 + 0.025 * M.vurgu(t, 'bas', 0.25, 0.3);
	const s = sarsinti(t);
	let filtre = FILTRE[c.renk];
	if (c.son >= B.kapanis - 0.01) {
		const g = ara(t, c.son - GECIS_SURE, c.son, Easing.in(Easing.quad));
		filtre += ` blur(${g * 9}px) brightness(${1 + g * 1.3})`;
	}
	if (c.tur === 'foto') {
		const odak = odakYorumla(c.odak as number[][], f / sure);
		// fotograflara hafif el hareketi
		const el = {x: 4 * Math.sin(t * 1.7), y: 3 * Math.sin(t * 1.3 + 0.8)};
		return (
			<FotoKesit dosya={c.dosya as string} iw={c.iw as number} ih={c.ih as number} yerlesim={c.yerlesim} odak={odak}
				ek={{zum, x: s.x + el.x, y: s.y + el.y, donme: s.donme}} filtre={filtre} zemin="#011120" />
		);
	}
	const bilgi = PLAKALAR[c.plaka as string];
	return (
		<CekimPlakasi dosya={`Videolar/YhpAdaletinUfku/Plaka/${c.plaka}.mov`} bilgi={bilgi} kamera={pencereKamerasi(bilgi, f)}
			ek={{zum, x: s.x, y: s.y, donme: s.donme}} filtre={filtre} />
	);
};

// ---------- altyazi ----------
const BUYUK = new Set(['Emek,', 'dayanışma,', 'fikir,', 'fedakârlık']);
const golge = '0 3px 16px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)';
const NORMAL: KelimeAltyaziGorunumu = {
	yaziTipi: montserrat, agirlik: 800, boyut: 60, renk: BEYAZ, vurguRengi: ALTIN, golge, satirAraligi: 1.14, genislik: 960, merkezY: 430,
	merkezX: W / 2, girisSn: 0.1, buyuklesme: 0.06,
};
const GORUNUM: Record<string, KelimeAltyaziGorunumu> = {
	Soru: {...NORMAL, boyut: 76, genislik: 820, merkezY: 690},
	Hayat: {...NORMAL, boyut: 70},
};
const OBEKLER: {parca: string; obekler: Obek[]}[] = K.altyazi.map((p) => ({
	parca: p.parca,
	obekler: obeklereBol(p.kelimeler.filter((w) => !BUYUK.has(w.k)), p.parca === 'Soru' ? 40 : 24, p.parca === 'Soru' ? 6 : 4),
}));
const BUYUK_KELIMELER = (() => {
	const ws = K.altyazi.find((p) => p.parca === 'Emek')!.kelimeler;
	const sonraki = ws.find((w) => w.k === 've')!;
	const liste = ws.filter((w) => BUYUK.has(w.k));
	return liste.map((w, i) => ({metin: w.k.replace(/[.,]/g, '').toLocaleUpperCase('tr-TR'), bas: w.bas - 0.03, son: (liste[i + 1] ?? sonraki).bas - 0.03}));
})();

const BuyukKelime: React.FC<{t: number}> = ({t}) => {
	const w = BUYUK_KELIMELER.find((x) => t >= x.bas && t < x.son);
	if (!w) return null;
	const g = cikisEgri(kenet((t - w.bas) / 0.14));
	return (
		<div
			style={{
				position: 'absolute', left: 0, width: W, top: 430, transform: `translateY(-50%) scale(${1.22 - 0.22 * g})`, textAlign: 'center',
				opacity: g, filter: `blur(${(1 - g) * 6}px) drop-shadow(0 6px 18px rgba(0,0,0,0.85))`,
			}}
		>
			<span style={{fontFamily: tinos, fontWeight: 700, fontSize: w.metin.length > 8 ? 124 : 156, letterSpacing: '0.02em', backgroundImage: ALTIN_GECIS,
				WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>
				{w.metin}
			</span>
		</div>
	);
};

// ---------- kapanis: YHP Konya kapak gorseli, sinematik isik gecisiyle ----------
// Gorsel YHP Konya Temsilciligi'nin resmi Instagram kapagidir (@yenilikcihukukcularkonya ilk paylasimi; logo, "Yenilikci
// Hukukcular Platformu Konya Temsilciligi", Mevlana Turbesi). Gecis: onceki kesit hizlanan itmeyle parlar; kapak asiri pozdan,
// bulaniktan ve %10 buyukten oturur; soguk beyaz bir isik sizintisi capraz gecer; ardindan kapanisa kadar yavas itme.
const KAPAK = {dosya: 'Videolar/YhpAdaletinUfku/Instagram/YhpKonyaKapak.png', iw: 1554, ih: 2100};
const Kapanis: React.FC = () => {
	const f = useCurrentFrame();
	const t = B.kapanis + f / FPS;
	const g = ara(t, B.kapanis, B.kapanis + 0.95, cikisEgri);
	const itme = ara(t, B.kapanis + 0.3, K.sure, (x) => x);
	const nabiz = M.vurgu(t, 'bas', 0.3, 0.3) * (1 - ara(t, B.muzikSonu, B.muzikSonu + 0.8));
	// Kapak %94 olcekte uste hizali: logo ozgun tasarimdaki gibi ustten sarkar, "INSTAGRAM'DA" iki yanda pay birakir. Altta kalan
	// serit sehirden YHP lacivertine inen gecisle kapanir (Reels arayuzunde aciklama yazisinin altinda kalir). Buyutme yalnizca
	// bulanik ve parlak gecis aninda yapilir, oturduktan sonra itme %1.2 ile sinirlidir.
	const zum = 0.94 * (1.1 - 0.1 * g) * (1 + 0.012 * itme) * (1 + 0.004 * nabiz);
	const gh = 1920 * zum; // kaplama olceginde kapak yuksekligi ekran yuksekligine esittir
	const ustHiza = gh < 1920 ? -(1920 - gh) / 2 : 0;
	const flasG = 0.9 * (1 - ara(t, B.kapanis, B.kapanis + 0.55, Easing.out(Easing.quad)));
	const sizinti = ara(t, B.kapanis - 0.1, B.kapanis + 1.4, Easing.inOut(Easing.cubic));
	return (
		<AbsoluteFill style={{background: '#0B1C4A'}}>
			{/* kapak tam ekran: logo ozgun tasarimdaki gibi ustten sarkar, yazilar kesilmez */}
			<FotoKesit dosya={KAPAK.dosya} iw={KAPAK.iw} ih={KAPAK.ih} odak={[0.5, 0, 1]} ek={{zum, y: ustHiza}} zemin="#0B1C4A"
				filtre={`brightness(${1 + 1.2 * (1 - g)}) blur(${(1 - g) * 14}px) contrast(${1 + 0.04 * g})`} />
			<div style={{position: 'absolute', left: 0, width: 1080, top: Math.min(1920, gh) - 210, height: 1920 - Math.min(1920, gh) + 210,
				background: 'linear-gradient(180deg, rgba(11,28,74,0) 0%, rgba(11,28,74,0.55) 45%, #0B1C4A 100%)'}} />
			{/* isik sizintisi: soguk beyaz, capraz gecis (turuncu yok) */}
			<AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.85 * Math.sin(Math.PI * sizinti),
				background: `radial-gradient(ellipse 60% 38% at ${-20 + 140 * sizinti}% ${70 - 40 * sizinti}%, rgba(235,244,255,0.95) 0%, rgba(190,215,255,0.35) 45%, rgba(190,215,255,0) 75%)`}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(4,10,30,0.28) 100%)'}} />
			<AbsoluteFill style={{background: '#F6FAFF', opacity: flasG}} />
		</AbsoluteFill>
	);
};

// ---------- ana kompozisyon ----------
const YhpVideo: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const kare = (sn: number) => Math.round(sn * FPS);
	const acilis = 1 - ara(t, 0, 0.55, Easing.out(Easing.quad));
	const kapanisKarartma = ara(t, K.sure - 0.65, K.sure - 0.05, Easing.in(Easing.quad));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{K.cekimler.map((c) => (
				<Sequence key={c.ad} from={kare(c.bas)} durationInFrames={kare(c.son) - kare(c.bas)} layout="none">
					<AbsoluteFill>
						<CekimGorunumu c={c} />
					</AbsoluteFill>
				</Sequence>
			))}
			{/* renk katmani: golgelerde soguk lacivert, ust ve altta hafif karartma; vinyet */}
			{t < B.kapanis ? (
				<>
					<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(12,18,40,0.32) 0%, rgba(12,18,40,0) 30%, rgba(12,18,40,0) 70%, rgba(8,10,22,0.38) 100%)', mixBlendMode: 'multiply'}} />
					<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)'}} />
				</>
			) : null}
			<Sequence from={kare(B.kapanis)} layout="none">
				<Kapanis />
			</Sequence>
			{OBEKLER.map((o) => (
				<KelimeAltyazi key={o.parca} obekler={o.obekler} t={t} gorunum={GORUNUM[o.parca] ?? NORMAL} />
			))}
			<BuyukKelime t={t} />
			<FilmGreni yogunluk={0.26} olcek={0.82} tohum={7} />
			<AbsoluteFill style={{background: BEYAZ, opacity: flas(t), pointerEvents: 'none'}} />
			<AbsoluteFill style={{background: '#000', opacity: Math.max(acilis, kapanisKarartma), pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};

export const YhpKompozisyonu: React.FC = () => (
	<Composition id="YhpAdaletinUfku" component={YhpVideo} width={W} height={H} fps={FPS} durationInFrames={Math.round(K.sure * FPS)} />
);

