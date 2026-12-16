#!/bin/zsh
# Araclari derler. Ortak altyapiyi (Ortak/*.swift, Kural 9) kullanan araclar ortak dosyalarla tek kaynakta
# birlestirilir: Swift'te ust duzey kod yalnizca tek dosyali derlemede (veya main.swift'te) calisir.
# Kullanim: Araclar/Derle.sh [arac ...]   (arac verilmezse hepsi derlenir)
set -e
cd "$(dirname "$0")"
gecici=$(mktemp -d)
trap 'rm -rf "$gecici"' EXIT

ortakKullanan=(PortreRotus PortreCizim)
tekDosya=(KonuAyir YuzIzle YuzTakip)
istenen=("$@")
[[ ${#istenen} -eq 0 ]] && istenen=($ortakKullanan $tekDosya KarikaturUret)

for arac in $istenen; do
  if (( ${ortakKullanan[(Ie)$arac]} )); then
    cat Ortak/*.swift "$arac.swift" > "$gecici/main.swift"
    swiftc -O -o "$arac" "$gecici/main.swift"
  elif [[ $arac == KarikaturUret ]]; then
    swiftc -O -parse-as-library -target arm64-apple-macosx15.4 -o "$arac" "$arac.swift"
  else
    swiftc -O -o "$arac" "$arac.swift"
  fi
  print "Derlendi: $arac"
done
