# Animasyonlu Video Üretim Hattı

Seslendirmeli, harita ve veri grafikleriyle desteklenen 2 boyutlu animasyon videoları üretmek için açık kaynak bir araç zinciri. İki formatta çıktı verir: dikey kısa video (9:16, 1080x1920) ve yatay uzun video (16:9, 1920x1080). Harita, bayrak, zaman çizelgesi ve arşiv sesi araçları özellikle tarih anlatımı için uygundur.

## Mimari

| Katman | Görev |
| --- | --- |
| FFmpeg | Kesme, birleştirme, renk, ses montajı ve nihai kodlama (sistemin donanım kodlayıcısı: VideoToolbox, NVENC, Quick Sync, AMF veya VAAPI) |
| Remotion | 2 boyutlu tüm grafikler: kinetik tipografi, harita animasyonları, altyazı, kapak ve kimlik görselleri |
| Blender | Yalnızca 3 boyutlu ve fotogerçekçi işler |

Tekrar eden altyapı (altyazı, ses zinciri, harita, bayrak dolgusu, kodlama ayarları) tek bir ortak yerde ve parametreli olarak tutulur. Her video bu altyapıyı içe aktarır ve üzerine kendi tasarımını kurar.

## Klasör yapısı

```
Araclar/                   Python ve Swift araçları: seslendirme, ses temizleme, harita verisi, kare denetimi
Araclar/Ortak/Platform.py  Python araçlarının sistemler arası farkları: ProRes kodlayıcısı, ortam ve veri klasörleri
Remotion/Uretim.mjs        Üretim hattı: render, birleştirme, ölçüm, kontrol karesi ve kapak
Remotion/Platform.mjs      Üretim hattının sistemler arası farkları: donanım kodlayıcısı seçimi ve denemesi
Remotion/Kaynak/Ortak/     Ortak ve parametreli Remotion bileşenleri: harita, bayrak, altyazı, filigran
Remotion/Kaynak/Ortak/Countryball/  Countryball animasyonu: senaryo dili, hareket motoru, ifadeler, konuşma balonu, sahneler
Remotion/Kaynak/Kimlik/    Kimlik tasarımları: profil resmi ve çizgi karakter
Remotion/Kaynak/Videolar/  Bu hatla üretilmiş videoların sahneleri, planı ve metni
Videolar/Shorts|Uzun/      Videoya özel betikler: ekran yazıları, kart tanımları, ses karışımı
CLAUDE.md                  Üretim kuralları
```

## Gereksinimler

Üretim hattı macOS, Windows ve Linux'ta çalışır. Her sistemde gerekenler:

- Node.js ve npm
- FFmpeg ve FFprobe (PATH'te)
- Python 3 ile `numpy`, `shapely`, `Pillow` ve `pyshp`
- Veri toplama için `yt-dlp`

Video kodlaması her zaman donanımla yapılır; yazılımsal `libx264` kullanılmaz. Üretim hattı bilgisayarın kodlayıcısını kendisi bulur ve dener (`npm run kodlayici`):

| Sistem | Kodlayıcı | Gereken |
| --- | --- | --- |
| macOS | VideoToolbox | Ek bir şey gerekmez |
| Windows | NVENC, Quick Sync veya AMF | Ekran kartı sürücüsü ve donanım kodlamalı FFmpeg (örneğin gyan.dev "full" sürümü) |
| Linux | NVENC, Quick Sync veya VAAPI | Ekran kartı sürücüsü ve donanım kodlamalı FFmpeg (VAAPI için `/dev/dri/renderD128`; başka bir aygıt `VAAPI_DEVICE` ile verilir) |

macOS'ta Remotion videoyu doğrudan VideoToolbox ile kodlar. Windows ve Linux'ta Remotion önce ProRes 4444 ara dosyası üretir, FFmpeg onu sistemin donanım kodlayıcısıyla H.264'e çevirir ve ara dosyayı siler. Bu ara dosya için çıktı klasöründe geçici yer gerekir (1080p'de dakikası yaklaşık 2,5 GB). İki yol da renkleri BT.709 standardıyla kodlar ve etiketler. Donanım kodlayıcısı bulunamazsa render başlamadan, neyin denendiğini söyleyen bir hatayla durur. Belirli bir kodlayıcıyı zorlamak için `VIDEO_ENCODER` (örneğin `h264_qsv`) kullanılır.

Şimdilik yalnızca macOS ve Apple Silicon'da çalışan araçlar:

- Seslendirme ve Whisper denetimi (`mlx-audio`)
- Swift Vision görüntü araçları (`Derle.sh`, Xcode Command Line Tools ile)

Arşiv sesi temizliği (`clearvoice`) ayrı bir PyTorch ortamında çalışır; ortamın yeri `SES_ONARIM` ile değiştirilebilir. Bazı görüntü ve metin araçları ayrıca `opencv-python`, `mflux` ve `num2words` ister.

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
npm run kodlayici                                 # bu bilgisayarın donanım kodlayıcısını bul ve dene
npm run uret -- <Video>                           # render, birleştirme ve ölçüm
npm run uret -- <Video> --remotionSes             # sesi Remotion'da kurulan sahneler (countryball)
npm run kare -- <Video> 27s 4:29                  # belirli anlardan kontrol karesi
npm run kapak -- <Video> <Kompozisyon> Kapak.png  # kapak görseli
python3 -I Araclar/KareAtlama.py <video.mp4>      # teslim öncesi kare atlama ve durgunluk taraması
```

Windows'ta `python3` yerine `py` ya da `python` yazılır. Python araçları Türkçe harfli dosya adlarını bozmadan yazsın diye Windows'ta bir kez `setx PYTHONUTF8 1` çalıştırılır.

## Denetim

```sh
node Tests/PipelineTests.mjs   # render, ProRes ara dosyası, renkler, donanım kodlayıcısı ve ölçüm
python3 Tests/ToolTests.py     # Python araçları, Türkçe harfli klasörler ve kaynak kod denetimi
```

Bu iki denetim GitHub'da her gönderimde macOS, Windows ve Linux'ta çalışır (`.github/workflows/Platforms.yml`). Denetim makinelerinde ekran kartı olmadığı için donanım kodlaması orada yalnızca kodlayıcı bulunursa denenir; bulunmazsa üretim hattının açık hata mesajıyla durduğu doğrulanır.

`<Video>`, `Videolar/Shorts` veya `Videolar/Uzun` altındaki klasörün adıdır (örneğin `NormandiyaCikarmasi`).

## Repoda olmayanlar

Repo yalnızca kodu içerir. Video, ses, görsel, uydu mozaikleri, model ağırlıkları ve render çıktıları `.gitignore` izin listesiyle dışarıda tutulur; bu nedenle repodaki videolar doğrudan render edilemez. Ortak bileşenler ve araçlar kendi medyanızla kullanılabilir.

## Katkı

Katkıdan önce `CLAUDE.md` okunmalıdır. Temel kurallar: dosya ve klasör adları PascalCase yazılır, emoji kullanılmaz, kodlamada yazılımsal `libx264` veya `libx265` yerine sistemin donanım kodlayıcısı kullanılır ve Remotion kaynaklarında `prettier --write` çalıştırılmaz.

## Lisans

Kod [MIT](License) lisansıyla yayınlanır. Lisans yalnızca kodu kapsar: repodaki videoların yayınlandığı Yasar Nigiz kanalının adı, filigranı (`Remotion/Kaynak/Ortak/Video/Filigran.tsx`), çizgi karakteri (`Remotion/Kaynak/Kimlik/`) ve yayınlanmış videoları bu lisansla kullanıma açılmaz. Kendi projenizde bunları kendi kimliğinizle değiştirin.

Remotion kendi lisansına tabidir: bireyler ve en fazla 3 çalışanı olan şirketler ücretsiz kullanabilir, daha büyük şirketlerin [şirket lisansı](https://www.remotion.pro/license) alması gerekir.
