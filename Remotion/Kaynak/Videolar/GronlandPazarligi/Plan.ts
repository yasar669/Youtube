// Gronland Pazarligi Shorts'unun zaman plani. Kurgu ABBA "Money, Money, Money" (1976) parcasinin YouTube ses
// kutuphanesindeki tam surumune (3:06) oturur. Kural 7: sarki videoya gomulmez; yuklemede uygulamadan eklenir ve 0:45'ten
// baslatilir (video 0. saniye = sarki 45.00 sn). Olcum: Videolar/Shorts/GronlandPazarligi/Arastirma/MuzikAnalizi.md.
// Vurus 0.49667 sn (120.8 BPM); n. vurus b(n) = 0.871 + n * 0.49667 (n = 0: ilk "Money,"; olcu baslari n = 0, 4, 8, ...).
// Soz eslesmeleri: n0-n3 "Money, money, money" (kanca), n4 "Must be funny", n8 "in the rich man's world" (1803),
// n16 "Money, money, money" (1867), n20 "Always sunny" (1917, Karayipler), n24 "in the rich man's world", n30-n44
// "Aha-ahaaa" (1946 teklifi tirmanir), n44.5 "All the things I could do", n48 "If I had a little money" (Danimarka: "No."),
// n52 "It's a rich man's world" (2019), n64 ikinci "It's a rich man's world" (kapanis), n70'te kita gecisi, n72'de son.

export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const VURUS = 0.49667;
export const FAZ = 0.871;
export const SARKI_BASLANGICI = 45.0; // yuklemede kutuphane sarkisinin baslatilacagi saniye (0:45)
export const b = (n: number) => FAZ + n * VURUS;
export const SURE = b(72); // 36.63 sn; sarki 81.63 sn'de (kita 2'den once, olcu basinda) kesilir

export const T = {
	// Kanca: Gronland'in gercek fotograflari "Money, money, money" vuruslarina kesilir
	kanca: 0, // buzdagi (Ilulissat), fiyat etiketi "PRICE?"
	foto2: b(0), // "Money,": Nuuk'un renkli evleri, ABD topu firlar
	foto3: b(2), // "money,": Gronland bayraklari, Danimarka ve Gronland toplari
	kancaDamga: b(3), // "money": NOT FOR SALE damgasi
	harita: b(4), // "Must be funny": fotograftan haritaya keskin kesme
	// 1803 Louisiana (Fransa)
	y1803: b(4),
	fransaEtiket: b(5.5),
	fransaBalon: b(6),
	satis1803: b(8), // "in the rich man's world": SOLD, bolge ABD bayragina boyanir, fis satiri
	belge1803: b(8.5),
	iki1803: b(10),
	// 1867 Alaska (Rusya)
	gecis1867: b(11.25),
	y1867: b(12),
	rusyaEtiket: b(13),
	rusyaBalon: b(14),
	satis1867: b(16), // "Money, money, money"
	belge1867: b(16.5),
	// 1917 Danimarka Bati Hint Adalari
	gecis1917: b(19.25),
	y1917: b(20), // "Always sunny"
	danimarkaEtiket: b(21),
	danimarkaBalon: b(22),
	satis1917: b(24), // "in the rich man's world"
	belge1917: b(24.25),
	kucukYazi: b(25.5), // fisin kucuk yazisi: ayni anlasma, 1916 Lansing beyannamesi
	// 1946 Gronland
	gecis1946: b(29.5),
	y1946: b(30.5), // "Aha-ahaaa"
	altinBasla: b(32), // altin kulceler vurus vurus yigilir, sayac tirmanir
	abd1946: b(34), // ABD: "Can I buy it?"
	gronlandEtiket: b(40),
	sok: b(44.5), // "All the things I could do": Danimarka sok (Byrnes'in telgrafi: "a shock")
	y1947: b(48), // "If I had a little money": 1947, Danimarka reddeder
	damga1947: b(48.5),
	cokus: b(50),
	// 2019
	y2019: b(52), // "It's a rich man's world"
	abd2019: b(52.5),
	danimarka2019: b(54),
	gronland2019: b(55.5), // Gronland kendi bayragiyla
	// 2024-26
	y2024: b(58),
	abd2024: b(58.5),
	gronland2024: b(60),
	not2026: b(61.5),
	// Kapanis: Louisiana Gronland'in ustune (ayni buyukluk)
	ayniBoyut: b(64), // ikinci "It's a rich man's world"
	ayniBoyutYazi: b(64.75),
	kapanis: b(67.5),
	damgaSon: b(68),
	sonum: b(71.5),
	bitis: SURE,
};
