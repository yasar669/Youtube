// Normandiya videosu kapagi (1280x720): solda Omaha fotografi ve buyuk baslik, sagda notun gercek taramasi;
// taramada "I have withdrawn" eklemesi ve "it is mine alone" satiri aydinlatilir, geri kalan kararir.
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {HaritaCizgisi, HaritaOku} from '../../Ortak/Video/HaritaKatmanlari';
import {KapakMetni} from '../../Ortak/Video/KapakMetni';
import {UyduTaban, ekranDonusumu, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {MOZAIKLER, PLAJ_VERISI} from './HaritaPlani';
import {NOT} from './Belgeler';
import {foto} from './Veri';
import {GUN_UYDU, R, Y} from './Stil';

export const KAPAK = {genislik: 1280, yukseklik: 720};

export const NormandiyaKapak: React.FC = () => {
	const jaws = foto('IntoTheJaws');
	const not = foto('Not');
	const gen = 540;
	const boy = (gen * not.y) / not.g;
	const kutu = (k: number[]) => ({left: k[0] * gen, top: k[1] * boy, width: (k[2] - k[0]) * gen, height: (k[3] - k[1]) * boy});
	const isik = [NOT.iHaveWithdrawn, NOT.theTroops, NOT.mineAlone];
	return (
		<AbsoluteFill style={{backgroundColor: R.zemin, overflow: 'hidden'}}>
			<Img src={jaws.src} style={{position: 'absolute', left: -60, top: -40, width: 980, height: (980 * jaws.y) / jaws.g, objectFit: 'cover', filter: 'grayscale(1) brightness(0.78) contrast(1.2)'}} />
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(6,10,18,0.05) 0%, rgba(6,10,18,0.45) 50%, rgba(6,10,18,0.95) 70%)'}} />
			<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(6,10,18,0.85) 0%, rgba(6,10,18,0) 45%)'}} />
			<div style={{position: 'absolute', left: 730, top: -108, width: gen, height: boy, transform: 'rotate(5deg)', boxShadow: '0 30px 70px rgba(0,0,0,0.85)'}}>
				<Img src={not.src} style={{width: gen, height: boy, display: 'block'}} />
				<svg width={gen} height={boy} style={{position: 'absolute', inset: 0}}>
					<defs>
						<filter id="kapakB" x="-10%" y="-10%" width="120%" height="120%">
							<feGaussianBlur stdDeviation={6} />
						</filter>
						<mask id="kapakM">
							<rect width={gen} height={boy} fill="white" />
							<g filter="url(#kapakB)">
								{isik.map((k, i) => {
									const p = kutu(k);
									return <rect key={i} x={p.left} y={p.top} width={p.width} height={p.height} fill="black" />;
								})}
							</g>
						</mask>
					</defs>
					<rect width={gen} height={boy} fill="rgb(6,9,16)" fillOpacity={0.48} mask="url(#kapakM)" />
				</svg>
				{[NOT.iHaveWithdrawn, NOT.mineAlone].map((k, i) => {
					const p = kutu(k);
					return <div key={i} style={{position: 'absolute', left: p.left - 6, top: p.top - 4, width: p.width + 12, height: p.height + 8, border: `4px solid ${R.muttefik}`, borderRadius: 7}} />;
				})}
			</div>
			<div style={{position: 'absolute', left: 54, top: 300, fontFamily: Y.baslik, fontWeight: 800, fontSize: 132, lineHeight: 0.92, color: '#FFF8E8', textShadow: '0 6px 30px rgba(0,0,0,0.85)'}}>
				IF D-DAY
				<br />
				<span style={{color: R.muttefik}}>FAILED</span>
			</div>
			<div style={{position: 'absolute', left: 60, top: 560, fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: R.yazi, textShadow: '0 3px 14px rgba(0,0,0,0.9)'}}>
				HIS NOTE WAS ALREADY WRITTEN
			</div>
		</AbsoluteFill>
	);
};

// Ikinci kapak (B): konuyu ilk bakista soyler. Arka planda Omaha'daki cikarma gemisi ("Into the Jaws of Death"),
// sagda Eisenhower'in yuzu, solda buyuk "D-DAY". Notu bilen izleyici icin sag altta notun son satiri kucuk durur.
export const NormandiyaKapakB: React.FC = () => {
	const jaws = foto('IntoTheJaws');
	const portre = foto('EisenhowerPortre');
	const not = foto('Not');
	const jg = 1180;
	const pg = 1000;
	const ng = 700; // not parcasi icin olcek genisligi
	const nb = (ng * not.y) / not.g;
	const parca = [0.03, 0.8, 0.62, 0.895]; // "a/ fault attaches ... it is mine alone" satirlari
	return (
		<AbsoluteFill style={{backgroundColor: R.zemin, overflow: 'hidden'}}>
			<Img src={jaws.src} style={{position: 'absolute', left: -190, top: -120, width: jg, height: (jg * jaws.y) / jaws.g, filter: 'grayscale(1) brightness(1.0) contrast(1.25) sepia(0.12)'}} />
			<Img
				src={portre.src}
				style={{
					position: 'absolute',
					left: 600,
					top: -118,
					width: pg,
					height: (pg * portre.y) / portre.g,
					filter: 'grayscale(1) brightness(1.08) contrast(1.15)',
					WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, black 27%)',
					maskImage: 'linear-gradient(90deg, transparent 0%, black 27%)',
				}}
			/>
			<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(6,10,18,0.92) 0%, rgba(6,10,18,0.55) 30%, rgba(6,10,18,0) 55%)'}} />
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(6,10,18,0.55) 0%, rgba(6,10,18,0) 45%)'}} />
			<div style={{position: 'absolute', left: 56, top: 372, fontFamily: Y.etiket, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: R.muttefik, textShadow: '0 3px 16px rgba(0,0,0,0.95)'}}>6 JUNE 1944</div>
			<div style={{position: 'absolute', left: 44, top: 404, fontFamily: Y.baslik, fontWeight: 800, fontSize: 212, lineHeight: 1, color: '#FFF8E8', textShadow: '0 8px 36px rgba(0,0,0,0.9)'}}>D-DAY</div>
			<div style={{position: 'absolute', left: 56, top: 628, fontFamily: Y.etiket, fontWeight: 700, fontSize: 36, letterSpacing: 5, color: R.yazi, textShadow: '0 3px 14px rgba(0,0,0,0.95)'}}>THE NORMANDY LANDINGS</div>
			<div
				style={{
					position: 'absolute',
					left: 838,
					top: 512,
					width: ng * (parca[2] - parca[0]),
					height: nb * (parca[3] - parca[1]),
					overflow: 'hidden',
					transform: 'rotate(-3deg)',
					boxShadow: '0 18px 40px rgba(0,0,0,0.85)',
					border: `4px solid ${R.muttefik}`,
				}}
			>
				<Img src={not.src} style={{position: 'absolute', width: ng, height: nb, left: -ng * parca[0], top: -nb * parca[1], filter: 'contrast(1.25) brightness(1.04)'}} />
			</div>
		</AbsoluteFill>
	);
};

// Ucuncu kapak (C): kanalin kapak sistemi (Afrika ve Lidya kapaklariyla ayni dil). Duz koyu zemin, tek kahraman oge
// (Afrika'daki bayrakli harita gibi: Normandiya kiyisi, bes plaj altin isikla, denizden plajlara oklar), diger yarida
// kucuk altin ust etiket ve uc satirlik buyuk serif baslik, bir kelimesi altin. Olculer AfrikaKapak ile aynidir.
export const NormandiyaKapakC: React.FC<{ust: string; satirlar: string[]; vurgu: number; tirnak?: boolean}> = ({ust, satirlar, vurgu, tirnak}) => {
	const [x0, y0] = lonLatDunya(-1.42, 49.66);
	const [x1, y1] = lonLatDunya(-0.08, 49.16);
	const k = kutuyaSigdir([x0, y0, x1, y1], 790, 660);
	const odak: [number, number] = [878, 372];
	const dun = ekranDonusumu(k, odak);
	const d = (lon: number, lat: number) => dun(...lonLatDunya(lon, lat));
	const ll = (p: number[][]) => p.map(([lon, lat]) => lonLatDunya(lon, lat));
	// Harita, Afrika kapagindaki kita gibi karanligin icinde isikli bir nesne olarak durur: kenarlari siyaha erir
	const maske = 'radial-gradient(ellipse 54% 62% at 67% 50%, #000 48%, rgba(0,0,0,0.55) 72%, rgba(0,0,0,0) 100%)';
	const altinCizgi = {renk: '#F3DC8E', kalinlik: 10, parilti: {renk: 'rgba(230,201,119,0.85)', bulaniklik: 12, kalinlik: 26}};
	const ok = {renk: R.muttefik, kalinlik: 12, basBoyu: 36, basGenisligi: 38, kontur: 'rgba(6,10,18,0.75)', konturKalinlik: 3};
	const etiketKay: Record<string, number> = {gold: -0.035, juno: 0.012, sword: 0.03};
	return (
		<AbsoluteFill style={{backgroundColor: '#03050A', overflow: 'hidden'}}>
			<AbsoluteFill style={{maskImage: maske, WebkitMaskImage: maske}}>
				<UyduTaban mozaikler={MOZAIKLER} kamera={k} odak={odak} gorunum={{...GUN_UYDU, parlaklik: 1.2, doygunluk: 0.9, kontrast: 1.12, vinyet: 0, ustKarartma: 0, altKarartma: 0}} />
			</AbsoluteFill>
			{PLAJ_VERISI.map((p) => (
				<React.Fragment key={p.id}>
					<HaritaCizgisi cizgiler={[ll(p.kiyi)]} donustur={dun} gorunum={altinCizgi} />
					<HaritaOku noktalar={ll([p.nakliye, [(p.nakliye[0] + p.merkez[0]) / 2, (p.nakliye[1] + p.merkez[1]) / 2 + 0.015], [p.merkez[0], p.merkez[1] + 0.035]])} donustur={dun} gorunum={ok} />
				</React.Fragment>
			))}
			{PLAJ_VERISI.map((p) => {
				const [x, y] = d(p.merkez[0] + (etiketKay[p.id] ?? 0), p.merkez[1] - 0.05);
				return (
					<div key={p.id} style={{position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', fontFamily: Y.etiket, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: '#FFF8E8', textShadow: '0 2px 10px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9)'}}>
						{p.ad}
					</div>
				);
			})}
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(3,5,10,0.95) 0%, rgba(3,5,10,0.7) 32%, rgba(3,5,10,0) 46%)'}} />
			<KapakMetni ust={ust} satirlar={satirlar} vurgu={vurgu} tirnak={tirnak} />
		</AbsoluteFill>
	);
};
