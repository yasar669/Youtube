# CountryballVoices: voices the spoken lines of a countryball script (shared tool, Rule 9).
# Reads every say / shout / whisper line from a script file (the video's Script.ts works as it is), voices them with
# Seslendir.py (channel voice, one file per line), gives each actor its own pitch, and writes Lines.json for the motion
# engine (Remotion/Kaynak/Ortak/Countryball/Motion.ts): file, duration and a 30 fps loudness envelope per line. The
# envelope drives the speaking bounce; the duration drives the bubble timing, so the script never holds hand-typed times.
# The voice is temporary for long videos until the owner's own AI voice is ready (Rule 20).
# Usage:
#   ~/.local/share/uv/tools/mlx-audio/bin/python Araclar/CountryballVoices.py <Script.ts> <PublicFolder> <WorkFolder>
#       [--pitch fr=1.5,de=-2.5] [--spelling Nein=Nine,Ja=Yah]
#   PublicFolder: Remotion/Public/Videolar/<Video> (Lines/ and Lines.json are written there)
#   WorkFolder:   Videolar/<Format>/<Video>/Ses/Lines (Seslendir.py output and cache)
import argparse
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_ROOT = ROOT / 'Remotion' / 'Public'
SR = 48000
FPS = 30
LINE = re.compile(r'^\s*(?:[A-Za-z]\w*:\s+)?\S+\s+(\w+)\s+(say|shout|whisper)\s+"([^"]*)"', re.M)


def pairs(text):
    out = {}
    for item in filter(None, (text or '').split(',')):
        key, value = item.split('=', 1)
        out[key.strip()] = value.strip()
    return out


def spoken(text):
    # all-caps words are read as words, not spelled out letter by letter
    return re.sub(r'\b[A-Z]{2,}\b', lambda m: m.group(0).capitalize(), text)


def read_wav(path):
    with wave.open(str(path)) as w:
        assert w.getframerate() == SR and w.getnchannels() == 1, f'{path}: expected 48 kHz mono'
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32767


def write_wav(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(data, -1, 1) * 32767).astype(np.int16).tobytes())


def envelope(data):
    hop = SR // FPS
    frames = max(1, int(np.ceil(len(data) / hop)))
    rms = np.array([np.sqrt(np.mean(data[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(frames)])
    peak = rms.max() or 1
    env = np.sqrt(rms / peak)
    env[env < 0.18] = 0
    return [round(float(v), 3) for v in env]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('script')
    ap.add_argument('public')
    ap.add_argument('work')
    ap.add_argument('--pitch', default='', help='semitones per actor: fr=1.5,de=-2.5')
    ap.add_argument('--spelling', default='', help='how a word is read: Nein=Nine')
    g = ap.parse_args()

    source = Path(g.script).read_text(encoding='utf-8')
    lines = []
    for actor, kind, text in LINE.findall(source):
        if (actor, text) not in [(a, t) for a, _, t in lines]:
            lines.append((actor, kind, text))
    if not lines:
        sys.exit('no say / shout / whisper lines found')
    pitch = {k: float(v) for k, v in pairs(g.pitch).items()}
    work = Path(g.work)
    work.mkdir(parents=True, exist_ok=True)
    plan = {
        'motor': 'kanalSesi',
        'cumleArasi': 0.3,
        'sahneSonu': 0.4,
        'yazilis': pairs(g.spelling),
        'sahneler': [{'id': f'L{i + 1:02d}', 'cumleler': [spoken(text)]} for i, (_, _, text) in enumerate(lines)],
    }
    (work / 'Plan.json').write_text(json.dumps(plan, ensure_ascii=False, indent=1), encoding='utf-8')
    subprocess.run([sys.executable, str(ROOT / 'Araclar' / 'Seslendir.py'), str(work / 'Plan.json'), str(work)], check=True)

    audio = read_wav(work / 'Anlatim.wav')
    timing = json.loads((work / 'Zamanlama.json').read_text(encoding='utf-8'))['sahneler']
    public = Path(g.public).resolve()
    manifest = {}
    for i, ((actor, kind, text), scene) in enumerate(zip(lines, timing)):
        c = scene['cumleler'][0]
        part = audio[int(c['bas'] * SR):int(c['son'] * SR)]
        raw = work / 'Raw' / f'Line{i + 1:02d}.wav'
        write_wav(raw, part)
        target = public / 'Lines' / f'Line{i + 1:02d}.wav'
        target.parent.mkdir(parents=True, exist_ok=True)
        k = 2 ** (pitch.get(actor, 0) / 12)
        tempo = (1.06 if kind == 'shout' else 1.0) / k
        gain = {'shout': 2.0, 'whisper': -3.0}.get(kind, 0.0)
        # pitch by resampling, length restored with atempo; a short fade keeps the cut clean
        chain = f'asetrate={SR * k:.0f},aresample={SR},atempo={tempo:.4f},volume={gain}dB,afade=t=in:d=0.01,areverse,afade=t=in:d=0.03,areverse'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', chain, '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_s16le', str(target)], check=True)
        data = read_wav(target)
        manifest[f'{actor}|{text}'] = {
            'file': target.relative_to(PUBLIC_ROOT).as_posix(),
            'duration': round(len(data) / SR, 3),
            'fps': FPS,
            'envelope': envelope(data),
        }
        print(f'  {actor:4} {kind:7} {len(data) / SR:5.2f} s  {text}')
    (public / 'Lines.json').write_text(json.dumps({'lines': manifest}, ensure_ascii=False), encoding='utf-8')
    print(f'Lines.json: {len(manifest)} lines')


if __name__ == '__main__':
    main()
