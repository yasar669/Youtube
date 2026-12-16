// Iran-Irak Savasi Shorts'unun zaman plani. Kurgu Yungatita "7 Weeks & 3 Days" (2023) parcasinin YouTube ses kutuphanesindeki
// tam surumune (3:14) oturur. Kural 7: sarki videoya gomulmez; yuklemede uygulamadan eklenir ve 0:00'dan baslar (video 0. saniye
// = sarki 0.00 sn). Videonun kendi sesi yalnizca kanalin urettigi bas katmanidir (Ses/Katman/BasKatmani.py).
// Olcum (Videolar/Shorts/IranIrakSavasi/Arastirma/MuzikAnalizi.md): 130.0 BPM, vurus 0.46154 sn, olcu (4 vurus) 1.84615 sn;
// olcu baslari o(k) = FAZ + k * OLCU, FAZ = -0.049. Ilk 8 olcu bassiz giris; o(8) = 14.72 sn'de bas ve davul girer (sarkinin
// TEK bas girisi; sonrasi 3:12'ye kadar kesintisiz). Kanal sahibinin istegi (2026-11-29): bu giris Amerika'nin geldigi an olur.
// Bu yuzden 1975-1990 hikayesi ilk 8 olcuye sigar, Amerika o(8)'de iner; bas katmani da ayni anda girer. Video 14 olcu: 25.80 sn.

export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const VURUS = 60 / 130;
export const OLCU = 4 * VURUS;
export const FAZ = -0.049;
export const o = (k: number) => FAZ + k * OLCU; // k. olcunun basi
export const v = (n: number) => FAZ + n * VURUS; // n. vurus
export const SURE = o(14); // 25.80 sn

export const T = {
	// 1. olcu: toplar ulkelerinin ustunde duruyor (yalnizca goz kirpar), kanca yazisi
	kanca: 0,
	// 2. olcu: toplar ritimle dalgalanmaya baslar, ulkeler vurus vurus bayraklarla dolar
	dalga: o(1),
	irakDolgu: v(4),
	iranDolgu: v(5),
	kuveytDolgu: v(6),
	// 3. olcu: Sattularap'a yaklasma, 1975 Cezayir: sinir nehrin ortasindan
	y1975: o(2),
	cizgi1975: v(9),
	anlasma: v(10),
	// 4. olcu: 1980 Irak anlasmayi yirtar
	y1980: o(3),
	yirtik: v(14),
	// 5. olcu: sekiz yil; yil sayaci yarim vurusta bir yil, cephe ritimle gidip gelir
	savas: o(4),
	// 6. olcu: 1988 ateskes
	ateskes: o(5),
	// 7. olcu: 1990 Irak Kuveyt'e atlar
	y1990: o(6),
	kuveytIsgal: o(6),
	// 8. olcu: Agustos 1990 mektubu (Irak 1975 sinirini kabul eder), nehir yeniden parlar; Amerika'nin golgesi buyur (riser)
	mektup: o(7),
	nehirGeri: o(7) + 2 * VURUS,
	golge: o(7) + VURUS,
	// 9. olcu (sarkida bas ve davul girer): Amerika iner, 1991
	y1991: o(8),
	abdIner: o(8),
	// 10-11. olcu: Irak geri itilir, Kuveyt vurus vurus kendi bayragina doner ve geri gelir
	kurtulus: o(9),
	// 12. olcu: Iran: "So... back to 1975?" (nehir yeniden nabiz atar)
	iranTepki: o(11),
	// 13-14. olcu: kapanis "8 years." / "Same line."
	kapanis: o(12),
	bitis: SURE,
};
