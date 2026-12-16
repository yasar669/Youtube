// Korfez Savaslari videosunun gorunum dili (Kural 9: bu videoya ozgu; kanal kimligi Ortak/Video/Kimlik sabit kalir).
// Motif: BM Guvenlik Konseyi karar belgesi. 1990'da yazilan 'all necessary means' satiri altin fosforla vurgulanir,
// 2002'de bos kalir, 2003'te yeniden acilir. Belge kartlari beyaz kagit ve BM mavisi seritle, aydinliktir (Kural 14).
// Haritalar kapagin dilindedir: gunduz uydu, bayrak dolgulu Irak ve Kuveyt, neon beyaz kontur; 1991 oku beyaz ve durur,
// 2003 oku altindir ve Bagdat'a gider. Turuncu, kiremit ve amber kullanilmaz (Kural 12): col tonu doygunlugu dusuk tutulur.
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';

export const Y = {baslik: yaziTipleri.baslik, baslikItalik: yaziTipleri.baslikItalik, metin: yaziTipleri.metin, etiket: yaziTipleri.etiket};

export const R = {
	...renkler,
	altin: '#EDCB6B', // kapakla ayni altin (2003 oku, vurgular)
	altinKoyu: '#A8861F', // acik zemin uzerinde altin yazi
	fosfor: 'rgba(237, 203, 107, 0.55)', // belge uzerindeki vurgu bandi
	beyaz: '#FFFFFF',
	bmMavi: '#3B8FD9', // BM belge serit rengi
	bmMaviKoyu: '#1F5E9C',
	kagit: '#F7F8FA', // belge kagidi
	kagitGolge: 'rgba(20, 32, 48, 0.28)',
	belgeYazi: '#1B2430',
	belgeSoluk: 'rgba(27, 36, 48, 0.55)',
	zeminAcik: '#E9EDF1', // kartlarin acik zemini
	zemin: '#0A1220', // yalnizca kenar dolgusu
	yazi: '#FFFFFF',
	yaziSoluk: 'rgba(255, 255, 255, 0.78)',
	irak: '#CE1126',
	kuveyt: '#007A3D',
	koalisyon: '#5AA9F0', // 1991 koalisyon oklari ve isaretleri (BM mavisinin acigi)
	irakOk: '#D8283E', // Irak kuvvet oklari
	golge: '0 2px 12px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)',
	kontur: '#0B0F16',
};

// Uydu tabaninin bu videodaki gorunumu: kendi renginde ve parlak (Kural 14); col tonu turuncuya kaymasin diye doygunluk
// biraz dusuk (Kural 12). Yalnizca kapakta yazi tarafi yerel olarak karartilir.
export const UYDU = {parlaklik: 1.12, kontrast: 1.05, doygunluk: 0.78, tonDondur: 0, vinyet: 0.12, ustKarartma: 0.04, altKarartma: 0.06, golgeKaldirma: 'rgb(40, 84, 128)'};
