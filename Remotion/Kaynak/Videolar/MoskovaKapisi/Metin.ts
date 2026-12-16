// Moskova Kapisi Shorts'unun ekran yazilari (Ingilizce, Kural 4). Butun ifadeler
// Videolar/Shorts/MoskovaKapisi/Arastirma/Kaynaklar.md ile dogrulandi (Kural 10, 2026-11-26):
//   - 1610 icin "took" denmez: Polonya-Litvanya birlikleri boyarlarin rizasiyla 20/21 Eylul 1610'da girdi, garnizon
//     Kremlin'i Kasim 1612'ye kadar tuttu ("two years in the Kremlin").
//   - 1812: Moskova'ya giris 14 Eylul, cikis 19 Ekim, ilk kar 3-6 Kasim; ordu sayilari tahmin (Minard; "est.").
//     Yangini kimin cikardigi tartismali, ekranda soylenmez.
//   - 1941: en yakin nokta Krasnaya Polyana, Kremlin'e ~30 km (ABD Ordusu resmi tarihi: Moskova'nin 12 mil kuzeyi);
//     durmanin birden fazla nedeni var (camur, ikmal, soguk, Sovyet yedekleri): karsi taarruz kartinda not edilir.
//   - Mogollar Moskova'yi kisin (Ocak 1238) aldi ve yakti; ama "tek ordu" denmez (Altin Orda 1293-94 kisinda yeniden aldi).
//   - Sayac bir toplam iddiasi degildir: bu videoda gorulen ve sehre giren uc yabanci ordunun yillarini listeler.
// Turkce PDF (Kural 11) ayni metinlerden uretilir (Videolar/Shorts/MoskovaKapisi/Senaryo).
// Kanal sahibinin istegi (2026-11-26): yazilar sade. Kart alt satirlari 1-3 kelime, ay on ekleri ve harita sehir adlari
// (Moskova disinda) kaldirildi; 1941 notu kisaldi ("Not only the cold": durmanin tek nedeni kis degildi, ayrintisi aciklamada).
import {T} from './Plan';

type TopTuru = 'general' | 'rusya' | 'mogol' | 'polonya' | 'fransa' | 'almanya' | 'sovyet';

export const METIN = {
	kanca: ['Has anyone ever', 'taken Moscow?'],
	balonlar: [
		{kim: 'general', metin: 'Nobody takes Moscow.', bas: T.kancaBalon, bit: T.harita - 0.05, boyut: 52},
		{kim: 'general', metin: 'HALT!', bas: T.generalDur, bit: T.mogolGecer - 0.02, boyut: 58},
		{kim: 'mogol', metin: 'Nice snow.', bas: T.mogolGecer, bit: T.moskova1238 + 0.55, boyut: 52},
		{kim: 'polonya', metin: 'Comfy.', bas: T.kremlin1610 + 0.35, bit: T.napolyon - 0.5, boyut: 50},
		{kim: 'fransa', metin: 'Hello?', bas: T.bosSehir, bit: T.ekim - 0.05, boyut: 52},
		{kim: 'general', metin: 'That was ME!', bas: T.generalKosar, bit: T.hitler - 0.3, boyut: 52},
		{kim: 'general', metin: 'Me again!', bas: T.generalYine, bit: T.zafer - 0.3, boyut: 50},
		{kim: 'sovyet', metin: '...', bas: T.sovyetBakis, bit: T.zafer - 0.3, boyut: 56},
		{kim: 'general', metin: 'Nobody takes Moscow\nin winter.', bas: T.ovunme, bit: T.gerilim + 1.3, boyut: 48},
		{kim: 'mogol', metin: 'I came IN winter.', bas: T.donum + 0.15, bit: T.sonum, boyut: 54},
	] as {kim: TopTuru; metin: string; bas: number; bit: number; boyut?: number; yon?: 1 | -1}[],
	kartlar: [
		{bas: T.mogol, bit: T.moskova1238, yil: '1238', alt: 'MONGOLS · IN WINTER'},
		{bas: T.moskova1238, bit: T.yaz1610 - 0.1, yil: '1238', alt: 'MOSCOW BURNS', vurgu: '#FFC2CB'},
		{bas: T.polonya, bit: T.kremlin1610, yil: '1610', alt: 'POLAND-LITHUANIA'},
		{bas: T.kremlin1610, bit: T.napolyon - 0.4, yil: '1610–12', alt: 'IN THE KREMLIN'},
		{bas: T.napolyon, bit: T.moskova1812, yil: '1812', alt: 'NAPOLEON'},
		{bas: T.moskova1812, bit: T.ekim, yil: '1812', alt: 'IN MOSCOW'},
		{bas: T.ekim, bit: T.kasim, yil: '1812', alt: 'RETREAT'},
		{bas: T.kasim, bit: T.hitler - 0.2, yil: '1812', alt: 'FIRST SNOW'},
		{bas: T.hitler, bit: T.aralik, yil: '1941', alt: 'HITLER'},
		{bas: T.aralik, bit: T.karsiTaarruz, yil: '1941', alt: 'AT THE GATES'},
		{bas: T.karsiTaarruz, bit: T.zafer - 0.2, yil: '1941', alt: 'SOVIET COUNTERATTACK', not: 'Not only the cold'},
	] as {bas: number; bit: number; yil: string; alt: string; vurgu?: string; not?: string}[],
	sayacEtiketi: 'Armies That\nGot In', // kanal sahibinin istegi: yalnizca bas harfler buyuk
	orduEtiketi: "NAPOLEON'S ARMY (EST.)",
	karYok: 'NO SNOW YET',
	karVar: 'NOW IT SNOWS',
	askerEtiketi: 'GERMAN SOLDIERS (EST.)',
	otuzKm: '~30 km',
	rusya: 'RUSSIA',
	moskova: 'MOSCOW',
	generalAdi: 'GENERAL WINTER',
	skor: 'GENERAL WINTER',
	skorAlt: 'TAKES ALL THE CREDIT',
	donumKart: 'JANUARY 1238',
	kapanisUst: 'MOSCOW, JANUARY 1238',
	kapanis: ['Batu Khan,', "Genghis Khan's", 'grandson'],
	kapanisVurgu: 0,
	kapanisEspri: '(yes, like the band)',
	kapakUst: "RUSSIA'S GENERAL WINTER",
	kapak: ['NOT IN', '1238'],
	kapakVurgu: 1,
};
