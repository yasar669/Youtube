// Korfez Savaslari uzun videosu: veri erisimi (sinirlar, uydu mozaikleri, bayraklar). Sinirlar Natural Earth 10m'den
// Araclar/TarihiSinirlar.py ile uretilir (tanim: Videolar/Uzun/KorfezSavaslari/Veri/Kartlar.json).
import {BayrakTanimi} from '../../Ortak/Video/Bayraklar';
import {SinirBolgesi, SinirKarti} from '../../Ortak/Video/BayrakDolgu';
import {UyduMozaigi} from '../../Ortak/Video/UyduHarita';
import SinirVerisi from '../../../Public/Videolar/KorfezSavaslari/Sinirlar.json';
import DunyaZ4 from '../../../Public/Ortak/Uydu/DunyaZ4.json';
import OrtaDoguNgZ5 from '../../../Public/Ortak/Uydu/OrtaDoguNgZ5.json';
import IrakNgZ7 from '../../../Public/Ortak/Uydu/IrakNgZ7.json';
import IrakNgZ8 from '../../../Public/Ortak/Uydu/IrakNgZ8.json';

export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const MOZAIKLER: UyduMozaigi[] = [
	{dosya: 'Ortak/Uydu/DunyaZ4.jpg', ...(DunyaZ4 as unknown as UyduMozaigi)},
	{dosya: 'Ortak/Uydu/OrtaDoguNgZ5.jpg', ...(OrtaDoguNgZ5 as unknown as UyduMozaigi), kenar: 3},
	{dosya: 'Ortak/Uydu/IrakNgZ7.jpg', ...(IrakNgZ7 as unknown as UyduMozaigi), kenar: 3},
	{dosya: 'Ortak/Uydu/IrakNgZ8.jpg', ...(IrakNgZ8 as unknown as UyduMozaigi), kenar: 3},
];

const KARTLAR = (SinirVerisi as unknown as {kartlar: SinirKarti[]}).kartlar;
export const ULKELER = KARTLAR.find((k) => k.id === 'Ulkeler')!;
export const bolge = (id: string): SinirBolgesi => {
	const b = ULKELER.bolgeler.find((x) => x.id === id);
	if (!b) throw new Error(`Bolge yok: ${id}`);
	return b;
};

// Irak'in 1991-2004 bayragi (Ocak 1991'de "Allahu Akbar" eklenen surum; iki savasin bayragi) ve Kuveyt bayragi.
// Kaynak ve lisans: Remotion/Public/Ortak/Bayrak/Lisanslar.json (Wikimedia Commons, kamu mali).
export const BAYRAK_IRAK: BayrakTanimi = {ad: 'Iraq (1991-2004)', zemin: {tur: 'resim', dosya: 'Ortak/Bayrak/IrakBayragi1991.svg', oran: 1.5, odak: [0.5, 0.5]}};
export const BAYRAK_KUVEYT: BayrakTanimi = {ad: 'Kuwait', zemin: {tur: 'resim', dosya: 'Ortak/Bayrak/KuveytBayragi.svg', oran: 2, odak: [0.5, 0.5]}};
