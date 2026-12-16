// Almanya tarihi YouTube Shorts (1080x1920, 60 fps): 2026'dan MS 9'a geriye, her olcude bir kart.
// Kesimler muzigin olcu baslarina oturur: ilk kesim 2.215 sn, sonra her 2.1118 sn (yaklasik 113.6 BPM, 4 vurus).
// Video sessiz uretilir; muzik YouTube Shorts ses kutuphanesinden yukleme sirasinda eklenir (Kural 7).
import React from 'react';
import {AbsoluteFill, Composition, Easing, interpolate, useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {Kamera, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, SinirKarti, bolgeYolu} from '../../Ortak/Video/BayrakDolgu';
import {YilSayaci} from '../../Ortak/Video/YilSayaci';
import {KARTLAR, Kart} from './Kartlar';
import SinirVerisi from '../../../Public/Videolar/AlmanyaTarihi/Sinirlar.json';
import AvrupaZ7 from '../../../Public/Ortak/Uydu/AvrupaZ7.json';
import OrtaAvrupaZ8 from '../../../Public/Ortak/Uydu/OrtaAvrupaZ8.json';

export const FPS = 60;
const W = 1080;
const H = 1920;
export const TOPLAM_KARE = Math.round(41.55 * FPS);

// Muzik izgarasi (referans sesin vurus analizinden): olcu = 4 vurus
const ILK_KESIM_SN = 2.215;
const OLCU_SN = 2.1118;
const VURUS_SN = OLCU_SN / 4;
const kesimSn = (i: number) => (i === 0 ? 0 : ILK_KESIM_SN + (i - 1) * OLCU_SN);
const KESIM = KARTLAR.map((_, i) => Math.round(kesimSn(i) * FPS));
const BITIS = Math.round(kesimSn(KARTLAR.length) * FPS); // son kartin bitisi: kararma

const MOZAIKLER: UyduMozaigi[] = [
	{dosya: 'Ortak/Uydu/AvrupaZ7.jpg', ...AvrupaZ7},
	{dosya: 'Ortak/Uydu/OrtaAvrupaZ8.jpg', ...OrtaAvrupaZ8},
];

const SINIRLAR = (SinirVerisi as unknown as {kartlar: SinirKarti[]}).kartlar;
const sinirKarti = (id: string) => {
	const k = SINIRLAR.find((s) => s.id === id);
	if (!k) throw new Error(`Sinir karti yok: ${id}`);
	return k;
};

// Harita alani: baslik blogunun altinda, Shorts arayuzunun ustunde
const ODAK: [number, number] = [W / 2, 1105];
const ALAN_G = W * 0.86;
const ALAN_Y = 820;

const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const hizli = Easing.bezier(0.16, 0.84, 0.24, 1);
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const ilerle = (x: number, sure: number, e = hizli) => interpolate(x, [0, sure], [0, 1], {...kenet, easing: e});

const kartSuresi = (i: number) => (i + 1 < KESIM.length ? KESIM[i + 1] : BITIS) - KESIM[i];

// Kartin kendi kamerasi: kutuya sigdirma, kart boyunca hafif yakinlasma
const kartKamerasi = (i: number, yerel: number): Kamera => {
	const kart = KARTLAR[i];
	const [x0, y0, x1, y1] = sinirKarti(kart.id).kutu;
	const pay = kart.kamera?.pay ?? 0.04;
	const dx = (x1 - x0) * pay;
	const dy = (y1 - y0) * pay;
	const k = kutuyaSigdir([x0 - dx, y0 - dy, x1 + dx, y1 + dy], ALAN_G, ALAN_Y);
	const olcek = k.olcek * (kart.kamera?.yakinlik ?? 1) * (1 + 0.05 * Math.min(1, yerel / kartSuresi(i)));
	const [kx, ky] = kart.kamera?.kaydir ?? [0, 0];
	return {x: k.x - kx / olcek, y: k.y - ky / olcek, olcek};
};

const aktifKart = (f: number) => {
	let i = 0;
	while (i + 1 < KESIM.length && f >= KESIM[i + 1]) i++;
	return i;
};

const kamera = (f: number): Kamera => {
	if (f >= BITIS) {
		const son = KARTLAR.length - 1;
		const k = kartKamerasi(son, kartSuresi(son));
		return {...k, olcek: k.olcek * (1 - 0.14 * ilerle(f - BITIS, 70, yumusak))};
	}
	const i = aktifKart(f);
	const yerel = f - KESIM[i];
	const hedef = kartKamerasi(i, yerel);
	if (i === 0) return {...hedef, olcek: hedef.olcek * (1 + 0.1 * (1 - ilerle(yerel, 30)))};
	const onceki = kartKamerasi(i - 1, kartSuresi(i - 1));
	return kameraYorumla(onceki, hedef, ilerle(yerel, 28));
};

const yilBicim = (kart: Kart) => kart.ek;

// Ad uzunsa iki dengeli satira bolunur
const satirlar = (ad: string): string[] => {
	if (ad.length <= 19) return [ad];
	const kelimeler = ad.split(' ');
	let enIyi = [ad];
	let fark = Infinity;
	for (let i = 1; i < kelimeler.length; i++) {
		const a = kelimeler.slice(0, i).join(' ');
		const b = kelimeler.slice(i).join(' ');
		if (Math.abs(a.length - b.length) < fark) {
			fark = Math.abs(a.length - b.length);
			enIyi = [a, b];
		}
	}
	return enIyi;
};

const KREM = renkler.kagit;
const METIN_GOLGE = '0 4px 18px rgba(0,0,0,0.8), 0 1px 3px rgba(0,0,0,0.9)';

const Baslik: React.FC<{f: number}> = ({f}) => {
	const i = aktifKart(Math.min(f, BITIS - 1));
	const kart = KARTLAR[i];
	const yerel = f - KESIM[i];
	const bitis = f >= BITIS ? 1 - ilerle(f - BITIS, 30, yumusak) : 1;
	const giris = i === 0 ? 1 : ilerle(yerel, 16);
	const notGiris = i === 0 ? 1 : ilerle(yerel - 8, 18);

	// Yil sayaci: onceki yildan yeni yila geri sayar
	const onceki = i === 0 ? kart.yil : KARTLAR[i - 1].yil;
	const sayacT = i === 0 ? 1 : ilerle(yerel, 34, Easing.bezier(0.3, 0.6, 0.15, 1));
	const deger = onceki + (kart.yil - onceki) * sayacT;
	const t2 = i === 0 ? 1 : ilerle(yerel + 1, 34, Easing.bezier(0.3, 0.6, 0.15, 1));
	const hiz = Math.abs((kart.yil - onceki) * (t2 - sayacT)) * FPS;
	const ek = yilBicim(kart);

	const adSatirlari = satirlar(kart.ad);
	const adBoyut = 62;
	return (
		<AbsoluteFill style={{opacity: bitis}}>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					bottom: H - 352,
					textAlign: 'center',
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: adBoyut,
					letterSpacing: '0.12em',
					lineHeight: 1.05,
					color: KREM,
					textShadow: METIN_GOLGE,
					opacity: giris,
					transform: `translateY(${(1 - giris) * 26}px)`,
				}}
			>
				{adSatirlari.map((s) => (
					<div key={s}>{s}</div>
				))}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 356}}>
				<YilSayaci
					deger={deger}
					basamak={4}
					boyut={218}
					hiz={hiz}
					stil={{fontFamily: yaziTipleri.baslik, fontWeight: 800, color: KREM, textShadow: METIN_GOLGE, letterSpacing: '-0.01em'}}
					ek={
						ek ? (
							<span style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 84, letterSpacing: '0.08em', marginLeft: 22, opacity: ilerle(yerel - 18, 14)}}>
								{ek}
							</span>
						) : undefined
					}
				/>
			</div>
			<div
				style={{
					position: 'absolute',
					left: W / 2 - 70 * notGiris,
					top: 594,
					width: 140 * notGiris,
					height: 4,
					borderRadius: 2,
					background: `linear-gradient(90deg, rgba(201,162,58,0), ${renkler.elektron} 22%, ${renkler.elektronAcik} 50%, ${renkler.elektron} 78%, rgba(201,162,58,0))`,
					boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					left: 60,
					right: 60,
					top: 612,
					textAlign: 'center',
					fontFamily: yaziTipleri.baslikItalik,
					fontStyle: 'italic',
					fontWeight: 500,
					fontSize: 46,
					color: KREM,
					opacity: 0.92 * notGiris,
					textShadow: METIN_GOLGE,
					transform: `translateY(${(1 - notGiris) * 14}px)`,
				}}
			>
				{kart.not}
			</div>
		</AbsoluteFill>
	);
};

const Harita: React.FC<{f: number}> = ({f}) => {
	const kam = kamera(f);
	const donustur = ekranDonusumu(kam, ODAK);
	const i = aktifKart(Math.min(f, BITIS - 1));
	const yerel = f - KESIM[i];
	const kart = KARTLAR[i];
	const sinir = sinirKarti(kart.id);
	const sure = kartSuresi(i);
	const bitis = f >= BITIS ? 1 - ilerle(f - BITIS, 34, yumusak) : 1;

	// Olcu ici vurus nabzi (amblem)
	const vurusKare = VURUS_SN * FPS;
	const sonVurus = Math.floor(yerel / vurusKare) * vurusKare;
	const nabiz = yerel >= vurusKare * 0.5 ? 1 + 0.035 * Math.exp(-(yerel - sonVurus) / 7) : 1;

	const acilma = i === 0 ? 1 : ilerle(yerel, 15);
	const amblemPop = i === 0 ? 1 : 1 + 0.22 * (1 - ilerle(yerel, 22));
	const isik = Math.min(1, yerel / sure);

	const onceki = i > 0 ? KARTLAR[i - 1] : null;
	const oncekiSinir = onceki ? sinirKarti(onceki.id) : null;
	const oncekiOpaklik = onceki ? 1 - ilerle(yerel, 12, yumusak) : 0;
	const hayalet = onceki ? 0.8 * (1 - ilerle(yerel, 80, yumusak)) : 0;

	return (
		<AbsoluteFill>
			<UyduTaban
				mozaikler={MOZAIKLER}
				kamera={kam}
				odak={ODAK}
				gorunum={{parlaklik: 1.32, kontrast: 1.1, doygunluk: 0.82, vinyet: 0.7, ustKarartma: 0.86, altKarartma: 0.5,
					renkKatmani: 'linear-gradient(180deg, rgba(27,40,72,0.9) 0%, rgba(51,105,123,0.55) 60%, rgba(27,40,72,0.9) 100%)'}}
			/>
			<AbsoluteFill style={{opacity: bitis}}>
				{onceki && oncekiSinir && oncekiOpaklik > 0
					? oncekiSinir.bolgeler.map((b) => (
							<BayrakDolgu key={`o-${b.id}`} bolge={b} bayrak={onceki.bayrak[b.id]} donustur={donustur} olcek={kam.olcek} opaklik={oncekiOpaklik} />
						))
					: null}
				{sinir.bolgeler.map((b) => (
					<BayrakDolgu
						key={`${kart.id}-${b.id}`}
						bolge={b}
						bayrak={kart.bayrak[b.id]}
						donustur={donustur}
						olcek={kam.olcek}
						acilma={acilma}
						isik={isik}
						amblemOlcegi={amblemPop * nabiz}
						solma={kart.solma}
					/>
				))}
				{oncekiSinir && hayalet > 0 ? (
					<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
						{oncekiSinir.bolgeler.map((b) => (
							<path
								key={`h-${b.id}`}
								d={bolgeYolu(b, donustur)}
								fill="none"
								stroke={KREM}
								strokeOpacity={hayalet}
								strokeWidth={3}
								strokeDasharray="12 9"
								strokeLinejoin="round"
								style={{filter: 'drop-shadow(0 0 4px rgba(0,0,0,0.8))'}}
							/>
						))}
					</svg>
				) : null}
				{(kart.etiketler ?? []).map((e) => {
					const b = sinir.bolgeler.find((q) => q.id === e.bolge);
					if (!b) return null;
					const [x, y] = donustur(b.merkez[0], b.merkez[1]);
					const g = ilerle(yerel - 12, 14);
					const kayma = e.hiza === 'sol' ? 'translate(-100%, -50%)' : e.hiza === 'sag' ? 'translate(0, -50%)' : 'translate(-50%, -50%)';
					return (
						<div
							key={e.metin}
							style={{
								position: 'absolute',
								left: x + e.dx,
								top: y + e.dy,
								transform: kayma,
								opacity: g,
								fontFamily: yaziTipleri.etiket,
								fontWeight: 700,
								fontSize: 30,
								letterSpacing: '0.18em',
								color: KREM,
								textShadow: METIN_GOLGE,
								whiteSpace: 'nowrap',
							}}
						>
							{e.metin}
						</div>
					);
				})}
				{(kart.yerler ?? []).map((y, j) => {
					const [x, yy] = donustur(...lonLatDunya(y.lon, y.lat));
					const t = yerel - 14 - j * 4;
					const pop = ilerle(t, 12, Easing.bezier(0.3, 1.6, 0.5, 1));
					const halka = ilerle(t, 40, yumusak);
					if (pop <= 0) return null;
					return (
						<React.Fragment key={y.ad}>
							<div
								style={{
									position: 'absolute',
									left: x - 30,
									top: yy - 30,
									width: 60,
									height: 60,
									borderRadius: '50%',
									border: `3px solid ${renkler.elektronAcik}`,
									transform: `scale(${0.3 + halka * 1.2})`,
									opacity: (1 - halka) * 0.9,
								}}
							/>
							<div
								style={{
									position: 'absolute',
									left: x - 9,
									top: yy - 9,
									width: 18,
									height: 18,
									borderRadius: '50%',
									background: renkler.elektronAcik,
									border: `3px solid ${KREM}`,
									boxShadow: '0 0 0 2px rgba(0,0,0,0.55), 0 3px 10px rgba(0,0,0,0.7)',
									transform: `scale(${pop})`,
								}}
							/>
							<div
								style={{
									position: 'absolute',
									left: y.hiza === 'sag' ? x + 18 : x - 18,
									top: yy,
									transform: y.hiza === 'sag' ? 'translate(0, -50%)' : 'translate(-100%, -50%)',
									opacity: Math.min(1, pop),
									fontFamily: yaziTipleri.etiket,
									fontWeight: 700,
									fontSize: 28,
									letterSpacing: '0.16em',
									color: KREM,
									whiteSpace: 'nowrap',
									padding: '5px 12px 6px 14px',
									borderRadius: 8,
									background: 'rgba(9, 12, 20, 0.72)',
									boxShadow: '0 3px 12px rgba(0,0,0,0.5)',
								}}
							>
								{y.ad}
							</div>
						</React.Fragment>
					);
				})}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const AlmanyaVideo: React.FC = () => {
	const f = useCurrentFrame();
	const i = aktifKart(Math.min(f, BITIS - 1));
	const yerel = f - KESIM[i];
	const flas = i > 0 && f < BITIS ? 0.26 * (1 - ilerle(yerel, 9, yumusak)) : 0;
	const kararma = f >= BITIS ? ilerle(f - BITIS, 40, yumusak) : 0;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Harita f={f} />
			<Baslik f={f} />
			{/* Kanal filigrani: video boyunca soluk ve sabit; sondaki kararmayla birlikte kaybolur (siyah ekranda yazi yok) */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 1592,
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
			{flas > 0 ? <AbsoluteFill style={{backgroundColor: '#FFF6E2', opacity: flas, mixBlendMode: 'screen'}} /> : null}
			{kararma > 0 ? <AbsoluteFill style={{backgroundColor: '#000', opacity: kararma, zIndex: 2}} /> : null}
		</AbsoluteFill>
	);
};

export const AlmanyaKompozisyonlari: React.FC = () => (
	<Composition id="AlmanyaTarihi" component={AlmanyaVideo} durationInFrames={TOPLAM_KARE} fps={FPS} width={W} height={H} />
);
