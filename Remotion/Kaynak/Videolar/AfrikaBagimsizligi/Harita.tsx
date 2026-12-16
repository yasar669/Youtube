// Afrika videosunun surekli harita katmani: uydu tabani, tarihe gore bayrak dolgulari, beyaz sinirlar, vurgular, cizimler,
// isaretler, bayrak gecislerinde ulke etiketi. Tum durum bir harita planinin anahtarlarindan zamana gore hesaplanir.
// Varsayilan plan uzun videonunkidir (Plan.ts); Shorts gibi turevler kendi planini ve kadrajini (alan, odak) verir.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {Kamera, UyduTaban, ekranDonusumu, kameraYorumla, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu, SinirBolgesi} from '../../Ortak/Video/BayrakDolgu';
import {BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {BolgeSinirlari, HaritaCizgisi, HaritaIsareti} from '../../Ortak/Video/HaritaKatmanlari';
import {DURUMLAR, Dolgu, EKLER, FPS, MOZAIKLER, ULKELER, Y1880, Y1914, dolguBul, ortakSinir} from './Veri';
import {CIZIMLER, Cizim, DegerAnahtari, ETIKET_ARALIKLARI, ISARETLER, Isaret, KAMERA, KameraAnahtari, Kutu, MANDA, MOD, Mod, ModAnahtari, TARIH, BAYRAK, SINIR, UYDU, VURGULAR, Vurgu} from './Plan';
import {ADLAR} from './Adlar';

export type HaritaPlani = {
	tarih: DegerAnahtari[];
	kamera: KameraAnahtari[];
	mod: ModAnahtari[];
	bayrak: DegerAnahtari[];
	uydu: DegerAnahtari[];
	sinir: DegerAnahtari[];
	vurgular: Vurgu[];
	cizimler: Cizim[];
	isaretler: Isaret[];
	etiketAraliklari: [number, number][];
	manda: typeof MANDA | null;
	alan: [number, number]; // kamera kutusunun sigdirilacagi ekran alani (piksel)
	odak: [number, number]; // varsayilan odak noktasi (piksel)
	etiketBoyutu?: number;
	isaretBoyutu?: number;
};

export const UZUN_PLAN: HaritaPlani = {
	tarih: TARIH,
	kamera: KAMERA,
	mod: MOD,
	bayrak: BAYRAK,
	uydu: UYDU,
	sinir: SINIR,
	vurgular: VURGULAR,
	cizimler: CIZIMLER,
	isaretler: ISARETLER,
	etiketAraliklari: ETIKET_ARALIKLARI,
	manda: MANDA,
	alan: [1500, 960],
	odak: [960, 540],
};

const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const ilerle = (x: number, sure: number) => interpolate(x, [0, sure], [0, 1], {...kenet, easing: yumusak});

// Deger anahtarlari: ardisik anahtarlar arasinda yumusak gecis (gecis verilirse yalnizca o surede)
export const degerAl = (anahtarlar: DegerAnahtari[], t: number) => {
	if (t <= anahtarlar[0].t) return anahtarlar[0].v;
	for (let i = 0; i < anahtarlar.length - 1; i++) {
		const a = anahtarlar[i];
		const b = anahtarlar[i + 1];
		if (t < b.t) {
			const sure = b.t - a.t;
			return a.v + (b.v - a.v) * interpolate(t, [a.t, a.t + sure], [0, 1], {...kenet, easing: yumusak});
		}
	}
	return anahtarlar[anahtarlar.length - 1].v;
};

export const tarihAl = (t: number, plan: HaritaPlani = UZUN_PLAN) => degerAl(plan.tarih, t);

// Bir tarih sinirinin (yil) en son gecildigi an: t'den geriye dogru tarih parcalari taranir, ikili aramayla bulunur
const sonGecis = (sinir: number, t: number, plan: HaritaPlani): number => {
	const TR = plan.tarih;
	for (let i = TR.length - 2; i >= 0; i--) {
		const a = TR[i];
		if (a.t > t) continue;
		const b = TR[i + 1];
		const son = Math.min(b.t, t);
		const ya = tarihAl(a.t, plan);
		const yb = tarihAl(son, plan);
		if ((ya < sinir && yb >= sinir) || (ya >= sinir && yb < sinir)) {
			let lo = a.t;
			let hi = son;
			for (let k = 0; k < 22; k++) {
				const m = (lo + hi) / 2;
				const ym = tarihAl(m, plan);
				if ((ya < sinir) === (ym < sinir)) lo = m;
				else hi = m;
			}
			return hi;
		}
	}
	return -Infinity;
};

const GECIS_SN = 0.8;

const bayrakTanimi = (d: Dolgu): BayrakTanimi | null => {
	if (d.tur === 'bayrak') return {ad: d.ad ?? '', zemin: {tur: 'resim', dosya: d.dosya, oran: d.oran, odak: [0.5, 0.5]}};
	if (d.tur === 'azinlik') return {ad: d.etiket, zemin: {tur: 'duz', renk: '#2B2725'}};
	if (d.tur === 'notr') return {ad: d.etiket, zemin: {tur: 'duz', renk: '#77746C'}};
	return null;
};

const DOLGU_GORUNUMU = {kenarKalinlik: 0, golge: null, icGolge: 0.22, isikGucu: 0};

// Kamera: anahtarlar arasinda logaritmik zum gecisi; durgun anlarda cok yavas yakinlasma
const kutuKamerasi = (kutu: Kutu, alan: [number, number]): Kamera => {
	const [x0, y0] = lonLatDunya(kutu[0], kutu[3]);
	const [x1, y1] = lonLatDunya(kutu[2], kutu[1]);
	return kutuyaSigdir([x0, y0, x1, y1], alan[0], alan[1]);
};
export const kameraAl = (t: number, plan: HaritaPlani = UZUN_PLAN): {kamera: Kamera; odak: [number, number]} => {
	const KM = plan.kamera;
	let i = 0;
	while (i + 1 < KM.length && t >= KM[i + 1].t) i++;
	const k = KM[i];
	const hedef = kutuKamerasi(k.kutu, k.alan ?? plan.alan);
	const odakH = k.odak ?? plan.odak;
	const surukle = 1 + 0.012 * Math.min(1, Math.max(0, t - k.t) / 12);
	if (i === 0) return {kamera: {...hedef, olcek: hedef.olcek * surukle}, odak: odakH};
	const onceki = KM[i - 1];
	const kOnceki = kutuKamerasi(onceki.kutu, onceki.alan ?? plan.alan);
	const oncekiSure = k.t - onceki.t;
	const oncekiSon = {...kOnceki, olcek: kOnceki.olcek * (1 + 0.012 * Math.min(1, oncekiSure / 12))};
	const p = ilerle(t - k.t, k.gecis ?? 2.5);
	const odakO = onceki.odak ?? plan.odak;
	return {
		kamera: kameraYorumla(oncekiSon, {...hedef, olcek: hedef.olcek * surukle}, p),
		odak: [odakO[0] + (odakH[0] - odakO[0]) * p, odakO[1] + (odakH[1] - odakO[1]) * p],
	};
};

// Harita kartlarinin agirliklari (capraz gecis)
export const modAgirliklari = (t: number, plan: HaritaPlani = UZUN_PLAN): Record<Mod, number> => {
	const MD = plan.mod;
	const w: Record<Mod, number> = {Ulkeler: 0, Y1914: 0, Y1880: 0};
	let i = 0;
	while (i + 1 < MD.length && t >= MD[i + 1].t) i++;
	const m = MD[i];
	if (i === 0) {
		w[m.mod] = 1;
		return w;
	}
	const p = ilerle(t - m.t, m.gecis ?? 1);
	w[MD[i - 1].mod] += 1 - p;
	w[m.mod] += p;
	return w;
};

const araliktaMi = (araliklar: [number, number][], t: number) => araliklar.some(([a, b]) => t >= a && t < b);

const birlesik = (bolgeler: SinirBolgesi[]) => ({p: bolgeler.flatMap((b) => b.p)});

const UlkeKatmani: React.FC<{t: number; plan: HaritaPlani; donustur: (x: number, y: number) => [number, number]; olcek: number; opaklik: number; bayrakOpaklik: number}> = ({
	t,
	plan,
	donustur,
	olcek,
	opaklik,
	bayrakOpaklik,
}) => {
	if (opaklik <= 0) return null;
	const yil = tarihAl(t, plan);
	const etiketAcik = araliktaMi(plan.etiketAraliklari, t);
	const etiketBoyutu = plan.etiketBoyutu ?? 27;
	const katmanlar: React.ReactNode[] = [];
	const etiketler: React.ReactNode[] = [];
	for (const b of ULKELER.bolgeler) {
		const {dolgu, bas, onceki, etiket} = dolguBul(b.id, yil);
		if (!dolgu) continue;
		// gecis: ileri gidiste mevcut dolgunun basladigi sinir, geri gidiste bir sonraki dolgunun siniri
		const tau = sonGecis(bas, t, plan);
		const gecen = t - tau;
		const yeni = bayrakTanimi(dolgu);
		const eski = onceki ? bayrakTanimi(onceki) : null;
		const gecis = gecen < GECIS_SN && Number.isFinite(tau);
		if (gecis && eski) {
			katmanlar.push(<BayrakDolgu key={b.id + 'e'} bolge={b} bayrak={eski} donustur={donustur} olcek={olcek} opaklik={bayrakOpaklik} gorunum={DOLGU_GORUNUMU} />);
		}
		if (yeni) {
			katmanlar.push(
				<BayrakDolgu
					key={b.id}
					bolge={b}
					bayrak={yeni}
					donustur={donustur}
					olcek={olcek}
					opaklik={bayrakOpaklik}
					acilma={gecis ? ilerle(gecen, GECIS_SN) : 1}
					gorunum={DOLGU_GORUNUMU}
				/>,
			);
		}
		// ulke etiketi: ileri yonde bagimsizlik (veya yeni devlet) gecisinden sonra 2.6 sn
		if (etiketAcik && etiket && Number.isFinite(tau) && gecen < 2.6 && gecen >= 0 && dolgu.tur === 'bayrak' && tarihAl(Math.max(0, tau - 0.2), plan) < bas) {
			const ad = ADLAR[b.id]?.(bas);
			if (ad) {
				const [mx, my] = donustur(b.merkez[0], b.merkez[1]);
				const g = Math.min(ilerle(gecen - 0.15, 0.35), 1 - ilerle(gecen - 2.1, 0.5));
				etiketler.push(
					<div
						key={b.id + 'et'}
						style={{
							position: 'absolute',
							left: mx,
							top: my,
							transform: `translate(-50%, -50%) translateY(${(1 - g) * 8}px)`,
							opacity: g,
							textAlign: 'center',
							whiteSpace: 'nowrap',
							textShadow: '0 2px 12px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.95)',
						}}
					>
						<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: etiketBoyutu, color: renkler.kagit, lineHeight: 1.05}}>{ad}</div>
						<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: Math.round(etiketBoyutu * 0.667), color: renkler.elektronAcik, letterSpacing: 2}}>{tarihMetni(bas)}</div>
					</div>,
				);
			}
		}
	}
	return (
		<AbsoluteFill style={{opacity: opaklik}}>
			{katmanlar}
			{etiketler}
		</AbsoluteFill>
	);
};

const AYLAR = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
export const tarihMetni = (kesir: number) => {
	const y = Math.floor(kesir);
	const bas = Date.UTC(y, 0, 1);
	const son = Date.UTC(y + 1, 0, 1);
	const d = new Date(bas + (kesir - y) * (son - bas) + 3600 * 1000);
	return `${d.getUTCDate()} ${AYLAR[d.getUTCMonth()]} ${y}`;
};

const KartKatmani: React.FC<{
	bolgeler: SinirBolgesi[];
	dolgular: Record<string, Dolgu>;
	donustur: (x: number, y: number) => [number, number];
	olcek: number;
	opaklik: number;
	bayrakOpaklik: number;
	gizli?: Record<string, number>; // bolge -> 0-1 gizleme (manda gecisi)
}> = ({bolgeler, dolgular, donustur, olcek, opaklik, bayrakOpaklik, gizli = {}}) => {
	if (opaklik <= 0) return null;
	return (
		<AbsoluteFill style={{opacity: opaklik}}>
			{bolgeler.map((b) => {
				const d = dolgular[b.id];
				const tanim = d ? bayrakTanimi(d) : null;
				if (!tanim) return null;
				return (
					<BayrakDolgu
						key={b.id}
						bolge={b}
						bayrak={tanim}
						donustur={donustur}
						olcek={olcek}
						opaklik={bayrakOpaklik * (1 - (gizli[b.id] ?? 0))}
						gorunum={DOLGU_GORUNUMU}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

const ALTIN = '#E9C46A';

export const AfrikaHaritasi: React.FC<{plan?: HaritaPlani}> = ({plan = UZUN_PLAN}) => {
	const kare = useCurrentFrame();
	const t = kare / FPS;
	const {kamera, odak} = kameraAl(t, plan);
	const donustur = ekranDonusumu(kamera, odak);
	const w = modAgirliklari(t, plan);
	const bayrakOpaklik = degerAl(plan.bayrak, t);
	const uydu = degerAl(plan.uydu, t);
	const sinir = degerAl(plan.sinir, t);

	// Manda gecisi: Alman somurgeleri soner, manda bolgeleri 1950 dolgularıyla belirir
	const M = plan.manda;
	const manda = M && t >= M.bas && t < M.bitis ? ilerle(t - M.bas, M.sure) : 0;
	const gizli: Record<string, number> = {};
	if (M && manda > 0) for (const id of M.almanlar) gizli[id] = manda;

	// Sinir cizgileri: etkin kartin bolgeleri
	const sinirGorunum = {renk: '#F4EFE2', kalinlik: 1.4, opaklik: sinir, parilti: sinir > 0.7 ? {renk: 'rgba(255,255,255,0.55)', bulaniklik: 6, kalinlik: 5 * (sinir - 0.7) / 0.3} : null};

	const vurgular = plan.vurgular.filter((v) => t >= v.bas - 0.1 && t < v.bit + 0.6);
	const cizimler = plan.cizimler.filter((c) => t >= c.bas && t < c.bit + 0.8);
	const isaretler = plan.isaretler.filter((i) => t >= i.bas - 0.1 && t < i.bit + 0.6);

	return (
		<AbsoluteFill style={{backgroundColor: '#04060B'}}>
			<UyduTaban
				mozaikler={MOZAIKLER}
				kamera={kamera}
				odak={odak}
				gorunum={{parlaklik: uydu, kontrast: 1.05, doygunluk: 0.78, vinyet: 0.55, renkKatmani: 'linear-gradient(180deg, rgba(40,28,10,0.5), rgba(8,14,28,0.5))'}}
			/>
			<KartKatmani bolgeler={Y1880.bolgeler} dolgular={DURUMLAR.kart1880} donustur={donustur} olcek={kamera.olcek} opaklik={w.Y1880} bayrakOpaklik={bayrakOpaklik} />
			<KartKatmani bolgeler={Y1914.bolgeler} dolgular={DURUMLAR.kart1914} donustur={donustur} olcek={kamera.olcek} opaklik={w.Y1914} bayrakOpaklik={bayrakOpaklik} gizli={gizli} />
			{M && manda > 0 && w.Y1914 > 0 ? (
				<AbsoluteFill style={{opacity: manda * w.Y1914}}>
					{M.bolgeler.map((id) => {
						const b = ULKELER.bolgeler.find((x) => x.id === id)!;
						const d = dolguBul(id, 1950.5).dolgu;
						const tanim = d ? bayrakTanimi(d) : null;
						return tanim ? <BayrakDolgu key={id} bolge={b} bayrak={tanim} donustur={donustur} olcek={kamera.olcek} opaklik={bayrakOpaklik} gorunum={DOLGU_GORUNUMU} /> : null;
					})}
				</AbsoluteFill>
			) : null}
			<UlkeKatmani t={t} plan={plan} donustur={donustur} olcek={kamera.olcek} opaklik={w.Ulkeler} bayrakOpaklik={bayrakOpaklik} />

			{/* Beyaz sinirlar: kartlarin agirligiyla */}
			{w.Y1880 > 0 ? <BolgeSinirlari bolgeler={Y1880.bolgeler.filter((b) => !b.id.includes('-BAG-'))} donustur={donustur} gorunum={{...sinirGorunum, opaklik: sinir * w.Y1880}} /> : null}
			{w.Y1914 > 0 ? <BolgeSinirlari bolgeler={Y1914.bolgeler} donustur={donustur} gorunum={{...sinirGorunum, opaklik: sinir * w.Y1914}} /> : null}
			{w.Ulkeler > 0 ? <BolgeSinirlari bolgeler={ULKELER.bolgeler} donustur={donustur} gorunum={{...sinirGorunum, opaklik: sinir * w.Ulkeler}} /> : null}

			{/* Vurgular: altin parlak kenar */}
			{vurgular.map((v, i) => {
				const kartBolgeler = v.mod === 'Ulkeler' ? ULKELER.bolgeler : v.mod === 'Y1914' ? Y1914.bolgeler : Y1880.bolgeler;
				const secili = kartBolgeler.filter((b) => v.bolgeler.includes(b.id));
				const g = Math.min(ilerle(t - v.bas, 0.6), 1 - ilerle(t - v.bit, 0.6));
				const nabiz = 0.75 + 0.25 * Math.sin((t - v.bas) * 3.2);
				return (
					<BolgeSinirlari
						key={i}
						bolgeler={[birlesik(secili)]}
						donustur={donustur}
						gorunum={{renk: ALTIN, kalinlik: 3, opaklik: g * nabiz, parilti: {renk: 'rgba(233,196,106,0.9)', bulaniklik: 8, kalinlik: 9}}}
					/>
				);
			})}

			{/* Cizimler */}
			{cizimler.map((c, i) => {
				const p = ilerle(t - c.bas, c.sure);
				const g = 1 - ilerle(t - c.bit, 0.8);
				let cizgiler: number[][][] = [];
				let renk = ALTIN;
				let kalinlik = 3.5;
				if (c.tur === 'nehir') {
					cizgiler = EKLER.nehirler.filter((n) => c.adlar.includes(n.ad)).map((n) => n.cizgi);
					renk = '#7FC8F0';
					kalinlik = 3;
				} else if (c.tur === 'kiyi') {
					cizgiler = EKLER.kiyi;
					kalinlik = 2.5;
				} else if (c.tur === 'ortak') {
					cizgiler = c.ciftler.flatMap(([a, b]) => ortakSinir(a, b));
					kalinlik = 4;
				} else if (c.tur === 'elle') {
					cizgiler = EKLER.cizgiler.filter((x) => x.id === c.id).map((x) => x.cizgi);
					kalinlik = 4;
				} else if (c.tur === 'duz') {
					cizgiler = EKLER.duzParcalar.map((d) => d.cizgi);
					kalinlik = 4;
				}
				return (
					<HaritaCizgisi
						key={i}
						cizgiler={cizgiler}
						donustur={donustur}
						ilerleme={p}
						gorunum={{renk, kalinlik, opaklik: g, parilti: {renk: c.tur === 'nehir' ? 'rgba(127,200,240,0.8)' : 'rgba(233,196,106,0.85)', bulaniklik: 7, kalinlik: kalinlik * 3}}}
					/>
				);
			})}

			{/* Isaretler */}
			{isaretler.map((m, i) => {
				const [x, y] = donustur(...lonLatDunya(m.lon, m.lat));
				const g = Math.min(ilerle(t - m.bas, 0.5), 1 - ilerle(t - m.bit, 0.5));
				return (
					<HaritaIsareti
						key={i}
						x={x}
						y={y}
						etiket={m.etiket}
						altEtiket={m.alt}
						etiketYonu={m.yon}
						gorunurluk={g}
						nabiz={((t - m.bas) % 1.6) / 1.6}
						renk={ALTIN}
						yaziRengi={renkler.kagit}
						yaziTipi={yaziTipleri.baslik}
						etiketTipi={yaziTipleri.etiket}
						boyut={plan.isaretBoyutu ?? 34}
					/>
				);
			})}
		</AbsoluteFill>
	);
};
