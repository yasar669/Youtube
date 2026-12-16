// Ortak taramali bolge (Kural 9): Araclar/TarihiSinirlar.py ciktisindaki bir bolgeyi capraz cizgilerle tarar; isgal,
// nufuz alani, tartismali ya da kagit uzerinde kalan bolgeler icin. Renk, aci, aralik, zemin ortusu, kenar ve kesiklilik
// disaridan verilir; ayni bilesen her videoda farkli bir gorunumle kullanilabilir.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SinirBolgesi, bolgeYolu} from './BayrakDolgu';

type Donustur = (x: number, y: number) => [number, number];

export type TaramaGorunumu = {
	cizgiRenk: string;
	cizgiKalinlik?: number; // piksel
	aralik?: number; // cizgiler arasi piksel
	aci?: number; // derece
	zeminRenk?: string; // tarama altindaki ince ortu (CSS rengi)
	kenarRenk?: string;
	kenarKalinlik?: number;
	kenarKesikli?: number[];
	parilti?: {renk: string; bulaniklik: number} | null; // kenar parlamasi
};

export const TaramaDolgu: React.FC<{
	bolge: SinirBolgesi;
	donustur: Donustur;
	gorunum: TaramaGorunumu;
	opaklik?: number;
	kayma?: number; // tarama desenini kaydirir (piksel); yavas akis icin zamana baglanabilir
	acilma?: number; // 0-1 radyal acilma
	acilmaMerkezi?: [number, number]; // ekran pikseli; verilmezse bolgenin en genis ic noktasi
}> = ({bolge, donustur, gorunum: g, opaklik = 1, kayma = 0, acilma = 1, acilmaMerkezi}) => {
	if (opaklik <= 0 || acilma <= 0) return null;
	const d = bolgeYolu(bolge, donustur);
	const kimlik = `tarama-${bolge.id}`;
	const aralik = g.aralik ?? 14;
	const [x0, y0] = donustur(bolge.kutu[0], bolge.kutu[1]);
	const [x1, y1] = donustur(bolge.kutu[2], bolge.kutu[3]);
	const [mx, my] = acilmaMerkezi ?? donustur(bolge.merkez[0], bolge.merkez[1]);
	const kosegen = Math.hypot(Math.max(mx - x0, x1 - mx), Math.max(my - y0, y1 - my)) + 8;
	const daire = acilma >= 1 ? undefined : `circle(${(kosegen * acilma).toFixed(1)}px at ${mx.toFixed(1)}px ${my.toFixed(1)}px)`;
	return (
		<AbsoluteFill style={{opacity: opaklik, clipPath: daire}}>
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<defs>
					<pattern
						id={kimlik}
						patternUnits="userSpaceOnUse"
						width={aralik}
						height={aralik}
						patternTransform={`rotate(${g.aci ?? 45}) translate(${kayma % aralik} 0)`}
					>
						<line x1={0} y1={-1} x2={0} y2={aralik + 1} stroke={g.cizgiRenk} strokeWidth={g.cizgiKalinlik ?? 2} />
					</pattern>
				</defs>
				{g.zeminRenk ? <path d={d} fill={g.zeminRenk} fillRule="evenodd" /> : null}
				<path d={d} fill={`url(#${kimlik})`} fillRule="evenodd" />
				{g.parilti && g.kenarRenk ? (
					<path
						d={d}
						fill="none"
						stroke={g.parilti.renk}
						strokeWidth={(g.kenarKalinlik ?? 2) * 3}
						strokeLinejoin="round"
						style={{filter: `blur(${g.parilti.bulaniklik}px)`}}
					/>
				) : null}
				{g.kenarRenk ? (
					<path
						d={d}
						fill="none"
						stroke={g.kenarRenk}
						strokeWidth={g.kenarKalinlik ?? 2}
						strokeDasharray={g.kenarKesikli?.join(' ')}
						strokeLinejoin="round"
					/>
				) : null}
			</svg>
		</AbsoluteFill>
	);
};
