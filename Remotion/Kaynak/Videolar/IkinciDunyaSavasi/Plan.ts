// Ikinci Dunya Savasi (Almanya-Italya) Shorts'unun zaman plani. Kurgu Pastel Ghost "Shadows" (slowed; YouTube Music
// ZpCmYiZrKcM) parcasinin 0:00'dan baslayan vurus izgarasina oturur; muzik videoya gomulur (kanal sahibinin secimi,
// 2026-11-24). Olcum: Videolar/Shorts/IkinciDunyaSavasi/Arastirma/MuzikAnalizi.md. Vurus 0.63247 sn (94.9 BPM), 0. vurus
// 0.0949 sn. Bolumler: 0-15 giris (hafif bas), 16'da hi-hat girer (10.21 sn), 32'de dusus (20.33 sn; bas +20 dB), sonra
// sonuna kadar dolu. Video anlatimsizdir: hikayeyi ekran yazilari, konusma balonlari ve harita tasir.
// 4. surum (kanal sahibinin istegi, 2026-11-24): 1945'ten sonra 6 Agustos 1945 "gumm"u (Hiroshima), irkilen toplar, Japonya
// (Hiroshima ve Nagasaki, harabeler) ve Japonya'nin teslimi. Sure artmaz (39.31 sn): Sicilya ve Italya'nin teslimi birer vurus
// kisaltildi, sonraki her sey iki vurus one alindi. Bombalar Berlin'in dusmesinden (2 Mayis 1945) uc ay sonra atildi; sahne
// Almanya'nin teslimiyle Japonya arasina "6 AUGUST 1945" kartiyla yerlesir (Kural 10).
// 5. surum (kanal sahibinin istekleri, 2026-11-24): Mihver muttefikleri yeniden kendi bayraklariyla (3. surumdeki tek renk
// dalgasi ve AXIS gostergesi kaldirildi), tek ve guclu bir patlama sesi (Nagasaki sessiz), 20. sn'deki kamera sicramasi
// duzeltildi (Ortak/Video/UyduHarita.tsx kameraYorumla). Zamanlar ve sure degismedi.

export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const VURUS = 0.63247;
export const FAZ = 0.0949;
export const b = (n: number) => FAZ + n * VURUS;

export const T = {
	pakt: b(0), // Celik Pakt, Mayis 1939 (kanca)
	polonyaGorunur: b(3),
	polonya: b(4), // Eylul 1939: Almanya Polonya'ya girer
	hazirDegil: b(5.5), // Italya: "Not ready yet..."
	fransaGorunur: b(7),
	fransa: b(8), // 1940: Fransa alti haftada duser; Danimarka, Norvec ve Benelux isgal altinda
	vichy: b(8.6), // Vichy Fransasi Mihver rengine gecer (kanal sahibinin karari; resmen tarafsiz, is birlikcisi)
	italyaKatilir: b(10), // Haziran 1940: Italya katilir ("NOW I'm ready!")
	yunanistanGorunur: b(11.5),
	yunanistan: b(12), // Ekim 1940: Italya Yunanistan'a saldirir
	kolay: b(13), // "Easy."
	// 5. surum: 8-10 sn arasi duruyordu (kanal sahibi: "video bekliyor"); vuruslara oturan kisa bir karsilasma eklendi
	tepinme: b(14), // Yunanistan topu ofkeyle yerinde tepinir
	hayir: b(14.5), // Yunanistan: "NO." (28 Ekim 1940'ta Italyan ultimatomunun reddi; Yunanistan'da "OXI Gunu")
	sasirma: b(15), // Italya irkilir, terler ve geri seker
	geriItme: b(16), // Yunan karsi taarruzu (hi-hat girer)
	libya: b(18), // Libya: Compass harekati
	imdat: b(19), // "HELP!!"
	yardim: b(20), // Subat 1941: Rommel ve Afrika Korps Libya'ya cikar
	tekrar: b(20.5), // Rommel: "...again?"
	yugoslavyaGorunur: b(20.75),
	bulgaristanGorunur: b(21.25), // Bulgaristan (Mart 1941'de Mihver'e katildi)
	yugoslavya: b(22), // Nisan 1941: Almanya Yugoslavya'ya ve Yunanistan'a girer
	yunanSaldiri: b(22.5),
	bolusme: b(23), // Yugoslavya ve Yunanistan Mihver arasinda bolusulur
	dogu: b(24.5), // Almanya doguya doner
	muttefik: b(26), // Romanya ve Macaristan katilir
	// 6. surum: 17-20 sn arasi duruyordu (kanal sahibi); dususe kadar vurus vurus biriken gerilim
	sinirMacar: b(27), // Macaristan topu Sovyet sinirina yurur
	sinirRomen: b(27.5), // Romanya topu Prut sinirina yurur
	tarih: b(28),
	planKuzey: b(28.5), // saldiri planinin kesik cizgili oklari sirayla: kuzey (Leningrad), orta (Moskova), guney;
	planMerkez: b(29.5), // basligin altinda "3,000,000+ German soldiers" sayaci yukselir
	planGuney: b(30.5),
	gerilme: b(31), // Almanya topu sicramadan once geri cekilir (hazirlik) // "22 JUNE 1941" (gerilim)
	barbarossa: b(32), // dusus: Sovyetler'e saldiri
	zirve: b(34), // Kasim 1942: Mihver'in en genis hali (Avrupa genis cekim)
	donum: b(37), // 1942-43 donum noktasi
	afrika: b(38.5), // Afrika kaybedilir, ABD gelir
	sicilya: b(40), // Temmuz 1943
	teslim: b(43), // Eylul 1943: Italya teslim olur, Almanya kuzeyi isgal eder
	isgal: b(44.5),
	ilan: b(46), // 13 Ekim 1943: Italya Almanya'ya savas ilan eder (zincir kopar)
	ne: b(47), // "ITALY?!"
	dday: b(48.5), // 6 Haziran 1944: Normandiya cikarmasi
	son1945: b(51), // Mayis 1945: Almanya teslim olur
	beyazBayrak: b(51.75),
	atom: b(53), // 6 Agustos 1945: Hiroshima. "Gumm": Avrupa'daki toplar irkilip doguya bakar, muzik kisilir
	japonya: b(54.25), // beyaz perdenin arkasinda Japonya'ya kesme: Hiroshima'nin mantar bulutu
	nagasaki: b(55.25), // 9 Agustos 1945
	harabe: b(56), // Hiroshima'nin harabeleri (fotograf); Agustos 1945: Japonya teslim olur
	kapanis: b(58), // Avrupa'ya donus, kapanis ozeti (muzik geri gelir)
	bitis: b(62), // 39.31 sn
};

export const SURE = T.bitis;
