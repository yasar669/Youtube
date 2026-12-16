// Korfez videosunun harita bileseni (Kural 9: gorunum bu videoya ozgu, altyapi ortak). Kapagin dilindedir (Kural 17):
// gunduz uydu, bayrak dolgulu ulkeler, neon beyaz kontur; beyaz 1991 oku duran bir cubukla biter, altin 2003 oku Bagdat'a
// gider. Tum koordinatlar boylam-enlemdir; kamera Plan.tsx'te kutulardan hesaplanir ve gecis kameraYorumla ile yapilir.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BayrakDolgu, SinirBolgesi} from '../../Ortak/Video/BayrakDolgu';
import {BayrakTanimi, BAYRAKLAR} from '../../Ortak/Video/Bayraklar';
import {AskeriSimge, AskeriSimgeTuru} from '../../Ortak/Video/AskeriSimgeler';
import {BolgeSinirlari, HaritaIsareti, HaritaOku, egriKes, yumusatEgri} from '../../Ortak/Video/HaritaKatmanlari';
import {Kamera, UyduTaban, ekranDonusumu, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BAYRAK_IRAK, BAYRAK_KUVEYT, MOZAIKLER, ULKELER, bolge} from './Veri';
import {R, UYDU, Y} from './Stil';

export type LL = [number, number];
const ODAK: LL = [960, 540];

// boylam-enlem kutusundan kamera (ekranin %90'ina sigar)
export const kameraKutu = (k: [number, number, number, number], doluluk = 0.9): Kamera => {
	const [x0, y0] = lonLatDunya(k[0], k[3]);
	const [x1, y1] = lonLatDunya(k[2], k[1]);
	return kutuyaSigdir([x0, y0, x1, y1], 1920 * doluluk, 1080 * doluluk);
};

// Sabit konumlar (yaklasik, harita olceginde)
export const YER = {
	bagdat: [44.37, 33.31] as LL,
	kuveyt: [47.98, 29.37] as LL,
	basra: [47.78, 30.51] as LL,
	nasiriye: [46.26, 31.04] as LL,
	necef: [44.32, 32.0] as LL,
	kerbela: [44.02, 32.62] as LL,
	amara: [47.15, 31.84] as LL,
	erbil: [44.01, 36.19] as LL,
	suleymaniye: [45.43, 35.56] as LL,
	duhok: [42.99, 36.87] as LL,
	kerkuk: [44.39, 35.47] as LL,
	musul: [43.13, 36.34] as LL,
	safwan: [47.72, 30.11] as LL,
	mutla: [47.68, 29.58] as LL,
	takaddum: [43.6, 33.34] as LL,
	bashur: [44.34, 36.53] as LL,
	riyad: [46.72, 24.69] as LL,
	dahran: [50.15, 26.27] as LL,
	telAviv: [34.78, 32.08] as LL,
	ankara: [32.85, 39.93] as LL,
};

// Yollar
export const OK_1991: LL[] = [[44.6, 28.3], [45.0, 29.8], [45.5, 31.35]]; // ileri birliklerin ulastigi hat (Bagdat'a ~150 mil)
export const OK_2003: LL[] = [[47.75, 29.95], [46.45, 31.0], [45.0, 31.95], [44.42, 32.6], [44.38, 33.13]];
export const SOL_KROSE: LL[] = [[42.3, 28.9], [42.9, 30.4], [44.4, 31.2], [45.9, 30.95], [47.0, 30.45]];
export const ROTA_4ID: LL[] = [[35.4, 36.2], [33.6, 33.4], [32.35, 31.35], [32.55, 30.4], [32.6, 29.85], [34.4, 27.4], [37.6, 22.6], [41.2, 16.6], [43.3, 12.9], [46.5, 12.9], [52.5, 14.8], [57.6, 19.2], [59.3, 22.6], [56.6, 26.4], [52.6, 27.1], [48.5, 29.15]];
export const KUZEY_CEPHESI: LL[] = [[36.2, 36.6], [38.6, 37.05], [41.6, 37.15], [42.9, 36.6], [43.2, 35.9]];

// Bayraklar: dosyalar Ortak/Bayrak (lisanslar Remotion/Public/Ortak/Bayrak/Lisanslar.json)
const resim = (dosya: string, oran: number, ad: string): BayrakTanimi => ({ad, zemin: {tur: 'resim', dosya: 'Ortak/Bayrak/' + dosya, oran, odak: [0.5, 0.5]}});
export const BAYRAK: Record<string, BayrakTanimi> = {
	IRQ: BAYRAK_IRAK,
	KWT: BAYRAK_KUVEYT,
	SAU: resim('SuudiArabistanBayragi.svg', 1.5, 'Saudi Arabia'),
	SYR: resim('SuriyeBayragi1980.svg', 1.5, 'Syria (1980-2024)'),
	EGY: resim('Afrika/MisirBayragi1984.svg', 1.5, 'Egypt'),
	ARE: resim('BaeBayragi.svg', 2, 'United Arab Emirates'),
	QAT: resim('KatarBayragi.svg', 1400 / 550, 'Qatar'),
	BHR: resim('BahreynBayragi.svg', 5 / 3, 'Bahrain'),
	IRN: resim('IranBayragi.svg', 7 / 4, 'Iran'),
	JOR: resim('UrdunBayragi.svg', 2, 'Jordan'),
	TUR: BAYRAKLAR.turkiye,
};

// Irak ve Kuveyt bayraklari kapaktaki gibi cerceveyle yerlesir (bantlar ve amblem gorunsun)
const cerceve = (id: string, bayrakId: string): [number, number, number, number] | undefined => {
	const b = bolge(id);
	const h = b.kutu[3] - b.kutu[1];
	if (bayrakId === 'IRQ') {
		if (id === 'IRQ') {
			const mx = lonLatDunya(43.2, 33)[0];
			return [mx - 0.75 * h, b.kutu[1], mx + 0.75 * h, b.kutu[3]];
		}
		// Kuveyt Irak bayragiyla (ilhak): bayragin tamami Kuveyt'in icinde gorunsun
		const cx = (b.kutu[0] + b.kutu[2]) / 2;
		return [cx - 0.75 * h, b.kutu[1], cx + 0.75 * h, b.kutu[3]];
	}
	if (bayrakId === 'KWT') return [b.kutu[0], b.kutu[1], b.kutu[0] + 2 * h, b.kutu[3]];
	return undefined;
};

export type HaritaOkTanimi = {noktalar: LL[]; renk: string; kalinlik: number; ilerleme: number; dur?: number; kesikli?: number[]; opaklik?: number};
export type HaritaDurumu = {
	kamera: Kamera;
	dolgular?: Record<string, number>; // ulke -> opaklik
	dolguBayrak?: Record<string, string>; // ulke -> hangi bayrakla
	ekDolgular?: {id: string; bayrak: string; o: number}[]; // ayni ulkeye ikinci bayrak katmani (Kuveyt'in Irak bayragina donusu, capraz gecis)
	neon?: Record<string, number>; // neon kontur alacak ulkeler -> opaklik
	oklar?: HaritaOkTanimi[];
	isaretler?: {yer: LL; etiket?: string; alt?: string; g: number; yon?: 'sag' | 'sol' | 'ust' | 'alt'; renk?: string; nabiz?: number}[];
	etiketler?: {yer: LL; metin: string; o: number; boyut?: number; renk?: string}[];
	simgeler?: {tur: AskeriSimgeTuru; yer: LL; boy: number; aci?: number; renk: string; o?: number}[];
	seritler?: {lat0: number; lat1: number; renk: string; o: number}[]; // Irak'a kirpilmis enlem seritleri
	mesafe?: {a: LL; b: LL; ilerleme: number; metin: string; o: number};
	halkalar?: {yer: LL; g: number}[]; // kapaktaki Bagdat halkasi
};

const Ok: React.FC<{ok: HaritaOkTanimi; donustur: (x: number, y: number) => [number, number]}> = ({ok, donustur}) => {
	const dunya = ok.noktalar.map((p) => lonLatDunya(p[0], p[1]));
	const opak = ok.opaklik ?? 1;
	const ekran = egriKes(yumusatEgri(dunya.map((q) => donustur(q[0], q[1]))), ok.ilerleme);
	const uc = ekran[ekran.length - 1];
	const once = ekran[Math.max(0, ekran.length - 6)];
	const aci = Math.atan2(uc[1] - once[1], uc[0] - once[0]);
	const dur = ok.dur ?? 0;
	return (
		<>
			{ok.dur === undefined || dur < 1 ? (
				<HaritaOku
					noktalar={dunya}
					donustur={donustur}
					ilerleme={ok.ilerleme}
					gorunum={{renk: ok.renk, kalinlik: ok.kalinlik, opaklik: opak * (1 - dur), kontur: R.kontur, konturKalinlik: 3, parilti: {renk: ok.renk, bulaniklik: 8, kalinlik: 8}, kesikli: ok.kesikli}}
				/>
			) : null}
			{dur > 0 ? (
				// duran ok: govde kalir, ucta ok basi yerine dik bir cubuk (kapaktaki 1991 oku)
				<AbsoluteFill style={{opacity: opak}}>
					<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
						{(() => {
							const d = 'M' + ekran.map((q) => q.map((v) => v.toFixed(1)).join(',')).join('L');
							const nx = -Math.sin(aci) * ok.kalinlik * 1.9 * dur;
							const ny = Math.cos(aci) * ok.kalinlik * 1.9 * dur;
							const c = `M${uc[0] + nx},${uc[1] + ny}L${uc[0] - nx},${uc[1] - ny}`;
							return (
								<>
									<g style={{filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.7))'}}>
										<path d={d} fill="none" stroke={R.kontur} strokeWidth={ok.kalinlik + 7} strokeLinecap="round" strokeLinejoin="round" />
										<path d={c} stroke={R.kontur} strokeWidth={ok.kalinlik * 0.9 + 7} strokeLinecap="round" />
									</g>
									<g style={{filter: `drop-shadow(0 0 10px ${ok.renk})`}}>
										<path d={d} fill="none" stroke={ok.renk} strokeWidth={ok.kalinlik} strokeLinecap="round" strokeLinejoin="round" />
										<path d={c} stroke={ok.renk} strokeWidth={ok.kalinlik * 0.9} strokeLinecap="round" />
									</g>
								</>
							);
						})()}
					</svg>
				</AbsoluteFill>
			) : null}
		</>
	);
};

export const KorfezHaritasi: React.FC<{d: HaritaDurumu}> = ({d}) => {
	const k = d.kamera;
	const donustur = ekranDonusumu(k, ODAK);
	const ll = (p: LL) => {
		const [x, y] = lonLatDunya(p[0], p[1]);
		return donustur(x, y);
	};
	const dolgular = Object.entries(d.dolgular ?? {}).filter(([, o]) => o > 0.001);
	const neon = Object.entries(d.neon ?? {}).filter(([, o]) => o > 0.001);
	const irak = bolge('IRQ');
	const irakYolu = irak.p
		.flatMap((p) => p)
		.map((h) => 'M' + h.map((q) => donustur(q[0], q[1]).map((v) => v.toFixed(1)).join(',')).join('L') + 'Z')
		.join('');
	return (
		<AbsoluteFill style={{backgroundColor: '#1D3A5C', overflow: 'hidden'}}>
			<UyduTaban mozaikler={MOZAIKLER} kamera={k} odak={ODAK} gorunum={UYDU} />
			<BolgeSinirlari bolgeler={ULKELER.bolgeler} donustur={donustur} gorunum={{renk: '#FFFFFF', kalinlik: 1.5, opaklik: 0.55}} />
			{dolgular.map(([id, o]) => {
				const bayrakId = d.dolguBayrak?.[id] ?? id;
				const bayrak = BAYRAK[bayrakId];
				if (!bayrak) return null;
				return (
					<AbsoluteFill key={id} style={{opacity: o}}>
						<BayrakDolgu
							bolge={bolge(id) as SinirBolgesi}
							bayrak={bayrak}
							donustur={donustur}
							olcek={k.olcek}
							cerceve={cerceve(id, bayrakId)}
							gorunum={{kenarKalinlik: 0, golge: {renk: 'rgba(0,0,0,0.5)', bulaniklik: 18, kayma: 8}, icGolge: 0.14, isikGucu: 0.1}}
						/>
					</AbsoluteFill>
				);
			})}
			{(d.ekDolgular ?? []).filter((e) => e.o > 0.001).map((e, i) => (
				<AbsoluteFill key={'e' + i} style={{opacity: e.o}}>
					<BayrakDolgu bolge={bolge(e.id) as SinirBolgesi} bayrak={BAYRAK[e.bayrak]} donustur={donustur} olcek={k.olcek} cerceve={cerceve(e.id, e.bayrak)} gorunum={{kenarKalinlik: 0, golge: null, icGolge: 0.14, isikGucu: 0.1}} />
				</AbsoluteFill>
			))}
			{neon.map(([id, o]) => (
				<AbsoluteFill key={'n' + id} style={{opacity: o}}>
					<BolgeSinirlari bolgeler={[bolge(id)]} donustur={donustur} gorunum={{renk: '#FFFFFF', kalinlik: 3.2, opaklik: 1, parilti: {renk: 'rgba(255,255,255,0.85)', bulaniklik: 8, kalinlik: 10}}} />
				</AbsoluteFill>
			))}
			{d.seritler?.length ? (
				<svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
					<defs>
						<clipPath id="irakKirp">
							<path d={irakYolu} />
						</clipPath>
					</defs>
					<g clipPath="url(#irakKirp)">
						{d.seritler.map((s, i) => {
							const [, ya] = ll([40, s.lat1]);
							const [, yb] = ll([40, s.lat0]);
							return <rect key={i} x={0} y={ya} width={1920} height={yb - ya} fill={s.renk} opacity={s.o} />;
						})}
					</g>
				</svg>
			) : null}
			{d.mesafe && d.mesafe.o > 0 ? (
				<AbsoluteFill style={{opacity: d.mesafe.o}}>
					<svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
						{(() => {
							const a = ll(d.mesafe!.a);
							const b = ll(d.mesafe!.b);
							const r = d.mesafe!.ilerleme;
							const c: LL = [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
							return (
								<>
									<line x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} stroke={R.kontur} strokeWidth={9} strokeDasharray="18 14" strokeLinecap="round" />
									<line x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} stroke={R.altin} strokeWidth={5} strokeDasharray="18 14" strokeLinecap="round" />
								</>
							);
						})()}
					</svg>
					{(() => {
						const a = ll(d.mesafe!.a);
						const b = ll(d.mesafe!.b);
						return (
							<div style={{position: 'absolute', left: (a[0] + b[0]) / 2 + 30, top: (a[1] + b[1]) / 2 - 32, padding: '2px 16px 4px', borderRadius: 8, background: 'rgba(11,15,22,0.72)', fontFamily: Y.etiket, fontWeight: 800, fontSize: 46, letterSpacing: 3, color: R.altin, whiteSpace: 'nowrap', opacity: Math.min(1, d.mesafe!.ilerleme * 1.6)}}>
								{d.mesafe!.metin}
							</div>
						);
					})()}
				</AbsoluteFill>
			) : null}
			{(d.oklar ?? []).filter((o) => o.ilerleme > 0.001 && (o.opaklik ?? 1) > 0.001).map((o, i) => (
				<Ok key={i} ok={o} donustur={donustur} />
			))}
			{d.simgeler?.length ? (
				<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					{d.simgeler.map((s, i) => {
						const [x, y] = ll(s.yer);
						return <AskeriSimge key={i} tur={s.tur} x={x} y={y} boy={s.boy} aci={s.aci} renk={s.renk} opaklik={s.o ?? 1} kontur={R.kontur} konturKalinlik={1.6} />;
					})}
				</svg>
			) : null}
			{(d.halkalar ?? []).map((h, i) => {
				const [x, y] = ll(h.yer);
				return (
					<svg key={i} width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: h.g}}>
						<circle cx={x} cy={y} r={26} fill="rgba(11,15,22,0.5)" stroke={R.kontur} strokeWidth={11} />
						<circle cx={x} cy={y} r={26} fill="none" stroke="#FFFFFF" strokeWidth={6} style={{filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.9))'}} />
						<circle cx={x} cy={y} r={10} fill="#FFFFFF" />
					</svg>
				);
			})}
			{(d.isaretler ?? []).map((m, i) => {
				const [x, y] = ll(m.yer);
				// nokta ortak bilesenden; etiket koyu hap icinde (bayrak bantlari ve yazilari uzerinde okunsun)
				const yon = m.yon ?? 'sag';
				const konum: React.CSSProperties =
					yon === 'sag' ? {left: x + 22, top: y, transform: 'translateY(-50%)'} : yon === 'sol' ? {left: x - 22, top: y, transform: 'translate(-100%, -50%)'} : yon === 'ust' ? {left: x, top: y - 34, transform: 'translate(-50%, -100%)'} : {left: x, top: y + 34, transform: 'translateX(-50%)'};
				return (
					<React.Fragment key={i}>
						<HaritaIsareti x={x} y={y} gorunurluk={m.g} nabiz={m.nabiz} renk={m.renk ?? '#FFFFFF'} yaziRengi="#FFFFFF" yaziTipi={Y.etiket} />
						{m.etiket && m.g > 0.01 ? (
							<div style={{position: 'absolute', ...konum, opacity: m.g, padding: '4px 14px 5px', borderRadius: 8, background: 'rgba(11,15,22,0.72)', boxShadow: '0 4px 14px rgba(0,0,0,0.4)', whiteSpace: 'nowrap', textAlign: 'center'}}>
								<div style={{fontFamily: Y.etiket, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: '#FFFFFF', lineHeight: 1.15}}>{m.etiket}</div>
								{m.alt ? <div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: R.altin}}>{m.alt}</div> : null}
							</div>
						) : null}
					</React.Fragment>
				);
			})}
			{(d.etiketler ?? []).filter((e) => e.o > 0.001).map((e, i) => {
				const [x, y] = ll(e.yer);
				return (
					<div key={i} style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: e.o, padding: '3px 16px 5px', borderRadius: 8, background: 'rgba(11,15,22,0.62)', fontFamily: Y.etiket, fontWeight: 800, fontSize: e.boyut ?? 40, letterSpacing: 5, color: e.renk ?? '#FFFFFF', whiteSpace: 'nowrap'}}>
						{e.metin}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};
