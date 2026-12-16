// Kore videosu kapagi (2026-11-23 revizyonu; CLAUDE.md Kural 14 ve 15). Korfez kapaginda kanal sahibinin onayladigi
// formul uygulanir: isik ve renk zeminde degil kahramanda. Zemin sade ve hafif karartilmis gunduz uydu; kahraman Kore
// yarimadasidir, Kuzey ve Guney kendi bayraklariyla dolu ve neon beyaz konturlu. Ayrim cizgisi (ateskes hatti) parlak
// bir isik seridi olarak yarimadayi ikiye boler; ucundaki "1953" rozeti cizginin tarihini verir. Buyuk yazi
// ("MEANT TO BE TEMPORARY") bu cizgiyi gosterir ve YouTube basligini tamamlar. Onceki surum: Cikti/KapakRenkliEski.png
// (zemin aydinlik ve gurultuluydu, Guney'in mavisi denizde eriyordu, dolgular sembolsuzdu).
// Bayraklar HTML <Img> ile ve ic ice CSS clip-path: path() ile kirpilir (kara ∩ kuzey/guney yarisi); SVG <image> render
// sirasinda beklenmedigi icin kullanilmaz (Ortak/Video/BayrakDolgu ile ayni yontem).
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {KapakMetni, KapakMetniAyar} from '../../Ortak/Video/KapakMetni';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';
import {UyduMozaigi, UyduTaban, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import {cizgiYolu} from '../../Ortak/Video/HaritaKatmanlari';
import DoguAsyaNgZ5 from '../../../Public/Ortak/Uydu/DoguAsyaNgZ5.json';
import KoreNgZ7 from '../../../Public/Ortak/Uydu/KoreNgZ7.json';
import KoreNgZ8 from '../../../Public/Ortak/Uydu/KoreNgZ8.json';
import {KORE_HALKALARI, MDL, PARALEL_38} from './Harita';
import {R} from './Stil';

const GUNDUZ: UyduMozaigi[] = [
	{dosya: 'Ortak/Uydu/DoguAsyaNgZ5.jpg', ...(DoguAsyaNgZ5 as unknown as UyduMozaigi)},
	{dosya: 'Ortak/Uydu/KoreNgZ7.jpg', ...(KoreNgZ7 as unknown as UyduMozaigi), kenar: 3},
	{dosya: 'Ortak/Uydu/KoreNgZ8.jpg', ...(KoreNgZ8 as unknown as UyduMozaigi), kenar: 3},
];

const ALTIN = '#EDCB6B';
const KONTUR = '#0B0F16';
type Nokta = [number, number];

export type KoreKapakAyar = {metin: KapakMetniAyar; kutu?: [number, number, number, number]; odakX?: number; cizgi?: 'mdl' | 'paralel'};

export const KoreKapak: React.FC<KoreKapakAyar> = ({metin, kutu = [124.0, 33.0, 130.9, 43.1], odakX = 940, cizgi: tur = 'mdl'}) => {
	const W = 1280;
	const H = 720;
	const [x0, y0] = lonLatDunya(kutu[0], kutu[3]);
	const [x1, y1] = lonLatDunya(kutu[2], kutu[1]);
	const k = kutuyaSigdir([x0, y0, x1, y1], 620, 690);
	const odak: Nokta = [odakX, 356];
	const d = (lon: number, lat: number): Nokta => {
		const [x, y] = lonLatDunya(lon, lat);
		return [(x - k.x) * k.olcek + odak[0], (y - k.y) * k.olcek + odak[1]];
	};
	const kara = KORE_HALKALARI.map((h) => cizgiYolu(h, d, true)).join('');
	// ayrim cizgisi: 'mdl' bugunku ateskes hatti, 'paralel' 1945'te tek gecede secilen 38. paralel
	const sinir = tur === 'paralel' ? PARALEL_38 : ([[123.5, 37.72], ...MDL, [131, 38.62]] as Nokta[]);
	const kuzey = cizgiYolu([...sinir, [131, 44], [123.5, 44]], d, true);
	const guney = cizgiYolu([...sinir, [131, 32], [123.5, 32]], d, true);
	const cizgiNoktalari: Nokta[] = tur === 'paralel' ? [[124.6, 38], [129.2, 38]] : MDL;
	const cizgi = cizgiYolu(cizgiNoktalari, d);
	// Kuzey Kore bayragi (2:1) yuksekligi kaplar; yildizli daire Kuzey'in ortasina oturur (dairenin merkezi bayragin %36'si)
	const [kxa, kya] = d(124.2, 43.0);
	const [, kyb] = d(127.0, 37.65);
	const kH = kyb - kya;
	const [kmx] = d(127.15, 40.2);
	const kuzeyBayrak = {left: kmx - 0.36 * 2 * kH, top: kya, width: 2 * kH, height: kH};
	// Guney Kore bayragi (3:2) beyaz zeminlidir: bayrak Guney'in ana karasina sigar, kalan alan ayni beyazla doldurulur
	const [gxa] = d(125.9, 36.0);
	const [gxb] = d(129.5, 36.0);
	const gW = (gxb - gxa) * 1.06;
	const [gmx, gmy] = d(127.75, 36.25);
	const guneyBayrak = {left: gmx - gW / 2, top: gmy - gW / 3, width: gW, height: (gW * 2) / 3};
	const kirp = (yol: string): React.CSSProperties => ({position: 'absolute', inset: 0, clipPath: `path('${yol}')`});
	const rozetYeri = tur === 'paralel' ? d(129.35, 38.0) : d(128.62, 38.62);
	void kxa;
	return (
		<AbsoluteFill style={{backgroundColor: '#0E1A2A', overflow: 'hidden'}}>
			<UyduTaban mozaikler={GUNDUZ} kamera={k} odak={odak} gorunum={{parlaklik: 1.04, kontrast: 1.05, doygunluk: 0.74, vinyet: 0.14, golgeKaldirma: 'rgb(40, 84, 128)'}} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				{/* yarimadanin isik halesi ve golgesi: zeminden ayrilsin */}
				<path d={kara} fill="rgba(0,0,0,0.55)" style={{filter: 'blur(14px)'}} transform="translate(0,10)" />
			</svg>
			{/* bayrak dolgulari: kara ∩ yari */}
			<div style={kirp(kara)}>
				<div style={{...kirp(kuzey), background: '#024FA2'}}>
					<Img src={staticFile('Ortak/Bayrak/KuzeyKoreBayragi.svg')} style={{position: 'absolute', ...kuzeyBayrak}} />
				</div>
				<div style={{...kirp(guney), background: '#FFFFFF'}}>
					<Img src={staticFile('Ortak/Bayrak/GuneyKoreBayragi.svg')} style={{position: 'absolute', ...guneyBayrak}} />
				</div>
			</div>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{/* neon beyaz kiyi konturu */}
				<path d={kara} fill="none" stroke="#FFFFFF" strokeOpacity={0.85} strokeWidth={10} strokeLinejoin="round" style={{filter: 'blur(7px)'}} />
				<path d={kara} fill="none" stroke="#FFFFFF" strokeWidth={3.4} strokeLinejoin="round" />
				{/* ayrim cizgisi: koyu alt kontur + parlak isik seridi */}
				<path d={cizgi} fill="none" stroke={KONTUR} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
				<path d={cizgi} fill="none" stroke={ALTIN} strokeOpacity={0.95} strokeWidth={22} strokeLinecap="round" style={{filter: 'blur(9px)'}} />
				<path d={cizgi} fill="none" stroke={ALTIN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
			</svg>
			<div
				style={{
					position: 'absolute',
					left: rozetYeri[0],
					top: rozetYeri[1],
					transform: 'translate(18px, -50%)',
					padding: '3px 14px 4px',
					borderRadius: 8,
					background: ALTIN,
					color: KONTUR,
					fontFamily: yaziTipleri.etiket,
					fontWeight: 800,
					fontSize: 34,
					letterSpacing: 1,
					boxShadow: `0 4px 14px rgba(0,0,0,0.6), 0 0 0 3px ${KONTUR}`,
				}}
			>
				{tur === 'paralel' ? '1945' : '1953'}
			</div>
			{/* yalnizca yazinin arkasinda yerel golge (Kural 14) */}
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,20,0.72) 0%, rgba(8,12,20,0.45) 36%, rgba(8,12,20,0) 54%)'}} />
			<KapakMetni {...metin} altin={ALTIN} />
		</AbsoluteFill>
	);
};

export const KAPAK = {genislik: 1280, yukseklik: 720};
void R;
