// 1939 karti icin cizilmis ekmek kuponu (gercek bir karnenin kopyasi degildir; sembol icermez).
// Normal tuketicinin haftalik ekmek tayini 2,250 g (LeMO): 9 x 250 g kupon. Kuponlar ilerledikce tek tek koparilir.
import React from 'react';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';

const KAGIT = '#E6DDC4';
const MUREKKEP = '#2B2622';
const KIRMIZI = '#9E3324';

export const KuponKarti: React.FC<{genislik: number; yukseklik: number; ilerleme: number}> = ({genislik, yukseklik, ilerleme}) => {
	const kopan = Math.floor(Math.max(0, Math.min(1, ilerleme)) * 6); // sure boyunca 6 kupon koparilir
	const sutun = 3;
	const satir = 3;
	const ust = yukseklik * 0.3;
	const kenar = genislik * 0.06;
	const kg = (genislik - 2 * kenar) / sutun;
	const ky = (yukseklik - ust - kenar) / satir;
	const kuponlar = [];
	for (let r = 0; r < satir; r++) {
		for (let c = 0; c < sutun; c++) {
			const j = r * sutun + c;
			const koptu = j >= satir * sutun - kopan; // sondan baslayarak
			kuponlar.push(
				<g key={j} transform={`translate(${kenar + c * kg} ${ust + r * ky})`} opacity={koptu ? 0 : 1}>
					<rect x={4} y={4} width={kg - 8} height={ky - 8} fill="none" stroke={MUREKKEP} strokeWidth={2} strokeDasharray="7 6" opacity={0.7} />
					<text x={kg / 2} y={ky / 2 + 6} textAnchor="middle" fontFamily={yaziTipleri.baslik} fontWeight={800} fontSize={44} fill={MUREKKEP}>
						250 g
					</text>
					<text x={kg / 2} y={ky / 2 + 40} textAnchor="middle" fontFamily={yaziTipleri.etiket} fontWeight={700} fontSize={18} letterSpacing="4" fill={KIRMIZI}>
						BREAD
					</text>
				</g>,
			);
			if (koptu) {
				// kopan kuponun yerinde yirtik kenar izi
				kuponlar.push(
					<rect key={`iz${j}`} x={kenar + c * kg + 4} y={ust + r * ky + 4} width={kg - 8} height={ky - 8} fill="#CFC4A6" opacity={0.6} />,
				);
			}
		}
	}
	return (
		<svg width={genislik} height={yukseklik} style={{boxShadow: '0 30px 60px rgba(0,0,0,0.75)'}}>
			<rect width={genislik} height={yukseklik} fill={KAGIT} />
			<rect x={10} y={10} width={genislik - 20} height={yukseklik - 20} fill="none" stroke={MUREKKEP} strokeWidth={3} />
			<text x={kenar} y={yukseklik * 0.15} fontFamily={yaziTipleri.etiket} fontWeight={700} fontSize={54} letterSpacing="10" fill={MUREKKEP}>
				BREAD
			</text>
			<text x={kenar} y={yukseklik * 0.235} fontFamily={yaziTipleri.metin} fontWeight={500} fontSize={26} fill={MUREKKEP} opacity={0.8}>
				Normal consumer · one week · 9 × 250 g = 2,250 g
			</text>
			<circle cx={genislik - kenar - 50} cy={yukseklik * 0.15} r={46} fill="none" stroke={KIRMIZI} strokeWidth={4} opacity={0.75} />
			<text x={genislik - kenar - 50} y={yukseklik * 0.15 + 9} textAnchor="middle" fontFamily={yaziTipleri.etiket} fontWeight={700} fontSize={26} fill={KIRMIZI} opacity={0.8}>
				1939
			</text>
			{kuponlar}
		</svg>
	);
};
