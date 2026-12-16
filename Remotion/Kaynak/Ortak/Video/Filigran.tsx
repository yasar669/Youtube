// Kanal filigrani (Kural 18): "YASAR NIGIZ" yazisi video boyunca ekranda kalir. Gorunum, Imparatorluk Yarisi, En Zengin,
// Ikinci Dunya Savasi ve Moskova Kapisi Shorts'larinda her videonun kendi dosyasinda tekrar yazilmis haliyle birebir aynidir
// (alt orta, ust kenar 1846 px, etiket yazi tipi 700, 24 px, 0.42em aralik, krem #F2EAD6, opaklik 0.42, koyu golge).
// Kural 9 geregi yeni videolar filigrani buradan alir; gorunum yapay zeka tarafindan kendiliginden degistirilmez.
import React from 'react';
import {yaziTipleri} from './Kimlik';

export const Filigran: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			left: 0,
			right: 0,
			top: 1846,
			textAlign: 'center',
			fontFamily: yaziTipleri.etiket,
			fontWeight: 700,
			fontSize: 24,
			letterSpacing: '0.42em',
			color: '#F2EAD6',
			opacity: 0.42,
			textShadow: '0 2px 8px rgba(0,0,0,0.8)',
		}}
	>
		YASAR NIGIZ
	</div>
);

// Landscape (16:9) watermark, identical to the one in the Africa long video (AfrikaBagimsizligi/Video.tsx): bottom right,
// right 46 px, bottom 30 px, label font 700, 22 px, letter spacing 6 px, cream #F2EAD6, opacity 0.34. Rule 18: the look
// is not changed by the agent on its own.
export const LandscapeWatermark: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			right: 46,
			bottom: 30,
			fontFamily: yaziTipleri.etiket,
			fontWeight: 700,
			fontSize: 22,
			letterSpacing: 6,
			color: '#F2EAD6',
			opacity: 0.34,
			textShadow: '0 1px 6px rgba(0,0,0,0.8)',
		}}
	>
		YASAR NIGIZ
	</div>
);
