// Lidya sikkeleri videosunun kapak gorseli (1280x720, Kural 3: tek kare tasarim Remotion ile).
// Kucuk boyutta da okunmasi icin: tek buyuk nesne (sikke), en fazla uc kelime, yuksek kontrast.
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {gorsel} from './Parcalar';

export const LidyaKapak: React.FC = () => (
	<AbsoluteFill style={{background: 'radial-gradient(circle at 34% 50%, #2F6576 0%, #1A3C49 45%, #0D1F27 100%)'}}>
		<div style={{position: 'absolute', left: 420 - 330, top: 360 - 330, width: 660, height: 660, borderRadius: '50%', background: 'radial-gradient(circle, rgba(230, 201, 119, 0.55) 0%, rgba(230, 201, 119, 0) 68%)'}} />
		<Img
			src={gorsel('LidyaAslanOnYuz.png')}
			style={{position: 'absolute', left: 420, top: 365, width: 600, transform: 'translate(-50%, -50%) rotate(-6deg)', filter: 'drop-shadow(0 26px 30px rgba(0, 0, 0, 0.6)) saturate(1.12) brightness(1.06)'}}
		/>
		<div style={{position: 'absolute', left: 740, top: 150, width: 520}}>
			<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 40, letterSpacing: '0.3em', color: renkler.elektronAcik}}>LYDIA</div>
			<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 150, lineHeight: 0.95, color: '#F7EFDC', marginTop: 10, textShadow: '0 6px 18px rgba(0,0,0,0.45)'}}>
				THE
				<br />
				<span style={{color: renkler.elektronAcik}}>FIRST</span>
				<br />
				COINS
			</div>
		</div>
	</AbsoluteFill>
);
