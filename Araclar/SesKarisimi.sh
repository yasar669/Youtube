#!/bin/zsh
# SesKarisimi: uzun video ses zinciri (Kural 7, Kural 9). Anlatim one cikar; muzik verilirse dusuk seviyede alta
# yerlesir ve anlatim sirasinda sidechaincompress ile otomatik kisilir. Sonuc iki gecisli loudnorm ile YouTube
# hedefine (-14 LUFS, gercek tepe -1.5 dBTP) getirilir. Video akisina dokunmaz; yalnizca ses dosyasi uretir.
# Kullanim: Araclar/SesKarisimi.sh <anlatim.wav> <cikti.wav> [muzik_dosyasi] [muzik_seviyesi_dB=-22]
set -e
(( $# >= 2 )) || { print -u2 "Kullanim: SesKarisimi.sh <anlatim.wav> <cikti.wav> [muzik] [muzik_dB]"; exit 2 }
anlatim=$1; cikti=$2; muzik=${3:-}; muzikDb=${4:--22}
gecici=$(mktemp -d); trap 'rm -rf "$gecici"' EXIT

# 1) Anlatim temizligi: 48 kHz, dusuk frekans gurultusu kesilir, hafif sikistirma, yumusak de-esser
ffmpeg -v error -y -i "$anlatim" -af "aresample=48000,highpass=f=70,deesser=i=0.35,acompressor=threshold=-21dB:ratio=2.5:attack=8:release=140:makeup=2" \
  -ac 2 -c:a pcm_s24le "$gecici/anlatim.wav"
sure=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$gecici/anlatim.wav")

if [[ -n $muzik ]]; then
  # 2) Muzik: anlatim boyunca dongu, giris ve cikista yumusak gecis, anlatim konusurken otomatik kisilma
  ffmpeg -v error -y -i "$gecici/anlatim.wav" -stream_loop -1 -i "$muzik" -filter_complex \
    "[1:a]aresample=48000,atrim=0:${sure},volume=${muzikDb}dB,afade=t=in:d=3,afade=t=out:st=$(( sure - 6 )):d=6[m];
     [0:a]asplit=2[a][yan];
     [m][yan]sidechaincompress=threshold=0.015:ratio=7:attack=25:release=450:makeup=1[mk];
     [a][mk]amix=inputs=2:duration=first:normalize=0[o]" -map "[o]" -c:a pcm_s24le "$gecici/karisim.wav"
else
  cp "$gecici/anlatim.wav" "$gecici/karisim.wav"
fi

# 3) Iki gecisli loudnorm: once olc, sonra olculen degerlerle dogrusal duzelt
olcum=$(ffmpeg -hide_banner -i "$gecici/karisim.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
deger() { print -r -- "$olcum" | sed -n "s/.*\"$1\" : \"\\([^\"]*\\)\".*/\\1/p" }
ffmpeg -v error -y -i "$gecici/karisim.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(deger input_i):measured_TP=$(deger input_tp):measured_LRA=$(deger input_lra):measured_thresh=$(deger input_thresh):offset=$(deger target_offset):linear=true,aresample=48000" \
  -c:a pcm_s24le "$cikti"
son=$(ffmpeg -hide_banner -i "$cikti" -af loudnorm=print_format=json -f null - 2>&1 | sed -n 's/.*"input_i" : "\([^"]*\)".*/\1/p')
print "Yazildi: $cikti (sure ${sure%.*} sn, olculen ${son} LUFS)"
