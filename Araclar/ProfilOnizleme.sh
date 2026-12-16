#!/bin/zsh
# ProfilOnizleme: profil resimlerini YouTube'un gosterdigi boyutlarda (240, 98 ve 40 px) daire kirpimiyla,
# koyu tema zemininde (#0F0F0F) alt alta gosterir. Her girdi bir sutundur. Tek kare PNG uretir.
# Kullanim: Araclar/ProfilOnizleme.sh <cikti.png> <profil1.png> [profil2.png ...]
set -e
(( $# >= 2 )) || { print -u2 "Kullanim: ProfilOnizleme.sh <cikti.png> <profil1.png> [profil2.png ...]"; exit 2 }
cikti=$1; shift

boyutlar=(240 98 40)
sutun=400; kenar=60; ara=50
yukseklik=$(( kenar + 240 + ara + 98 + ara + 40 + kenar ))
daire="geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*clip(W/2-hypot(X-W/2+0.5,Y-H/2+0.5)+0.5,0,1)'"

girdiler=(); filtre=""; sutunlar=""
i=0
for f in "$@"; do
  girdiler+=(-i "$f")
  filtre+="[${i}:v]format=rgba,split=3[k${i}_1][k${i}_2][k${i}_3];"
  filtre+="color=c=0x0F0F0F:s=${sutun}x${yukseklik},format=rgba[z${i}_0];"
  y=$kenar; j=1
  for b in $boyutlar; do
    filtre+="[k${i}_${j}]scale=${b}:${b}:flags=lanczos,${daire}[d${i}_${j}];"
    filtre+="[z${i}_$(( j - 1 ))][d${i}_${j}]overlay=$(( (sutun - b) / 2 )):${y}:format=auto[z${i}_${j}];"
    y=$(( y + b + ara )); j=$(( j + 1 ))
  done
  sutunlar+="[z${i}_3]"
  i=$(( i + 1 ))
done

if (( i > 1 )); then filtre+="${sutunlar}hstack=inputs=${i},format=rgb24[son]"; else filtre+="[z0_3]format=rgb24[son]"; fi
ffmpeg -v error -y $girdiler -filter_complex "$filtre" -map "[son]" -frames:v 1 "$cikti"
print "Yazildi: $cikti"
