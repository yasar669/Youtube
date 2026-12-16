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
