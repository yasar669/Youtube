// Napolyon Shorts'unun zaman plani (20 sn, kanal sahibinin talimati 2026-12-03: 15-20 sn). Kurgu ABBA "Lay All Your Love On Me"
// slowed + reverb surumune oturur (rakip: Sommerpiercer "Napoleon - Lay All Your Love On Me", youtube.com/shorts/6mORyL4VfmA;
// log-spektrum eslemesi bu surumun 0.868 hizli kaydini verdi, skor 0.99). Kural 7: sarki videoya gomulmez, yuklemede YouTube
// uygulamasindan eklenir. Olcum: Videolar/Shorts/Napolyon/Arastirma/MuzikAnalizi.md.
// Izgara: 112.90 BPM (vurus 0.53144 sn), 0. vurus sarkinin 0.068. saniyesi; video 0. saniyesi sarkinin 240.28. saniyesi (452. vurus).
// k = videodaki vurus sayaci (k0 = sarkinin 452. vurusu). Muzigin yapisi (video saniyesi):
//   1.2-3.2  KABARMA 1: son nakaratin girisi ("Don't go wasting your emotion", 1.32 sn), en guclu an 1.6 sn
//   8.18     "Lay all your love on me"
//   10.6     davul groove'u geri girer (her vurus guclu)
//   18.2-20  KABARMA 2: nakaratin ikinci tekrari, en guclu an 18.8 sn
// Kural: kabarma 1 = Avrupa Napolyon'u durdurur (1814); "lay all your love on me" = Fransa onu yeniden kucaklar (Mart 1815);
// kabarma 2 = cevap: St. Helena.
export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const VURUS = 0.53144;
export const SARKI_BASLANGICI = 240.28; // yuklemede kutuphane sarkisinin baslatilacagi saniye (4:00.28)
export const FAZ = 0.068 + 452 * VURUS - 240.2789; // k0'in video saniyesi (~0)
export const b = (k: number) => FAZ + k * VURUS;
export const SURE = 20;

export const T = {
	// KANCA: ilk kareden 1812 Napolyon Avrupasi bayrakla dolu, Napolyon topu Paris'te, "HOW DO YOU STOP NAPOLEON?"
	acilis: 0,
	koalisyon: b(1), // dort koalisyon topu kenarlardan belirir
	hucum: b(2), // toplar Paris'e atilir
	carpisma: b(3), // KABARMA 1 zirvesi: carpisma, bagimli devletler soner (1813-1814)
	cekilme: b(3.5), // Fransiz Imparatorlugu 1814 sinirina cekilir
	beyaz: b(4.5), // Fransa Bourbon beyazina doner (1814)
	firlatma: b(5), // Britanya Napolyon'u Elba'ya firlatir, kamera Elba'ya
	elbaInis: b(6.5), // Napolyon Elba'ya duser, ada Elba bayragiyla dolar
	kal: b(7), // "STAY."
	elbaAlan: b(7.5), // "223 KM2 / HIS NEW EMPIRE"
	bakis: b(9), // Napolyon Fransa'ya bakar
	kacis: b(10), // guclu vurus: gemiye atlar (26 Subat 1815)
	cikis: b(11), // guclu vurus: Golfe-Juan, "I'M BACK." (1 Mart 1815)
	rota: b(11.75), // Route Napoleon: kuzeye
	asker: b(13), // Laffrey: Bourbon askeri "HALT!" (7 Mart 1815)
	sevgi: b(15.4), // "Lay all your love on me": asker kalplerle ona katilir, Fransa uc renge doner
	paris: b(16.25), // Paris (20 Mart 1815)
	kral: b(17), // Louis XVIII kacar "NOPE."
	koalisyon2: b(18.5), // Britanya ve Prusya yeniden: "AGAIN?!"
	ilerleyis: b(20), // groove: Napolyon her vurusta kuzeye
	prusya: b(22), // Prusya yandan: "SURPRISE."
	waterloo: b(24), // CARPISMA: Waterloo (18 Haziran 1815)
	cokus: b(25), // Napolyon ezilir
	gemi: b(26), // Britanya onu gemiye koyar
	uzaklas: b(27), // kamera geri cekilir, gemi guneye
	helenaYaklas: b(31.5), // kamera Guney Atlantik'e iner
	helena: b(34.3), // KABARMA 2: St. Helena
	dene: b(35), // "TRY NOW."
	bitis: SURE,
};
