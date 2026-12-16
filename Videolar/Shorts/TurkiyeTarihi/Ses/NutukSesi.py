# NutukSesi: brings Ataturk's Tenth Anniversary Speech excerpts (Ham/NutukA.wav, Ham/NutukB.wav; cut from the Commons
# recording, 0.30 s lead-in) to their final form in the video, with the shared tool Araclar/ArsivSesi.py (Rule 9).
# Seventh version (2026-11-16). History: 2nd crackly (atempo + aexciter on noisy audio), 3rd muffled (full DFN),
# 4th and 5th hissy (raw recording in speech / upper-band model), 6th both hissy and muffled: after SE cleaning, +9 dB of
# clarity EQ raised the remaining hiss, reverb added non-harmonic energy, the 5.6 kHz cut took the air away. Measure:
# 1.5-5 kHz harmonic-to-noise ratio (HNR) 10.8 dB at the SE output, 5.7 dB in the 6th version (reference Shorts 9.7).
# Chain (Araclar/ArsivSesi.py --temizleyici se --parlaklik 1.5 --salon 0):
#   hum notch, adeclick -> ClearerVoice MossFormer2_SE_48K applied fully -> Praat PSOLA pitch -1 semitone ->
#   light EQ (200 Hz +1.5, 1.4 kHz -1.5 dB) -> harmonic exciter (above 2 kHz, amount 1.5) -> light compression (2:1) ->
#   no reverb -> -13 LUFS (little limiting; +2 dB in the mix, Karistir.py 0.995).
# Measured: HNR 7.8 dB (6th version 5.7), vowels 6-12 kHz -35 dB (reference -35.5), 2-4 kHz -18.6 dB, word drift 3 ms.
# Eighth version (in the video): a dark hall reverb at the owner's request (--salon 0.16 --salonRT 1.2 --salonKoyu 2500:
# the tail falls fast above 2.5 kHz). The dark reverb covers the remaining light hiss without adding to it: HNR 7.8 -> 7.4 dB.
# Earlier versions: Islenmis/Onceki/ (1), OncekiAtempo/ (2), OncekiDFN/ (3), OncekiNet/ (4), OncekiOnarim/ (5),
# OncekiKesik/ (6), OncekiYankisiz/ (7).
# Usage: run with the Python that has ArsivSesi's packages (numpy, praat-parselmouth):
#   python Videolar/Shorts/TurkiyeTarihi/Ses/NutukSesi.py   (output: Islenmis/NutukA.wav, Islenmis/NutukB.wav); then Karistir.py
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOL = HERE.parents[3] / 'Araclar' / 'ArsivSesi.py'

for k in 'AB':
    subprocess.run([sys.executable, '-I', str(TOOL), str(HERE / 'Ham' / f'Nutuk{k}.wav'), str(HERE / 'Islenmis' / f'Nutuk{k}.wav'),
                    '--ugultu', '49.4', '--yarimTon', '-1', '--lufs', '-13', '--temizleyici', 'se', '--parlaklik', '1.5',
                    '--salon', '0.16', '--salonRT', '1.2', '--salonKoyu', '2500'], check=True)
