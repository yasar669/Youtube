// Normandiya videosunun gorunum dili (Kural 9: bu videoya ozgu). Kanal kimligi (Ortak/Video/Kimlik) sabit kalir;
// bu dosya yalnizca o kimligin bu videodaki kullanimini tanimlar: gece operasyonu karanligi, sicak altin Muttefik
// isaretleri, koyu kirmizi Alman isaretleri, krem kagit yazilar.
import {loadFont as courierYukle} from '@remotion/google-fonts/CourierPrime';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';

const courier = courierYukle('normal', {weights: ['400', '700'], subsets: ['latin']});

export const Y = {
	baslik: yaziTipleri.baslik,
	baslikItalik: yaziTipleri.baslikItalik,
	metin: yaziTipleri.metin,
	etiket: yaziTipleri.etiket,
	daktilo: courier.fontFamily, // yalnizca bildiri karti gibi belge cagrisimi tasiyan stilize metinlerde
};

export const R = {
	...renkler,
	zemin: '#060A12', // gece mavisi zemin
	zeminAcik: '#0E1626',
	muttefik: renkler.elektronAcik, // Muttefik isaretleri (ok, kopru basi, etiket)
	muttefikKoyu: renkler.elektron,
	// Alman isaretleri: askeri haritalarin klasik dusman kirmizisi (crimson). 2026-11-14: onceki kiremit-turuncu (#D2573F)
	// kanal sahibince reddedildi; turuncu tonlar "yapay zeka ile yapilmis" izlenimi veriyor. Turuncuya kacan ton kullanilmaz.
	alman: '#C8323E',
	almanKoyu: '#8E1F2A',
	bilgi: renkler.petrolAcik,
	yazi: renkler.kagit,
	yaziSoluk: 'rgba(242, 234, 214, 0.62)',
	golge: '0 2px 12px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)',
};

// Uydu tabaninin bu videodaki gorunumu: soguk, karanlik, gece
// (2026-11-14: ilk surumde harita kareleri cok karanlikti, ortalama parlaklik ~25-35/255; kanal sahibi karanlik buldu. Karartma katmanlari
// hafifletildi. Gece hissi renk katmani ve vinyetle korunur, arazi dokusu okunur kalir.)
const DENIZ_KALDIRMA = 'rgb(12, 22, 40)'; // koyu deniz siyaha gomulmesin, lacivert kalsin (screen)
export const GECE_UYDU = {parlaklik: 1.0, kontrast: 1.08, doygunluk: 0.65, tonDondur: 8, vinyet: 0.5, ustKarartma: 0.25, altKarartma: 0.3, renkKatmani: 'rgba(40, 70, 130, 0.35)', golgeKaldirma: DENIZ_KALDIRMA};
// Safak ve gun (plaj bolumu): daha acik ve sicak
export const GUN_UYDU = {parlaklik: 1.2, kontrast: 1.05, doygunluk: 0.8, tonDondur: 0, vinyet: 0.4, ustKarartma: 0.2, altKarartma: 0.28, renkKatmani: 'rgba(60, 90, 140, 0.16)', golgeKaldirma: DENIZ_KALDIRMA};
