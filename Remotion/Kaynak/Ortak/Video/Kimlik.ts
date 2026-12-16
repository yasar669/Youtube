// Kanalin video kimligi (Kural 9): renk paleti ve yazi tipleri tum videolarda ortaktir.
// Kaynak: kanal profil resmindeki oyma baski dili (krem kagit, murekkep, petrol, kum).
// Yazi tipleri Google Fonts uzerinden, SIL Open Font License ile (ticari kullanima acik).
import {loadFont as alegreyaYukle} from '@remotion/google-fonts/Alegreya';
import {loadFont as alegreyaSansYukle} from '@remotion/google-fonts/AlegreyaSans';
import {loadFont as alegreyaSansSCYukle} from '@remotion/google-fonts/AlegreyaSansSC';

const baslik = alegreyaYukle('normal', {weights: ['500', '700', '800'], subsets: ['latin', 'latin-ext']});
const baslikItalik = alegreyaYukle('italic', {weights: ['500'], subsets: ['latin', 'latin-ext']});
const metin = alegreyaSansYukle('normal', {weights: ['400', '500', '700'], subsets: ['latin', 'latin-ext']});
const etiket = alegreyaSansSCYukle('normal', {weights: ['500', '700'], subsets: ['latin', 'latin-ext']});

export const yaziTipleri = {
	baslik: baslik.fontFamily,
	baslikItalik: baslikItalik.fontFamily,
	metin: metin.fontFamily,
	etiket: etiket.fontFamily,
};

export const renkler = {
	// Kural 12 (2026-11-29): krem kagit yeni videolarda zemin, kart veya etiket yuzeyi olarak kullanilmaz (Claude'un varsayilan
	// gorunumu). Renkler eski videolarin yeniden uretimi icin durur; filigranin rengi Kural 18 geregi degismez.
	kagit: '#F2EAD6', // krem kagit (yalnizca eski videolar)
	kagitKoyu: '#E6DABD',
	murekkep: '#1E1C19', // oyma baski siyahi
	murekkepYumusak: '#3A3530',
	petrol: '#33697B',
	petrolAcik: '#6A9AA8',
	gece: '#1B2848',
	kum: '#DFC89C',
	kumKoyu: '#C4A66E',
	elektron: '#C9A23A', // altin-gumus alasimi vurgusu
	elektronAcik: '#E6C977',
	gumus: '#A9ADB0',
	crimson: '#C8323E', // ikincil vurgu (kazanan/kaybeden, uyari)
};

export const VIDEO = {genislik: 1920, yukseklik: 1080, fps: 30};
