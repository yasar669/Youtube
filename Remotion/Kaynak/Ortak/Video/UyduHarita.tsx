// Ortak uydu taban haritasi (Kural 9): Web Mercator karo mozaiklerini (Public/Ortak/Uydu) kameraya gore cizer.
// Koordinatlar Web Mercator dunya birimidir (0-256; z seviyesindeki piksel = birim * 2^z). Araclar/TarihiSinirlar.py ayni birimi uretir.
// Kamera: dunya biriminde merkez (x, y) ve olcek (ekran pikseli / dunya birimi). Merkez ekranda `odak` noktasina oturur.
// Renk derecelendirme ve vinyet disaridan ayarlanir; ayni taban her videoda farkli bir gorunumle kullanilabilir.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';

// kenar: istege bagli kenar yumusatma (mozaik boyutunun yuzdesi); ince bir mozaik kaba bir mozaigin uzerine dikis izi birakmadan oturur
// olcekAraligi: istege bagli [baslangic, tam] kamera olcegi (ekran pikseli / dunya birimi); mozaik bu aralikta yumusakca belirir.
//   Farkli kaynaktan gelen ince bir mozaik (ornegin Sentinel-2) yalnizca yakin planlarda gorunur, genis gorunumde ton farki birakmaz.
export type UyduMozaigi = {dosya: string; zum: number; karoX: number; karoY: number; genislik: number; yukseklik: number; kenar?: number; olcekAraligi?: [number, number]};
export type Kamera = {x: number; y: number; olcek: number};
export type Kutu = [number, number, number, number];

export const lonLatDunya = (lon: number, lat: number): [number, number] => {
	const f = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
	return [((lon + 180) / 360) * 256, ((1 - Math.log(Math.tan(Math.PI / 4 + f / 2)) / Math.PI) / 2) * 256];
};

// Dunya biriminden ekran pikseline donusum
export const ekranDonusumu = (k: Kamera, odak: [number, number]) => (x: number, y: number): [number, number] => [
	(x - k.x) * k.olcek + odak[0],
	(y - k.y) * k.olcek + odak[1],
];

// Kutuyu verilen ekran alanina (genislik x yukseklik piksel) sigdiran kamera
export const kutuyaSigdir = (kutu: Kutu, alanGenislik: number, alanYukseklik: number): Kamera => {
	const [x0, y0, x1, y1] = kutu;
	return {x: (x0 + x1) / 2, y: (y0 + y1) / 2, olcek: Math.min(alanGenislik / (x1 - x0), alanYukseklik / (y1 - y0))};
};

// Iki kamera arasinda gecis: olcek logaritmik yorumlanir (yakinlasma esit hizda hissedilir), merkez ekranda duzgun kayar
export const kameraYorumla = (a: Kamera, b: Kamera, t: number): Kamera => {
	const L = Math.log(b.olcek) - Math.log(a.olcek);
	const olcek = Math.exp(Math.log(a.olcek) + L * t);
	// merkezi ekran uzayinda yorumlamak icin agirligi olcekle dengele (zum sirasinda kayma yay cizmez):
	// w = (1/a - 1/olcek) / (1/a - 1/b) = expm1(-tL) / expm1(-L). Olcekler esite cok yakinken (or. 27.500000000000004 ve
	// 27.5) eski bicim 0/0 = NaN veriyordu: kamera gecis boyunca NaN olur, goruntu donup gecis sonunda ziplardi (IkinciDunyaSavasi
	// 20. sn). expm1 kucuk L'de hassastir; L pratikte sifirsa agirlik dogrusaldir.
	const w = Math.abs(L) < 1e-9 ? t : Math.expm1(-t * L) / Math.expm1(-L);
	return {x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w, olcek};
};

export type UyduGorunumu = {
	parlaklik?: number;
	kontrast?: number;
	doygunluk?: number;
	tonDondur?: number; // derece
	vinyet?: number; // 0-1 kenar karartmasi
	ustKarartma?: number; // 0-1 ust kenardan inen karartma (baslik okunurlugu)
	altKarartma?: number;
	renkKatmani?: string; // istege bagli renk ortusu (CSS arka plani), mix-blend-mode: soft-light
	golgeKaldirma?: string; // istege bagli koyu renk, mix-blend-mode: screen; koyu tonlari (deniz) acarak siyaha gomulmeyi onler
};

export const UyduTaban: React.FC<{mozaikler: UyduMozaigi[]; kamera: Kamera; odak: [number, number]; gorunum?: UyduGorunumu}> = ({
	mozaikler,
	kamera,
	odak,
	gorunum = {},
}) => {
	const {width: W, height: H} = useVideoConfig();
	const {parlaklik = 1, kontrast = 1, doygunluk = 1, tonDondur = 0, vinyet = 0, ustKarartma = 0, altKarartma = 0, renkKatmani, golgeKaldirma} = gorunum;
	const filtre = `brightness(${parlaklik}) contrast(${kontrast}) saturate(${doygunluk}) hue-rotate(${tonDondur}deg)`;
	return (
		<AbsoluteFill style={{backgroundColor: '#05080F', overflow: 'hidden'}}>
			<AbsoluteFill style={{filter: filtre}}>
				{mozaikler.map((m) => {
					const birim = 2 ** m.zum;
					const sol = ((m.karoX * 256) / birim - kamera.x) * kamera.olcek + odak[0];
					const ust = ((m.karoY * 256) / birim - kamera.y) * kamera.olcek + odak[1];
					const g = (m.genislik / birim) * kamera.olcek;
					const y = (m.yukseklik / birim) * kamera.olcek;
					if (sol > W || ust > H || sol + g < 0 || ust + y < 0) return null;
					const gorunur = m.olcekAraligi ? Math.max(0, Math.min(1, (kamera.olcek - m.olcekAraligi[0]) / (m.olcekAraligi[1] - m.olcekAraligi[0]))) : 1;
					if (gorunur <= 0.001) return null;
					return (
						<Img
							key={m.dosya}
							src={staticFile(m.dosya)}
							style={{
								position: 'absolute',
								left: sol,
								top: ust,
								width: g,
								height: y,
								maxWidth: 'none',
								opacity: gorunur,
								...(m.kenar
									? {
											WebkitMaskImage: `linear-gradient(to right, transparent 0%, black ${m.kenar}%, black ${100 - m.kenar}%, transparent 100%), linear-gradient(to bottom, transparent 0%, black ${m.kenar}%, black ${100 - m.kenar}%, transparent 100%)`,
											WebkitMaskComposite: 'source-in',
											maskComposite: 'intersect',
										}
									: {}),
							}}
						/>
					);
				})}
			</AbsoluteFill>
			{renkKatmani ? <AbsoluteFill style={{background: renkKatmani, mixBlendMode: 'soft-light'}} /> : null}
			{golgeKaldirma ? <AbsoluteFill style={{background: golgeKaldirma, mixBlendMode: 'screen'}} /> : null}
			{vinyet > 0 ? (
				<AbsoluteFill style={{background: `radial-gradient(ellipse 75% 62% at 50% 52%, rgba(0,0,0,0) 55%, rgba(2,4,10,${vinyet}) 100%)`}} />
			) : null}
			{ustKarartma > 0 ? (
				<AbsoluteFill style={{background: `linear-gradient(180deg, rgba(3,5,10,${ustKarartma}) 0%, rgba(3,5,10,0) 38%)`}} />
			) : null}
			{altKarartma > 0 ? (
				<AbsoluteFill style={{background: `linear-gradient(0deg, rgba(3,5,10,${altKarartma}) 0%, rgba(3,5,10,0) 30%)`}} />
			) : null}
		</AbsoluteFill>
	);
};
