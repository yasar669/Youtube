# SpeechTests: the speech tools end to end on the torch backend of Araclar/Ortak/LocalModels.py, the one that runs on
# macOS, Windows and Linux (in CI on all three through the speech job of .github/workflows/Platforms.yml):
#   Seslendir.py     speaks two sentences with Kokoro-82M into a folder whose name has Turkish letters and a space
#   KelimeZamanla.py finds every word of them again with Whisper (faster-whisper tiny.en) and times it
# The first run downloads about 450 MB of model weights into the Hugging Face cache.
# Needs ffmpeg on PATH and: pip install torch kokoro faster-whisper num2words; python -m spacy download en_core_web_sm
# Usage: python Tests/SpeechTests.py   (Windows: set PYTHONUTF8=1, see README)
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
import wave
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
TOOLS = REPO / 'Araclar'
SENTENCES = ['The colours changed. The lines stayed.', 'Alsace changed hands four times in 1871.']


class SpeechTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.root = Path(tempfile.mkdtemp())
        cls.dir = cls.root / 'Anlatım Sesi'

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.root, ignore_errors=True)

    def tool(self, name, *args):
        env = {**os.environ, 'SPEECH_BACKEND': 'torch'}
        r = subprocess.run([sys.executable, '-I', str(TOOLS / name), *map(str, args)], capture_output=True, encoding='utf-8', errors='replace', env=env)
        self.assertEqual(r.returncode, 0, f'{name} failed:\n{r.stdout[-2000:]}\n{r.stderr[-4000:]}')
        return r.stdout

    def test_speak_then_time_words(self):
        script = self.root / 'Senaryo.json'
        script.write_text(json.dumps({'motor': 'kokoro', 'ses': 'bm_george', 'dil': 'b', 'hiz': 0.95,
                                      'sahneler': [{'id': 'S01', 'cumleler': SENTENCES}]}), encoding='utf-8')
        self.tool('Seslendir.py', script, self.dir)
        with wave.open(str(self.dir / 'Anlatim.wav'), 'rb') as w:
            seconds = w.getnframes() / w.getframerate()
        timing = json.loads((self.dir / 'Zamanlama.json').read_text(encoding='utf-8'))
        self.assertGreater(seconds, 3)
        self.assertLess(seconds, 15)
        self.assertAlmostEqual(timing['toplam'], seconds, delta=0.05)
        sentences = timing['sahneler'][0]['cumleler']
        self.assertEqual([c['metin'] for c in sentences], SENTENCES)

        given, words = self.root / 'Cumleler.json', self.root / 'Kelimeler.json'
        given.write_text(json.dumps({'cumleler': sentences}), encoding='utf-8')
        self.tool('KelimeZamanla.py', self.dir / 'Anlatim.wav', given, words, '--whisper', 'tiny.en')
        found = json.loads(words.read_text(encoding='utf-8'))['kelimeler']
        expected = sum(len(s.split()) for s in SENTENCES)
        self.assertEqual(len(found), expected)
        matched = [w['k'] for w in found if w['eslesti']]
        self.assertGreaterEqual(len(matched), expected - 1, f'Whisper recognised only {matched}')
        starts = [w['bas'] for w in found]
        self.assertEqual(starts, sorted(starts), 'word times go backwards')
        self.assertLessEqual(found[-1]['son'], seconds + 0.05)


if __name__ == '__main__':
    unittest.main(verbosity=2)
