// Ortak cekim plakasi oynaticisi (Kural 9): Araclar/CekimPlakasi.py ciktisini (super cozunurluklu plaka ve kare basina
// kamera penceresi) tam ekrana yerlestirir. Kamera penceresi plakanin icinden kirpilir; zum, kayma, donme ve renk filtresi
// disaridan verilir, boylece ayni altyapi her videoda farkli bir kurgu diliyle kullanilir.
// Hareketli plaka (.mov) bir <Sequence> icinde kullanilir: dizinin 0. karesi plakanin 0. karesidir.
// Duragan plaka (.png) icin kamera odak anahtar degerlerinden (kaynak pikseli) hesaplanir.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useVideoConfig} from 'remotion';
import {yumusak} from './Anim';

export type PlakaBilgisi = {
	ad: string;
	bas: number;
	son: number;
	fps: number;
	kare: number;
	bolge: number[]; // [x, y, w, h] kaynak pikseli
	olcek: number;
	genislik: number;
	yukseklik: number;
	pencere: number[][]; // [cx, cy, h] plaka pikseli, kare basina
};

// Kamera: plaka pikseli cinsinden pencere merkezi ve yuksekligi
export type PlakaKamerasi = {cx: number; cy: number; h: number};

// Ek hareket: zum carpani, ekran pikseli kayma ve derece donme
export type PlakaEki = {zum?: number; x?: number; y?: number; donme?: number};

// Hareketli plakanin kendi pencere yolu (kare sinirlarda kenetlenir)
export const pencereKamerasi = (bilgi: PlakaBilgisi, kare: number): PlakaKamerasi => {
	const p = bilgi.pencere;
	const i = Math.max(0, Math.min(p.length - 1, Math.round(kare)));
	return {cx: p[i][0], cy: p[i][1], h: p[i][2]};
};

// Duragan plaka: [ilerleme 0-1, cx, cy, h] kaynak pikseli anahtar degerleri arasinda yumusak gecis
export const odakKamerasi = (bilgi: PlakaBilgisi, odak: number[][], u: number, easing = yumusak): PlakaKamerasi => {
	let d = odak[odak.length - 1].slice(1);
	if (u <= odak[0][0]) d = odak[0].slice(1);
	else
		for (let i = 0; i < odak.length - 1; i++) {
			const [u0, ...a] = odak[i];
			const [u1, ...b] = odak[i + 1];
			if (u <= u1) {
				const k = easing(Math.max(0, Math.min(1, (u - u0) / Math.max(1e-6, u1 - u0))));
				d = a.map((v, j) => v + (b[j] - v) * k);
				break;
			}
		}
	const [bx, by] = bilgi.bolge;
	return {cx: (d[0] - bx) * bilgi.olcek, cy: (d[1] - by) * bilgi.olcek, h: d[2] * bilgi.olcek};
};

export const CekimPlakasi: React.FC<{
	dosya: string; // Public altindaki yol (.mov veya .png)
	bilgi: PlakaBilgisi;
	kamera: PlakaKamerasi;
	ek?: PlakaEki;
	filtre?: string; // CSS filter (renk duzeltme, siyah-beyaz)
	zemin?: string;
}> = ({dosya, bilgi, kamera, ek = {}, filtre, zemin = '#000'}) => {
	const {width: W, height: H} = useVideoConfig();
	const s = (H / kamera.h) * (ek.zum ?? 1);
	const stil: React.CSSProperties = {
		position: 'absolute',
		left: W / 2 - kamera.cx * s + (ek.x ?? 0),
		top: H / 2 - kamera.cy * s + (ek.y ?? 0),
		width: bilgi.genislik * s,
		height: bilgi.yukseklik * s,
		maxWidth: 'none',
		filter: filtre,
	};
	const duragan = dosya.endsWith('.png') || dosya.endsWith('.jpg');
	return (
		<AbsoluteFill style={{background: zemin, overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: ek.donme ? `rotate(${ek.donme}deg)` : undefined, transformOrigin: '50% 50%'}}>
				{duragan ? <Img src={staticFile(dosya)} style={stil} /> : <OffthreadVideo src={staticFile(dosya)} muted style={stil} />}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
