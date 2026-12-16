// Kore Savasi videosunun gorunum dili (Kural 9: bu videoya ozgu). Kanal kimligi (Ortak/Video/Kimlik: renk paleti ve
// Alegreya yazi ailesi) sabit kalir; bu dosya o kimligin bu videodaki kullanimini tanimlar.
// Motif: 1945'te kursun kalemle cizilen 38. paralel. Cizgi grafit grisi; her gecilisinde silinir ve daha kalin yeniden
// cizilir, sonunda DMZ seridine ve gece fotografindaki karanlik sinira donusur. Hava soguk ve kisa ait: celik mavisi
// BM/Guney isaretleri, koyu kirmizi (crimson) Kuzey ve Cin isaretleri, soluk altin vurgular.
// Turuncu, kiremit, amber ve mercan tonlari kullanilmaz (Kural 12).
import {loadFont as daktiloYukle} from '@remotion/google-fonts/SpecialElite';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';

const daktilo = daktiloYukle('normal', {weights: ['400'], subsets: ['latin']});

export const Y = {
	baslik: yaziTipleri.baslik,
	baslikItalik: yaziTipleri.baslikItalik,
	metin: yaziTipleri.metin,
	etiket: yaziTipleri.etiket,
	daktilo: daktilo.fontFamily, // yalnizca 1945 belge cagrisimi tasiyan stilize metinlerde
};

export const R = {
	...renkler,
	zemin: '#080B11', // kis gecesi, arduvaz siyahi
	zeminAcik: '#111722',
	grafit: '#D8DCE2', // kursun kalem cizgisi (uydu uzerinde gumus-gri)
	grafitKoyu: '#5E646E', // kagit uzerindeki kalem izi
	grafitIz: 'rgba(216, 220, 226, 0.16)', // silinmis cizginin birakti golge
	guney: '#8FBCE0', // BM ve Guney Kore: celik mavisi
	guneyKoyu: '#3E6E96',
	// Toprak dolgulari (2026-11-22, Kural 14): uydu uzerinde net okunsun diye doygun ve yari opak
	guneyDolgu: 'rgba(52, 128, 214, 0.42)',
	kuzey: '#C8323E', // Kuzey Kore: crimson
	kuzeyKoyu: '#8E1F2A',
	kuzeyDolgu: 'rgba(206, 34, 52, 0.46)',
	cin: '#E0576A', // Cin Halk Gonullu Ordusu: acik crimson (pembeye kaymaz, turuncuya hic kaymaz)
	cinKoyu: '#9C2638',
	altin: renkler.elektronAcik, // soluk altin vurgu (#E6C977)
	yazi: renkler.kagit,
	yaziSoluk: 'rgba(242, 234, 214, 0.64)',
	kagit: '#EDE6D3', // 1945 harita kagidi
	kagitMurekkep: '#2B2A27',
	deniz1945: '#C9D6D8', // kagit haritada deniz
	golge: '0 2px 12px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)',
};

// Uydu tabaninin bu videodaki gorunumu (2026-11-22 revizyonu, CLAUDE.md Kural 14: video karanlik tasarlanmaz). Uydu kendi
// renginde ve parlak kullanilir; kenar karartmasi ve koyu renk ortusu yok. Deniz siyaha gomulmesin diye 'screen' ile acilir.
const DENIZ_KALDIRMA = 'rgb(40, 84, 128)';
export const KIS_UYDU = {parlaklik: 1.28, kontrast: 1.04, doygunluk: 0.95, tonDondur: 0, vinyet: 0.1, ustKarartma: 0.05, altKarartma: 0.07, golgeKaldirma: DENIZ_KALDIRMA};
export const SAVAS_UYDU = KIS_UYDU;
// Gece isiklari (NASA Black Marble): acilista ve kapanista; isiklar ve kiyilar okunsun diye parlatilir
export const GECE_UYDU = {parlaklik: 1.45, kontrast: 1.05, doygunluk: 0.8, tonDondur: 0, vinyet: 0.12, ustKarartma: 0.04, altKarartma: 0.06, golgeKaldirma: 'rgb(16, 30, 52)'};
