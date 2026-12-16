# CartoonSounds: synthesises the comic effects of the countryball toolkit (shared tool, Rule 9). Like SesEfektleri.py
# (whose filters it reuses) nothing comes from a sound library, so there is no licence question. Every effect is written
# as several seeded variants; the motion engine picks one per cue, so repeated hops never sound identical.
#   boing   spring wobble for hops and bounces
#   bonk    hollow knock for two balls colliding
#   pop     short bubble pop for appearing and disappearing
#   whoosh  swept air for fast moves and slides
#   thud    low fall on the ground
# Usage:
#   python3 -I Araclar/CartoonSounds.py --out Remotion/Public/Ortak/Ses/Countryball [--variants 4]
# Output: <Name><n>.wav, 48 kHz mono 16 bit, peak -1 dBFS (levels are set per cue in the script engine).
import argparse
import sys
import wave
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from SesEfektleri import SR, bant, kayan_sinus, zarf  # noqa: E402


def samples(seconds):
    return int(seconds * SR)


def boing(rng):
    n = samples(0.55)
    t = np.arange(n) / SR
    base = rng.uniform(190, 280)
    wobble = rng.uniform(11, 16)
    # the spring: pitch rises a little and wobbles, the wobble dies out
    f = base * (1 + 0.25 * (1 - np.exp(-t / 0.08))) * (1 + 0.42 * np.exp(-t / 0.2) * np.sin(2 * np.pi * wobble * t))
    phase = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(phase) + 0.35 * np.sin(2 * phase + 0.4) + 0.12 * np.sin(3 * phase)
    x = np.tanh(1.6 * x) * zarf(n, 0.004, rng.uniform(0.14, 0.2))
    return x


def bonk(rng):
    n = samples(0.3)
    body = kayan_sinus(n, rng.uniform(820, 980), rng.uniform(200, 250), 0.018) * zarf(n, 0.001, 0.06)
    wood = np.sin(2 * np.pi * rng.uniform(560, 680) * np.arange(n) / SR) * zarf(n, 0.0005, 0.035)
    click = bant(rng.standard_normal(n), 1500, 5000) * zarf(n, 0.0002, 0.006)
    return np.tanh(1.4 * (body + 0.6 * wood + 0.5 * click / (np.max(np.abs(click)) or 1)))


def pop(rng):
    n = samples(0.14)
    tone = kayan_sinus(n, rng.uniform(1100, 1500), rng.uniform(260, 340), 0.012) * zarf(n, 0.0008, 0.03)
    click = bant(rng.standard_normal(n), 2500, 9000) * zarf(n, 0.0001, 0.003)
    return tone + 0.4 * click / (np.max(np.abs(click)) or 1)


def whoosh(rng):
    n = samples(rng.uniform(0.38, 0.5))
    noise = rng.standard_normal(n)
    # a resonant band-pass swept up and down (state-variable filter, coefficients per sample)
    t = np.arange(n) / n
    centre = 400 + rng.uniform(1300, 1900) * np.sin(np.pi * t) ** 1.5
    q = 2.2
    low = band = 0.0
    out = np.zeros(n)
    for i in range(n):
        f = 2 * np.sin(np.pi * centre[i] / SR)
        high = noise[i] - low - band / q
        band += f * high
        low += f * band
        out[i] = band
    shape = np.sin(np.pi * t) ** 2.2
    return out * shape


def thud(rng):
    n = samples(0.42)
    body = kayan_sinus(n, rng.uniform(130, 160), rng.uniform(42, 52), 0.05) * zarf(n, 0.002, 0.11)
    dirt = bant(rng.standard_normal(n), 60, 600) * zarf(n, 0.001, 0.03)
    # saturation adds upper harmonics so phone speakers still carry the thud
    return np.tanh(2.2 * (body + 0.35 * dirt / (np.max(np.abs(dirt)) or 1)))


EFFECTS = {'Boing': boing, 'Bonk': bonk, 'Pop': pop, 'Whoosh': whoosh, 'Thud': thud}
COUNT = {'Boing': 4, 'Bonk': 3, 'Pop': 3, 'Whoosh': 3, 'Thud': 3}


def write(path, x):
    x = x / (np.max(np.abs(x)) or 1) * 10 ** (-1 / 20)
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--variants', type=int, default=0, help='variants per effect (default: the engine counts)')
    g = ap.parse_args()
    out = Path(g.out)
    out.mkdir(parents=True, exist_ok=True)
    for name, make in EFFECTS.items():
        for i in range(g.variants or COUNT[name]):
            rng = np.random.default_rng(sum(map(ord, name)) * 100 + i)
            write(out / f'{name}{i + 1}.wav', make(rng))
        print(f'{name}: {g.variants or COUNT[name]} variants')


if __name__ == '__main__':
    main()
