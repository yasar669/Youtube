// Ortak arsiv fotografi (Kural 9): bir kutuya "cover" kirpilmis fotograf, yavas yakinlasma/kaydirma (Ken Burns),
// siyah-beyaz renk duzeni ve istege bagli baski cercevesi. Tum gorunum parametreleri disaridan verilir.
import React from 'react';
import {Img} from 'remotion';

export type ArsivFotografiAyari = {
	kaynak: string;
	genislik: number; // kutu
	yukseklik: number;
	resimGenislik: number; // kaynak resmin piksel boyutu (cover hesabi icin)
	resimYukseklik: number;
	odak?: [number, number]; // 0-1, kirpmanin merkezi
	ilerleme: number; // 0-1, Ken Burns ilerlemesi
	olcekBas?: number; // cover uzerine ek olcek (1 = tam cover)
	olcekSon?: number;
	kayma?: [number, number]; // ilerleme boyunca odagin kaymasi (kutu orani)
	renk?: {gri?: number; parlaklik?: number; kontrast?: number; sepya?: number; bulaniklik?: number};
	cerceve?: {kalinlik: number; renk: string; golge?: string; donus?: number};
};

export const ArsivFotografi: React.FC<ArsivFotografiAyari & {style?: React.CSSProperties}> = (a) => {
	const cover = Math.max(a.genislik / a.resimGenislik, a.yukseklik / a.resimYukseklik);
	const ol = cover * ((a.olcekBas ?? 1.04) + ((a.olcekSon ?? 1.12) - (a.olcekBas ?? 1.04)) * a.ilerleme);
	const rg = a.resimGenislik * ol;
	const ry = a.resimYukseklik * ol;
	const [ox, oy] = a.odak ?? [0.5, 0.5];
	const [kx, ky] = a.kayma ?? [0, 0];
	// odak noktasi kutunun merkezine gelir; kutu disina tasmayacak sekilde sinirlanir
	let x = a.genislik / 2 - (ox + kx * a.ilerleme) * rg;
	let y = a.yukseklik / 2 - (oy + ky * a.ilerleme) * ry;
	x = Math.min(0, Math.max(a.genislik - rg, x));
	y = Math.min(0, Math.max(a.yukseklik - ry, y));
	const r = a.renk ?? {};
	const filtre = [
		`grayscale(${r.gri ?? 1})`,
		`sepia(${r.sepya ?? 0})`,
		`brightness(${r.parlaklik ?? 1})`,
		`contrast(${r.kontrast ?? 1.1})`,
		r.bulaniklik ? `blur(${r.bulaniklik}px)` : '',
	].join(' ');
	const c = a.cerceve;
	return (
		<div
			style={{
				position: 'relative',
				width: a.genislik + (c ? 2 * c.kalinlik : 0),
				height: a.yukseklik + (c ? 2 * c.kalinlik : 0),
				background: c?.renk,
				boxShadow: c?.golge,
				transform: c?.donus ? `rotate(${c.donus}deg)` : undefined,
				...a.style,
			}}
		>
			<div style={{position: 'absolute', left: c?.kalinlik ?? 0, top: c?.kalinlik ?? 0, width: a.genislik, height: a.yukseklik, overflow: 'hidden', background: '#000'}}>
				<Img src={a.kaynak} style={{position: 'absolute', left: x, top: y, width: rg, height: ry, filter: filtre}} />
			</div>
		</div>
	);
};
