// Lidya sikkeleri videosuna ozgu gorsel parcalar (Kural 9: sahne tasarimi bu videoya ozgudur;
// ortak altyapi Kaynak/Ortak/Video'dan ice aktarilir).
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {gorunurluk, ilerleme} from '../../Ortak/Video/Anim';

export const gorsel = (ad: string) => staticFile(`Videolar/LidyaSikkeleri/${ad}`);

// Zemini ayrilmis sikke: golgeli, iner ve hafifce suzulur
export const Sikke: React.FC<{
	ad: string;
	genislik: number;
	x: number;
	y: number;
	bas?: number;
	bitis?: number;
	donus?: number;
	suzulme?: boolean;
	soluk?: number; // 0..1, arka planda kalan sikkeyi soldurur
}> = ({ad, genislik, x, y, bas = 0, bitis, donus = 0, suzulme = true, soluk = 0}) => {
	const kare = useCurrentFrame();
	const g = gorunurluk(kare, bas, 16, bitis);
	if (g <= 0) return null;
	const inis = 1 - ilerleme(kare, bas, 22);
	const salinim = suzulme ? Math.sin((kare - bas) / 55) * 4 : 0;
	return (
		<Img
			src={gorsel(`${ad}.png`)}
			style={{
				position: 'absolute',
				left: x,
				top: y + salinim - inis * 30,
				width: genislik,
				transform: `translate(-50%, -50%) rotate(${donus + salinim * 0.25}deg) scale(${1 + inis * 0.06})`,
				opacity: g * (1 - soluk * 0.75),
				filter: `drop-shadow(0 ${genislik * 0.04}px ${genislik * 0.05}px rgba(45, 28, 8, 0.45))${soluk ? ` grayscale(${soluk})` : ''}`,
			}}
		/>
	);
};

// Serbest konumlu yazi (etiket, alt yazi, not)
export const Yazi: React.FC<{
	metin: React.ReactNode;
	x: number;
	y: number;
	bas: number;
	bitis?: number;
	boyut?: number;
	renk?: string;
	tur?: 'baslik' | 'metin' | 'etiket' | 'italik';
	hiza?: 'orta' | 'sol' | 'sag';
	genislik?: number;
	kalin?: boolean;
}> = ({metin, x, y, bas, bitis, boyut = 40, renk = renkler.murekkep, tur = 'metin', hiza = 'orta', genislik, kalin}) => {
	const kare = useCurrentFrame();
	const g = gorunurluk(kare, bas, 14, bitis);
	if (g <= 0) return null;
	const aile = tur === 'baslik' ? yaziTipleri.baslik : tur === 'etiket' ? yaziTipleri.etiket : tur === 'italik' ? yaziTipleri.baslikItalik : yaziTipleri.metin;
	const kayma = hiza === 'orta' ? '-50%' : hiza === 'sag' ? '-100%' : '0';
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: genislik,
				transform: `translate(${kayma}, -50%) translateY(${(1 - ilerleme(kare, bas, 16)) * 14}px)`,
				opacity: g,
				fontFamily: aile,
				fontStyle: tur === 'italik' ? 'italic' : 'normal',
				fontWeight: kalin || tur === 'baslik' || tur === 'etiket' ? 700 : 400,
				fontSize: boyut,
				lineHeight: 1.2,
				letterSpacing: tur === 'etiket' ? '0.14em' : undefined,
				color: renk,
				textAlign: hiza === 'orta' ? 'center' : hiza === 'sag' ? 'right' : 'left',
				whiteSpace: genislik ? 'normal' : 'nowrap',
			}}
		>
			{metin}
		</div>
	);
};

// Ustu cizilen yazi (curutulmus gorus)
export const UstuCizili: React.FC<{metin: string; x: number; y: number; bas: number; cizim: number; boyut?: number}> = ({metin, x, y, bas, cizim, boyut = 44}) => {
	const kare = useCurrentFrame();
	const g = gorunurluk(kare, bas, 14);
	const c = ilerleme(kare, cizim, 14);
	if (g <= 0) return null;
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: g * (1 - 0.45 * c), fontFamily: yaziTipleri.baslik, fontWeight: 700, fontSize: boyut, color: renkler.murekkep, whiteSpace: 'nowrap'}}>
			{metin}
			<div style={{position: 'absolute', left: -10, top: '52%', height: 6, width: `calc(${c * 100}% + 20px)`, background: renkler.crimson, transform: 'rotate(-2deg)'}} />
		</div>
	);
};

// Ok: bir noktayi isaret eden murekkep oku
export const Ok: React.FC<{x1: number; y1: number; x2: number; y2: number; bas: number; renk?: string}> = ({x1, y1, x2, y2, bas, renk = renkler.crimson}) => {
	const kare = useCurrentFrame();
	const t = ilerleme(kare, bas, 18);
	if (t <= 0) return null;
	const x = x1 + (x2 - x1) * t;
	const y = y1 + (y2 - y1) * t;
	const aci = Math.atan2(y2 - y1, x2 - x1);
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<line x1={x1} y1={y1} x2={x} y2={y} stroke={renk} strokeWidth={6} strokeLinecap="round" />
			{t > 0.95 ? <polygon points="0,-13 26,0 0,13" fill={renk} transform={`translate(${x2} ${y2}) rotate(${(aci * 180) / Math.PI})`} /> : null}
		</svg>
	);
};

// Gunes tutulmasi: gok kararir, ay gunesin onune gelir ve tam tutulmada kalir (korona belirir)
export const Tutulma: React.FC<{bas: number; sure: number}> = ({bas, sure}) => {
	const kare = useCurrentFrame();
	if (kare < bas) return null;
	const karar = ilerleme(kare, bas, 24);
	const tamKare = bas + 10 + Math.round(sure * 0.6);
	const t = ilerleme(kare, bas + 10, tamKare - bas - 10, (v) => v);
	const tam = ilerleme(kare, tamKare - 8, 22);
	const ayX = 960 - 330 + 330 * t;
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', inset: 0, background: '#0B0F1E', opacity: 0.95 * karar}} />
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: karar}}>
				<defs>
					<radialGradient id="korona">
						<stop offset="50%" stopColor="#F4E7B8" stopOpacity={0.95} />
						<stop offset="100%" stopColor="#F4E7B8" stopOpacity={0} />
					</radialGradient>
				</defs>
				<circle cx={960} cy={420} r={150 + 150 * tam} fill="url(#korona)" opacity={tam} />
				<circle cx={960} cy={420} r={150} fill={renkler.elektron} />
				<circle cx={ayX} cy={420} r={152} fill="#0B0F1E" />
			</svg>
		</div>
	);
};

// 93 sikkelik izgara; ardindan 19'u bir testinin icine toplanir
export const SikkeIzgarasi: React.FC<{bas: number; testiBas: number}> = ({bas, testiBas}) => {
	const kare = useCurrentFrame();
	const sutun = 16;
	const ara = 62;
	const x0 = 960 - ((sutun - 1) * ara) / 2;
	const y0 = 300;
	const testi = ilerleme(kare, testiBas, 30);
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: 93}, (_, i) => {
				const g = ilerleme(kare, bas + i * 0.55, 8);
				if (g <= 0) return null;
				const sx = x0 + (i % sutun) * ara;
				const sy = y0 + Math.floor(i / sutun) * ara;
				const testide = i >= 74; // son 19 sikke testiye gider
				const hx = 1560 + ((i - 74) % 5) * 22 - 44;
				const hy = 760 + Math.floor((i - 74) / 5) * 20;
				const x = testide ? sx + (hx - sx) * testi : sx;
				const y = testide ? sy + (hy - sy) * testi : sy;
				return <circle key={i} cx={x} cy={y} r={20 * g * (testide ? 1 - 0.45 * testi : 1)} fill={renkler.elektron} stroke={renkler.murekkep} strokeWidth={2.5} />;
			})}
			{testi > 0 ? (
				<g opacity={testi} transform="translate(1560 780)">
					<path d="M-70,-70 Q-90,40 -55,95 L55,95 Q90,40 70,-70 Z" fill="none" stroke={renkler.murekkep} strokeWidth={6} />
					<path d="M-55,-70 Q0,-95 55,-70" fill="none" stroke={renkler.murekkep} strokeWidth={6} />
				</g>
			) : null}
		</svg>
	);
};

// Yatay oran cubugu (yuzde)
export const OranCubugu: React.FC<{
	etiket: string;
	deger: [number, number]; // aralik (ornegin 97-99)
	x: number;
	y: number;
	genislik: number;
	bas: number;
	renk?: string;
	altEtiket?: string;
}> = ({etiket, deger, x, y, genislik, bas, renk = renkler.elektron, altEtiket}) => {
	const kare = useCurrentFrame();
	const t = ilerleme(kare, bas + 8, 30);
	const g = gorunurluk(kare, bas, 12);
	if (g <= 0) return null;
	const ort = (deger[0] + deger[1]) / 2;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: genislik, opacity: g}}>
			<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 700, fontSize: 44, color: renkler.murekkep, marginBottom: 14}}>{etiket}</div>
			<div style={{position: 'relative', height: 64, border: `4px solid ${renkler.murekkep}`, background: renkler.gumus}}>
				<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${ort * t}%`, background: renk}} />
				<div style={{position: 'absolute', left: `${deger[0] * t}%`, width: `${(deger[1] - deger[0]) * t}%`, top: 0, bottom: 0, background: `repeating-linear-gradient(-45deg, ${renk}, ${renk} 6px, ${renkler.elektronAcik} 6px, ${renkler.elektronAcik} 12px)`}} />
			</div>
			<div style={{display: 'flex', justifyContent: 'space-between', marginTop: 10, fontFamily: yaziTipleri.metin, fontSize: 32, color: renkler.murekkepYumusak}}>
				<span>{altEtiket ?? ''}</span>
				<span style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 46, color: renkler.murekkep}}>
					{deger[0]}-{deger[1]}% gold
				</span>
			</div>
		</div>
	);
};

// Statér ve kesirleri: alanlari agirlikla orantili daireler
export const StaterBolunmesi: React.FC<{bas: number; aralik: number; vurgu3: number; vurgu96: number}> = ({bas, aralik, vurgu3, vurgu96}) => {
	const kare = useCurrentFrame();
	const kesirler = [1, 3, 6, 12, 24, 48, 96];
	const R = 150; // tam staterin yaricapi
	let x = 371; // dizi yatayda ortali (toplam genislik ~1177 px)
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			{kesirler.map((k, i) => {
				const r = R / Math.sqrt(k);
				const cx = x + r;
				x += 2 * r + 60;
				const g = ilerleme(kare, bas + i * aralik, 12);
				if (g <= 0) return null;
				const vurgulu = (k === 3 && kare >= vurgu3) || (k === 96 && kare >= vurgu96);
				return (
					<g key={k} opacity={g}>
						<circle cx={cx} cy={520} r={r * (0.7 + 0.3 * g)} fill={vurgulu ? renkler.elektronAcik : renkler.elektron} stroke={renkler.murekkep} strokeWidth={vurgulu ? 5 : 3} />
						<text x={cx} y={520 + R + 70} textAnchor="middle" fontFamily={yaziTipleri.baslik} fontWeight={700} fontSize={k === 1 ? 46 : 40} fill={renkler.murekkep}>
							{k === 1 ? '1 stater' : `1/${k}`}
						</text>
					</g>
				);
			})}
		</svg>
	);
};

// Altin aritma semasi: levhalar ve tuz kaplanip atese konur, gumus ayrilir
export const Aritma: React.FC<{bas: number; atesBas: number; ocakBas: number}> = ({bas, atesBas, ocakBas}) => {
	const kare = useCurrentFrame();
	const g = gorunurluk(kare, bas, 14);
	const ates = ilerleme(kare, atesBas, 20);
	const ocak = ilerleme(kare, ocakBas, 60);
	const titre = Math.sin(kare / 3) * 4;
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: g}}>
			{/* kap */}
			<path d="M560,360 L600,700 L900,700 L940,360" fill={renkler.kagitKoyu} stroke={renkler.murekkep} strokeWidth={7} />
			{Array.from({length: 6}, (_, i) => (
				<g key={i}>
					<rect x={600} y={400 + i * 48} width={300} height={16} fill={renkler.elektron} stroke={renkler.murekkep} strokeWidth={2.5} />
					<rect x={600} y={416 + i * 48} width={300} height={30} fill="#FBF8EF" stroke="none" opacity={0.9} />
				</g>
			))}
			<text x={950} y={430} fontFamily={yaziTipleri.metin} fontSize={34} fill={renkler.murekkepYumusak}>
				gold sheets
			</text>
			<text x={950} y={478} fontFamily={yaziTipleri.metin} fontSize={34} fill={renkler.murekkepYumusak}>
				+ salt
			</text>
			{/* ates */}
			{ates > 0
				? Array.from({length: 7}, (_, i) => (
						<path
							key={i}
							d={`M${590 + i * 50},${770} q${18},-${(60 + (i % 3) * 22) * ates + titre} 36,0 z`}
							fill={i % 2 ? renkler.crimson : renkler.elektron}
							stroke={renkler.murekkep}
							strokeWidth={2.5}
						/>
					))
				: null}
			{ates > 0 ? (
				<text x={750} y={860} textAnchor="middle" fontFamily={yaziTipleri.baslik} fontWeight={800} fontSize={58} fill={renkler.crimson} opacity={ates}>
					~800 °C · hours, even days
				</text>
			) : null}
			{/* ocaklar: en fazla 200 */}
			{ocak > 0
				? Array.from({length: 200}, (_, i) => {
						if (i / 200 > ocak) return null;
						return <circle key={i} cx={1180 + (i % 20) * 28} cy={380 + Math.floor(i / 20) * 34} r={9} fill={renkler.gumus} stroke={renkler.murekkep} strokeWidth={2} />;
					})
				: null}
			{ocak > 0 ? (
				<text x={1446} y={760} textAnchor="middle" fontFamily={yaziTipleri.baslik} fontWeight={700} fontSize={44} fill={renkler.murekkep} opacity={ocak}>
					up to 200 small clay hearths
				</text>
			) : null}
		</svg>
	);
};

// Numarali kuram kartlari (sikke neden icat edildi?). Bes kart, alt kenarda oynatici cubugu ve altyazi icin
// yaklasik 150 piksel bos kalacak sekilde dizilir; yerlesim S19-S21 boyunca ayni kalir (kartlar ziplamaz).
export type Kuram = {baslik: string; alt: string; bas: number; soluk?: number};
export const KuramKartlari: React.FC<{kuramlar: Kuram[]; vurgu?: number}> = ({kuramlar, vurgu}) => {
	const kare = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 160, top: 150, width: 1600}}>
			{kuramlar.map((k, i) => {
				const g = gorunurluk(kare, k.bas, 14);
				if (g <= 0) return null;
				const sonuncu = vurgu === undefined ? i === kuramlar.filter((q) => kare >= q.bas).length - 1 : i === vurgu;
				return (
					<div
						key={i}
						style={{
							display: 'flex',
							alignItems: 'baseline',
							gap: 34,
							padding: '14px 30px',
							marginBottom: 14,
							opacity: g * (k.soluk !== undefined && kare >= k.soluk ? 0.45 : sonuncu ? 1 : 0.6),
							borderLeft: `10px solid ${sonuncu ? renkler.crimson : renkler.kumKoyu}`,
							background: sonuncu ? 'rgba(223, 200, 156, 0.45)' : 'transparent',
							transform: `translateX(${(1 - g) * -30}px)`,
						}}
					>
						<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 64, lineHeight: 1.1, color: renkler.crimson, width: 50}}>{i + 1}</div>
						<div>
							<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 700, fontSize: 54, lineHeight: 1.15, color: renkler.murekkep}}>{k.baslik}</div>
							<div style={{fontFamily: yaziTipleri.metin, fontSize: 34, lineHeight: 1.25, color: renkler.murekkepYumusak, marginTop: 4}}>{k.alt}</div>
						</div>
					</div>
				);
			})}
		</div>
	);
};

// Bes Mermnad krali: isim plakalari sirayla
export const KralSirasi: React.FC<{bas: number; aralik: number; vurguGyges?: number}> = ({bas, aralik, vurguGyges}) => {
	const kare = useCurrentFrame();
	const krallar = ['Gyges', 'Ardys', 'Sadyattes', 'Alyattes', 'Croesus'];
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', gap: 34}}>
			{krallar.map((k, i) => {
				const g = gorunurluk(kare, bas + i * aralik, 12);
				const vurgu = k === 'Gyges' && vurguGyges !== undefined && kare >= vurguGyges;
				return (
					<div
						key={k}
						style={{
							opacity: g * (vurguGyges !== undefined && kare >= vurguGyges && !vurgu ? 0.45 : 1),
							transform: `translateY(${(1 - g) * 20}px) scale(${vurgu ? 1.08 : 1})`,
							border: `5px solid ${vurgu ? renkler.crimson : renkler.murekkep}`,
							padding: '22px 34px',
							minWidth: 230,
							textAlign: 'center',
							background: vurgu ? 'rgba(223, 200, 156, 0.55)' : 'rgba(242, 234, 214, 0.6)',
						}}
					>
						<div style={{fontFamily: yaziTipleri.etiket, fontSize: 26, letterSpacing: '0.2em', color: renkler.crimson}}>{['I', 'II', 'III', 'IV', 'V'][i]}</div>
						<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 700, fontSize: 52, color: renkler.murekkep}}>{k}</div>
					</div>
				);
			})}
		</div>
	);
};

// Kulce yigini (Delfi'ye gonderilen 117 kulce; Herodot 1.50: dordu aritilmis altin, gerisi beyaz altin).
// En ustteki 'saf' adet kulce aritilmis altin rengiyle, digerleri daha soluk beyaz altin rengiyle cizilir.
export const KulceYigini: React.FC<{bas: number; x: number; y: number; saf?: number}> = ({bas, x, y, saf = 0}) => {
	const kare = useCurrentFrame();
	const sira = [17, 16, 15, 14, 13, 12, 11, 10, 5, 4];
	let n = 0;
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			{sira.map((adet, satir) =>
				Array.from({length: adet}, (_, i) => {
					const no = n++;
					if (no >= 117) return null;
					const g = ilerleme(kare, bas + no * 0.35, 8);
					if (g <= 0) return null;
					const kx = x + (i - adet / 2) * 34;
					const ky = y - satir * 22 - (1 - g) * 40;
					return <path key={no} d={`M${kx},${ky} l6,-16 h22 l6,16 z`} fill={no >= 117 - saf ? renkler.elektron : renkler.elektronAcik} stroke={renkler.murekkep} strokeWidth={2} opacity={g} />;
				}),
			)}
		</svg>
	);
};
