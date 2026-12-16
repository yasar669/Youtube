#!/bin/zsh
# Karistir: Turkiye Shorts'unun son ses karisimi (56.0 sn). Girdiler Islenmis/ altindadir:
#   MuzikZarfli.wav (MuzikZarfi.py), Efektler.wav (Araclar/SesEfektleri.py), NutukA.wav ve NutukB.wav (NutukSesi.sh).
# Konusma mono dosyalardir; stereoya 0.995 kazancla acilir (0.79 mono -> stereo +3 dB fazlaligini giderir; ses dosyalari
# sinirlayiciyi az calistirmak icin -13 LUFS uretildigi icin +2 dB eklendi). NutukA videoda
# 22.92'de, NutukB 48.90'da baslar (dosyalarin basinda 0.30 sn pay vardir). Muzik konusma sirasinda sidechaincompress ile
# hafifce kisilir (konusma muzigin yaklasik 7-8 dB ustunde; referans Shorts'taki gibi dolgun bir yatak). Son zincirde
# 4x ornekleme ile tepe sinirlayici (gercek tepe <= -1 dBTP).
# Kullanim: Ses klasorunde ./Karistir.sh  (cikti: Karisim.wav)
set -e
cd "${0:A:h}"
SURE=56
KON="[2:a]pan=stereo|c0=0.995*c0|c1=0.995*c0,adelay=22920|22920,apad=whole_dur=${SURE}[a];\
[3:a]pan=stereo|c0=0.995*c0|c1=0.995*c0,adelay=48900|48900,apad=whole_dur=${SURE}[b];\
[a][b]amix=inputs=2:duration=first:normalize=0,asplit=2[konusma][yan]"
SC="[0:a][yan]sidechaincompress=threshold=0.12:ratio=1.6:attack=40:release=600:makeup=1[muzik]"
SON="[muzik][1:a][konusma]amix=inputs=3:duration=first:normalize=0,atrim=0:${SURE},aresample=192000,\
alimiter=limit=0.85:attack=4:release=80:level=false,aresample=48000"
ffmpeg -v error -y -i Islenmis/MuzikZarfli.wav -i Islenmis/Efektler.wav -i Islenmis/NutukA.wav -i Islenmis/NutukB.wav \
  -filter_complex "${KON};${SC};${SON}" -c:a pcm_s24le Karisim.wav
print "Karisim.wav: $(ffprobe -v error -show_entries format=duration -of csv=p=0 Karisim.wav) sn, \
$(ffmpeg -hide_banner -nostats -i Karisim.wav -af ebur128=peak=true -f null - 2>&1 | grep -E '^\s+(I|LRA|Peak):' | tr -s ' ' | tr '\n' ' ')"
