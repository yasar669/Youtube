// Ortak sayi karti (Kural 9): bir sayi sayarak yukselir; tahmin veya tartismali ise ustune not damgasi basilir (Kural 10).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from './Kimlik';
import {gorunurluk, ilerleme} from './Anim';

export type SayiKartiProps = {
	sayi: number;
	onEk?: string;
	sonEk?: string;
	ondalik?: number;
	etiket: string;
	bas?: number;
	sayimSure?: number;
	not?: 'ESTIMATE' | 'DEBATED' | string;
	renk?: string;
};

export const SayiKarti: React.FC<SayiKartiProps> = ({sayi, onEk = '', sonEk = '', ondalik = 0, etiket, bas = 0, sayimSure = 36, not, renk = renkler.murekkep}) => {
	const kare = useCurrentFrame();
	const v = sayi * ilerleme(kare, bas, sayimSure);
	const metin = v.toLocaleString('en-US', {minimumFractionDigits: ondalik, maximumFractionDigits: ondalik});
	const damga = ilerleme(kare, bas + sayimSure, 10);
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
			<div style={{textAlign: 'center', opacity: gorunurluk(kare, bas, 10)}}>
				<div style={{position: 'relative', display: 'inline-block'}}>
					<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 210, lineHeight: 1, color: renk, fontVariantNumeric: 'tabular-nums'}}>
						{onEk}
						{metin}
						{sonEk}
					</div>
					{not ? (
						<div
							style={{
								position: 'absolute',
								right: -60,
								top: -30,
								transform: `rotate(-8deg) scale(${1.6 - 0.6 * damga})`,
								opacity: damga,
								border: `4px solid ${renkler.crimson}`,
								color: renkler.crimson,
								fontFamily: yaziTipleri.etiket,
								fontWeight: 700,
								fontSize: 30,
								letterSpacing: '0.18em',
								padding: '6px 16px',
							}}
						>
							{not}
						</div>
					) : null}
				</div>
				<div style={{fontFamily: yaziTipleri.metin, fontSize: 46, marginTop: 24, color: renkler.murekkepYumusak, opacity: gorunurluk(kare, bas + 10, 14)}}>{etiket}</div>
			</div>
		</AbsoluteFill>
	);
};
