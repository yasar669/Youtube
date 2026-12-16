// 7 inc single plak: oluklar, sabit isik yansimasi ve altin etiket. Etiket bizim tasarimimizdir (gercek plak etiketinin kopyasi degil).
import React from 'react';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';

export const Plak: React.FC<{
	yaricap: number;
	aci: number; // derece; etiket ve oluk izleri doner, isik yansimasi sabit kalir
	parlaklik?: number; // 0..1 etiket parlamasi
	ustYazi?: string;
	altYazi?: string;
}> = ({yaricap: R, aci, parlaklik = 0, ustYazi = 'GOLDEN BROWN', altYazi = '1982'}) => {
	const etiketR = R * 0.34;
	const oluklar: React.ReactNode[] = [];
	for (let i = 0; i < 46; i++) {
		const r = etiketR * 1.12 + (R * 0.97 - etiketR * 1.12) * (i / 45);
		oluklar.push(<circle key={i} r={r} fill="none" stroke={i % 9 === 0 ? '#3A2E22' : '#1A1511'} strokeWidth={i % 9 === 0 ? 1.6 : 1} opacity={0.9} />);
	}
	// Oluklardaki kucuk kusurlar: donusu belli eder
	const izler = [0.55, 0.68, 0.81, 0.9].map((o, i) => (
		<path
			key={i}
			d={`M ${R * o} 0 A ${R * o} ${R * o} 0 0 1 ${R * o * Math.cos(0.5 + i * 0.2)} ${R * o * Math.sin(0.5 + i * 0.2)}`}
			fill="none"
			stroke="#4A3B2A"
			strokeWidth={1.4}
			transform={`rotate(${i * 97})`}
		/>
	));
	return (
		<g>
			<defs>
				<radialGradient id="plakZemin" cx="50%" cy="50%" r="50%">
					<stop offset="0%" stopColor="#15110D" />
					<stop offset="100%" stopColor="#0B0907" />
				</radialGradient>
				<linearGradient id="plakIsik" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
					<stop offset="42%" stopColor="#F3D9A0" stopOpacity={0.16} />
					<stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.02} />
					<stop offset="58%" stopColor="#F3D9A0" stopOpacity={0.14} />
					<stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
				</linearGradient>
				<radialGradient id="etiketZemin" cx="40%" cy="35%" r="75%">
					<stop offset="0%" stopColor={renkler.elektronAcik} />
					<stop offset="60%" stopColor={renkler.elektron} />
					<stop offset="100%" stopColor="#8A6A22" />
				</radialGradient>
				<path id="etiketYay" d={`M ${-etiketR * 0.72} 0 A ${etiketR * 0.72} ${etiketR * 0.72} 0 0 1 ${etiketR * 0.72} 0`} />
			</defs>
			<circle r={R} fill="url(#plakZemin)" />
			<g transform={`rotate(${aci})`}>
				{oluklar}
				{izler}
			</g>
			{/* sabit isik yansimasi: iki karsilikli kama */}
			<circle r={R * 0.985} fill="url(#plakIsik)" />
			<circle r={R} fill="none" stroke="#2C241B" strokeWidth={3} />
			<g transform={`rotate(${aci})`}>
				<circle r={etiketR} fill="url(#etiketZemin)" />
				<circle r={etiketR * 0.93} fill="none" stroke="#7A5C1C" strokeWidth={1.5} opacity={0.7} />
				<text fontFamily={yaziTipleri.etiket} fontWeight={700} fontSize={etiketR * 0.2} letterSpacing={etiketR * 0.03} fill={renkler.murekkep}>
					<textPath href="#etiketYay" startOffset="50%" textAnchor="middle">
						{ustYazi}
					</textPath>
				</text>
				<text y={etiketR * 0.52} textAnchor="middle" fontFamily={yaziTipleri.baslik} fontWeight={700} fontSize={etiketR * 0.17} fill={renkler.murekkep} opacity={0.85}>
					{altYazi}
				</text>
				<circle r={etiketR * 0.07} fill="#0B0907" />
			</g>
			{parlaklik > 0 ? <circle r={etiketR * 1.6} fill="url(#etiketZemin)" opacity={parlaklik * 0.35} style={{filter: `blur(${etiketR * 0.4}px)`}} /> : null}
		</g>
	);
};
