// Afrika videosunun kapagi (1280x720): haritanin sol yarisi bugunku bayraklarla dolu, sag yarisinda yalnizca beyaz sinirlar.
// Yazi: "THE LINES STAYED". Bayraklar Durumlar.json'daki 2026 dolgularidir.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {UyduTaban, ekranDonusumu, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {BayrakDolgu} from '../../Ortak/Video/BayrakDolgu';
import {BolgeSinirlari} from '../../Ortak/Video/HaritaKatmanlari';
import {MOZAIKLER, ULKELER, dolguBul} from './Veri';

const KW = 1280;
const KH = 720;

export const AfrikaKapak: React.FC = () => {
	const [x0, y0] = lonLatDunya(-19, 38);
	const [x1, y1] = lonLatDunya(53, -36);
	const k = kutuyaSigdir([x0, y0, x1, y1], 700, 690);
	const odak: [number, number] = [860, 362];
	const donustur = ekranDonusumu(k, odak);
	const maske = 'linear-gradient(100deg, #000 0%, #000 64%, rgba(0,0,0,0) 72%)';
	return (
		<AbsoluteFill style={{backgroundColor: '#03050A'}}>
			<AbsoluteFill style={{maskImage: maske, WebkitMaskImage: maske}}>
				<UyduTaban mozaikler={MOZAIKLER} kamera={k} odak={odak} gorunum={{parlaklik: 0.7, doygunluk: 0.8, vinyet: 0.4}} />
				{ULKELER.bolgeler.map((b) => {
					const d = dolguBul(b.id, 2026.86).dolgu;
					if (!d || d.tur !== 'bayrak') return null;
					return (
						<BayrakDolgu
							key={b.id}
							bolge={b}
							bayrak={{ad: '', zemin: {tur: 'resim', dosya: d.dosya, oran: d.oran, odak: [0.5, 0.5]}}}
							donustur={donustur}
							olcek={k.olcek}
							gorunum={{kenarKalinlik: 0, golge: null, icGolge: 0.2, isikGucu: 0}}
						/>
					);
				})}
			</AbsoluteFill>
			<BolgeSinirlari
				bolgeler={ULKELER.bolgeler.filter((b) => !b.id.startsWith('AV-'))}
				donustur={donustur}
				gorunum={{renk: '#FFFFFF', kalinlik: 2, opaklik: 1, parilti: {renk: 'rgba(255,255,255,0.7)', bulaniklik: 5, kalinlik: 6}}}
			/>
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(3,5,10,0.95) 0%, rgba(3,5,10,0.75) 30%, rgba(3,5,10,0) 48%)'}} />
			<div style={{position: 'absolute', left: 54, top: 150, width: 560}}>
				<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: '#E9C46A'}}>AFRICA · 1880 – TODAY</div>
				<div style={{marginTop: 10, fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 128, lineHeight: 0.95, color: renkler.kagit, textShadow: '0 6px 30px rgba(0,0,0,0.9)'}}>
					THE LINES
					<br />
					STAYED
				</div>
				<div style={{marginTop: 26, width: 140, height: 6, background: '#E9C46A'}} />
			</div>
		</AbsoluteFill>
	);
};

export const KAPAK = {genislik: KW, yukseklik: KH};
