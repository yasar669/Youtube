// HabatRiyah Shorts'u (seslendirmeli surum, 36.7 sn): TikTok ve YouTube'da "warrior nasheed" diye paylasilan "Habbat Riyah
// al-Asifa" nasheed'inin sozleri cozulur. Sozler 1991'de Kuveyt'in Irak isgalinden kurtulusunu anlatir: "firtina" Col
// Firtinasi'dir (عاصفة الصحراء), sarkinin sonunda "Kuveyt'in gunesi dogdu" denir. Ana fikir: her savas sarkisinin bir adresi
// vardir; bununki Kuveyt, 1991.
// Gorsel dil (bu videoya ozgu, Kural 9): gece karanliginda ruzgarla savrulan kum, el yazmasi altiniyla Arapca dizeler ve sahneyi
// acan "sozluk anahtari" (Arapca parca + Ingilizce karsiligi). Ustte sarkinin gercek zamanini gosteren bir sarki paneli durur;
// sondaki Kuveyt dizeleri alinti olarak verilirken panelde sarkidaki yerleri (2:16, 2:23) isaretlenir. Harita kullanilmaz
// (haritali Kuveyt'in kurtulusu Shorts'u ayri videodur).
// Ses: nasheed videoya gomulu, kesintisiz ve kendi hizinda; kanal sesi anlatimi sarkinin bosluklarina yerlesir (SesPlani.json,
// Videolar/Shorts/HabatRiyah/Ses/Karistir.py). Ekran yazilari anlatim cumleleriyle ayni anda acilir. Olgular: Arastirma/Kaynaklar.md
import React from 'react';
import {AbsoluteFill, Composition, Easing, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as arefYukle} from '@remotion/google-fonts/ArefRuqaa';
import {loadFont as amiriYukle} from '@remotion/google-fonts/Amiri';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {ArsivFotografi} from '../../Ortak/Video/ArsivFotografi';
import {MuzikVerisi, muzikIzgarasi} from '../../Ortak/Video/MuzikIzgarasi';
import muzikJson from './Muzik.json';
import {
	ACILIS_DIZESI,
	ANLATIM,
	Dize,
	KUVEYT_DIZELERI,
	MUZIK_PARCALARI,
	PANEL_DIZELERI,
	SAHNELER,
	SARKI_SURESI,
	SON_KUVEYT_ANI,
	Sahne,
	RUZGAR_SONU,
	VIDEO_SONU,
	sarkiZamani,
	vurusV,
} from './Veri';

const aref = arefYukle('normal', {weights: ['700'], subsets: ['arabic']}).fontFamily;
const amiri = amiriYukle('normal', {weights: ['400', '700'], subsets: ['arabic']}).fontFamily;

export const FPS = 60;
const W = 1080;
const H = 1920;
export const TOPLAM_KARE = Math.round(VIDEO_SONU * FPS);
const IZGARA = muzikIzgarasi(muzikJson as unknown as MuzikVerisi);

// Renkler: kimlik paletinden gece zemini, el yazmasi altini ve fildisi; turuncu/kiremit yok (Kural 12)
const ZEMIN = '#07080B';
const ALTIN = renkler.elektronAcik;
const ALTIN_KOYU = renkler.elektron;
const FILDISI = '#EFE6D2';
const KUL = '#A39D91';
const KUM = '#D8CCAE';
const SOL = 72; // metin kenar boslugu (sagda Shorts dugmeleri icin daha genis bosluk birakilir)
const METIN_GENISLIK = W - SOL - 140; // sagda Shorts begen/yorum dugmeleri

const kenet = (x: number) => Math.max(0, Math.min(1, x));
const yum = Easing.bezier(0.45, 0, 0.2, 1);
const gir = (t: number, bas: number, sure = 0.35) => yum(kenet((t - bas) / sure));
// bas aninda girer, bitis aninda cikisini tamamlar
const gorun = (t: number, bas: number, bitis = 1e9, giris = 0.35, cikis = 0.25) => Math.min(gir(t, bas, giris), 1 - yum(kenet((t - (bitis - cikis)) / cikis)));
const sure = (sn: number) => `${Math.floor(sn / 60)}:${String(Math.floor(sn % 60)).padStart(2, '0')}`;

// ---------- Ruzgar ve kum ----------
// Kayit 0.2-2.9 sn arasi ruzgar sesiyle acilir; kum o sirada hizli savrulur, sonra yavaslar. Sahne kesimlerinde kisa bir
// ruzgar dalgasi gecer. Konum, hizin karelere gore toplami (integrali) ile hesaplanir; her kare bagimsiz render edilir.
const KESIMLER = [SAHNELER.firtina.bas, SAHNELER.koalisyon.bas, SAHNELER.eller.bas, SAHNELER.kuveyt.bas, SAHNELER.adres.bas];
const ruzgarHizi = (t: number) => {
	const acilis = 1.8 * (1 - kenet((t - RUZGAR_SONU + 0.4) / 0.6));
	const dalga = KESIMLER.reduce((s, k) => s + Math.exp(-(((t - k) / 0.22) ** 2)), 0);
	return 0.22 + 2.4 * acilis + 1.6 * dalga + 0.25 * IZGARA.zarf(t, 'rms');
};
const RUZGAR_YOLU: number[] = (() => {
	const yol = [0];
	for (let f = 1; f <= TOPLAM_KARE + 2; f++) yol.push(yol[f - 1] + ruzgarHizi(f / FPS) / FPS);
	return yol;
})();

const KUM_SAYISI = 170;
const Kum: React.FC<{f: number; opaklik: number}> = ({f, opaklik}) => {
	const yol = RUZGAR_YOLU[Math.min(RUZGAR_YOLU.length - 1, f)];
	const t = f / FPS;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: opaklik}}>
			{Array.from({length: KUM_SAYISI}, (_, i) => {
				const hiz = 0.45 + random(`kh${i}`) * 1.1;
				const x0 = random(`kx${i}`) * (W + 80);
				const y0 = random(`ky${i}`) * H;
				const x = (((x0 - yol * hiz * 260) % (W + 80)) + (W + 80)) % (W + 80) - 40;
				const y = y0 + Math.sin(t * (0.6 + random(`kd${i}`)) + i) * 18 + yol * hiz * 14;
				const r = 0.7 + random(`kr${i}`) * 2.1;
				const a = 0.12 + random(`ka${i}`) * 0.45;
				return <ellipse key={i} cx={x} cy={((y % H) + H) % H} rx={r * (1 + Math.min(2.5, ruzgarHizi(t) * 0.6))} ry={r} fill={KUM} opacity={a} />;
			})}
		</svg>
	);
};

// ---------- Yazi parcalari ----------
type YaziAyari = {
	t: number;
	bas: number;
	bitis?: number;
	y: number;
	boyut: number;
	renk?: string;
	aile?: string;
	agirlik?: number;
	italik?: boolean;
	harfAraligi?: string;
	satirYuksekligi?: number;
	golge?: string;
	hizala?: 'left' | 'center';
	children: React.ReactNode;
};
const Yazi: React.FC<YaziAyari> = ({t, bas, bitis, y, boyut, renk = FILDISI, aile = yaziTipleri.baslik, agirlik = 700, italik, harfAraligi, satirYuksekligi = 1.14, golge, hizala = 'left', children}) => {
	const g = gorun(t, bas, bitis);
	if (g <= 0) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: hizala === 'center' ? 60 : SOL,
				top: y + (1 - gir(t, bas, 0.45)) * 16,
				width: hizala === 'center' ? W - 120 : METIN_GENISLIK,
				textAlign: hizala,
				fontFamily: aile,
				fontSize: boyut,
				fontWeight: agirlik,
				fontStyle: italik ? 'italic' : 'normal',
				letterSpacing: harfAraligi,
				lineHeight: satirYuksekligi,
				color: renk,
				opacity: g,
				textShadow: golge ?? '0 2px 18px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.9)',
			}}
		>
			{children}
		</div>
	);
};

// Arapca dize: kelimeler soylendikce sonuk altindan parlak altina yanar (kelimeler sagdan sola okunus sirasiyla)
const ArapcaDize: React.FC<{t: number; metin: string; bas: number; bitis?: number; kelimeler?: number[]; y: number; boyut: number; hizala?: 'left' | 'right' | 'center'; vurgu?: string}> = ({
	t,
	metin,
	bas,
	bitis,
	kelimeler,
	y,
	boyut,
	hizala = 'left',
	vurgu,
}) => {
	const g = gorun(t, bas, bitis, 0.3, 0.25);
	if (g <= 0) return null;
	const parcalar = metin.split(' ');
	return (
		<div
			style={{
				position: 'absolute',
				left: hizala === 'center' ? 60 : SOL,
				top: y,
				width: hizala === 'center' ? W - 120 : METIN_GENISLIK,
				display: 'flex',
				flexDirection: 'row-reverse',
				flexWrap: 'wrap',
				justifyContent: hizala === 'left' ? 'flex-start' : hizala === 'right' ? 'flex-end' : 'center',
				columnGap: boyut * 0.28,
				fontFamily: aref,
				fontWeight: 700,
				fontSize: boyut,
				lineHeight: 1.35,
				direction: 'rtl',
				opacity: g,
			}}
		>
			{parcalar.map((k, i) => {
				const yan = kelimeler ? gir(t, kelimeler[i] ?? bas, 0.28) : gir(t, bas + i * 0.08, 0.3);
				const parilti = kelimeler ? Math.exp(-Math.max(0, t - (kelimeler[i] ?? bas)) * 1.6) * yan : 0;
				const ozel = vurgu === k;
				const nabiz = ozel ? 0.5 + 0.5 * Math.sin(t * 3.2) : 0;
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							color: `rgba(230, 201, 119, ${0.2 + 0.8 * yan})`,
							textShadow: `0 0 ${18 + 40 * parilti + 26 * nabiz}px rgba(245, 222, 150, ${0.15 + 0.55 * parilti + (ozel ? 0.5 * yan : 0)}), 0 3px 14px rgba(0,0,0,0.9)`,
							transform: `translateY(${(1 - yan) * 10}px)`,
						}}
					>
						{k}
					</span>
				);
			})}
		</div>
	);
};

// Sahneyi acan sozluk anahtari: Arapca parca, Ingilizce karsiligi ve cizilen ince altin cizgi
const Anahtar: React.FC<{t: number; bas: number; bitis: number; ar: string; en: string; y: number}> = ({t, bas, bitis, ar, en, y}) => {
	const g = gorun(t, bas, bitis, 0.3, 0.2);
	if (g <= 0) return null;
	const cizgi = gir(t, bas + 0.15, 0.6);
	return (
		<div style={{position: 'absolute', left: SOL, top: y, width: METIN_GENISLIK, opacity: g}}>
			<div style={{display: 'flex', alignItems: 'baseline', gap: 22}}>
				<span
					style={{
						fontFamily: yaziTipleri.etiket,
						fontWeight: 700,
						fontSize: 29,
						letterSpacing: '0.16em',
						color: ALTIN,
						textShadow: '0 2px 12px rgba(0,0,0,0.9)',
					}}
				>
					&ldquo;{en}&rdquo;
				</span>
				<span style={{fontFamily: amiri, fontWeight: 700, fontSize: 40, color: ALTIN, direction: 'rtl', unicodeBidi: 'isolate', opacity: 0.85, textShadow: '0 2px 12px rgba(0,0,0,0.9)'}}>
					{ar}
				</span>
			</div>
			<div style={{marginTop: 12, height: 2, width: 190 * cizgi, background: `linear-gradient(90deg, ${ALTIN}, rgba(230,201,119,0))`}} />
		</div>
	);
};

const Kunye: React.FC<{t: number; bas: number; bitis: number; children: React.ReactNode}> = ({t, bas, bitis, children}) => (
	<Yazi t={t} bas={bas + 0.4} bitis={bitis} y={1418} boyut={21} aile={yaziTipleri.metin} agirlik={400} renk={KUL} satirYuksekligi={1.3}>
		{children}
	</Yazi>
);

// ---------- Sarki paneli ----------
// Sure ve ilerleme sarkinin gercek zamanini gosterir. Montajda sarki ileri atladiginda imlec 0.45 sn'de kayarak yeni yerine gider.
const etkinDize = (st: number): Dize | undefined => [...PANEL_DIZELERI].reverse().find((d) => st >= d.bas - 0.05);
const panelKonumu = (t: number) => {
	const j = MUZIK_PARCALARI.findIndex((p) => t < p.videoSon);
	const i = j < 0 ? MUZIK_PARCALARI.length - 1 : j;
	const p = MUZIK_PARCALARI[i];
	if (i === 0) return {st: sarkiZamani(t), atlama: 0};
	// atlama: kopru varsa imlec kopru boyunca (0.5 sn) kayar; kopru yoksa yeni yerine sicrar
	const onceki = MUZIK_PARCALARI[i - 1].sarkiSon;
	const kaymaBas = Math.min(p.videoBas, Math.max(MUZIK_PARCALARI[i - 1].videoSon, p.videoBas - 0.5));
	const st = t < p.videoBas ? onceki + (p.sarkiBas - onceki) * yum(kenet((t - kaymaBas) / Math.max(0.01, p.videoBas - kaymaBas))) : sarkiZamani(t);
	return {st, atlama: t < kaymaBas ? 0 : 1 - kenet((t - kaymaBas) / 1.0)};
};

const SarkiPaneli: React.FC<{t: number; satir: number; isaretler: {sn: number; etkin: number}[]}> = ({t, satir, isaretler}) => {
	const g = gir(t, 0.05, 0.4);
	const cubuk = W - 2 * SOL - 56;
	const {st, atlama} = panelKonumu(t);
	const ilerle = Math.min(1, st / SARKI_SURESI);
	const dize = etkinDize(st);
	const dizeGirisi = dize ? gir(st, dize.bas - 0.05, 0.3) : 0;
	const nabiz = Math.max(IZGARA.nabiz(t, 0.35), atlama);
	return (
		<div
			style={{
				position: 'absolute',
				left: SOL - 6,
				top: 168,
				width: W - 2 * SOL + 12,
				padding: '20px 28px 22px',
				borderRadius: 16,
				background: 'rgba(8, 9, 12, 0.66)',
				border: `1px solid rgba(230, 201, 119, ${0.22 + 0.4 * atlama})`,
				boxShadow: '0 10px 40px rgba(0,0,0,0.45)',
				backdropFilter: 'blur(10px)',
				opacity: g,
			}}
		>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
				<span style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 25, letterSpacing: '0.16em', color: ALTIN}}>Habat Riyah al-Asifa</span>
				<span style={{fontFamily: yaziTipleri.metin, fontWeight: 500, fontSize: 24, color: atlama > 0.05 ? ALTIN : KUL, fontVariantNumeric: 'tabular-nums'}}>
					{sure(st)} / {sure(SARKI_SURESI)}
				</span>
			</div>
			<div style={{position: 'relative', marginTop: 34, height: 4, width: cubuk, borderRadius: 2, background: 'rgba(239, 230, 210, 0.16)'}}>
				<div style={{position: 'absolute', left: 0, top: 0, height: 4, width: cubuk * ilerle, borderRadius: 2, background: ALTIN_KOYU}} />
				{isaretler.map((m, i) => {
					const x = (m.sn / SARKI_SURESI) * cubuk;
					return (
						<div key={i} style={{position: 'absolute', left: x - 1.5, top: -12, opacity: 0.35 + 0.65 * m.etkin}}>
							<div style={{width: 3, height: 28, background: ALTIN, boxShadow: `0 0 ${12 * m.etkin}px rgba(245,222,150,0.9)`}} />
							<div
								style={{
									position: 'absolute',
									left: i === 0 ? -88 : 10,
									top: -30,
									width: 80,
									textAlign: i === 0 ? 'right' : 'left',
									fontFamily: yaziTipleri.metin,
									fontWeight: 700,
									fontSize: 22,
									color: ALTIN,
									fontVariantNumeric: 'tabular-nums',
								}}
							>
								{sure(m.sn)}
							</div>
						</div>
					);
				})}
				<div
					style={{
						position: 'absolute',
						left: cubuk * ilerle - 8,
						top: -6,
						width: 16,
						height: 16,
						borderRadius: 8,
						background: FILDISI,
						boxShadow: `0 0 ${6 + 14 * nabiz}px rgba(245,222,150,${0.5 + 0.45 * nabiz})`,
					}}
				/>
			</div>
			{dize && satir > 0 ? (
				<div style={{overflow: 'hidden', height: 118 * satir, marginTop: 22 * satir, opacity: satir * dizeGirisi}}>
					<div style={{fontFamily: amiri, fontWeight: 700, fontSize: 36, color: ALTIN, direction: 'rtl', textAlign: 'right', lineHeight: 1.45}}>{dize.ar}</div>
					<div style={{fontFamily: yaziTipleri.baslikItalik, fontStyle: 'italic', fontWeight: 500, fontSize: 29, color: FILDISI, lineHeight: 1.2, marginTop: 2}}>
						&ldquo;{dize.en}&rdquo;
					</div>
				</div>
			) : null}
		</div>
	);
};

// ---------- Fotograf zemini ----------
type FotoAyari = {dosya: string; g: number; y: number; odak: [number, number]; kayma?: [number, number]; renk: {gri?: number; parlaklik?: number; kontrast?: number}};
const Foto: React.FC<{t: number; s: Sahne; bas?: number; bitis?: number; foto: FotoAyari}> = ({t, s, bas = s.bas, bitis = s.bitis, foto}) => {
	const p = kenet((t - bas) / (bitis - bas));
	const vurgu = Math.min(1, IZGARA.vurgu(t, 'bas', 0.3, 0.3));
	return (
		<AbsoluteFill style={{transform: `scale(${1 + 0.006 * vurgu})`}}>
			<ArsivFotografi
				kaynak={staticFile(`Videolar/HabatRiyah/Foto/${foto.dosya}`)}
				genislik={W}
				yukseklik={H}
				resimGenislik={foto.g}
				resimYukseklik={foto.y}
				odak={foto.odak}
				kayma={foto.kayma}
				ilerleme={p}
				olcekBas={1.03}
				olcekSon={1.11}
				renk={{kontrast: 1.12, ...foto.renk}}
			/>
		</AbsoluteFill>
	);
};

// Fotografin uzerine: sarki paneli icin ust karartma, metin blogu icin alt karartma ve hafif soguk renk katmani
const FotoKatmani: React.FC = () => (
	<>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,6,9,0.78) 0%, rgba(5,6,9,0.2) 24%, rgba(5,6,9,0) 34%)'}} />
		<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(5,6,9,0.97) 0%, rgba(5,6,9,0.9) 30%, rgba(5,6,9,0.55) 47%, rgba(5,6,9,0) 62%)'}} />
		<AbsoluteFill style={{background: 'rgba(20, 30, 48, 0.32)', mixBlendMode: 'soft-light'}} />
	</>
);

// Sahne kapsayicisi: kesimde 6 karelik (0.1 sn) gecisle acilir, bir sonraki sahnenin altinda 0.1 sn daha cizilir
const GECIS = 0.1;
const SahneKutusu: React.FC<{t: number; s: Sahne; ilk?: boolean; children: React.ReactNode}> = ({t, s, ilk, children}) => {
	if (t < s.bas || t >= s.bitis + GECIS) return null;
	const g = ilk ? 1 : kenet((t - s.bas) / GECIS);
	return <AbsoluteFill style={{opacity: g}}>{children}</AbsoluteFill>;
};

// ---------- Sahneler ----------
const A = ANLATIM;

// Acilis: izleyiciyi ilk karede tutan, nasheed'in vuruslarina kesilen uc karelik fotograf montaji (Kuveyt bayragini tutan
// Kuveytli nobetci, dumandan cikan tank, yanan petrol kuyulari). Ilk kare kanal sahibinin secimi: bayrakli nobetci (kapanistaki
// fotografla ayni gun, ayni kontrol noktasi; video bayrakla acilir, bayrakla kapanir). Kanca cumlesi ve Arapca dize
// fotograflarin uzerinde durur; her kesim kisa bir isik patlamasiyla acilir.
const ACILIS_FOTOLARI: {bas: number; foto: FotoAyari; kunye: string}[] = [
	{
		bas: 0,
		foto: {dosya: 'KuveytliNobetci.jpg', g: 1840, y: 2810, odak: [0.52, 0.42], kayma: [0, -0.02], renk: {gri: 0.06, parlaklik: 0.98, kontrast: 1.12}},
		kunye: 'A Kuwaiti guard at a Kuwait City checkpoint, 1 March 1991 · U.S. DoD photo, public domain',
	},
	{
		bas: vurusV(8), // "But not its story"
		foto: {dosya: 'TankDuman.jpg', g: 2830, y: 1870, odak: [0.5, 0.5], kayma: [0, -0.02], renk: {gri: 0.25, parlaklik: 0.9, kontrast: 1.15}},
		kunye: 'A U.S. M1 Abrams tank, Operation Desert Storm, 1991 · public domain',
	},
	{
		bas: vurusV(15), // "riyah"
		foto: {dosya: 'PetrolYanginlari.jpg', g: 2830, y: 1840, odak: [0.4, 0.45], kayma: [0.03, 0], renk: {gri: 0.3, parlaklik: 0.95, kontrast: 1.12}},
		kunye: 'A U.S. Navy F-14 over Kuwait’s burning oil wells, 1991 · public domain',
	},
];

const Acilis: React.FC<{t: number}> = ({t}) => {
	const s = SAHNELER.acilis;
	const kanca = A.A2_01.bas - 0.1;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{ACILIS_FOTOLARI.map((k, i) => {
				const bitis = i + 1 < ACILIS_FOTOLARI.length ? ACILIS_FOTOLARI[i + 1].bas : s.bitis;
				if (t < k.bas || t >= bitis + GECIS) return null;
				// hizli Ken Burns: kisa karelerde de hareket hissedilir
				return (
					<AbsoluteFill key={k.foto.dosya} style={{opacity: i === 0 ? 1 : kenet((t - k.bas) / 0.06)}}>
						<Foto t={t} s={s} bas={k.bas} bitis={bitis + 0.8} foto={k.foto} />
					</AbsoluteFill>
				);
			})}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,6,9,0.85) 0%, rgba(5,6,9,0.35) 30%, rgba(5,6,9,0) 42%, rgba(5,6,9,0) 50%, rgba(5,6,9,0.8) 64%, rgba(5,6,9,0.95) 80%)'}} />
			<AbsoluteFill style={{background: 'rgba(20, 30, 48, 0.28)', mixBlendMode: 'soft-light'}} />
			{ACILIS_FOTOLARI.slice(1).map((k) => {
				const p = t - k.bas;
				return p >= 0 && p < 0.25 ? <AbsoluteFill key={k.bas} style={{background: '#FFFFFF', opacity: 0.38 * (1 - p / 0.25) ** 2}} /> : null;
			})}
			<Yazi t={t} bas={-1} bitis={kanca} y={430} boyut={80} hizala="center">
				{A.A1_01.metin}
			</Yazi>
			<Yazi t={t} bas={A.A1_02.bas} bitis={kanca} y={530} boyut={58} italik aile={yaziTipleri.baslikItalik} agirlik={500} renk={ALTIN} hizala="center">
				{A.A1_02.metin}
			</Yazi>
			<Yazi t={t} bas={A.A2_01.bas} bitis={s.bitis + 0.1} y={460} boyut={70} renk={ALTIN} hizala="center">
				{A.A2_01.metin}
			</Yazi>
			<ArapcaDize t={t} metin={ACILIS_DIZESI.ar} bas={-1} kelimeler={ACILIS_DIZESI.kelimeler} y={1000} boyut={124} hizala="center" />
			<Yazi t={t} bas={0.5} y={1196} boyut={46} italik aile={yaziTipleri.baslikItalik} agirlik={500} hizala="center">
				&ldquo;{ACILIS_DIZESI.en}&rdquo;
			</Yazi>
			{ACILIS_FOTOLARI.map((k, i) => {
				const bitis = i + 1 < ACILIS_FOTOLARI.length ? ACILIS_FOTOLARI[i + 1].bas : s.bitis;
				return (
					<Kunye key={k.bas} t={t} bas={k.bas - 0.4} bitis={bitis + 0.05}>
						{k.kunye}
					</Kunye>
				);
			})}
		</AbsoluteFill>
	);
};

const Firtina: React.FC<{t: number}> = ({t}) => {
	const s = SAHNELER.firtina;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Foto t={t} s={s} foto={{dosya: 'WisconsinAtis.jpg', g: 2840, y: 1880, odak: [0.66, 0.36], kayma: [-0.05, 0.02], renk: {gri: 0.45, parlaklik: 0.86}}} />
			<FotoKatmani />
			<Anahtar t={t} bas={s.bas} bitis={s.bitis} en="The storm" ar="العاصفة" y={872} />
			<Yazi t={t} bas={A.A2_02.bas} y={950} boyut={104} agirlik={800}>
				Desert Storm
			</Yazi>
			<ArapcaDize t={t} metin="عاصفة الصحراء" bas={A.A2_02.bas + 0.6} y={1078} boyut={74} />
			<Yazi t={t} bas={A.A2_02.bas + 1.1} y={1200} boyut={31} aile={yaziTipleri.etiket} renk={ALTIN} harfAraligi="0.14em">
				Its Arabic name · 17 January 1991
			</Yazi>
			<Kunye t={t} bas={s.bas} bitis={s.bitis + 1}>
				USS Wisconsin fires a Tomahawk at Iraq, 18 January 1991 · U.S. Navy photo, public domain
			</Kunye>
		</AbsoluteFill>
	);
};

const Koalisyon: React.FC<{t: number}> = ({t}) => {
	const s = SAHNELER.koalisyon;
	const orta = vurusV(34); // yarim dize: 11.83
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{t < orta + GECIS ? (
				<Foto t={t} s={s} bitis={orta + 0.6} foto={{dosya: 'MisirBirlikleri.jpg', g: 2821, y: 1912, odak: [0.4, 0.42], kayma: [0.03, 0], renk: {gri: 0.45, parlaklik: 0.84}}} />
			) : null}
			{t >= orta ? (
				<AbsoluteFill style={{opacity: kenet((t - orta) / GECIS)}}>
					<Foto t={t} s={s} bas={orta - 0.6} foto={{dosya: 'KoalisyonBirlikleri.jpg', g: 1885, y: 2821, odak: [0.42, 0.36], kayma: [0.02, 0.02], renk: {gri: 0.45, parlaklik: 0.84}}} />
				</AbsoluteFill>
			) : null}
			<FotoKatmani />
			<Yazi t={t} bas={s.bas} bitis={s.bitis} y={872} boyut={29} aile={yaziTipleri.etiket} renk={ALTIN} harfAraligi="0.16em">
				The storm was a coalition
			</Yazi>
			<Yazi t={t} bas={A.A3_01.bas} y={930} boyut={80} agirlik={800}>
				{A.A3_01.metin}
			</Yazi>
			<Yazi t={t} bas={A.A3_02.bas} y={1030} boyut={80} agirlik={800} renk={ALTIN}>
				{A.A3_02.metin}
			</Yazi>
			<Yazi t={t} bas={A.A3_02.bas + 0.45} y={1140} boyut={30} aile={yaziTipleri.etiket} renk={FILDISI} harfAraligi="0.12em">
				Saudi Arabia · Egypt · Syria · Morocco
			</Yazi>
			<Kunye t={t} bas={s.bas} bitis={orta + 0.25}>
				Egyptian troops in the coalition, March 1991 · U.S. DoD photo, public domain
			</Kunye>
			<Kunye t={t} bas={orta - 0.15} bitis={s.bitis + 1}>
				Moroccan and other coalition troops, March 1991 · U.S. DoD photo, public domain
			</Kunye>
		</AbsoluteFill>
	);
};

const Eller: React.FC<{t: number}> = ({t}) => {
	const s = SAHNELER.eller;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Foto t={t} s={s} foto={{dosya: 'HasarliBina.jpg', g: 2820, y: 1840, odak: [0.47, 0.4], kayma: [0.015, 0], renk: {gri: 0.75, parlaklik: 0.82}}} />
			<FotoKatmani />
			<Anahtar t={t} bas={s.bas} bitis={s.bitis} en="The hands that seized" ar="الأيادي الخاطفة" y={872} />
			<Yazi t={t} bas={A.A4_02.bas} y={945} boyut={68} agirlik={800}>
				{A.A4_02.metin}
			</Yazi>
			<Yazi t={t} bas={A.A4_02.bas + 0.75} y={1118} boyut={29} aile={yaziTipleri.etiket} renk={ALTIN} harfAraligi="0.12em" satirYuksekligi={1.35}>
				2 August 1990 · the whole country fell within two days
			</Yazi>
			<Yazi t={t} bas={A.A5_01.bas} y={1215} boyut={46} italik aile={yaziTipleri.baslikItalik} agirlik={500} renk={FILDISI}>
				{A.A5_01.metin.replace(/\.$/, ':')}
			</Yazi>
			<Kunye t={t} bas={s.bas} bitis={s.bitis + 1}>
				Kuwait City after the Iraqi withdrawal, March 1991 · U.S. Army photo, public domain
			</Kunye>
		</AbsoluteFill>
	);
};

const Kuveyt: React.FC<{t: number}> = ({t}) => {
	const s = SAHNELER.kuveyt;
	const [k1, k2] = KUVEYT_DIZELERI;
	const orta = k2.bas - 0.1;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Foto t={t} s={s} foto={{dosya: 'Kutlama.jpg', g: 1890, y: 2800, odak: [0.5, 0.34], kayma: [0, 0.03], renk: {gri: 0.15, parlaklik: 0.97}}} />
			<FotoKatmani />
			<Yazi t={t} bas={s.bas} bitis={s.bitis} y={872} boyut={29} aile={yaziTipleri.etiket} renk={ALTIN} harfAraligi="0.16em">
				Near the end of the song
			</Yazi>
			<ArapcaDize t={t} metin={k1.ar} bas={s.bas + 0.05} bitis={orta + 0.05} y={925} boyut={80} />
			<Yazi t={t} bas={k1.bas} bitis={orta + 0.05} y={1062} boyut={60} agirlik={700}>
				&ldquo;{k1.en}&rdquo;
			</Yazi>
			<ArapcaDize t={t} metin={k2.ar} bas={orta} y={925} boyut={104} vurgu="الكويت" />
			<Yazi t={t} bas={k2.bas} y={1085} boyut={60} agirlik={700}>
				&ldquo;{k2.en}&rdquo;
			</Yazi>
			<Yazi t={t} bas={k2.bas + 1.1} y={1195} boyut={30} aile={yaziTipleri.etiket} renk={ALTIN} harfAraligi="0.14em">
				26 February 1991 · Kuwait&rsquo;s Liberation Day
			</Yazi>
			<Kunye t={t} bas={s.bas} bitis={s.bitis + 1}>
				Kuwaitis and coalition troops celebrate, 28 February 1991 · U.S. DoD photo, public domain
			</Kunye>
		</AbsoluteFill>
	);
};

const Adres: React.FC<{t: number}> = ({t}) => {
	const s = SAHNELER.adres;
	const son = A.A7_02.bas;
	const sonParilti = gir(t, son, 0.6);
	const yanki = Math.exp(-Math.max(0, t - SON_KUVEYT_ANI) * 1.8) * (t >= SON_KUVEYT_ANI ? 1 : 0);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Foto t={t} s={s} foto={{dosya: 'KuveytBayragi.jpg', g: 2820, y: 1870, odak: [0.72, 0.36], kayma: [-0.04, 0], renk: {gri: 0.35, parlaklik: 0.78}}} />
			<FotoKatmani />
			<Yazi t={t} bas={A.A6_01.bas} y={900} boyut={48} aile={yaziTipleri.baslik} agirlik={500} renk={FILDISI} satirYuksekligi={1.18}>
				<span style={{opacity: 1 - 0.45 * gir(t, son, 0.5)}}>{A.A6_01.metin}</span>
			</Yazi>
			<Yazi t={t} bas={A.A7_01.bas} y={1032} boyut={54} agirlik={700}>
				<span style={{opacity: 1 - 0.3 * gir(t, son, 0.5)}}>{A.A7_01.metin}</span>
			</Yazi>
			<Yazi
				t={t}
				bas={son}
				y={1150}
				boyut={84}
				agirlik={800}
				renk={ALTIN}
				golge={`0 0 ${30 * sonParilti + 40 * yanki}px rgba(245,222,150,${0.45 + 0.4 * yanki}), 0 3px 18px rgba(0,0,0,0.9)`}
			>
				This one:
				<br />
				Kuwait, 1991.
			</Yazi>
			<Kunye t={t} bas={s.bas} bitis={s.bitis + 1}>
				Kuwait City, 1 March 1991 · U.S. DoD photo, public domain
			</Kunye>
		</AbsoluteFill>
	);
};

const HabatRiyahVideo: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const S = SAHNELER;
	// Kuveyt sahnesinde 2:16 ve 2:23 isaretleri; o an calan parca yanar
	const isaretGorunur = gir(t, S.kuveyt.bas - 0.4, 0.3) * (1 - gir(t, S.adres.bas, 0.3));
	const ikinci = t >= KUVEYT_DIZELERI[1].bas - 0.1;
	const isaretler =
		isaretGorunur > 0 ? KUVEYT_DIZELERI.map((k, i) => ({sn: k.sarkiSn, etkin: isaretGorunur * ((i === 1) === ikinci ? 1 : 0.3)})) : [];
	// Panelin soz satiri yalnizca sozlerin ana alanda gosterilmedigi sahnelerde (firtina, koalisyon, eller) acilir
	const satir = gir(t, S.firtina.bas, 0.4) * (1 - gir(t, S.kuveyt.bas - 0.3, 0.3));
	return (
		<AbsoluteFill style={{backgroundColor: ZEMIN}}>
			<SahneKutusu t={t} s={S.acilis} ilk>
				<Acilis t={t} />
			</SahneKutusu>
			<SahneKutusu t={t} s={S.firtina}>
				<Firtina t={t} />
			</SahneKutusu>
			<SahneKutusu t={t} s={S.koalisyon}>
				<Koalisyon t={t} />
			</SahneKutusu>
			<SahneKutusu t={t} s={S.eller}>
				<Eller t={t} />
			</SahneKutusu>
			<SahneKutusu t={t} s={S.kuveyt}>
				<Kuveyt t={t} />
			</SahneKutusu>
			<SahneKutusu t={t} s={S.adres}>
				<Adres t={t} />
			</SahneKutusu>
			<Kum f={f} opaklik={0.5} />
			<SarkiPaneli t={t} satir={satir} isaretler={isaretler} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.45) 100%)'}} />
			<FilmGreni yogunluk={0.2} olcek={0.85} tohum={7} />
		</AbsoluteFill>
	);
};

export const HabatRiyahKompozisyonlari: React.FC = () => (
	<Composition id="HabatRiyah" component={HabatRiyahVideo} durationInFrames={TOPLAM_KARE} fps={FPS} width={W} height={H} />
);
