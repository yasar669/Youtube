# ScriptRepetition: repetition report for countryball scripts (shared tool, Rule 9). Keeps videos from turning into
# copies of each other: it reads the script language of Remotion/Kaynak/Ortak/Countryball/Script.ts and reports
#   inside the script:   the most used actions, action patterns (three in a row) that repeat, lines said twice
#   against the others:  shared action patterns (Jaccard similarity), the same opening, the same spoken lines
# Usage:
#   python3 -I Araclar/ScriptRepetition.py Remotion/Kaynak/Videolar/<Video>/Script.ts [--others Remotion/Kaynak/Videolar]
import argparse
import re
from collections import Counter
from pathlib import Path

EVENT = re.compile(r'^\s*(?:[A-Za-z]\w*:\s+)?(\S+)\s+(\S+)\s+(\S+)(.*)$')
TEXT = re.compile(r'"([^"]*)"')
TIME = re.compile(r'^([A-Za-z]\w*)?[>+]?-?[\d.:]*$')
COMMON = {'look', 'face', 'brow', 'size', 'place', 'show', 'hide'}  # bookkeeping actions, not story beats


def parse(path):
    events = []
    for raw in Path(path).read_text(encoding='utf-8').splitlines():
        line = raw.split(' #')[0].strip()
        if not line or line.startswith('#') or line.startswith(('cast ', 'stage ')):
            continue
        m = EVENT.match(line)
        if not m or not TIME.match(m.group(1)):
            continue
        _, target, action, rest = m.groups()
        style = re.search(r'style=(\w+)', rest)
        beat = 'camera ' + action if target == 'camera' else action + (f':{style.group(1)}' if style else '')
        if target in ('stage', 'sfx'):
            beat = f'{target} {action}'
        text = TEXT.search(rest)
        events.append({'beat': beat, 'text': text.group(1) if text else None})
    return events


def story(events):
    return [e['beat'] for e in events if e['beat'].split(':')[0] not in COMMON]


def grams(beats, n=3):
    return Counter(tuple(beats[i:i + n]) for i in range(len(beats) - n + 1))


def is_countryball(path):
    text = path.read_text(encoding='utf-8', errors='ignore')
    return re.search(r'^\s*cast \w+ \w+ x=', text, re.M) is not None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('script')
    ap.add_argument('--others', default=str(Path(__file__).resolve().parents[1] / 'Remotion' / 'Kaynak' / 'Videolar'))
    g = ap.parse_args()
    target = Path(g.script).resolve()
    events = parse(target)
    beats = story(events)
    print(f'{target.parent.name}: {len(events)} lines, {len(beats)} story beats')

    print('\nmost used actions')
    for beat, n in Counter(beats).most_common(6):
        print(f'  {n:3}  {beat}  ({100 * n / max(1, len(beats)):.0f}%)')
    repeats = [(k, n) for k, n in grams(beats).items() if n > 1]
    print('\npatterns repeated inside the script' + ('' if repeats else ': none'))
    for k, n in sorted(repeats, key=lambda x: -x[1])[:6]:
        print(f'  {n}x  ' + ' > '.join(k))
    said = Counter(e['text'] for e in events if e['text'])
    twice = [(t, n) for t, n in said.items() if n > 1]
    print('\nlines said more than once' + ('' if twice else ': none'))
    for t, n in twice:
        print(f'  {n}x  "{t}"')

    others = [p for p in Path(g.others).glob('*/Script.ts') if p.resolve() != target and is_countryball(p)]
    print(f'\nagainst {len(others)} other countryball script(s)')
    mine = set(grams(beats))
    for p in others:
        other_events = parse(p)
        theirs = set(grams(story(other_events)))
        jaccard = len(mine & theirs) / max(1, len(mine | theirs))
        same_open = story(events)[:5] == story(other_events)[:5]
        shared_lines = sorted({e['text'] for e in events if e['text']} & {e['text'] for e in other_events if e['text']})
        flag = '  HIGH' if jaccard > 0.35 or same_open else ''
        print(f'  {p.parent.name}: pattern similarity {jaccard:.2f}{", same opening" if same_open else ""}{flag}')
        for t in shared_lines:
            print(f'      same line: "{t}"')


if __name__ == '__main__':
    main()
