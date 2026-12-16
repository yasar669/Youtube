// Osmanli Geri Donuyor Shorts'unun zaman plani (16.2 sn; kanal sahibinin talimati 15-20 sn, 2026-12-03). Kurgu The Neighbourhood
// "Softcore" parcasinin slowed + reverb surumune (yaygin surum: kouyou, youtube.com/watch?v=lhgvLPVMxa0, orijinalin 0.825 hizi)
// oturur: rakip Shorts (ZARAN.AEP, "Mehmed the Conqueror | Edit", youtube.com/shorts/UQzrjowUM_o) bu surumu calar (log-spektrum
// eslemesi, skor 0.75-0.87, sabit ofset +158.5 sn). Kural 7: sarki videoya gomulmez, yuklemede YouTube uygulamasindan eklenir ve
// 3:06.0'dan baslatilir. Olcum: Videolar/Shorts/OsmanliGeriDonuyor/Arastirma/MuzikAnalizi.md.
// (Ilk surum DVRST "Close Eyes" uzerine kurulmustu; vokal sample'indaki kufur suphesi nedeniyle birakildi, 2026-12-03.)
// Izgara: 78.04 BPM (vurus 0.76882 sn, sekizlik 0.38441), sarki 170-215 sn araliginda olculdu (artik ~25 ms, reverb nedeniyle).
// Zamanlar sarkinin olculen anlarina baglidir (video saniyesi = sarki saniyesi - 186.0):
//   0.00  kopru satiri "I don't want to play this whole part" baslar (ilk karede vokal ve muzik birlikte)
//   0.87 / 1.26 bas vurgulari; 2.79 guclu vurgu ("want"); 3.56-6.64 vurus vurus vurgular
//   7.16  ikinci kopru satiri "But I do all for you"
//   10.2-12.7 bas cekilir (nefes; gerilim), 11.3 ve 12.8 zil kabarmalari, 12.26 "Sharing" pick-up
//   13.15 DROP: son nakaratin girisinde bas ve tam groove geri gelir ("Sharing MY heart") = en guclu an
export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const VURUS = 0.76882;
export const SARKI_BASLANGICI = 186.0; // kurgunun kouyou surumundeki (SlowedA) baslangici (3:06.0); yukleme baslangici asagida
export const FAZ = 0.6256 + 242 * VURUS - SARKI_BASLANGICI; // izgaranin videodaki ilk vurusu (~0.67 sn)
export const b = (k: number) => FAZ + k * VURUS;
export const SURE = 16.2; // kurgu ekseninde (SlowedA) sure

// 2026-12-16 yeniden zamanlama (Kural 22): kouyou surumu YouTube ses kutuphanesinde yok, kanal da sesinin yeniden
// kullanimini kapatmis. Kurgu kutuphanedeki aria surumune (SlowedB; youtube.com/watch?v=J3QCESkEd9Y, kutuphanede
// "the neighborhood - softcore (slowed + reverb)", aria, 4:07) tasindi. Spektral aki eslemesi (A'nin 170-215 sn araligi,
// skor 0.968): t_B = 0.97520 * t_A - 0.030. Yuklemede sarki 3:01.4'ten baslatilir. Yukaridaki butun zamanlar SlowedA
// ekseninde kalir; Video.tsx kareyi bu eksene cevirir: t_A = (t_video - KAYMA) / OLCEK.
export const OLCEK = 0.9752;
export const YUKLEME_BASLANGICI = 181.4; // aria surumunde 3:01.4
export const KAYMA = OLCEK * SARKI_BASLANGICI - 0.03 - YUKLEME_BASLANGICI; // -0.043 sn
export const VIDEO_SURESI = Math.round((OLCEK * SURE + KAYMA) * FPS) / FPS; // 15.75 sn (945 kare)

export const T = {
	// KANCA: ilk kareden bugunku harita, Turkiye bayrakla dolu, Osmanli'nin c. 1683 sinirlari altin hayalet cizgi; Istanbul'da
	// kavuklu Osmanli topu uyuyor; yil sayaci 1922'de
	acilis: 0,
	sayac: 0.49, // orta bant vurgusu: sayac hizla doner
	uyan: 0.87, // bas vurgusu: 2026, Osmanli uyanir, hayalet cizgi parlar
	torun: 1.6, // "don't": Turkiye topu "GRANDPA?!"
	topraklar: 2.79, // "want" (guclu vurgu): "MY LANDS.", kamera geri cekilir
	genisTam: 3.45, // genis plan tamam
	// YAYILMA: vurus vurus dort blok Osmanli bayragiyla dolar, komsular kendi dillerinde "hayir" der
	balkan: 3.56,
	macaristan: 4.33,
	ortadogu: 5.1,
	afrika: 5.87,
	imparatorluk: 6.64, // butun imparatorluk parlar, buyuk ad
	bakis: 7.0, // Osmanli topu Viyana'ya doner
	// VIYANA
	viyanaGecis: 7.16, // ikinci kopru satiri: kamera Viyana'ya ucar
	viyanaVaris: 8.37,
	k1529: 8.37, // 1529: kusatma basarisiz
	avusturyaGiris: 8.5,
	k1683: 8.75, // 1683: kusatma basarisiz
	deneme: 9.52, // "2026?": ordu yurur, Avusturya "AGAIN?!"
	bariyer: 10.29, // bas cekilirken Schengen sinir kapisi iner
	pasaportSor: 10.67, // "PASSPORT?"
	pasaportVer: 11.25, // zil kabarmasi: Osmanli kirmizi pasaportunu uzatir
	inceleme: 11.44, // nefes: pasaport titrer, damga kalkar, kamera iter
	drop: 13.15, // DROP (son nakarat girisi): "VISA REJECTED"
	geri: 13.56, // dolgular vurus vurus soner, Osmanli geri yuvarlanir
	sonusAfrika: 13.56,
	sonusOrtadogu: 13.75,
	sonusMacaristan: 13.94,
	sonusBalkan: 14.13,
	son: 14.52, // Turkiye: "WELCOME TO MY LIFE."
	sonKamera: 14.6, // kamera Anadolu'ya vardi
	bitis: SURE,
};
