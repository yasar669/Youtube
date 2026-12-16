// Ortak rakam sayaci (Kural 9): kilometre sayaci gibi her basamak dikey bir sutunda doner; binlik ayiraci ve ondalik destekler.
// Deger kesirli verilir. En alttaki gorunen basamak surekli, ust basamaklar yalnizca alt basamaklar 9'dan 0'a gecerken doner.
// Bastaki sifirlar ve ayiraclar solarak kaybolur. Her sutun kendi donus hizina gore bulaniklasir.
// Gorunum (yazi tipi, renk, golge, ayirac karakteri) disaridan verilir; genislik `sayacGenisligi` ile onceden hesaplanabilir.
import React from 'react';

const mod = (a: number, n: number) => ((a % n) + n) % n;

// Tamsayi olcekli w degerinde j. sutunun konumu (0-10 arasi kesirli; 10 tekrar 0'dir)
const sutunKonumu = (w: number, j: number) => {
	if (j === 0) return mod(w, 10);
	const us = 10 ** j;
	const tam = Math.floor(w / us);
	const alt = mod(w, us);
	const gecis = Math.max(0, Math.min(1, alt - (us - 1)));
	return mod(tam, 10) + gecis;
};

export type RakamSayaciAyari = {
	basamak: number; // tam kisimda gosterilecek en fazla basamak
	ondalik?: number; // ondalik basamak sayisi (0: yok)
	ondalikGorunur?: number; // 0..1; ondalik kisim solup daralir (deger buyudukce kaldirmak icin)
	ayirac?: string; // binlik ayirac ('' ise yok)
	ondalikIsareti?: string;
	genislikOrani?: number; // rakam sutunu genisligi / yazi boyutu
	ayiracOrani?: number; // ayirac genisligi / yazi boyutu
};

// Basta gorunen (solmamis) tam kisim sutunlari icin gorunurluk: deger 10^p'ye yaklastikca basamak belirir
const tamGorunur = (deger: number, p: number) => (p === 0 ? 1 : Math.max(0, Math.min(1, (deger / 10 ** p - 0.97) / 0.03)));

// Sayacin toplam genisligi (yazi boyutu birimi cinsinden); cagiran taraf yazi boyutunu buna gore secer
export const sayacGenisligi = (deger: number, a: RakamSayaciAyari) => {
	const g = a.genislikOrani ?? 0.6;
	const s = a.ayirac ? (a.ayiracOrani ?? 0.26) : 0;
	const d = a.ondalik ?? 0;
	const og = d > 0 ? (a.ondalikGorunur ?? 1) : 0;
	let toplam = 0;
	for (let p = 0; p < a.basamak; p++) {
		const v = tamGorunur(Math.abs(deger), p);
		toplam += g * v;
		if (p > 0 && p % 3 === 0) toplam += s * v;
	}
	if (d > 0) toplam += og * ((a.ayiracOrani ?? 0.26) + g * d);
	return toplam;
};

export const RakamSayaci: React.FC<
	RakamSayaciAyari & {
		deger: number;
		boyut: number; // yazi boyutu (piksel)
		stil: React.CSSProperties; // fontFamily, fontWeight, color, textShadow ...
		hiz?: number; // deger birimi / saniye cinsinden anlik hiz; sutun bulanikligi icin
		ayiracStili?: React.CSSProperties;
		ek?: React.ReactNode; // ornegin para birimi
		hizalama?: 'center' | 'left' | 'right';
		enCokBulaniklik?: number; // piksel
	}
> = ({deger, boyut, stil, hiz = 0, ayiracStili, ek, hizalama = 'center', enCokBulaniklik = 6, ...a}) => {
	const satir = boyut;
	const g = (a.genislikOrani ?? 0.6) * boyut;
	const sG = (a.ayiracOrani ?? 0.26) * boyut;
	const d = a.ondalik ?? 0;
	const og = d > 0 ? (a.ondalikGorunur ?? 1) : 0;
	const v = Math.abs(deger);
	const w = v * 10 ** d; // tamsayi olcekli deger
	const hizW = Math.abs(hiz) * 10 ** d;

	const sutun = (j: number, gorunur: number, anahtar: string) => {
		const p = sutunKonumu(w, j);
		// sutunun saniyedeki rakam degisimi: ust sutunlar yalnizca tasmada doner, ortalama hiz hizW / 10^j
		const donus = hizW / 10 ** j;
		const bulanik = Math.min(enCokBulaniklik, Math.max(0, (donus - 4) * 0.12));
		return (
			<div key={anahtar} style={{position: 'relative', width: g * gorunur, height: satir, overflow: 'hidden', opacity: gorunur}}>
				<div
					style={{
						position: 'absolute',
						left: 0,
						top: 0,
						transform: `translateY(${-p * satir}px)`,
						filter: bulanik > 0.3 ? `blur(0px ${bulanik}px)` : undefined,
					}}
				>
					{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((r, k) => (
						<div key={k} style={{height: satir, lineHeight: `${satir}px`, width: g, textAlign: 'center'}}>
							{r}
						</div>
					))}
				</div>
			</div>
		);
	};
	const isaret = (metin: string, genislik: number, gorunur: number, anahtar: string) => (
		<div
			key={anahtar}
			style={{width: genislik * gorunur, height: satir, lineHeight: `${satir}px`, textAlign: 'center', opacity: gorunur, overflow: 'hidden', ...ayiracStili}}
		>
			{metin}
		</div>
	);

	const parcalar: React.ReactNode[] = [];
	for (let pp = a.basamak - 1; pp >= 0; pp--) {
		const gor = tamGorunur(v, pp);
		if (gor <= 0) continue;
		parcalar.push(sutun(pp + d, gor, `t${pp}`));
		if (pp > 0 && pp % 3 === 0 && a.ayirac) parcalar.push(isaret(a.ayirac, sG, gor, `a${pp}`));
	}
	if (d > 0 && og > 0.001) {
		parcalar.push(isaret(a.ondalikIsareti ?? '.', sG, og, 'nokta'));
		for (let j = d - 1; j >= 0; j--) parcalar.push(sutun(j, og, `o${j}`));
	}
	return (
		<div
			style={{
				display: 'flex',
				alignItems: 'flex-end',
				justifyContent: hizalama === 'center' ? 'center' : hizalama === 'left' ? 'flex-start' : 'flex-end',
				fontSize: boyut,
				...stil,
			}}
		>
			<div style={{display: 'flex', fontVariantNumeric: 'lining-nums tabular-nums'}}>{parcalar}</div>
			{ek}
		</div>
	);
};
