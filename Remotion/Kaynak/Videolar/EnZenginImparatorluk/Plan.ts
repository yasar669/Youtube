// En Zengin Imparatorluk Shorts'unun zaman plani. Kurgu KSLV "Override" (YouTube NS8DPG62Fto) parcasinin 0:00'dan
// baslayan vurus izgarasina oturur; muzik videoya gomulur (kanal sahibinin secimi, 2026-11-23). Olcum:
// Videolar/Shorts/EnZenginImparatorluk/Arastirma/MuzikAnalizi.md. Vurus 0.53996 sn (111.1 BPM), 0. vurus 0.063 sn
// (sarki ilk vurusla tam enerjide acilir). Bolumler: 0-35 tam enerji, 36-39 kirilma (bas cekilir, 19.50 sn), 40'ta geri
// giris (21.66 sn, sekizlik hi-hat), 51'de yarim vurusluk sessizlik (27.60), 51.5 ve 52'de vuruslar (27.87, 28.14),
// 68'de sakinlesme (36.78). Video anlatimsizdir: hikayeyi ekran yazilari tasir.

export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const VURUS = 0.53996;
export const FAZ = 0.063;
export const b = (n: number) => FAZ + n * VURUS;

export const T = {
	romaSayac: b(0), // 0.06: ilk vurus, Roma'nin sayaci tirmanir
	romaBalon: b(4), // 2.22
	kamera1: b(8) - 0.5,
	baburIner: b(8), // 4.38
	ayni: b(12), // 6.54: "SAME?!"
	kamera2: b(16) - 0.5,
	qingBasla: b(16), // 8.70: Qing'in kulesi yukselmeye baslar
	qingZirve: b(24), // 13.02: %33
	qingBalon: b(28), // 15.18
	parilti: b(32), // 17.34: batidan altin isik
	kirilma: b(36), // 19.50: "AND THEN... 1324" (bas cekilir)
	maliIner: b(40), // 21.66: geri giris
	soru: b(42), // 22.74: "???"
	kervan: b(44), // 23.82: Kahire'ye yolculuk
	kahire: b(48), // 25.98
	grafik: b(49), // 26.52
	bosluk: b(51), // 27.60: sessizlik
	cokus: b(51.5), // 27.87: fiyat duser
	vurus: b(52), // 28.14: "STILL CHEAP 12 YEARS LATER"
	bitti: b(56), // 30.30: "THEN HE RAN OUT OF MONEY..."
	borcBalon: b(60), // 32.46
	tuccar: b(64), // 34.62
	son: b(68), // 36.78: kapanis karti (muzik sakinlesir)
	bitis: b(72), // 38.94
};

export const SURE = T.bitis;

// Dunya ekonomisindeki tahmini paylar (Maddison; Arastirma/Kaynaklar.md)
export const PAY = {
	roma: {etiket: 'ROMAN EMPIRE · AD 14', yazi: '~24%', deger: 24},
	babur: {etiket: 'MUGHAL INDIA · 1700', yazi: '24%', deger: 24.4},
	qing: {etiket: 'QING CHINA · 1820', yazi: '33%', deger: 32.9},
};
