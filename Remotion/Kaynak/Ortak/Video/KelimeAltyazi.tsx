// Ortak kelime kelime altyazi (Kural 9): Araclar/KelimeZamanla.py ciktisindaki kelimeleri kisa obeklere boler ve
// konusulan obegi gosterir; o an soylenen kelime vurgu rengine doner. Obekler noktalama ve karakter sinirinda kirilir.
// Gorunum (yazi tipi, boyut, renkler, konum, genislik, gecis) tamamen disaridan verilir; her video kendi tasarimini kurar.
import React from 'react';
import {Easing, interpolate} from 'remotion';

export type ZamanliKelime = {k: string; bas: number; son: number; cumle?: number};

export type KelimeAltyaziGorunumu = {
	yaziTipi: string;
	agirlik?: number;
	boyut: number;
	renk: string;
	vurguRengi: string;
	golge?: string;
	satirAraligi?: number;
	enFazlaKarakter?: number; // bir obekteki en fazla karakter (bosluklar dahil)
	enFazlaKelime?: number;
	genislik: number; // piksel
	merkezY: number; // obegin dikey merkezi (piksel)
	merkezX: number;
	girisSn?: number; // obek belirme suresi
	buyuklesme?: number; // belirirken olcek farki (0.06 = %6)
	buyukHarf?: boolean;
};

export type Obek = {kelimeler: ZamanliKelime[]; bas: number; son: number};

// Kelimeleri obeklere boler: cumle sonu veya virgul obegi kapatir; karakter/kelime siniri asilirsa yeni obek baslar.
export const obeklereBol = (kelimeler: ZamanliKelime[], enFazlaKarakter = 22, enFazlaKelime = 4): Obek[] => {
	const obekler: Obek[] = [];
	let simdiki: ZamanliKelime[] = [];
	const kapat = () => {
		if (simdiki.length) obekler.push({kelimeler: simdiki, bas: simdiki[0].bas, son: simdiki[simdiki.length - 1].son});
		simdiki = [];
	};
	for (const w of kelimeler) {
		const uzunluk = simdiki.reduce((s, x) => s + x.k.length + 1, 0) + w.k.length;
		const yeniCumle = simdiki.length > 0 && w.cumle !== undefined && simdiki[simdiki.length - 1].cumle !== w.cumle;
		if (simdiki.length && (uzunluk > enFazlaKarakter || simdiki.length >= enFazlaKelime || yeniCumle)) kapat();
		simdiki.push(w);
		if (/[.,;:!?]$/.test(w.k)) kapat();
	}
	kapat();
	return obekler;
};

const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const KelimeAltyazi: React.FC<{obekler: Obek[]; t: number; gorunum: KelimeAltyaziGorunumu; opaklik?: number}> = ({obekler, t, gorunum: g, opaklik = 1}) => {
	// Gosterilen obek: baslamis olan son obek; bir sonraki baslayana kadar (en fazla 0.6 sn bosluk) ekranda kalir
	let i = -1;
	for (let j = 0; j < obekler.length; j++) if (t >= obekler[j].bas - 0.05) i = j;
	if (i < 0) return null;
	const o = obekler[i];
	const sonraki = obekler[i + 1];
	const bitis = Math.min(sonraki ? sonraki.bas - 0.05 : o.son + 0.6, o.son + 0.6);
	if (t > bitis) return null;
	const giris = interpolate(t, [o.bas - 0.05, o.bas - 0.05 + (g.girisSn ?? 0.12)], [0, 1], {...kenet, easing: Easing.out(Easing.cubic)});
	const olcek = 1 + (g.buyuklesme ?? 0.06) * (1 - giris);
	return (
		<div
			style={{
				position: 'absolute',
				left: g.merkezX - g.genislik / 2,
				top: g.merkezY,
				width: g.genislik,
				transform: `translateY(-50%) scale(${olcek})`,
				opacity: giris * opaklik,
				textAlign: 'center',
				fontFamily: g.yaziTipi,
				fontWeight: g.agirlik ?? 700,
				fontSize: g.boyut,
				lineHeight: g.satirAraligi ?? 1.12,
				textShadow: g.golge,
				textTransform: g.buyukHarf ? 'uppercase' : 'none',
			}}
		>
			{o.kelimeler.map((w, n) => {
				const etkin = t >= w.bas - 0.03 && (n === o.kelimeler.length - 1 || t < o.kelimeler[n + 1].bas - 0.03);
				return (
					<span key={n} style={{color: etkin ? g.vurguRengi : g.renk}}>
						{w.k}
						{n < o.kelimeler.length - 1 ? ' ' : ''}
					</span>
				);
			})}
		</div>
	);
};
