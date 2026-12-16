// Imparatorluk Yarisi Shorts'unun zaman plani. Kurgu northwest "Dark Beach (Instrumental)" (2024) parcasinin 0:00'dan
// baslayan vurus izgarasina oturur; muzik videoya gomulur (kanal sahibinin 2026-11-23 talimati: "muzigi koy, sessiz
// birakma"). Olcum: Videolar/Shorts/ImparatorlukYarisi/Arastirma/MuzikAnalizi.md. Vurus 0.46145 sn (130 BPM), 0. vurus
// 0.444 sn; 32 vuruslik bolumler: 808 girisi 0-31 (28-30 bas yukselisi, 31'de melodi), melodili bolum 32-63 (60-62 bas
// yukselisi, 63 zil), en dolu bolum 64- (29.98 sn). Video anlatimsizdir: hikayeyi ekran yazilari tasir.

export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const VURUS = 0.46145;
export const FAZ = 0.444;
export const b = (n: number) => FAZ + n * VURUS;

export const T = {
	mogolIner: b(8), // 4.14
	golgeBuyur: b(17), // Britanya'nin golgesi yere duser
	britanyaIner: b(20), // 9.67
	britanyaParcalari: {ada: b(20), kanada: b(21), hindistan: b(22), avustralya: b(23), dogu: b(24), guney: b(24.5), bati: b(25), ortadogu: b(25.5), asya: b(26), amerika: b(26.5)},
	britanyaTirmanis: 3.0, // sayacin 24M'dan 35.5M'a cikis suresi (parcalar yanarken)
	ispanyaGelir: b(31), // 14.75 (melodi girer)
	ispanyaBalon: b(33),
	kirilma: b(44), // 20.75: dunyadan Vatikan'a zum
	vatikanVaris: b(52), // 24.44
	sayacDuser: b(54), // 25.36
	gulme: b(58), // 27.21
	takipciEtiketi: b(61), // 28.59 (bas yukselisi)
	ikinciGiris: b(64), // 29.98 (en dolu bolum): 1.4 milyar
	romaBalon: b(70), // 32.75
	son: b(76), // 35.52: "WHO REALLY WON?"
	bitis: b(82), // 38.28
};

export const SURE = T.bitis;

// Sayac: her imparatorlugun zirve alani (Arastirma/Kaynaklar.md)
export const SAYAC = {
	roma: {etiket: 'ROMAN EMPIRE · AD 117', deger: 5_000_000},
	mogol: {etiket: 'MONGOL EMPIRE · c. 1300', deger: 24_000_000},
	britanya: {etiket: 'BRITISH EMPIRE · 1920', deger: 35_500_000},
	vatikan: {etiket: 'VATICAN CITY · TODAY', deger: 0.44},
	takipci: 1_400_000_000,
};
