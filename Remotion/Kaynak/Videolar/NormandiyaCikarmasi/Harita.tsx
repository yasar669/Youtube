// Normandiya videosu: surekli harita katmani. Uydu tabani (NASA Blue Marble ve yuksek cozunurluklu kiyi mozaigi) uzerinde
// zamanli ogeler (bolge, cizgi, ok, isaret, etiket, sacilim, akis, halka) cizilir; kamera anahtar karelerle gezinir.
// Ogelerin icerigi ve zamanlari HaritaPlani.ts'dedir. Koordinatlar boylam-enlem (WGS84) olarak verilir.
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {HaritaCizgisi, HaritaOku, CizgiGorunumu, OkGorunumu, cizgiYolu} from '../../Ortak/Video/HaritaKatmanlari';
import {Kamera, UyduGorunumu, UyduMozaigi, UyduTaban, ekranDonusumu, kameraYorumla, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {yumusak} from '../../Ortak/Video/Anim';
import {AskeriSimge, AskeriSimgeTuru} from '../../Ortak/Video/AskeriSimgeler';
import {KAMERA, MOZAIKLER, OGELER, UYDU} from './HaritaPlani';
import {R, Y} from './Stil';

export type LonLat = [number, number];
export type Zaman = {bas: number; son?: number; giris?: number; cikis?: number};
export type Oge =
	| (Zaman & {tur: 'bolge'; halkalar: LonLat[][]; dolgu: string; kontur?: string; konturKalinlik?: number; kesikli?: number[]})
	| (Zaman & {tur: 'bolgeD'; p: number[][][][]; dolgu: string; kontur?: string; konturKalinlik?: number; kesikli?: number[]}) // TarihiSinirlar ciktisi (dunya birimi)
	| (Zaman & {tur: 'cizgi'; noktalar: LonLat[]; gorunum: CizgiGorunumu; ciz?: number})
	| (Zaman & {tur: 'ok'; noktalar: LonLat[]; gorunum: OkGorunumu; ciz?: number})
	| (Zaman & {tur: 'isaret'; lonlat: LonLat; etiket?: string; altEtiket?: string; renk?: string; yon?: 'sag' | 'sol' | 'ust' | 'alt'; nabiz?: boolean; boyut?: number})
	| (Zaman & {tur: 'etiket'; lonlat: LonLat; metin: string; boyut?: number; renk?: string; hiza?: 'sol' | 'orta' | 'sag'; italik?: boolean; aralik?: number; dx?: number; dy?: number; buyuk?: boolean})
	| (Zaman & {tur: 'sacilim'; merkez: LonLat; yaricapKm: number; uzakKm?: number; adet: number; renk: string; tohum: string; dagil?: number; dagilBas?: number; dagilSure?: number; boyut?: number; uzakOran?: number; simge?: AskeriSimgeTuru})
	| (Zaman & {tur: 'akis'; rotalar: LonLat[][]; adet: number; renk: string; sure: number; boyut?: number; tohum: string; iz?: number; simge?: AskeriSimgeTuru; varincaSon?: number}) // varincaSon: hedefe varan oge bu surede (sn) soner
	| (Zaman & {tur: 'halka'; lonlat: LonLat; yaricapKm: number; renk: string; etiket?: string})
	| (Zaman & {tur: 'simge'; noktalar: LonLat[]; renk: string; sekil: 'kare' | 'daire' | 'ucgen' | AskeriSimgeTuru; aci?: number | number[]; boyut?: number; sonen?: number[]; sonmeBas?: number; sonmeAra?: number})
	| (Zaman & {tur: 'ozel'; ciz: (t: number, d: (lon: number, lat: number) => [number, number], olcek: number) => React.ReactNode});

export type KameraAnahtari = {t: number; kutu: [number, number, number, number]; gecis?: number; odak?: [number, number]};

const k01 = (v: number) => Math.max(0, Math.min(1, v));
const yum = (v: number) => yumusak(k01(v));
const gorunur = (t: number, z: Zaman) => {
	const g = z.giris ?? 0.6;
	const c = z.cikis ?? 0.6;
	const a = yum((t - z.bas) / g);
	const b = z.son === undefined ? 1 : yum((z.son - t) / c);
	return Math.min(a, b);
};

// Kamera: her anahtar, kutusuna t aninda ulasir; gecis o anahtardan once `gecis` saniye surer
const kameraBul = (t: number, W: number, H: number): {k: Kamera; odak: [number, number]} => {
	const kam = (a: KameraAnahtari) => {
		const [b, g, d, k] = a.kutu;
		const [x0, y0] = lonLatDunya(b, k);
		const [x1, y1] = lonLatDunya(d, g);
		return kutuyaSigdir([x0, y0, x1, y1], W, H);
	};
	let i = KAMERA.findIndex((a) => a.t > t);
	if (i === -1) return {k: kam(KAMERA[KAMERA.length - 1]), odak: [W / 2, H / 2]};
	if (i === 0) return {k: kam(KAMERA[0]), odak: [W / 2, H / 2]};
	const a = KAMERA[i - 1];
	const b = KAMERA[i];
	const gecis = b.gecis ?? 2.5;
	const ilerleme = yum((t - (b.t - gecis)) / gecis);
	return {k: kameraYorumla(kam(a), kam(b), ilerleme), odak: [W / 2, H / 2]};
};

const km2derece = (km: number, lat: number): [number, number] => [km / (111.32 * Math.cos((lat * Math.PI) / 180)), km / 110.57];

const uyduBul = (t: number): UyduGorunumu => {
	let a = UYDU[0];
	let b = UYDU[0];
	for (const u of UYDU) {
		if (u.t <= t) a = u;
		if (u.t > t) {
			b = u;
			break;
		}
		b = u;
	}
	if (a === b) return a.g;
	const s = yum((t - (b.t - 2)) / 2);
	const ara = (x?: number, y?: number) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * s;
	return {
		parlaklik: ara(a.g.parlaklik, b.g.parlaklik),
		kontrast: ara(a.g.kontrast, b.g.kontrast),
		doygunluk: ara(a.g.doygunluk, b.g.doygunluk),
		tonDondur: ara(a.g.tonDondur, b.g.tonDondur),
		vinyet: ara(a.g.vinyet, b.g.vinyet),
		ustKarartma: ara(a.g.ustKarartma, b.g.ustKarartma),
		altKarartma: ara(a.g.altKarartma, b.g.altKarartma),
		renkKatmani: s < 0.5 ? a.g.renkKatmani : b.g.renkKatmani,
		golgeKaldirma: s < 0.5 ? a.g.golgeKaldirma : b.g.golgeKaldirma, // iki gorunumde ayni renk; gecis sicramaz
	};
};

export const NormandiyaHaritasi: React.FC<{t: number}> = ({t}) => {
	const W = 1920;
	const H = 1080;
	const {k, odak} = kameraBul(t, W, H);
	const dun = ekranDonusumu(k, odak);
	const d = (lon: number, lat: number) => {
		const [x, y] = lonLatDunya(lon, lat);
		return dun(x, y);
	};
	const donustur = (x: number, y: number) => dun(x, y);
	const ll = (p: LonLat[]) => p.map(([lon, lat]) => lonLatDunya(lon, lat));
	const pxKm = (km: number, lat: number) => {
		const [, dy] = km2derece(km, lat);
		return Math.abs(d(0, lat + dy)[1] - d(0, lat)[1]);
	};
	const ogeler = OGELER.map((o) => ({o, g: gorunur(t, o)})).filter((x) => x.g > 0.002);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<UyduTaban mozaikler={MOZAIKLER as UyduMozaigi[]} kamera={k} odak={odak} gorunum={uyduBul(t)} />
			{ogeler.map(({o, g}, i) => {
				switch (o.tur) {
					case 'bolge': {
						const yol = o.halkalar.map((h) => cizgiYolu(ll(h), donustur, true)).join('');
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
									<path d={yol} fill={o.dolgu} fillRule="evenodd" stroke={o.kontur ?? 'none'} strokeWidth={o.konturKalinlik ?? 2} strokeDasharray={o.kesikli?.join(' ')} strokeLinejoin="round" />
								</svg>
							</AbsoluteFill>
						);
					}
					case 'bolgeD': {
						const yol = o.p.flatMap((poligon) => poligon).map((h) => cizgiYolu(h, donustur, true)).join('');
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
									<path d={yol} fill={o.dolgu} fillRule="evenodd" stroke={o.kontur ?? 'none'} strokeWidth={o.konturKalinlik ?? 2} strokeDasharray={o.kesikli?.join(' ')} strokeLinejoin="round" />
								</svg>
							</AbsoluteFill>
						);
					}
					case 'cizgi':
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								<HaritaCizgisi cizgiler={[ll(o.noktalar)]} donustur={donustur} gorunum={o.gorunum} ilerleme={o.ciz ? yum((t - o.bas) / o.ciz) : 1} />
							</AbsoluteFill>
						);
					case 'ok':
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								<HaritaOku noktalar={ll(o.noktalar)} donustur={donustur} gorunum={o.gorunum} ilerleme={o.ciz ? yum((t - o.bas) / o.ciz) : 1} />
							</AbsoluteFill>
						);
					case 'isaret': {
						const [x, y] = d(o.lonlat[0], o.lonlat[1]);
						const renk = o.renk ?? R.muttefik;
						const boy = o.boyut ?? 30;
						const nabiz = o.nabiz ? ((t - o.bas) % 1.6) / 1.6 : 0;
						const yon = o.yon ?? 'sag';
						const konum: React.CSSProperties =
							yon === 'sag'
								? {left: x + 18, top: y - boy * 0.62}
								: yon === 'sol'
									? {left: x - 18, top: y - boy * 0.62, transform: 'translateX(-100%)', textAlign: 'right'}
									: yon === 'ust'
										? {left: x, top: y - boy * 2.2, transform: 'translateX(-50%)', textAlign: 'center'}
										: {left: x, top: y + 16, transform: 'translateX(-50%)', textAlign: 'center'};
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
									{o.nabiz ? <circle cx={x} cy={y} r={8 + 26 * nabiz} fill="none" stroke={renk} strokeWidth={2} opacity={1 - nabiz} /> : null}
									<circle cx={x} cy={y} r={7.5} fill={renk} stroke="rgba(0,0,0,0.7)" strokeWidth={2} />
								</svg>
								{o.etiket ? (
									<div style={{position: 'absolute', ...konum, whiteSpace: 'nowrap', textShadow: R.golge}}>
										<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: boy, letterSpacing: 2, color: R.yazi, lineHeight: 1.05}}>{o.etiket}</div>
										{o.altEtiket ? <div style={{fontFamily: Y.etiket, fontSize: boy * 0.66, letterSpacing: 2, color: renk, marginTop: 2}}>{o.altEtiket}</div> : null}
									</div>
								) : null}
							</AbsoluteFill>
						);
					}
					case 'etiket': {
						const [x, y] = d(o.lonlat[0], o.lonlat[1]);
						const hiza = o.hiza ?? 'orta';
						const tx = hiza === 'orta' ? '-50%' : hiza === 'sag' ? '-100%' : '0%';
						return (
							<div
								key={i}
								style={{
									position: 'absolute',
									left: x + (o.dx ?? 0),
									top: y + (o.dy ?? 0),
									transform: `translate(${tx}, -50%)`,
									opacity: g,
									whiteSpace: 'nowrap',
									fontFamily: o.italik ? Y.baslikItalik : o.buyuk ? Y.baslik : Y.etiket,
									fontStyle: o.italik ? 'italic' : 'normal',
									fontWeight: o.buyuk ? 800 : 700,
									fontSize: o.boyut ?? 28,
									letterSpacing: o.aralik ?? (o.buyuk ? 2 : 4),
									color: o.renk ?? R.yazi,
									textShadow: R.golge,
									textAlign: hiza === 'orta' ? 'center' : hiza === 'sag' ? 'right' : 'left',
								}}
							>
								{o.metin}
							</div>
						);
					}
					case 'sacilim': {
						// noktalar once merkezde toplanir, `dagil` (0-1) ilerledikce gercek dagilimlarina acilir
						const dagil = o.dagilBas !== undefined ? 0.06 + 0.94 * yum((t - o.dagilBas) / (o.dagilSure ?? 3)) : o.dagil === undefined ? 1 : o.dagil;
						const rx = pxKm(o.yaricapKm, o.merkez[1]);
						const ruzak = pxKm(o.uzakKm ?? o.yaricapKm * 4, o.merkez[1]);
						const [cx, cy] = d(o.merkez[0], o.merkez[1]);
						const nokta: React.ReactNode[] = [];
						for (let j = 0; j < o.adet; j++) {
							const r1 = random(`${o.tohum}a${j}`);
							const r2 = random(`${o.tohum}b${j}`);
							const r3 = random(`${o.tohum}c${j}`);
							const uzak = r3 < (o.uzakOran ?? 0.35);
							const yar = (uzak ? rx + (ruzak - rx) * Math.sqrt(r1) : rx * Math.sqrt(r1)) * dagil;
							const aci = r2 * Math.PI * 2;
							const gec = k01((t - o.bas - r3 * 1.2) / 0.5);
							const nx = cx + Math.cos(aci) * yar;
							const ny = cy + Math.sin(aci) * yar * 0.9;
							nokta.push(
								o.simge ? (
									<AskeriSimge key={j} tur={o.simge} x={nx} y={ny} boy={(o.boyut ?? 12) * (0.6 + 0.4 * gec)} aci={o.simge === 'patlama' ? r1 * 45 : (r2 - 0.5) * 24} renk={o.renk} opaklik={0.95 * gec} />
								) : (
									<circle key={j} cx={nx} cy={ny} r={(o.boyut ?? 2.6) * gec} fill={o.renk} opacity={0.85} />
								),
							);
						}
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
									{nokta}
								</svg>
							</AbsoluteFill>
						);
					}
					case 'akis': {
						// rotalar boyunca ilerleyen noktalar (gemi ve ucak akislari); her nokta kendi gecikmesiyle cikar
						const nokta: React.ReactNode[] = [];
						const ekr = o.rotalar.map((r) => r.map(([lon, lat]) => d(lon, lat)));
						const uz = ekr.map((r) => {
							const u = [0];
							for (let j = 1; j < r.length; j++) u.push(u[j - 1] + Math.hypot(r[j][0] - r[j - 1][0], r[j][1] - r[j - 1][1]));
							return u;
						});
						for (let j = 0; j < o.adet; j++) {
							const ri = Math.floor(random(`${o.tohum}r${j}`) * ekr.length);
							const gecik = random(`${o.tohum}g${j}`) * o.sure * 0.9;
							const yan = (random(`${o.tohum}y${j}`) - 0.5) * 22;
							const s = k01((t - o.bas - gecik) / o.sure);
							if (s <= 0) continue;
							const r = ekr[ri];
							const u = uz[ri];
							const hedef = u[u.length - 1] * s;
							let q = 1;
							while (q < r.length - 1 && u[q] < hedef) q++;
							const a = r[q - 1];
							const b = r[q];
							const f = (hedef - u[q - 1]) / Math.max(1e-6, u[q] - u[q - 1]);
							const px = a[0] + (b[0] - a[0]) * f;
							const py = a[1] + (b[1] - a[1]) * f;
							const nx = -(b[1] - a[1]);
							const ny = b[0] - a[0];
							const nu = Math.max(1e-6, Math.hypot(nx, ny));
							const sx = px + (nx / nu) * yan;
							const sy = py + (ny / nu) * yan;
							const yon = (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI; // 0 = yukari, saat yonu
							nokta.push(
								o.simge ? (
									<AskeriSimge key={j} tur={o.simge} x={sx} y={sy} boy={o.boyut ?? 14} aci={yon} renk={o.renk} opaklik={Math.min(1, s * 12) * (o.varincaSon ? 1 - k01((t - o.bas - gecik - o.sure) / o.varincaSon) : 1)} />
								) : (
									<circle key={j} cx={sx} cy={sy} r={o.boyut ?? 2.2} fill={o.renk} opacity={0.9} />
								),
							);
						}
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
									{o.iz ? ekr.map((r, j) => <path key={`iz${j}`} d={'M' + r.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L')} fill="none" stroke={o.renk} strokeWidth={1.2} strokeOpacity={o.iz} strokeDasharray="4 6" />) : null}
									{nokta}
								</svg>
							</AbsoluteFill>
						);
					}
					case 'halka': {
						const [x, y] = d(o.lonlat[0], o.lonlat[1]);
						const r = pxKm(o.yaricapKm, o.lonlat[1]);
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
									<circle cx={x} cy={y} r={r} fill="none" stroke={o.renk} strokeWidth={3} strokeDasharray="10 7" />
								</svg>
								{o.etiket ? (
									<div style={{position: 'absolute', left: x, top: y - r - 34, transform: 'translateX(-50%)', fontFamily: Y.etiket, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: o.renk, textShadow: R.golge, whiteSpace: 'nowrap'}}>{o.etiket}</div>
								) : null}
							</AbsoluteFill>
						);
					}
					case 'simge': {
						const boy = o.boyut ?? 16;
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
									{o.noktalar.map(([lon, lat], j) => {
										const [x, y] = d(lon, lat);
										const son = o.sonen?.includes(j) ? 1 - yum((t - (o.sonmeBas ?? Infinity) - j * (o.sonmeAra ?? 0)) / 0.6) : 1;
										const op = 0.15 + 0.85 * son;
										if (o.sekil !== 'kare' && o.sekil !== 'daire' && o.sekil !== 'ucgen') {
											const a = Array.isArray(o.aci) ? o.aci[j % o.aci.length] : (o.aci ?? 0);
											return <AskeriSimge key={j} tur={o.sekil} x={x} y={y} boy={boy * (0.75 + 0.25 * son)} aci={a} renk={o.renk} opaklik={op} />;
										}
										if (o.sekil === 'daire') return <circle key={j} cx={x} cy={y} r={boy / 2} fill={o.renk} opacity={op} stroke="rgba(0,0,0,0.6)" strokeWidth={1.5} />;
										if (o.sekil === 'ucgen')
											return <path key={j} d={`M${x},${y - boy / 2}L${x + boy / 2},${y + boy / 2}L${x - boy / 2},${y + boy / 2}Z`} fill={o.renk} opacity={op} stroke="rgba(0,0,0,0.6)" strokeWidth={1.5} />;
										return <rect key={j} x={x - boy / 2} y={y - boy / 2} width={boy} height={boy} fill={o.renk} opacity={op} stroke="rgba(0,0,0,0.6)" strokeWidth={1.5} />;
									})}
								</svg>
							</AbsoluteFill>
						);
					}
					case 'ozel':
						return (
							<AbsoluteFill key={i} style={{opacity: g}}>
								{o.ciz(t, d, k.olcek)}
							</AbsoluteFill>
						);
					default:
						return null;
				}
			})}
		</AbsoluteFill>
	);
};
