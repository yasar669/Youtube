# Animasyonlu Video Üretim Hattı

Seslendirmeli, harita ve veri grafikleriyle desteklenen 2 boyutlu animasyon videoları üretmek için açık kaynak bir araç zinciri. İki formatta çıktı verir: dikey kısa video (9:16, 1080x1920) ve yatay uzun video (16:9, 1920x1080). Harita, bayrak, zaman çizelgesi ve arşiv sesi araçları özellikle tarih anlatımı için uygundur.

## Mimari

| Katman | Görev |
| --- | --- |
| FFmpeg | Kesme, birleştirme, renk, ses montajı ve nihai kodlama (VideoToolbox donanım hızlandırması) |
| Remotion | 2 boyutlu tüm grafikler: kinetik tipografi, harita animasyonları, altyazı, kapak ve kimlik görselleri |
| Blender | Yalnızca 3 boyutlu ve fotogerçekçi işler |

Tekrar eden altyapı (altyazı, ses zinciri, harita, bayrak dolgusu, kodlama ayarları) tek bir ortak yerde ve parametreli olarak tutulur. Her video bu altyapıyı içe aktarır ve üzerine kendi tasarımını kurar.

## Klasör yapısı

```
Araclar/                   Python, Swift ve shell araçları: seslendirme, ses temizleme, harita verisi, kare denetimi
Remotion/Uretim.mjs        Üretim hattı: render, birleştirme, ölçüm, kontrol karesi ve kapak
Remotion/Kaynak/Ortak/     Ortak ve parametreli Remotion bileşenleri: harita, bayrak, altyazı, filigran
Remotion/Kaynak/Ortak/Countryball/  Countryball animasyonu: senaryo dili, hareket motoru, ifadeler, konuşma balonu, sahneler
Remotion/Kaynak/Kimlik/    Kimlik tasarımları: profil resmi ve çizgi karakter
Remotion/Kaynak/Videolar/  Bu hatla üretilmiş videoların sahneleri, planı ve metni
Videolar/Shorts|Uzun/      Videoya özel betikler: ekran yazıları, kart tanımları, ses karışımı
CLAUDE.md                  Üretim kuralları
```

## Gereksinimler

- macOS ve Apple Silicon (VideoToolbox kodlaması, Swift Vision araçları ve MLX ses modelleri için)
- Node.js ve npm
- FFmpeg (`h264_videotoolbox` desteğiyle)
- Xcode Command Line Tools (`swiftc`)
- Python 3 ile `numpy`, `shapely`, `Pillow` ve `pyshp`
- Ses araçları için `mlx-audio` (seslendirme ve MLX Whisper denetimi) ve `clearvoice` (arşiv sesi temizliği)
- Veri toplama için `yt-dlp`

Bazı görüntü ve metin araçları ayrıca `opencv-python`, `mflux` ve `num2words` ister.

## Kurulum

```sh
npm install --prefix Remotion
Araclar/Derle.sh
npm run yardim
```

`Derle.sh` Swift araçlarını derler; derlenmiş dosyalar repoda tutulmaz.

## Kullanım

```sh
npm run studio                                    # Remotion Studio
npm run uret -- <Video>                           # render, birleştirme ve ölçüm
npm run uret -- <Video> --remotionSes             # sesi Remotion'da kurulan sahneler (countryball)
npm run kare -- <Video> 27s 4:29                  # belirli anlardan kontrol karesi
npm run kapak -- <Video> <Kompozisyon> Kapak.png  # kapak görseli
python3 -I Araclar/KareAtlama.py <video.mp4>      # teslim öncesi kare atlama ve durgunluk taraması
```

`<Video>`, `Videolar/Shorts` veya `Videolar/Uzun` altındaki klasörün adıdır (örneğin `NormandiyaCikarmasi`).

## Repoda olmayanlar

Repo yalnızca kodu içerir. Video, ses, görsel, uydu mozaikleri, model ağırlıkları ve render çıktıları `.gitignore` izin listesiyle dışarıda tutulur; bu nedenle repodaki videolar doğrudan render edilemez. Ortak bileşenler ve araçlar kendi medyanızla kullanılabilir.

## Katkı

Katkıdan önce `CLAUDE.md` okunmalıdır. Temel kurallar: dosya ve klasör adları PascalCase yazılır, emoji kullanılmaz, kodlamada yazılımsal `libx264` veya `libx265` yerine VideoToolbox kullanılır ve Remotion kaynaklarında `prettier --write` çalıştırılmaz.

## Lisans

Kod [MIT](License) lisansıyla yayınlanır. Lisans yalnızca kodu kapsar: repodaki videoların yayınlandığı Yasar Nigiz kanalının adı, filigranı (`Remotion/Kaynak/Ortak/Video/Filigran.tsx`), çizgi karakteri (`Remotion/Kaynak/Kimlik/`) ve yayınlanmış videoları bu lisansla kullanıma açılmaz. Kendi projenizde bunları kendi kimliğinizle değiştirin.

Remotion kendi lisansına tabidir: bireyler ve en fazla 3 çalışanı olan şirketler ücretsiz kullanabilir, daha büyük şirketlerin [şirket lisansı](https://www.remotion.pro/license) alması gerekir.
