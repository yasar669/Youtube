// KapakMetni: kanalin kapak sistemindeki metin blogu (ortak bilesen, Kural 9). Afrika, Lidya ve Normandiya kapaklarinda
// ayni dil: kucuk altin ust etiket (konu/yer · tarih), altinda 2-3 satirlik buyuk serif baslik (bir satiri altin),
// altta kisa altin cizgi. Kapagin diger yarisinda tek bir kahraman oge durur (harita, sikke gibi); metin onunla cakismaz.
import React from 'react';
import {renkler, yaziTipleri} from './Kimlik';

export type KapakMetniAyar = {
	ust: string; // ust etiket, ornek: "D-DAY · 6 JUNE 1944"
	satirlar: string[]; // buyuk baslik satirlari (kisa kelimeler; 2-3 satir)
	vurgu?: number; // altin renkte yazilacak satirin sirasi
	tirnak?: boolean; // baslik bir alintiysa tipografik tirnak eklenir
	x?: number;
	y?: number;
	genislik?: number;
	boyut?: number; // baslik yazi boyutu (piksel)
	ustBoyut?: number;
	cizgi?: boolean;
	altin?: string;
	yazi?: string;
};

export const KapakMetni: React.FC<KapakMetniAyar> = ({ust, satirlar, vurgu, tirnak = false, x = 54, y = 150, genislik = 600, boyut = 128, ustBoyut = 38, cizgi = true, altin = renkler.elektronAcik, yazi = renkler.kagit}) => (
	<div style={{position: 'absolute', left: x, top: y, width: genislik}}>
		<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 800, fontSize: ustBoyut, letterSpacing: 6, color: altin, textShadow: '0 3px 14px rgba(0,0,0,0.9)'}}>{ust}</div>
		<div style={{marginTop: 10, fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: boyut, lineHeight: 0.95, color: yazi, textShadow: '0 6px 30px rgba(0,0,0,0.9)'}}>
			{satirlar.map((s, i) => (
				<React.Fragment key={i}>
					{i > 0 ? <br /> : null}
					<span style={{color: i === vurgu ? altin : undefined}}>
						{tirnak && i === 0 ? '“' : ''}
						{s}
						{tirnak && i === satirlar.length - 1 ? '”' : ''}
					</span>
				</React.Fragment>
			))}
		</div>
		{cizgi ? <div style={{marginTop: 26, width: 140, height: 6, background: altin}} /> : null}
	</div>
);
