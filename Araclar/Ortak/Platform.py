# Platform: what differs between macOS, Windows and Linux for the Python tools (shared, Rule 9).
# The Node side of the production pipeline has its own Remotion/Platform.mjs (H.264 hardware encoder); this covers the rest:
#   prores_args(profile)  intermediate ProRes (Rule 3): VideoToolbox on macOS, prores_ks elsewhere (there is no hardware
#                         ProRes encoder on Windows or Linux; ProRes is an intermediate, Rule 6 covers final H.264 / HEVC)
#   venv_python(folder)   the interpreter inside a virtual environment: bin/python, or Scripts\python.exe on Windows
#   data_dir(name, env)   per-user folder for models and separate environments: ~/.local/share/<name> on macOS and Linux
#                         (XDG_DATA_HOME if set), %LOCALAPPDATA%\<name> on Windows; the environment variable env overrides
#   executable(path)      a program path with .exe added on Windows
# Usage from a tool in Araclar/:
#   sys.path.insert(0, str(Path(__file__).resolve().parent / 'Ortak'))
#   from Platform import prores_args
import os
import subprocess
import sys
from pathlib import Path

IS_MAC = sys.platform == 'darwin'
IS_WINDOWS = sys.platform == 'win32'


def data_dir(name, env=None):
    if env and os.environ.get(env):
        return Path(os.environ[env])
    if IS_WINDOWS:
        base = Path(os.environ.get('LOCALAPPDATA') or Path.home() / 'AppData' / 'Local')
    else:
        base = Path(os.environ.get('XDG_DATA_HOME') or Path.home() / '.local' / 'share')
    return base / name


def venv_python(folder):
    folder = Path(folder)
    return folder / 'Scripts' / 'python.exe' if IS_WINDOWS else folder / 'bin' / 'python'


def executable(path):
    path = Path(path)
    return path.with_name(path.name + '.exe') if IS_WINDOWS and not path.suffix else path


_videotoolbox = None


def _videotoolbox_prores():
    global _videotoolbox
    if _videotoolbox is None:
        test = ['ffmpeg', '-hide_banner', '-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=320x240:duration=0.1',
                '-vf', 'format=p210le', '-c:v', 'prores_videotoolbox', '-f', 'null', '-']
        _videotoolbox = IS_MAC and subprocess.run(test, capture_output=True).returncode == 0
    return _videotoolbox


def prores_args(profile='hq'):
    """(pixel format to convert to, codec arguments) for an intermediate ProRes file. profile: proxy, lt, standard, hq, 4444."""
    if profile != '4444' and _videotoolbox_prores():
        return 'p210le', ['-c:v', 'prores_videotoolbox', '-profile:v', profile]
    pixel = 'yuv444p10le' if profile == '4444' else 'yuv422p10le'
    return pixel, ['-c:v', 'prores_ks', '-profile:v', profile, '-vendor', 'apl0']
