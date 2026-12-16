# VisionTests: the image tools end to end on every vision backend this machine has (Araclar/Ortak/VisionModels.py):
# open everywhere, apple too on a Mac with PyObjC's Vision (in CI on all three systems: the vision job of
# .github/workflows/Platforms.yml). On a public-domain NASA portrait (Neil Armstrong, 1969, from Wikimedia Commons):
#   KonuAyir     cut-out PNG and face box
#   YuzIzle      every Vision landmark region with Vision's point count, on the right side of the face
#   PortreRotus  retouched cut-out and eye centres;  PortreCizim  drawing from it
#   YuzTakip     faces through a short pan over the portrait (lossless FFV1 clip: no H.264 encoder needed)
# The portrait (about 300 KB) and the models (about 240 MB, Platform.data_dir('VisionModels')) download on first run.
# Needs ffmpeg on PATH and: pip install numpy pillow opencv-python mediapipe "rembg[cpu]" (macOS: also
# pyobjc-framework-Vision pyobjc-framework-Quartz). Usage: python Tests/VisionTests.py   (Windows: set PYTHONUTF8=1)
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image

REPO = Path(__file__).resolve().parents[1]
TOOLS = REPO / 'Araclar'
PORTRAIT = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Neil_Armstrong_pose.jpg/1280px-Neil_Armstrong_pose.jpg'
# the face on that picture at 800 x 1000, as Vision boxes it
FACE = {'x': 419, 'y': 218, 'w': 145}
COUNTS = {'yuzHatti': 17, 'solGoz': 6, 'sagGoz': 6, 'solKas': 6, 'sagKas': 6, 'burun': 8, 'burunSirti': 6, 'ortaHat': 10,
          'disDudak': 14, 'icDudak': 6, 'solGozBebegi': 1, 'sagGozBebegi': 1}
BACKENDS = ['open'] + (['apple'] if sys.platform == 'darwin' and importlib.util.find_spec('Vision') else [])


def download(url, target):
    for attempt in range(4):
        try:
            request = urllib.request.Request(url, headers={'User-Agent': 'VisionTests/1.0 (open-source video pipeline test)'})
            with urllib.request.urlopen(request, timeout=60) as r:
                target.write_bytes(r.read())
            return
        except OSError:
            if attempt == 3:
                raise
            time.sleep(5 * (attempt + 1))


class VisionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.root = Path(tempfile.mkdtemp())
        cls.portrait = cls.root / 'Portre Fotoğrafı.jpg'
        download(PORTRAIT, cls.portrait)
        cls.video = cls.root / 'Kayan Çekim.mkv'
        # a 1280 x 720 window panning down the portrait for 3 s at 25 fps
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-i', str(cls.portrait), '-vf',
                        "crop=1280:720:0:'min(t*100,880)'", '-t', '3', '-r', '25', '-c:v', 'ffv1', str(cls.video)], check=True)

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.root, ignore_errors=True)

    def tool(self, backend, name, *args):
        env = {**os.environ, 'VISION_BACKEND': backend}
        r = subprocess.run([sys.executable, '-I', str(TOOLS / name), *map(str, args)], capture_output=True, encoding='utf-8', errors='replace', env=env)
        self.assertEqual(r.returncode, 0, f'{name} ({backend}) failed:\n{r.stdout[-2000:]}\n{r.stderr[-4000:]}')
        return r.stdout

    def face_near(self, box, what):
        tolerance = 0.2 * FACE['w']
        for k in FACE:
            self.assertAlmostEqual(box[k], FACE[k], delta=tolerance, msg=f'{what}: {k} {box[k]:.0f}, expected about {FACE[k]}')

    def test_tools(self):
        for backend in BACKENDS:
            with self.subTest(backend=backend):
                self.check_backend(backend)

    def check_backend(self, backend):
        out = self.root / backend
        out.mkdir()
        cut = out / 'Konu.png'
        self.tool(backend, 'KonuAyir.py', self.portrait, cut, 1000)
        info = json.loads(cut.with_suffix('.json').read_text(encoding='utf-8'))
        self.assertEqual((info['genislik'], info['yukseklik']), (800, 1000))
        self.assertEqual(len(info['yuzler']), 1, info['yuzler'])
        self.face_near(info['yuzler'][0], 'KonuAyir face')
        with Image.open(cut) as im:
            alpha = np.asarray(im)[..., 3]
        self.assertEqual(alpha.shape, (1000, 800))
        self.assertLess(alpha[:40, :40].max(), 10, 'top left corner should be background')
        self.assertGreater(alpha[300, 490], 245, 'the face should be opaque')

        marks = out / 'Yuz.json'
        self.tool(backend, 'YuzIzle.py', cut, marks)
        face = json.loads(marks.read_text(encoding='utf-8'))
        points = face['noktalar']
        self.assertEqual({k: len(v) for k, v in points.items()}, COUNTS)
        self.face_near(face['yuz'], 'YuzIzle face')
        left, right = points['solGozBebegi'][0], points['sagGozBebegi'][0]
        self.assertLess(left[0], right[0], 'solGozBebegi is the pupil on the image left (Vision leftPupil)')
        brow_y = np.mean([p[1] for p in points['solKas']])
        eye_y = np.mean([p[1] for p in points['solGoz']])
        mouth_y = np.mean([p[1] for p in points['disDudak']])
        self.assertLess(brow_y, eye_y)
        self.assertLess(eye_y, mouth_y)
        self.assertTrue(all(len(face['konturlar'][k]) > 3 for k in ('siluet', 'ten', 'koyu')), face['konturlar'].keys())

        retouched = out / 'Rotus.png'
        self.tool(backend, 'PortreRotus.py', self.portrait, retouched, 1000)
        r = json.loads(retouched.with_suffix('.json').read_text(encoding='utf-8'))
        self.assertEqual((r['genislik'], r['yukseklik']), (800, 1000))
        self.assertEqual(len(r['gozler']), 2)
        self.assertGreater(r['gozMesafesi'], 0.25 * FACE['w'])
        self.assertLess(r['gozMesafesi'], 0.6 * FACE['w'])

        drawing = out / 'Cizim.png'
        self.tool(backend, 'PortreCizim.py', retouched, drawing)
        with Image.open(drawing) as im:
            self.assertEqual(im.size, (800, 1000))

        tracked = out / 'Takip.json'
        self.tool(backend, 'YuzTakip.py', self.video, tracked, 5)
        t = json.loads(tracked.read_text(encoding='utf-8'))
        self.assertEqual((t['genislik'], t['yukseklik']), (1280, 720))
        self.assertEqual(len(t['ornekler']), 15)
        with_face = sum(1 for s in t['ornekler'] if s['yuzler'])
        self.assertGreaterEqual(with_face, 12, f'faces in {with_face} of 15 samples')


if __name__ == '__main__':
    print(f'vision backends: {", ".join(BACKENDS)}')
    unittest.main(verbosity=2)
