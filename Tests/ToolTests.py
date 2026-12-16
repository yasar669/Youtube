# ToolTests: checks the Python tools on the machine it runs on (macOS, Windows, Linux; in CI on all three through
# .github/workflows/Platforms.yml). Needs ffmpeg and ffprobe on PATH, numpy, and git (to list the tracked files).
#   source    every tracked Python file compiles; every text read / write names its encoding (Windows would use the
#             locale code page and break Turkish text); no subprocess decodes output with the locale either
#   platform  Araclar/Ortak/Platform.py paths per system and a working ProRes intermediate encoder
#   models    Araclar/Ortak/LocalModels.py maps every MLX model id named in the repo to its PyTorch weights (no model is
#             loaded; Tests/SpeechTests.py runs the models themselves)
#   tools     SesKarisimi, ProfilOnizleme, KareAtlama and ScriptRepetition run end to end in a folder whose name has
#             Turkish letters and a space, as video folders do
# Usage: python Tests/ToolTests.py   (Windows: set PYTHONUTF8=1, see README)
import ast
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
TOOLS = REPO / 'Araclar'
sys.path.insert(0, str(TOOLS / 'Ortak'))
import LocalModels  # noqa: E402
import Platform  # noqa: E402


def tracked_python():
    out = subprocess.run(['git', 'ls-files', '*.py'], cwd=REPO, capture_output=True, encoding='utf-8', check=True).stdout
    return [REPO / p for p in out.splitlines()]


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, args)], check=True)


def probe(path, entries):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', entries, '-of', 'json', str(path)],
                         capture_output=True, encoding='utf-8', check=True).stdout
    return json.loads(out)


def loudness(path):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
                         capture_output=True, encoding='utf-8', errors='replace', check=True).stderr
    return float(json.loads(err[err.rindex('{'):err.rindex('}') + 1])['input_i'])


def implicit_encoding(node):
    """The name of a call that reads or writes text without naming the encoding, or None."""
    if not isinstance(node, ast.Call) or any(k.arg == 'encoding' for k in node.keywords):
        return None
    f = node.func
    if isinstance(f, ast.Attribute) and f.attr == 'read_text' and not node.args:
        return 'read_text'
    if isinstance(f, ast.Attribute) and f.attr == 'write_text' and len(node.args) < 2:
        return 'write_text'
    if isinstance(f, ast.Name) and f.id == 'open':
        mode = node.args[1] if len(node.args) > 1 else next((k.value for k in node.keywords if k.arg == 'mode'), None)
        if not (isinstance(mode, ast.Constant) and 'b' in str(mode.value)):
            return 'open'
    is_subprocess = isinstance(f, ast.Attribute) and isinstance(f.value, ast.Name) and f.value.id == 'subprocess'
    if is_subprocess and any(k.arg in ('text', 'universal_newlines') and isinstance(k.value, ast.Constant) and k.value.value for k in node.keywords):
        return 'subprocess text=True'
    return None


class SourceTests(unittest.TestCase):
    def test_every_file_compiles(self):
        for path in tracked_python():
            with self.subTest(path=path.relative_to(REPO).as_posix()):
                compile(path.read_text(encoding='utf-8'), str(path), 'exec')

    def test_text_io_names_its_encoding(self):
        problems = []
        for path in tracked_python():
            for node in ast.walk(ast.parse(path.read_text(encoding='utf-8'))):
                name = implicit_encoding(node)
                if name:
                    problems.append(f'{path.relative_to(REPO).as_posix()}:{node.lineno} {name}')
        self.assertEqual(problems, [], 'add encoding=\'utf-8\' (subprocess: encoding=\'utf-8\', errors=\'replace\')')


class PlatformTests(unittest.TestCase):
    def test_folders(self):
        python = Platform.venv_python('Env')
        program = Platform.executable(Path('Bin') / 'tool')
        if Platform.IS_WINDOWS:
            self.assertEqual(python.parts[-2:], ('Scripts', 'python.exe'))
            self.assertEqual(program.name, 'tool.exe')
        else:
            self.assertEqual(python.parts[-2:], ('bin', 'python'))
            self.assertEqual(program.name, 'tool')
        os.environ['PLATFORM_TEST_DIR'] = str(REPO)
        try:
            self.assertEqual(Platform.data_dir('X', 'PLATFORM_TEST_DIR'), REPO)
        finally:
            del os.environ['PLATFORM_TEST_DIR']
        self.assertEqual(Platform.data_dir('SesOnarim').name, 'SesOnarim')

    def test_prores_intermediate(self):
        pixel, codec = Platform.prores_args('hq')
        with tempfile.TemporaryDirectory() as d:
            out = Path(d) / 'Plate.mov'
            ffmpeg('-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=30:duration=0.5', '-vf', f'format={pixel}', *codec, out)
            stream = probe(out, 'stream=codec_name,profile')['streams'][0]
        self.assertEqual((stream['codec_name'], stream['profile']), ('prores', 'HQ'))


class LocalModelTests(unittest.TestCase):
    def test_every_repo_model_has_torch_weights(self):
        named = set()
        for path in tracked_python():
            if path.parent.name != 'Tests' and path.name != 'LocalModels.py':  # the tools, not the mapping or these tests
                named.update(re.findall(r'mlx-community/[A-Za-z0-9._-]+', path.read_text(encoding='utf-8')))
        named.discard('mlx-community/DeepFilterNet-mlx')  # denoise() runs deep-filter off MLX
        self.assertTrue(named, 'no MLX model ids found')
        for model in sorted(named):
            with self.subTest(model=model):
                if 'whisper' in model:
                    LocalModels.whisper_name(model)
                else:
                    self.assertNotEqual(LocalModels.torch_id(model), model)

    def test_names(self):
        self.assertEqual(LocalModels.whisper_name('mlx-community/whisper-large-v3-turbo-q4'), 'large-v3-turbo')
        self.assertEqual(LocalModels.whisper_name('mlx-community/whisper-large-v3-mlx'), 'large-v3')
        self.assertEqual(LocalModels.whisper_name('tiny.en'), 'tiny.en')
        self.assertEqual(LocalModels.torch_id('openbmb/VoxCPM2'), 'openbmb/VoxCPM2')
        for bad in (lambda: LocalModels.whisper_name('mlx-community/whisper-huge'), lambda: LocalModels.torch_id('mlx-community/Unknown-bf16')):
            with self.assertRaises(SystemExit):
                bad()

    def test_backend_override(self):
        old = os.environ.get('SPEECH_BACKEND')
        try:
            os.environ['SPEECH_BACKEND'] = 'torch'
            self.assertEqual(LocalModels.backend(), 'torch')
            os.environ['SPEECH_BACKEND'] = 'cuda'
            with self.assertRaises(SystemExit):
                LocalModels.backend()
        finally:
            os.environ.pop('SPEECH_BACKEND', None)
            if old is not None:
                os.environ['SPEECH_BACKEND'] = old


class ToolRunTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.root = Path(tempfile.mkdtemp())
        cls.dir = cls.root / 'Çıktı Şarkı İğne'  # video folders and song names carry Turkish letters and spaces
        cls.dir.mkdir()

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.root, ignore_errors=True)

    def tool(self, name, *args):
        r = subprocess.run([sys.executable, '-I', str(TOOLS / name), *map(str, args)], capture_output=True, encoding='utf-8', errors='replace')
        self.assertEqual(r.returncode, 0, f'{name} failed:\n{r.stdout}\n{r.stderr}')
        return r.stdout

    def test_audio_mix(self):
        narration, music, out = self.dir / 'Anlatım.wav', self.dir / 'Müzik.wav', self.dir / 'Karışım.wav'
        ffmpeg('-f', 'lavfi', '-i', "sine=f=220:d=12,volume='if(lt(mod(t,3),2),1,0)':eval=frame", '-ar', 44100, narration)
        ffmpeg('-f', 'lavfi', '-i', 'anoisesrc=d=5:c=pink:a=0.3', '-ar', 44100, '-ac', 2, music)
        self.tool('SesKarisimi.py', narration, out, music, -20)
        self.assertAlmostEqual(loudness(out), -14, delta=0.6)
        self.tool('SesKarisimi.py', narration, out)  # narration only
        self.assertAlmostEqual(loudness(out), -14, delta=0.6)

    def test_profile_preview(self):
        a, b, out = self.dir / 'Profil Bir.png', self.dir / 'Profil İki.png', self.dir / 'Önizleme.png'
        ffmpeg('-f', 'lavfi', '-i', 'testsrc2=size=800x800', '-frames:v', 1, a)
        ffmpeg('-f', 'lavfi', '-i', 'testsrc2=size=600x600', '-frames:v', 1, b)
        self.tool('ProfilOnizleme.py', out, a, b)
        stream = probe(out, 'stream=width,height')['streams'][0]
        self.assertEqual((stream['width'], stream['height']), (800, 598))

    def test_frame_skip_scan(self):
        video, board = self.dir / 'Görüntü.mkv', self.dir / 'Pano.png'
        # moving picture, a hard cut at 1.5 s, a different picture, a cut at 2.5 s into a 1.6 s still frame. The scan must
        # report both cuts and the still stretch (lossless FFV1 test clip; no H.264 encoder needed)
        ffmpeg('-filter_complex', 'testsrc2=size=480x270:rate=30:duration=1.5[a];'
               'testsrc2=size=480x270:rate=30:duration=1,hue=h=180,vflip[b];'
               'testsrc2=size=480x270:rate=30:duration=1.6,trim=end_frame=1,loop=loop=47:size=1,setpts=N/30/TB[c];'
               '[a][b][c]concat=n=3', '-c:v', 'ffv1', video)
        out = self.tool('KareAtlama.py', video, '--pano', board)
        self.assertEqual(out.count('ANI SICRAMA'), 2, out)
        self.assertIn('DURGUN', out)
        self.assertTrue(board.exists(), 'no board image')

    def test_script_repetition(self):
        out = self.tool('ScriptRepetition.py', REPO / 'Remotion' / 'Kaynak' / 'Videolar' / 'CountryballDemo' / 'Script.ts')
        self.assertIn('story beats', out)


if __name__ == '__main__':
    unittest.main(verbosity=2)
