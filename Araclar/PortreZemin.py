# PortreZemin (ortak arac, Kural 9): bir portrenin arka planini degistirir.
# Girdi fotografi ile Araclar/KonuAyir.py'nin seffaf PNG'si (alfa maske) alinir. Eski arka planin rengi kenarda hale
# birakmasin diye kenar renkleri temizlenir, maske istenirse alt piksel duzeyinde daraltilir, goruntu
# kirpilip buyutulur ve yumusak gradyanli bir studyo zeminine yerlestirilir. Zeminin yapay duz gorunmemesi
# icin tum kareye ayni seviyede ince gren eklenir.
#
# Kullanim (depo kokunden):
#   python -I Araclar/PortreZemin.py <girdi> <saydam.png> <cikti_oneki>
#       [--kirp x y g h] [--boyut G Y] [--zemin "#c6c3be"] [--kenarZemin "#9d9a96"] [--merkez 0.5 0.32]
#       [--daralt 0.6] [--gecis 0.8] [--rehber 4] [--eps 1e-3] [--temizle 0] [--keskin 0.35] [--gren 0.008] [--jpeg]
# <saydam.png>: python -I Araclar/KonuAyir.py <girdi> <saydam.png> (uzun kenar verilmeden; girdiyle ayni boyutta olmali).
# --kirp: girdi pikseli (sol, ust, genislik, yukseklik). --merkez: gradyanin isik merkezi (0-1 oran).
# --rehber: rehberli filtre yaricapi (0 kapatir); --disBant: maskenin disari tasabilecegi en fazla piksel. --gecis <1 kenari sertlestirir. --temizle: JPEG blok temizligi (3 hafif).
# --hazir: <saydam.png> zaten temizlenmis RGBA kesimdir (ornegin birlestirilmis portre); <girdi> icin - verilir.
# --arkaplan: duz zemin yerine ortam fotografi; --arkaKaydir -0.5..0.5 yatay konum, --arkaBulanik ek bulaniklik (px),
#   --arkaCarp R G B ortamin isik rengini kanal carpaniyla ayarlar (1.03 1.0 0.94 hafif isitir),
#   --renkUyum 0-1 kisiyi ortamin beyaz dengesine ceker (0.2 hafif), --isikSar 0-1 kenara ortam isigi sizdirir (0.5 hafif).
# Cikti: <cikti_oneki>.png (zeminli), <cikti_oneki>Saydam.png (temiz kenarli seffaf), --jpeg ile ayrica .jpg
import argparse

import cv2
import numpy as np
from PIL import Image, ImageOps


def renk(hex_):
    hex_ = hex_.lstrip("#")
    return np.array([int(hex_[i : i + 2], 16) for i in (0, 2, 4)], np.float32) / 255


def rehberliFiltre(I, p, r, eps):
    # Renkli rehberli filtre (He ve ark. 2010): maskeyi fotografin kendi renk kenarlarina oturtur;
    # dusuk cozunurluklu maskenin merdivenli kenarini sac ve omuz cizgisine gore yumusatir.
    kutu = lambda x: cv2.boxFilter(x, -1, (2 * r + 1, 2 * r + 1))
    mI = kutu(I)
    mp = kutu(p)
    cov_Ip = kutu(I * p[..., None]) - mI * mp[..., None]
    S = np.empty(I.shape[:2] + (3, 3), np.float32)
    for i in range(3):
        for j in range(i, 3):
            S[..., i, j] = S[..., j, i] = kutu(I[..., i] * I[..., j]) - mI[..., i] * mI[..., j]
    S += eps * np.eye(3, dtype=np.float32)
    katsayi = np.linalg.solve(S, cov_Ip[..., None])[..., 0]
    sabit = mp - (katsayi * mI).sum(-1)
    return (kutu(katsayi) * I).sum(-1) + kutu(sabit)


def yay(deger, agirlik, sigmalar):
    # Agirlikli bulaniklastirma ile renkleri bilinen bolgeden bilinmeyen bolgeye tasir; yetersiz kalan
    # yerleri giderek buyuyen olcekle doldurur.
    sonuc = np.zeros_like(deger)
    dolu = np.zeros(agirlik.shape, np.float32)
    for s in sigmalar:
        w = cv2.GaussianBlur(agirlik, (0, 0), s)
        v = cv2.GaussianBlur(deger * agirlik[..., None], (0, 0), s)
        yeni = (w > 1e-3) & (dolu < 0.5)
        sonuc[yeni] = v[yeni] / w[yeni][:, None]
        dolu[yeni] = 1
    return sonuc


ap = argparse.ArgumentParser(description="Portrenin arka planini studyo zeminiyle degistirir.")
ap.add_argument("girdi")
ap.add_argument("saydam")
ap.add_argument("cikti")
ap.add_argument("--kirp", type=int, nargs=4)
ap.add_argument("--boyut", type=int, nargs=2)
ap.add_argument("--zemin", default="#c6c3be")
ap.add_argument("--kenarZemin", default="#9d9a96")
ap.add_argument("--merkez", type=float, nargs=2, default=[0.5, 0.32])
ap.add_argument("--daralt", type=float, default=0.6)
ap.add_argument("--gecis", type=float, default=0.8)
ap.add_argument("--rehber", type=int, default=4)
ap.add_argument("--eps", type=float, default=1e-3)
ap.add_argument("--disBant", type=float, default=1.5)
ap.add_argument("--temizle", type=float, default=0)
ap.add_argument("--keskin", type=float, default=0.35)
ap.add_argument("--gren", type=float, default=0.008)
ap.add_argument("--tohum", type=int, default=7)
ap.add_argument("--jpeg", action="store_true")
ap.add_argument("--hazir", action="store_true")
ap.add_argument("--arkaplan")
ap.add_argument("--arkaKaydir", type=float, default=0.0)
ap.add_argument("--arkaBulanik", type=float, default=0.0)
ap.add_argument("--arkaCarp", type=float, nargs=3, default=[1.0, 1.0, 1.0])
ap.add_argument("--renkUyum", type=float, default=0.0)
ap.add_argument("--isikSar", type=float, default=0.0)
a = ap.parse_args()

if a.hazir:
    # Baska bir adimda temizlenmis RGBA kesim: maske ve kenar islemleri atlanir, yalnizca kirpma/zemin/gren uygulanir
    rgba = np.asarray(Image.open(a.saydam).convert("RGBA"), np.float32) / 255
    F, A = rgba[..., :3], rgba[..., 3]
else:
    I = np.asarray(ImageOps.exif_transpose(Image.open(a.girdi)).convert("RGB"), np.float32) / 255
    alfa = np.asarray(Image.open(a.saydam).convert("RGBA"), np.float32)[..., 3] / 255
    assert I.shape[:2] == alfa.shape, "girdi ile saydam ayni boyutta olmali"

    # Maske: once merdiven kirilir, sonra rehberli filtreyle fotografin kenarlarina oturtulur; filtre yalnizca
    # kenar bandinda etkilidir (ic tam opak, uzak dis tam seffaf kalir). --daralt maskeyi alt piksel duzeyinde iceri alir.
    ikili = (alfa > 0.5).astype(np.uint8)
    mesafe = cv2.distanceTransform(ikili, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - ikili, cv2.DIST_L2, 5)
    yumusak = cv2.GaussianBlur(alfa, (0, 0), 1.0)
    if a.rehber > 0:
        yumusak = rehberliFiltre(I, yumusak, a.rehber, a.eps)
    A = np.clip((yumusak - 0.5) * (1 / a.gecis) + 0.5 - a.daralt * 0.25, 0, 1).astype(np.float32)
    A[mesafe > a.rehber + 3] = 1
    A[mesafe < -a.disBant] = 0  # filtre maskeyi disari tasirip eski arka plani hale olarak getirmesin
    if a.temizle > 0:
        # JPEG blok izlerini buyutmeden once hafifce temizler (yuz dokusu korunacak kadar dusuk tutulur)
        I = cv2.fastNlMeansDenoisingColored((I * 255 + 0.5).astype(np.uint8), None, a.temizle, a.temizle, 5, 15)
        I = I.astype(np.float32) / 255

    # Kenar renk temizligi: eski arka plan rengi (B) disaridan, temiz on plan rengi iceriden tahmin edilir
    B = yay(I, (alfa < 0.02).astype(np.float32), [4, 10, 25, 60])
    ic = (mesafe > 2.5).astype(np.float32)
    Fic = yay(I, ic, [1.5, 3, 6, 12])
    Fcoz = np.clip((I - (1 - alfa[..., None]) * B) / np.maximum(alfa, 0.05)[..., None], 0, 1)
    t = np.clip((alfa - 0.45) / 0.5, 0, 1)[..., None]
    Fkenar = t * Fcoz + (1 - t) * Fic
    bant = np.clip((2.5 - mesafe) / 2.0, 0, 1)[..., None]  # kenara 2.5 px yakin bolgede temizlenmis renk
    F = bant * (0.5 * Fkenar + 0.5 * Fic) + (1 - bant) * I

if a.kirp:
    x, y, g, h = a.kirp
    F, A = F[y : y + h, x : x + g], A[y : y + h, x : x + g]
if a.boyut:
    G, Y = a.boyut
    F = np.clip(cv2.resize(F, (G, Y), interpolation=cv2.INTER_LANCZOS4), 0, 1)
    A = np.clip(cv2.resize(A, (G, Y), interpolation=cv2.INTER_LANCZOS4), 0, 1)
if a.keskin > 0:
    F = np.clip(F + a.keskin * (F - cv2.GaussianBlur(F, (0, 0), 1.1)), 0, 1)

Y, G = A.shape
Fsaydam = F  # seffaf cikti ortam uyumundan once kaydedilir; baska zeminde de dogru renkte kalsin
if a.arkaplan:
    # Ortam fotografi: orani korunarak kareyi kaplayacak sekilde olceklenir, ortalanir (--arkaKaydir yatay oran)
    arka = np.asarray(ImageOps.exif_transpose(Image.open(a.arkaplan)).convert("RGB"), np.float32) / 255
    ah, aw = arka.shape[:2]
    o = max(G / aw, Y / ah)
    arka = cv2.resize(arka, (max(G, round(aw * o)), max(Y, round(ah * o))), interpolation=cv2.INTER_LANCZOS4)
    x0 = int((arka.shape[1] - G) * (0.5 + a.arkaKaydir))
    y0 = (arka.shape[0] - Y) // 2
    Z = np.clip(arka[y0 : y0 + Y, x0 : x0 + G], 0, 1)
    if a.arkaBulanik > 0:
        Z = cv2.GaussianBlur(Z, (0, 0), a.arkaBulanik)
    # Ortamin isik rengini kisiye yaklastirir (kisiye dokunmadan): kanal carpanlari R G B
    Z = np.clip(Z * np.float32(a.arkaCarp), 0, 1)
    if a.renkUyum > 0:
        # Kisi ortamin beyaz dengesine hafifce cekilir (yalnizca kanal orani; yuz hatlarina dokunmaz)
        denge = Z.mean((0, 1)) / Z.mean()
        F = np.clip(F * denge ** a.renkUyum, 0, 1)
else:
    yy, xx = np.mgrid[0:Y, 0:G].astype(np.float32)
    cx, cy = a.merkez[0] * G, a.merkez[1] * Y
    r = np.sqrt((xx - cx) ** 2 + ((yy - cy) * 0.85) ** 2) / np.hypot(G, Y) * 1.6
    k = np.clip(r, 0, 1)[..., None] ** 1.6
    Z = (1 - k) * renk(a.zemin) + k * renk(a.kenarZemin)

kare = F * A[..., None] + Z * (1 - A[..., None])
if a.isikSar > 0:
    # Isik sarma: ortamin bulanik isigi kisinin kenarinin ic tarafina hafifce sizar (yapistirma izlenimini kirar)
    yaricap = 0.012 * G
    m = (A * (1 - cv2.GaussianBlur(A, (0, 0), yaricap * 0.6)))[..., None] * a.isikSar
    kare = kare * (1 - m) + cv2.GaussianBlur(Z, (0, 0), yaricap) * m
if a.gren > 0:
    rng = np.random.default_rng(a.tohum)
    gurultu = cv2.GaussianBlur(rng.normal(0, 1, (Y, G)).astype(np.float32), (0, 0), 0.6)
    kare = kare + (gurultu / gurultu.std() * a.gren)[..., None]
kare = np.clip(kare, 0, 1)

Image.fromarray((kare * 255 + 0.5).astype(np.uint8)).save(a.cikti + ".png")
if a.jpeg:
    Image.fromarray((kare * 255 + 0.5).astype(np.uint8)).save(a.cikti + ".jpg", quality=95, subsampling=0)
rgba = np.dstack([Fsaydam, A])
Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA").save(a.cikti + "Saydam.png")
print(f"Yazildi: {a.cikti}.png, {a.cikti}Saydam.png ({G}x{Y})")
