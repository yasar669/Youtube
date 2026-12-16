// Afrika'nin bagimsizligi uzun videosu (16:9, 1920x1080, 30 fps): "Africa: The Colors Changed, the Lines Stayed".
// Surekli harita katmani (Harita.tsx) + ust katmanlar (Katmanlar.tsx). Zamanlama anlatimdan gelir (Ses/Zamanlama.json).
// Video sessiz render edilir; anlatim ve muzik Araclar/SesKarisimi ile ayrica karistirilip FFmpeg ile birlestirilir (Kural 3, 6, 7).
import React from 'react';
import {AbsoluteFill, Composition, Still, useCurrentFrame} from 'remotion';
import {AfrikaKapak, KAPAK} from './Kapak';
import {AfrikaShortsKompozisyonu} from './Shorts';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {AfrikaHaritasi} from './Harita';
import {UstKatmanlar} from './Katmanlar';
import {FPS, H, TOPLAM_SN, W} from './Veri';

export const TOPLAM_KARE = Math.ceil(TOPLAM_SN * FPS);

const Filigran: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			right: 46,
			bottom: 30,
			fontFamily: yaziTipleri.etiket,
			fontWeight: 700,
			fontSize: 22,
			letterSpacing: 6,
			color: renkler.kagit,
			opacity: 0.34,
			textShadow: '0 1px 6px rgba(0,0,0,0.8)',
		}}
	>
		YASAR NIGIZ
	</div>
);

// Baslangicta karadan acilis, sonda kararma yok (bitis ekrani icin cizgiler kalir)
const Acilis: React.FC = () => {
	const kare = useCurrentFrame();
	const o = Math.max(0, 1 - kare / (FPS * 1.2));
	return o > 0 ? <AbsoluteFill style={{background: '#000', opacity: o}} /> : null;
};

export const AfrikaVideo: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#04060B'}}>
		<AfrikaHaritasi />
		<UstKatmanlar />
		<FilmGreni yogunluk={0.05} olcek={1.1} />
		<Filigran />
		<Acilis />
	</AbsoluteFill>
);

export const AfrikaKompozisyonlari: React.FC = () => (
	<>
		<Still id="AfrikaKapak" component={AfrikaKapak} width={KAPAK.genislik} height={KAPAK.yukseklik} />
		<Composition id="AfrikaBagimsizligi" component={AfrikaVideo} durationInFrames={TOPLAM_KARE} fps={FPS} width={W} height={H} />
		<AfrikaShortsKompozisyonu />
	</>
);
