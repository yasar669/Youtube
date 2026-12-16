# SesKarisimi: long-video audio chain (shared tool, Rule 7 and Rule 9). The narration leads; music, when given, sits low
# underneath and ducks automatically while the voice speaks (sidechaincompress). The result is brought to the YouTube
# target (-14 LUFS, true peak -1.5 dBTP) with two-pass loudnorm. Touches no video; writes an audio file only.
# Usage: python3 Araclar/SesKarisimi.py <narration.wav> <output.wav> [music] [music_dB=-22]
import argparse
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

TARGET = 'I=-14:TP=-1.5:LRA=11'


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, args)], check=True)


def report(path, chain):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', chain, '-f', 'null', '-'],
                         capture_output=True, encoding='utf-8', errors='replace', check=True).stderr
    return json.loads(err[err.rindex('{'):err.rindex('}') + 1])


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)],
                         capture_output=True, encoding='utf-8', check=True).stdout
    return float(out.strip())


def main():
    ap = argparse.ArgumentParser(description='Narration + ducked music -> -14 LUFS WAV')
    ap.add_argument('narration')
    ap.add_argument('output')
    ap.add_argument('music', nargs='?')
    ap.add_argument('music_db', nargs='?', type=float, default=-22)
    g = ap.parse_args()

    with tempfile.TemporaryDirectory() as d:
        d = Path(d)
        # 1) Narration clean-up: 48 kHz, low rumble cut, light compression, soft de-esser
        ffmpeg('-i', g.narration, '-af', 'aresample=48000,highpass=f=70,deesser=i=0.35,'
               'acompressor=threshold=-21dB:ratio=2.5:attack=8:release=140:makeup=2', '-ac', 2, '-c:a', 'pcm_s24le', d / 'narration.wav')
        length = duration(d / 'narration.wav')

        if g.music:
            # 2) Music: looped under the whole narration, soft fades at both ends, ducked while the voice speaks
            music_db = f'{g.music_db:g}'
            ffmpeg('-i', d / 'narration.wav', '-stream_loop', -1, '-i', g.music, '-filter_complex',
                   f'[1:a]aresample=48000,atrim=0:{length},volume={music_db}dB,afade=t=in:d=3,afade=t=out:st={length - 6:.6f}:d=6[m];'
                   '[0:a]asplit=2[a][side];'
                   '[m][side]sidechaincompress=threshold=0.015:ratio=7:attack=25:release=450:makeup=1[mk];'
                   '[a][mk]amix=inputs=2:duration=first:normalize=0[o]', '-map', '[o]', '-c:a', 'pcm_s24le', d / 'mix.wav')
        else:
            shutil.copy(d / 'narration.wav', d / 'mix.wav')

        # 3) Two-pass loudnorm: measure, then one linear correction with the measured values
        m = report(d / 'mix.wav', f'loudnorm={TARGET}:print_format=json')
        ffmpeg('-i', d / 'mix.wav', '-af', f"loudnorm={TARGET}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
               f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000",
               '-c:a', 'pcm_s24le', g.output)
    final = report(g.output, 'loudnorm=print_format=json')['input_i']
    print(f'Written: {g.output} ({int(length)} s, measured {final} LUFS)')


if __name__ == '__main__':
    main()
