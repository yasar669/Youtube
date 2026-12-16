// Ortak eser sahnesi (Kural 9): muze fotografi veya zemini ayrilmis bir eser (sikke, tablet) yavas kamera
// hareketiyle (Ken Burns) gosterilir; kunye (kaynak ve lisans) her zaman ekranda kalir (Kural 10).
import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from './Kimlik';
import {gorunurluk, ilerleme} from './Anim';

export type EserGorseli = {
	kaynak: string; // staticFile yolu
	genislik: number; // ekranda piksel (olcek 1'de)
	x?: number; // 0..1 merkez
	y?: number;
	bas?: number;
	donus?: [number, number]; // derece, sahne boyunca
	golge?: boolean; // zemini ayrilmis eserlerde yumusak golge
	cerceve?: boolean; // fotograflarda ince murekkep cerceve
};

export type EserSahnesiProps = {
	gorseller: EserGorseli[];
	sure: number;
	olcek?: [number, number]; // sahne boyunca yakinlasma
	kayma?: [number, number, number, number]; // x0, y0, x1, y1 (piksel)
	aciklama?: string; // gorselin altinda kisa aciklama (ornegin "Lydian electrum third-stater, c. 600 BC")
	kunye?: string; // "Classical Numismatic Group, CC BY-SA 3.0, via Wikimedia Commons"
	aciklamaBas?: number;
};

export const EserSahnesi: React.FC<EserSahnesiProps> = ({gorseller, sure, olcek = [1, 1.08], kayma = [0, 0, 0, 0], aciklama, kunye, aciklamaBas = 15}) => {
	const kare = useCurrentFrame();
	const t = ilerleme(kare, 0, sure, (v) => v);
	const s = olcek[0] + (olcek[1] - olcek[0]) * t;
	const dx = kayma[0] + (kayma[2] - kayma[0]) * t;
	const dy = kayma[1] + (kayma[3] - kayma[1]) * t;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(${s})`}}>
				{gorseller.map((g, i) => {
					const gg = gorunurluk(kare, g.bas ?? 0, 16);
					const don = g.donus ? g.donus[0] + (g.donus[1] - g.donus[0]) * t : 0;
					return (
						<Img
							key={i}
							src={g.kaynak}
							style={{
								position: 'absolute',
								left: `${(g.x ?? 0.5) * 100}%`,
								top: `${(g.y ?? 0.5) * 100}%`,
								width: g.genislik,
								transform: `translate(-50%, -50%) rotate(${don}deg) scale(${0.96 + 0.04 * gg})`,
								opacity: gg,
								filter: g.golge ? 'drop-shadow(0 18px 26px rgba(40, 25, 5, 0.45))' : undefined,
								border: g.cerceve ? `4px solid ${renkler.murekkep}` : undefined,
							}}
						/>
					);
				})}
			</AbsoluteFill>
			{aciklama ? (
				<div
					style={{
						position: 'absolute',
						left: 0,
						right: 0,
						bottom: 120,
						textAlign: 'center',
						fontFamily: yaziTipleri.baslikItalik,
						fontStyle: 'italic',
						fontSize: 40,
						color: renkler.murekkep,
						opacity: gorunurluk(kare, aciklamaBas, 16),
					}}
				>
					{aciklama}
				</div>
			) : null}
			{kunye ? (
				<div style={{position: 'absolute', left: 48, bottom: 34, fontFamily: yaziTipleri.metin, fontSize: 22, color: renkler.murekkepYumusak, opacity: 0.85 * gorunurluk(kare, 6, 12)}}>
					{kunye}
				</div>
			) : null}
		</AbsoluteFill>
	);
};
