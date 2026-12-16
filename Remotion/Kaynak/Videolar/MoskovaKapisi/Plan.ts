// Moskova Kapisi Shorts'unun zaman plani. Kurgu Dschinghis Khan "Moskau" (1979; kanal sahibinin verdigi kayit:
// Starparade 14.06.1979, YouTube lyuFLU2Zqz0) parcasinin 0:00'dan baslayan vurus izgarasina oturur ve sarki kesilmeden
// calar. Olcum: Videolar/Shorts/MoskovaKapisi/Arastirma/MuzikAnalizi.md. Vurus 0.45655 sn (131.4 BPM), 0. vurus 0.239 sn.
// Bolumler: b0-b31 girisin ilk yarisi (0.24-14.85 sn), b32-b63 ikinci yarisi (daha dolu tiz; 14.85-29.46 sn), b65.5'te
// (30.14 sn) ilk "Moskau!", "fremd und geheimnisvoll" 34.24 sn'de biter, 34.3-35.7 nefes boslugu ("Turme" 35.8).
// Video b76'da (34.94 sn) biter (kanal sahibinin istegi: 30-35 sn). Video anlatimsizdir; hikayeyi ekran yazilari, konusma
// balonlari ve harita tasir. Kanal sahibinin istegi (2026-11-26): Napolyon ve Hitler'in Moskova onune gelmesi en uzun
// sahneler; Mogollar ve Polonya kisa. Ikinci istek (ayni gun): General Kis'in yaninda her sahnede Rusya bayragi (Rusya topu),
// yazilar sade, haritanin Rusya oldugu ilk bakista anlasilir (b4'te Rusya'nin tamami; kose konum haritasi reddedildi).

export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const VURUS = 0.45655;
export const FAZ = 0.239;
export const b = (n: number) => FAZ + n * VURUS;

export const T = {
	// kanca: karla kapli Kremlin (gercek fotograf), General Kis ve Rusya topu
	kanca: 0,
	kancaBalon: b(0.5), // General Kis: "Nobody takes Moscow."
	kancaRusya: b(2), // Rusya topu onaylar
	perde: b(3.25), // kar yogunlasir; b4te (harita) fotograftan haritaya keskin kesme ve kisa kar flasi
	// Rusya'nin tamami (kanal sahibinin 2026-11-26 istegi: izleyici haritanin Rusya oldugunu ilk bakista anlamali)
	harita: b(4), // genis plan: bugunku Rusya bayrakla dolu, "RUSSIA", Moskova isaretli (~0.7 sn okunur)
	kucul: b(5.5), // kamera Moskova'ya iner, Rusya dolgusu soner
	inis: b(6.75), // kamera Moskova bolgesinde
	// 1238: Mogollar kisin gelir
	mogol: b(6), // "1238" karti, harita karli
	ryazan: b(6.5), // Ryazan yanar (Aralik 1237)
	kolomna: b(6.75),
	generalDur: b(7.25), // General Kis yolu keser: "HALT!"
	mogolGecer: b(8.25), // Mogol topu umursamaz: "Nice snow."
	moskova1238: b(9), // Moskova yanar (Ocak 1238), sayac 1
	generalSok: b(10),
	vladimir: b(11), // ok Vladimir'e devam eder (Subat 1238)
	// 1610: Polonya-Litvanya (Rusya'nin genis plani icin bir vurus buradan alindi; sure degismez)
	yaz1610: b(12.5), // mevsim doner (yesil)
	polonya: b(13), // "1610" karti
	kremlin1610: b(15), // Polonya topu Kremlin'e oturur, sayac 2
	generalUyur: b(16), // Eylul: General Kis uyuyor
	// 1812: Napolyon
	napolyon: b(18), // "JUNE 1812", Niemen; ordu sayaci 422,000 (est.)
	yuruyus: b(18.5), // serit Moskova'ya ilerler ve incelir; gunes simgesi (kar yok)
	moskova1812: b(25), // "SEPTEMBER 1812", sayac 100,000 (est.), Moskova'ya girer, sayac 3
	yangin1812: b(26), // Moskova yanar
	bosSehir: b(27), // "Hello?"
	ekim: b(28.5), // "OCTOBER": geri cekilme baslar (19 Ekim; henuz kar yok)
	kasim: b(29.5), // "NOVEMBER": ilk kar (3-6 Kasim 1812)
	generalKosar: b(30), // General Kis kosarak gelir: "That was ME!"
	// 1941: Hitler'in ordusu (muzigin dolu yarisi)
	hitler: b(32), // "22 JUNE 1941": kirmizi dalga batidan yayilir
	yayilma: b(32.5),
	moskovaYakin: b(37), // cephe Moskova'ya yaklasir
	aralik: b(38.5), // "DECEMBER 1941": kar
	otuzKm: b(40), // cephe Kremlin'e ~30 km'de durur
	donma: b(41.5), // Almanya topu donar
	karsiTaarruz: b(43), // 5 Aralik 1941: Sovyet karsi taarruzu, kirmizi geri itilir
	generalYine: b(46), // General Kis one gecer: "Me again!"
	sovyetBakis: b(47), // Sovyet topu: "..."
	// General Kis'in zaferi ve gerilim
	zafer: b(48), // General Kis madalyalarla, Rusya topu alkislar
	ovunme: b(52), // "Nobody takes Moscow in winter."
	gerilim: b(56), // kar firtinasi, doguda bir parilti
	golge: b(58), // Mogol amblemi karin icinde belirir
	yanBakis: b(60), // General Kis'in gozleri yana kayar
	ter: b(62),
	nefes: b(64), // kamera General Kis'e yaklasir
	donum: b(65.5), // "Moskau!" (30.14 sn): Mogol topu geri doner: "I came IN winter."
	kapanis: b(68), // kapanis karti
	kapanis2: b(70.5),
	sonum: b(75), // muzik ve goruntu sonumlenir
	bitis: b(76), // 34.94 sn
};

export const SURE = T.bitis;
