#!/bin/zsh
# NutukSesi: Ataturk'un Onuncu Yil Nutku kesitlerini (Ham/NutukA.wav, Ham/NutukB.wav; Commons kaydindan kesilmis, basta
# 0.30 sn pay) videodaki son haline getirir. Ortak arac Araclar/ArsivSesi.py kullanilir (Kural 9).
# Yedinci surum (2026-11-16, videoda). Gecmis: 2. cizirtili (atempo + aexciter gurultulu seste), 3. boguk (tam DFN),
# 4. ve 5. hisirtili (konusmada ham kayit / ust bant modeli), 6. hem hisirtili hem boguk: SE temizliginden sonra +9 dB
# netlik EQ'su kalan hisirtiyi buyuttu, yanki harmonik olmayan enerji ekledi, 5.6 kHz kesimi havayi aldi. Olcu: 1.5-5 kHz
# harmonik/gurultu orani (HNR) SE cikisinda 10.8 dB, 6. surumde 5.7 dB (ornek Shorts 9.7).
# Zincir (Araclar/ArsivSesi.py --temizleyici se --parlaklik 1.5 --salon 0):
#   ugultu notch, adeclick -> ClearerVoice MossFormer2_SE_48K her yerde tam -> Praat PSOLA ile perde -1 yarim ton ->
#   hafif EQ (200 Hz +1.5, 1.4 kHz -1.5 dB) -> harmonik uyarici (2 kHz ustu, amount 1.5) -> hafif sikistirma (2:1) ->
#   yanki yok -> -13 LUFS (az sinirlama; karisimda +2 dB, Karistir.sh 0.995).
# Olcum: HNR 7.8 dB (6. surum 5.7), unlulerde 6-12 kHz -35 dB (ornek -35.5), 2-4 kHz -18.6 dB, kelime kaymasi 3 ms.
# Sekizinci surum (videoda): kanal sahibinin istegiyle koyu salon yankisi eklendi (--salon 0.16 --salonRT 1.2 --salonKoyu
# 2500: kuyruk 2.5 kHz ustunde hizla duser). Koyu yanki kalan hafif hisirtiyi orter, cogaltmaz: HNR 7.8 -> 7.4 dB.
# Onceki surumler: Islenmis/Onceki/ (1), OncekiAtempo/ (2), OncekiDFN/ (3), OncekiNet/ (4), OncekiOnarim/ (5), OncekiKesik/ (6),
# OncekiYankisiz/ (7).
# Kullanim: Ses klasorunde ./NutukSesi.sh  (cikti: Islenmis/NutukA.wav, Islenmis/NutukB.wav); ardindan ./Karistir.sh
set -e
cd "${0:A:h}"
PY=~/.local/share/uv/tools/mlx-audio/bin/python
ARAC=../../../../Araclar/ArsivSesi.py
for k in A B; do
  $PY -I $ARAC Ham/Nutuk$k.wav Islenmis/Nutuk$k.wav --ugultu 49.4 --yarimTon -1 --lufs -13 --temizleyici se --parlaklik 1.5 --salon 0.16 --salonRT 1.2 --salonKoyu 2500
done
