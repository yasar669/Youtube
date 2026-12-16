// Ortak metin karti (Kural 9): bolum basliklari, alintilar ve vurgulu cumleler. Satirlar sirayla yukselerek belirir.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from './Kimlik';
import {gorunurluk, ilerleme} from './Anim';

export type MetinKartiProps = {
	ust?: string; // kucuk buyuk harfli ust baslik (ornegin "CHAPTER ONE")
	satirlar: string[];
	alt?: string; // atif veya aciklama (ornegin "Herodotus, Histories 1.94")
	bas?: number;
	aralik?: number; // satirlar arasi kare
	boyut?: number;
	italik?: boolean;
	hizalama?: 'orta' | 'sol';
	renk?: string;
	vurguKelimeler?: string[]; // elektron rengiyle boyanir
	bitis?: number;
	genislik?: number;
};

const vurgula = (satir: string, kelimeler: string[]) => {
	if (!kelimeler.length) return satir;
	const desen = new RegExp(`(${kelimeler.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
	return satir.split(desen).map((parca, i) =>
		kelimeler.includes(parca) ? (
			<span key={i} style={{color: renkler.crimson}}>
				{parca}
			</span>
		) : (
			<React.Fragment key={i}>{parca}</React.Fragment>
		),
	);
};

export const MetinKarti: React.FC<MetinKartiProps> = ({
	ust,
	satirlar,
	alt,
	bas = 0,
	aralik = 10,
	boyut = 84,
	italik = false,
	hizalama = 'orta',
	renk = renkler.murekkep,
	vurguKelimeler = [],
	bitis,
	genislik = 1500,
}) => {
	const kare = useCurrentFrame();
	const altBas = bas + satirlar.length * aralik + 8;
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: hizalama === 'orta' ? 'center' : 'flex-start', paddingLeft: hizalama === 'sol' ? 180 : 0}}>
			<div style={{width: genislik, textAlign: hizalama === 'orta' ? 'center' : 'left'}}>
				{ust ? (
					<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 34, letterSpacing: '0.34em', color: renkler.crimson, marginBottom: 28, opacity: gorunurluk(kare, bas - 6, 14, bitis)}}>
						{ust}
					</div>
				) : null}
				{satirlar.map((s, i) => {
					const g = gorunurluk(kare, bas + i * aralik, 16, bitis);
					return (
						<div
							key={i}
							style={{
								fontFamily: italik ? yaziTipleri.baslikItalik : yaziTipleri.baslik,
								fontStyle: italik ? 'italic' : 'normal',
								fontWeight: italik ? 500 : 700,
								fontSize: boyut,
								lineHeight: 1.18,
								color: renk,
								opacity: g,
								transform: `translateY(${(1 - ilerleme(kare, bas + i * aralik, 18)) * 26}px)`,
							}}
						>
							{vurgula(s, vurguKelimeler)}
						</div>
					);
				})}
				{alt ? (
					<>
						<div
							style={{
								height: 3,
								width: 220 * ilerleme(kare, altBas, 20),
								background: renkler.murekkep,
								margin: hizalama === 'orta' ? '34px auto 22px' : '34px 0 22px',
								opacity: gorunurluk(kare, altBas, 10, bitis),
							}}
						/>
						<div style={{fontFamily: yaziTipleri.metin, fontSize: 34, color: renkler.murekkepYumusak, opacity: gorunurluk(kare, altBas + 8, 14, bitis)}}>{alt}</div>
					</>
				) : null}
			</div>
		</AbsoluteFill>
	);
};
