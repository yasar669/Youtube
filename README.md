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
Araclar/                   Python araçları: seslendirme, ses temizleme, harita verisi, portre ve yüz araçları, kare denetimi
Araclar/Ortak/Platform.py  Python araçlarının sistemler arası farkları: ProRes kodlayıcısı, ortam ve veri klasörleri
Araclar/Ortak/LocalModels.py  Seslendirme, Whisper, gürültü temizleme ve görüntü modelleri: Mac'te MLX, her sistemde PyTorch
Araclar/Ortak/VisionModels.py Yüz, yüz noktası ve konu maskesi modelleri: Mac'te Apple Vision, her sistemde açık modeller
Araclar/Ortak/Goruntu.py   Portre araçlarının ortak görüntü işleme altyapısı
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

### Seslendirme ve konuşma modelleri

Seslendirme (VoxCPM2, Kokoro, Qwen3-TTS), Whisper denetimi, gürültü temizleme ve FLUX.2 görüntü düzenleme aynı model ağırlıklarını iki yoldan çalıştırır (`Araclar/Ortak/LocalModels.py`):

| Yol | Nerede | Kurulum (Python 3.12) |
| --- | --- | --- |
| MLX | Apple Silicon Mac (varsayılan) | `uv tool install "mlx-audio==0.6.5" --python 3.12`; FLUX.2 için `mflux` |
| PyTorch | macOS, Windows, Linux (hangisi varsa: NVIDIA ekran kartı, Apple GPU ya da işlemci) | `pip install torch voxcpm kokoro qwen-tts faster-whisper num2words`, ardından `python -m spacy download en_core_web_sm`; FLUX.2 için `diffusers transformers accelerate` |

Yol `SPEECH_BACKEND=mlx` ya da `torch` ile zorlanabilir. Araçlar modelleri MLX adlarıyla anar (`--whisper mlx-community/whisper-large-v3-turbo-q4` gibi), PyTorch yolu bunları karşılıklarına çevirir. İki yolun rastgele sayı üreteçleri farklı olduğu için aynı tohum aynı sesi, ama birebir aynı okumayı vermez.

PyTorch yolunda DeepFilterNet gürültü temizliği, projenin hazır derlenmiş `deep-filter` programıyla yapılır ([v0.5.6 sürüm sayfası](https://github.com/Rikorose/DeepFilterNet/releases/tag/v0.5.6)). Program PATH'e konur ya da yeri `DEEP_FILTER` ile verilir; bulunamazsa araç, sisteme uygun dosyanın adresini söyleyerek durur. Arşiv sesinin önerilen kipi (`ArsivSesi.py --temizleyici se`, ClearerVoice) bu programı gerektirmez; ayrı bir PyTorch ortamında çalışır ve ortamın yeri `SES_ONARIM` ile değiştirilebilir.

### Portre ve yüz araçları

`KonuAyir`, `YuzIzle`, `YuzTakip`, `PortreRotus` ve `PortreCizim` yüz kutusu, yüz noktaları ve konu maskesini iki yoldan alır (`Araclar/Ortak/VisionModels.py`); görüntü işlemenin kendisi her sistemde aynı Python kodudur:

| Yol | Nerede | Kurulum |
| --- | --- | --- |
| Apple Vision | macOS (varsayılan) | `pip install numpy pillow opencv-python pyobjc-framework-Vision pyobjc-framework-Quartz` |
| Açık modeller | macOS, Windows, Linux | `pip install numpy pillow opencv-python mediapipe "rembg[cpu]"` (NVIDIA ekran kartıyla `rembg[gpu]`) |

Açık modeller OpenCV YuNet (yüz kutusu), MediaPipe (yüz noktaları, üst beden) ve BiRefNet'tir (konu maskesi); ilk kullanımda yaklaşık 240 MB indirilir. Yol `VISION_BACKEND=apple` ya da `open` ile, konu maskesi modeli `SUBJECT_MODEL` ile değiştirilebilir. Apple Vision yolu, bu araçların önceki Swift sürümleriyle aynı çıktıyı verir. Açık modeller yüzü ve noktaları aynı adlarla ve aynı sayıda verir, ama farklı modeller oldukları için konumlar birkaç piksel ayrılır.

Yalnızca macOS'ta çalışan araç: `KarikaturUret` (Apple Image Playground; `Araclar/Derle.sh` ile derlenir, Xcode Command Line Tools gerekir). Diğer sistemlerde karikatür `KarikaturYerel.py` (FLUX.2) ile yapılır.

## Kurulum

```sh
npm install --prefix Remotion
npm run yardim
```

Python paketleri kullanılacak araçlara göre kurulur (yukarıdaki tablolar). macOS'ta `KarikaturUret` gerekiyorsa `Araclar/Derle.sh` çalıştırılır; derlenmiş dosya repoda tutulmaz.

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
python3 Tests/ToolTests.py     # Python araçları, model adları, Türkçe harfli klasörler ve kaynak kod denetimi
python3 Tests/SpeechTests.py   # PyTorch yolunda Kokoro seslendirmesi ve Whisper kelime zamanlaması (ilk çalıştırmada ~450 MB model indirir)
python3 Tests/VisionTests.py   # portre ve yüz araçları, bu bilgisayardaki her görüntü yolunda (ilk çalıştırmada ~240 MB model indirir)
```

Bu denetimler GitHub'da her gönderimde macOS, Windows ve Linux'ta çalışır (`.github/workflows/Platforms.yml`). Denetim makinelerinde ekran kartı olmadığı için donanım kodlaması orada yalnızca kodlayıcı bulunursa denenir; bulunmazsa üretim hattının açık hata mesajıyla durduğu doğrulanır.

`<Video>`, `Videolar/Shorts` veya `Videolar/Uzun` altındaki klasörün adıdır (örneğin `NormandiyaCikarmasi`).

## Repoda olmayanlar

Repo yalnızca kodu içerir. Video, ses, görsel, uydu mozaikleri, model ağırlıkları ve render çıktıları `.gitignore` izin listesiyle dışarıda tutulur; bu nedenle repodaki videolar doğrudan render edilemez. Ortak bileşenler ve araçlar kendi medyanızla kullanılabilir.

## Katkı

Katkıdan önce `CLAUDE.md` okunmalıdır. Temel kurallar: dosya ve klasör adları PascalCase yazılır, emoji kullanılmaz, kodlamada yazılımsal `libx264` veya `libx265` yerine sistemin donanım kodlayıcısı kullanılır ve Remotion kaynaklarında `prettier --write` çalıştırılmaz.

## Lisans

Kod [MIT](License) lisansıyla yayınlanır. Lisans yalnızca kodu kapsar: repodaki videoların yayınlandığı Yasar Nigiz kanalının adı, filigranı (`Remotion/Kaynak/Ortak/Video/Filigran.tsx`), çizgi karakteri (`Remotion/Kaynak/Kimlik/`) ve yayınlanmış videoları bu lisansla kullanıma açılmaz. Kendi projenizde bunları kendi kimliğinizle değiştirin.

Remotion kendi lisansına tabidir: bireyler ve en fazla 3 çalışanı olan şirketler ücretsiz kullanabilir, daha büyük şirketlerin [şirket lisansı](https://www.remotion.pro/license) alması gerekir.
