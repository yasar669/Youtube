// Ortak zaman cizelgesi (Kural 9): yatay eksen cizilerek belirir, olaylar sirayla iner. Gorunum disaridan ayarlanir.
// Yillar isaretli sayidir: MO 650 = -650. Aralik anahtar karelerle daraltilip genisletilebilir (zaman ekseninde zum).
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {renkler, yaziTipleri} from './Kimlik';
import {AnahtarKare, anahtarKareYorumla, gorunurluk, ilerleme} from './Anim';

export type ZamanOlayi = {
	yil: number;
	etiket: string;
	alt?: string; // ikinci satir (ornegin "c. 600 BC" veya "debated")
	bas: number;
	bitis?: number;
	vurgu?: boolean;
	konum?: 'ust' | 'alt';
	yukseklik?: number; // sapin uzunlugu (piksel), cakisan etiketleri ayirmak icin
};

export type ZamanCizelgesiProps = {
	aralik: AnahtarKare<number[]>[]; // deger: [basYil, sonYil]
	olaylar: ZamanOlayi[];
	adim?: number; // tik araligi (yil)
	cizimBas?: number;
	cizimSure?: number;
	eksenY?: number; // 0..1
	baslik?: string;
	donemler?: {bas: number; son: number; etiket: string; renk?: string; gorunmeBas: number}[];
};

export const yilYaz = (y: number) => (y < 0 ? `${-y} BC` : y === 0 ? '1 BC' : `AD ${y}`);

export const ZamanCizelgesi: React.FC<ZamanCizelgesiProps> = ({aralik, olaylar, adim = 50, cizimBas = 0, cizimSure = 30, eksenY = 0.56, baslik, donemler = []}) => {
	const kare = useCurrentFrame();
	const {width: W, height: H} = useVideoConfig();
	const [y0, y1] = anahtarKareYorumla(kare, aralik);
	const kenar = 140;
	const x = (yil: number) => kenar + ((yil - y0) / (y1 - y0)) * (W - 2 * kenar);
	const ey = H * eksenY;
	const cizim = ilerleme(kare, cizimBas, cizimSure);
	const ilkTik = Math.ceil(y0 / adim) * adim;
	const tikler: number[] = [];
	for (let t = ilkTik; t <= y1; t += adim) tikler.push(t);

	return (
		<AbsoluteFill>
			{baslik ? (
				<div style={{position: 'absolute', top: 90, width: '100%', textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: '0.3em', color: renkler.murekkepYumusak, opacity: gorunurluk(kare, cizimBas, 15)}}>
					{baslik}
				</div>
			) : null}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				{donemler.map((d, i) => {
					const g = gorunurluk(kare, d.gorunmeBas, 20);
					return (
						<g key={i} opacity={g}>
							<rect x={x(d.bas)} y={ey - 22} width={Math.max(0, x(d.son) - x(d.bas))} height={44} fill={d.renk ?? renkler.kum} opacity={0.75} />
						</g>
					);
				})}
				<line x1={kenar - 40} x2={kenar - 40 + (W - 2 * kenar + 80) * cizim} y1={ey} y2={ey} stroke={renkler.murekkep} strokeWidth={5} strokeLinecap="round" />
				{tikler.map((t) => {
					const g = cizim >= (x(t) - kenar + 40) / (W - 2 * kenar + 80) ? 1 : 0;
					return (
						<g key={t} opacity={g}>
							<line x1={x(t)} x2={x(t)} y1={ey - 12} y2={ey + 12} stroke={renkler.murekkep} strokeWidth={3} />
							<text x={x(t)} y={ey + 52} textAnchor="middle" fontFamily={yaziTipleri.metin} fontSize={28} fill={renkler.murekkepYumusak}>
								{yilYaz(t)}
							</text>
						</g>
					);
				})}
				{olaylar.map((o, i) => {
					const g = gorunurluk(kare, o.bas, 14, o.bitis);
					if (g <= 0) return null;
					const ust = (o.konum ?? (i % 2 === 0 ? 'ust' : 'alt')) === 'ust';
					const boy = (o.yukseklik ?? 120) * ilerleme(kare, o.bas, 16);
					const xx = x(o.yil);
					return (
						<g key={`o${i}`} opacity={g}>
							<line x1={xx} x2={xx} y1={ey} y2={ust ? ey - boy : ey + boy + 40} stroke={o.vurgu ? renkler.crimson : renkler.murekkep} strokeWidth={3} />
							<circle cx={xx} cy={ey} r={o.vurgu ? 13 : 10} fill={o.vurgu ? renkler.crimson : renkler.kagit} stroke={renkler.murekkep} strokeWidth={3} />
						</g>
					);
				})}
			</svg>
			{olaylar.map((o, i) => {
				const g = gorunurluk(kare, o.bas + 6, 14, o.bitis);
				if (g <= 0) return null;
				const ust = (o.konum ?? (i % 2 === 0 ? 'ust' : 'alt')) === 'ust';
				const boy = o.yukseklik ?? 120;
				return (
					<div
						key={`e${i}`}
						style={{
							position: 'absolute',
							left: x(o.yil),
							top: ust ? ey - boy - 10 : ey + boy + 50,
							transform: `translate(-50%, ${ust ? '-100%' : '0'}) translateY(${(1 - g) * (ust ? 12 : -12)}px)`,
							opacity: g,
							textAlign: 'center',
							maxWidth: 420,
						}}
					>
						<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 700, fontSize: 40, lineHeight: 1.1, color: o.vurgu ? renkler.crimson : renkler.murekkep}}>{o.etiket}</div>
						{o.alt ? <div style={{fontFamily: yaziTipleri.metin, fontSize: 28, marginTop: 6, color: renkler.murekkepYumusak}}>{o.alt}</div> : null}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};
