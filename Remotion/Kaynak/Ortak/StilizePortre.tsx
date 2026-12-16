// Seffaf arka planli bir portreyi yuz kutusuna gore kadrajlayip secilen stille cizen ortak bilesen (Kural 9).
// Kadraj, stil ve tum renkler disaridan verilir; profil resmi, kapak ve video sahnelerinde ayni bilesen kullanilir.
import React, {useEffect, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';
import {PortreStili, stilUygula} from './PortreStilleri';

export type YuzKutusu = {x: number; y: number; w: number; h: number};

export type StilizePortreProps = {
	kaynak: string;
	yuz: YuzKutusu; // kaynak resmin pikselinde, sol ust koken
	genislik: number;
	yukseklik: number;
	yuzGenislikOrani: number; // yuz kutusu genisliginin tuval genisligine orani
	merkezX: number; // yuz merkezinin tuvaldeki yatay konumu (0-1)
	merkezY: number; // yuz merkezinin tuvaldeki dikey konumu (0-1)
	stil: PortreStili;
	islemOlcegi?: number; // daha temiz cizgiler icin islem buyuk boyutta yapilip kucultulur
	style?: React.CSSProperties;
};

export const StilizePortre: React.FC<StilizePortreProps> = ({
	kaynak, yuz, genislik, yukseklik, yuzGenislikOrani, merkezX, merkezY, stil, islemOlcegi = 2, style,
}) => {
	const tuval = useRef<HTMLCanvasElement>(null);
	const [bekleme] = useState(() => delayRender('Stilize portre isleniyor'));

	useEffect(() => {
		const resim = new Image();
		resim.onload = () => {
			try {
				const W = Math.round(genislik * islemOlcegi);
				const H = Math.round(yukseklik * islemOlcegi);
				const ara = document.createElement('canvas');
				ara.width = W;
				ara.height = H;
				const c = ara.getContext('2d', {willReadFrequently: true})!;
				const olcek = (W * yuzGenislikOrani) / yuz.w;
				const fx = yuz.x + yuz.w / 2;
				const fy = yuz.y + yuz.h / 2;
				c.imageSmoothingQuality = 'high';
				c.drawImage(resim, W * merkezX - fx * olcek, H * merkezY - fy * olcek, resim.naturalWidth * olcek, resim.naturalHeight * olcek);
				const islenmis = stilUygula(c.getImageData(0, 0, W, H), stil);
				c.clearRect(0, 0, W, H);
				c.putImageData(islenmis, 0, 0);
				const hedef = tuval.current!.getContext('2d')!;
				hedef.imageSmoothingQuality = 'high';
				hedef.clearRect(0, 0, genislik, yukseklik);
				hedef.drawImage(ara, 0, 0, genislik, yukseklik);
				continueRender(bekleme);
			} catch (hata) {
				cancelRender(hata);
			}
		};
		resim.onerror = () => cancelRender(new Error('Portre yuklenemedi: ' + kaynak));
		resim.src = kaynak;
	}, [kaynak, yuz, genislik, yukseklik, yuzGenislikOrani, merkezX, merkezY, stil, islemOlcegi, bekleme]);

	return <canvas ref={tuval} width={genislik} height={yukseklik} style={style} />;
};
