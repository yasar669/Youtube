// Birinci Dunya Savasi Shorts'unun zaman plani (20 sn, kanal sahibinin talimati 2026-12-02). Kurgu fennecxx, DJ ALEX
// "SPOOKY (Slowed)" parcasina oturur: kanal sahibinin verdigi ornek Shorts (youtu.be/36MGDbO2sc8) bu surumu sarkinin 81.97.
// saniyesinden calar (log-spektrum eslemesi, skor 0.84; Super Slowed surumu 0.36). Kural 7: sarki videoya gomulmez, yuklemede
// YouTube uygulamasindan eklenir ve 1:22.0'den baslatilir. Olcum: Videolar/Shorts/BirinciDunyaSavasi/Arastirma/MuzikAnalizi.md.
// Izgara: 116.35 BPM (vurus 0.51569 sn), 0. vurus sarkinin 0.0044. saniyesi; video 0. saniyesi sarkinin 82.0. saniyesi (159. vurus).
// k = videodaki vurus sayaci (k0 = sarkinin 159. vurusu). Muzigin yapisi (bas bandi):
//   k1 (0.52 sn) ilk kick: A1 bolumu (808 bas uzun soner, vokal kesitleri onaltiliklarda)
//   k9 (4.64 sn) ikinci bas vurusu: A2 bolumu
//   k15.5 ve k16 (7.99, 8.25) drop oncesi iki guclu kick, k16.5 kisa bosluk
//   k17 (8.77 sn) DROP: her vurusta tam groove
//   k32 (16.50 sn) cumle vurgusu (en guclu bas)
// Kural: her bas vurusu bir olay; drop = Britanya'nin savasa girmesi (37. gun) ve savasin dunyaya yayilmasi.
// Revizyon (kanal sahibi, 2026-12-02): donem bayraklari, surekli kamera hareketi (yaklasma ve uzaklasma), Almanya'nin doguya ve
// batiya ilerleyisi (isgal edilen yer isgalcinin bayragiyla), Osmanli'nin Rusya ve Britanya ile savasi, Avusturya-Macaristan'in
// Galicya ve Isonzo'da savasi; sure 20 sn kalir (Kural 23).
export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const VURUS = 60 / 116.35;
export const SARKI_BASLANGICI = 82.0; // yuklemede kutuphane sarkisinin baslatilacagi saniye
export const FAZ = 0.0044 + 159 * VURUS - SARKI_BASLANGICI; // k0'in video saniyesi (~ -0.001)
export const b = (k: number) => FAZ + k * VURUS;
export const SURE = 20;

export const T = {
	// KANCA: ilk kareden 1914 haritasi, Avusturya-Macaristan bayrakla dolu, Saraybosna'da yanan fitil, "ONE SHOT."
	acilis: 0,
	ates: b(1), // ilk kick: Saraybosna'da kursun (BANG), 28 Haziran
	veliaht: b(1.25), // "MY HEIR!"
	fitilViyana: b(2.5), // fitil Viyana'ya ulasir
	kancaCikis: b(3.5),
	// ACIGA IMZALI CEK (5 Temmuz)
	berlin: b(4), // kamera Berlin'e, Almanya topu cikar
	cek: b(5), // guclu vurus: cek uzatilir
	cekBalon: b(5.25), // "ANYTHING."
	// SIRBISTAN'A SAVAS (28 Temmuz)
	savas: b(7), // fitil Belgrad'a ulasir, toplar ates eder
	// RUSYA SEFERBER (30 Temmuz)
	rusya: b(9), // A2 bas vurusu: Rusya buyuk yukselir, "BROTHER!"
	// ALMANYA IKI YONE (1 ve 3 Agustos)
	almanRusya: b(10.25), // Almanya Rusya'ya doner
	donus: b(12), // Almanya batiya doner: Rusya "???", Fransa "AGAIN?!"
	// BELCIKA (4 Agustos)
	belcika: b(13.25), // Almanya Belcika'dan gecerken Belcika ezilir
	// BRITANYA (4 Agustos, 23.00)
	saat: b(15), // cep saati, drop oncesi iki kick'te yelkovan ve kamera adim adim yaklasir
	drop: b(17), // "TIME'S UP." Britanya savasa girer
	dunya: b(17.4), // kamera dunyaya geri cekilir, imparatorluklar dunyaya yayilir
	gun37: b(18.25), // "37 DAYS"
	// DOGU CEPHESI (1914-1915): Almanya ve Avusturya-Macaristan Rusya'yi Polonya'dan atar
	dogu: b(19.75), // kamera dunyadan Polonya'ya dalar
	doguIleri: b(20.75), // isgal dolgulari doguya yayilir, Rusya geri itilir ("NYET!")
	// BATI CEPHESI (1914-1918) ve ITALYA (Mayis 1915)
	bati: b(22.5), // kamera batiya ucar
	batiIleri: b(23.25), // Almanya kuzey Fransa'ya girer ("NON!")
	cephe: b(24.25), // hat cizilir, yillar akar; k25'ten sonra kamera geri cekilip Alpleri acar
	italya: b(25.5), // kamera Alplere cekilir: Italya taraf degistirir ("BYE."), Isonzo'da Avusturya-Macaristan'la savasir
	// OSMANLI (Kasim 1914): Gelibolu, Kafkasya, Mezopotamya ve Filistin
	osmanliGecis: b(26.25), // kamera Istanbul'a ucar
	osmanli: b(26.75), // Osmanli Merkez tarafina katilir
	gelibolu: b(27.25), // Itilaf donanmasi Canakkale'de geri puskurtulur ("HAYIR!")
	kafkas: b(28.25), // kamera doguya: Rusya Erzurum'u alir (1916)
	guney: b(29.6), // kamera guneye: Britanya Bagdat ve Kudus'u alir (1917)
	// COKUS
	cokus: b(31.5),
	rusyaCoker: b(32), // 1917 (cumle vurgusu)
	almanyaCoker: b(33), // 1918
	avusturyaCoker: b(34), // 1918
	osmanliCoker: b(35), // 1922
	son: b(35.75), // "4 EMPIRES GONE"
	bitis: SURE,
};
