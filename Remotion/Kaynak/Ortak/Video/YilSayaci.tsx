// Ortak yil sayaci (Kural 9): kilometre sayaci gibi her basamak dikey bir sutunda doner. Deger kesirli verilir;
// birler basamagi surekli, ust basamaklar yalnizca alt basamaklar 9'dan 0'a gecerken doner. Bastaki sifirlar solarak kaybolur.
// Gorunum (yazi tipi, renk, golge, bulaniklik) disaridan verilir.
import React from 'react';

const mod = (a: number, n: number) => ((a % n) + n) % n;

// i. basamagin sutun konumu (0-10 arasi kesirli; 10 tekrar 0'dir)
const basamakKonumu = (v: number, i: number) => {
	const us = 10 ** i;
	const tam = Math.floor(v / us);
	if (i === 0) return mod(v, 10);
	const alt = mod(v, us);
	const gecis = Math.max(0, Math.min(1, alt - (us - 1)));
	return mod(tam, 10) + gecis;
};

export const YilSayaci: React.FC<{
	deger: number;
	basamak: number; // gosterilecek en fazla basamak
	boyut: number; // yazi boyutu (piksel)
	stil: React.CSSProperties; // fontFamily, fontWeight, color, textShadow ...
	hiz?: number; // birim/saniye cinsinden anlik hiz; bulaniklik icin
	ek?: React.ReactNode; // ornegin "AD"
	hizalama?: 'center' | 'left';
}> = ({deger, basamak, boyut, stil, hiz = 0, ek, hizalama = 'center'}) => {
	const satir = boyut * 1.0;
	const genislik = boyut * 0.56;
	const bulanik = Math.min(3, Math.abs(hiz) / 400);
	const sutunlar = [];
	for (let i = basamak - 1; i >= 0; i--) {
		// bastaki sifir: deger 10^i'nin altina indikce basamak solar ve daralir
		// yalnizca 10^i - 1 ile 10^i arasindaki gecis biriminde belirir (970-999 gibi degerlerde yari saydam sifir kalmaz)
		const gorunur = i === 0 ? 1 : Math.max(0, Math.min(1, deger - (10 ** i - 1)));
		if (gorunur <= 0) continue;
		const p = basamakKonumu(deger, i);
		sutunlar.push(
			<div key={i} style={{position: 'relative', width: genislik * gorunur, height: satir, overflow: 'hidden', opacity: gorunur}}>
				<div style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${-p * satir}px)`, filter: bulanik > 0.2 ? `blur(${bulanik}px)` : undefined}}>
					{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((r, j) => (
						<div key={j} style={{height: satir, lineHeight: `${satir}px`, width: genislik, textAlign: 'center'}}>
							{r}
						</div>
					))}
				</div>
			</div>,
		);
	}
	return (
		<div style={{display: 'flex', alignItems: 'flex-end', justifyContent: hizalama === 'center' ? 'center' : 'flex-start', fontSize: boyut, ...stil}}>
			<div style={{display: 'flex', fontVariantNumeric: 'lining-nums tabular-nums'}}>{sutunlar}</div>
			{/* ek, rakamlarin taban cizgisine oturur (olcum: Alegreya 800, satir yuksekligi = yazi boyutu) */}
			{ek ? <div style={{lineHeight: 1, paddingBottom: boyut * 0.015}}>{ek}</div> : null}
		</div>
	);
};
