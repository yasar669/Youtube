# Karistir: final audio mix of the Turkey Shorts (56.0 s). Inputs are under Islenmis/:
#   MuzikZarfli.wav (MuzikZarfi.py), Efektler.wav (Araclar/SesEfektleri.py), NutukA.wav and NutukB.wav (NutukSesi.py).
# Speech files are mono and open to stereo at 0.995 gain (0.79 removes the +3 dB of mono -> stereo; +2 dB was added back
# because the speech files are made at -13 LUFS to keep the limiter mostly idle). NutukA starts at 22.92 s in the video,
# NutukB at 48.90 s (each file has 0.30 s of lead-in). The music ducks lightly under the speech with sidechaincompress
# (speech about 7-8 dB above the music; a full bed as in the reference Shorts). The last stage is a peak limiter at 4x
# sample rate (true peak <= -1 dBTP).
# Usage: python3 Videolar/Shorts/TurkiyeTarihi/Ses/Karistir.py [--output Karisim.wav]   (paths are relative to this folder)
import argparse
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
LENGTH = 56


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--output', default=str(HERE / 'Karisim.wav'))
    g = ap.parse_args()
    speech = (f'[2:a]pan=stereo|c0=0.995*c0|c1=0.995*c0,adelay=22920|22920,apad=whole_dur={LENGTH}[a];'
              f'[3:a]pan=stereo|c0=0.995*c0|c1=0.995*c0,adelay=48900|48900,apad=whole_dur={LENGTH}[b];'
              '[a][b]amix=inputs=2:duration=first:normalize=0,asplit=2[speech][side]')
    duck = '[0:a][side]sidechaincompress=threshold=0.12:ratio=1.6:attack=40:release=600:makeup=1[music]'
    final = (f'[music][1:a][speech]amix=inputs=3:duration=first:normalize=0,atrim=0:{LENGTH},aresample=192000,'
             'alimiter=limit=0.85:attack=4:release=80:level=false,aresample=48000')
    parts = HERE / 'Islenmis'
    inputs = [arg for name in ('MuzikZarfli', 'Efektler', 'NutukA', 'NutukB') for arg in ('-i', str(parts / f'{name}.wav'))]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', f'{speech};{duck};{final}', '-c:a', 'pcm_s24le', g.output], check=True)

    length = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', g.output],
                            capture_output=True, encoding='utf-8', check=True).stdout.strip()
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', g.output, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                         capture_output=True, encoding='utf-8', errors='replace').stderr
    summary = ' '.join(' '.join(line.split()) for line in re.findall(r'^\s+(?:I|LRA|Peak):.*$', err, re.M))
    print(f'{Path(g.output).name}: {length} s, {summary}')


if __name__ == '__main__':
    main()
