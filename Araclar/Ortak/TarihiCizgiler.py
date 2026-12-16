# TarihiCizgiler: birden fazla videoda kullanilan, elle verilmis yaklasik tarihi cephe hatlari (ortak altyapi, Kural 9).
# Noktalar (boylam, enlem) derecedir; kaynaklari her hattin ustunde yazilir. Video klasorlerindeki KartTanimi.py dosyalari
# bu modulu ice aktarir (sys.path'e Araclar/Ortak eklenerek) ve Araclar/TarihiSinirlar.py'nin "poligon:" ifadesine cevirir.
# Cizgiler sehir koordinatlarindan kabaca cizilir; ekranda ve aciklamada "approximate" notuyla verilir (Kural 10).

# Dogu Cephesi, 5 Aralik 1941 (Sovyet karsi taarruzundan hemen once), kuzeyden guneye: Leningrad'in guneyi (kusatma) -
# Volhov - Tihvin cikintisi (Almanlarda, 9 Aralik'ta geri alindi) - Ilmen - Demyansk - Ostaskov'un batisi - Kalinin (Alman) -
# Klin - Yahroma (Moskova-Volga kanali) - Krasnaya Polyana (Kremlin'e ~30 km, en yakin nokta) - Kryukovo - Istra -
# Naro-Fominsk (Nara nehri) - Aleksin - Tula'nin batisi, guneyi ve dogusu (Tula Sovyet elinde) - Venev - Kasira yaklasimi -
# Mihaylov - Yefremov - Yelets - Tim - Volcansk - Balakleya - Artemovsk - Mius nehri - Taganrog'un dogusu (Azak Denizi).
# Kaynak: ABD Ordusu Askeri Tarih Merkezi (CMH), Ziemke ve Bauer, "Moscow to Stalingrad: Decision in the East" (1987),
# Bolum III-IV ve haritalari; ABD Askeri Akademisi (West Point) Tarih Bolumu atlasi "Eastern Front" haritalari (kamu mali).
# Kuzey ve merkez bolumu Videolar/Shorts/IkinciDunyaSavasi/Veri/KartTanimi.py CEPHE_EN_GENIS hattinin 1941 kismiyla aynidir.
CEPHE_ARALIK_1941 = [
	(31.0, 59.9), (31.15, 59.95), (31.6, 59.75), (32.3, 59.55), (33.0, 59.72), (33.6, 59.72), (33.8, 59.45), (33.2, 59.12),
	(32.4, 58.95), (32.0, 58.75), (31.55, 58.55), (31.7, 58.3), (31.6, 58.0), (32.4, 57.95), (33.0, 57.45), (33.6, 57.0),
	(34.4, 56.95), (35.3, 56.95), (35.95, 56.95), (36.4, 56.65), (36.8, 56.45), (37.25, 56.45), (37.55, 56.3),
	(37.42, 56.05), (37.35, 55.97), (37.1, 55.9), (36.95, 55.75), (36.85, 55.55), (36.85, 55.35), (36.6, 55.05),
	(36.9, 54.65), (37.2, 54.45), (37.5, 54.25), (37.9, 54.45), (38.2, 54.75), (38.45, 54.4), (38.6, 54.05), (39.05, 54.2),
	(38.8, 53.6), (38.3, 53.15), (38.6, 52.6), (37.6, 52.3), (37.1, 51.6), (36.9, 50.3), (36.85, 49.45), (38.0, 48.6),
	(38.6, 48.2), (38.85, 47.8), (38.9, 47.2),
]
