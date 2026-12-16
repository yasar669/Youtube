// Mogol Imparatorlugu Shorts'unun zaman plani (18 sn; kanal sahibinin talimati 2026-12-03: 15-20 sn). Kurgu RAIZHELL & KUTE
// "OSIRIS" parcasina oturur (rakip kanalin secimi: Damboy Productions "The Return Of The Mongol Empire", youtube.com/shorts/
// G8DmuzQDNRo; aciklamadaki sarki youtu.be/djS_qKBWbgE). Kural 7: sarki videoya gomulmez, yuklemede YouTube uygulamasindan
// eklenir ve 0:07.6'dan baslatilir. Olcum: Videolar/Shorts/MogolImparatorlugu/Arastirma/MuzikAnalizi.md.
// Izgara: 110.0 BPM (vurus 0.54545 sn), 0. vurus sarkinin 0.03. saniyesi; video 0. saniyesi sarkinin 7.6. saniyesi.
// k = sarkinin vurus numarasi; b(k) o vurusun video saniyesi. Muzigin yapisi (video saniyesi):
//   k14 (0.07)  ilk kick: A bolumu basliyor (her vurusta kick)
//   k16 (1.16)  cowbell ve hi-hat girisi (tam groove)
//   k30 (8.79)  break: bas kesilir, yalnizca melodi (sarkinin 16.4-17.4. saniyeleri)
//   ~9.80       DROP: 808 bas ve davullar tam girer (sarkinin 17.40. saniyesi)
//   k32-k47     B bolumu (tam enerji), video 18.0'de biter
// Kural: drop = Harezm'in yok olusu (kurgunun ana olayi).
export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const VURUS = 60 / 110;
export const SARKI_BASLANGICI = 7.6; // yuklemede kutuphane sarkisinin baslatilacagi saniye
export const FAZ = 0.03 - SARKI_BASLANGICI;
export const b = (k: number) => FAZ + k * VURUS;
export const SURE = 18;
export const DROP = 9.8; // 808 basin girdigi an (sarkinin 17.40. saniyesi)

export const T = {
	// KANCA: tam imparatorluk (1279), "THEY ONLY WANTED TO TRADE."
	acilis: 0,
	geriSar: b(15), // imparatorluk Karakurum'a geri cekilir, yil 1279 -> 1206
	m1206: b(16), // cowbell girisi: 1206, Mogol platosu
	xixia: b(17), // ok: Xi Xia (1209)
	jin: b(18), // ok: Pekin (1215)
	karaHitay: b(19), // ok: Kara Hitay (1218), kamera batiya ucmaya baslar
	harezm: b(20), // Harezm sahnesi: Harezm topu yukselir
	mogolGelir: b(21), // Mogol topu dogudan girer
	kervan: b(22), // "TRADE?" ve kervan Otrar'a yurur
	hayir: b(24), // "NO." kervan Otrar'da dagilir (1218)
	emin: b(25), // "SURE?"
	cevap: b(26), // "VERY."
	ofke: b(28), // gozler kisilir, ufukta atlilar birikir
	sessiz: b(30), // break: Harezm terler
	drop: DROP, // atli akini, Harezm Mogol rengine doner, "WRONG ANSWER."
	rus: b(34), // 1240
	bagdat: b(36), // 1258
	cin: b(38), // 1279
	tam: b(40), // tam imparatorluk, ~24 milyon km2
	avrupa: b(42), // kamera Avrupa'yi da kadraja alir
	ticaret: b(43), // yeni kervan: "TRADE?"
	evet1: b(44), // Fransa "OUI!"
	evet2: b(44.5), // Ingiltere "YES!"
	evet3: b(45), // Kutsal Roma "JA!"
	kapanis: b(46),
	bitis: SURE,
};
