# LocalModels: one interface over the local speech and image models the tools use, on macOS, Windows and Linux
# (shared, Rule 9). Two backends run the same model weights:
#   mlx    Apple Silicon (mlx-audio, mflux). The channel voices were chosen and tuned with it; the default on a Mac.
#   torch  every system: the models' official PyTorch packages, on CUDA, Apple MPS or the CPU, whichever exists.
# SPEECH_BACKEND=mlx or torch overrides the choice (for example to compare the two on a Mac).
#
#   model          mlx (mlx-audio, mflux)                        torch package and weights
#   VoxCPM2        mlx-community/VoxCPM2-bf16                     voxcpm, openbmb/VoxCPM2
#   Kokoro-82M     mlx-community/Kokoro-82M-bf16                  kokoro, hexgrad/Kokoro-82M
#   Qwen3-TTS      mlx-community/Qwen3-TTS-12Hz-1.7B-*-bf16       qwen-tts, Qwen/Qwen3-TTS-12Hz-1.7B-*
#   Whisper        mlx-community/whisper-*                        faster-whisper (CTranslate2 conversion of the same model)
#   DeepFilterNet  mlx-community/DeepFilterNet-mlx                deep-filter program (DeepFilterNet3 built in, no Python)
#   FLUX.2 klein   mflux Flux2KleinEdit                           diffusers Flux2KleinPipeline, black-forest-labs/FLUX.2-klein-4B
# The tools keep naming models by their MLX ids (Kimlik.json, --whisper); the torch backend maps them (TORCH_IDS, whisper_name).
# A seed picks a different take on each backend, because their random generators differ: the voice is the same, the
# exact take is not. Sentences cached by Seslendir.py are reused on any machine.
# Install, Python 3.12:
#   mlx    uv tool install "mlx-audio==0.6.5" --python 3.12 (see Seslendir.py); mflux for FLUX.2
#   torch  pip install torch voxcpm kokoro qwen-tts faster-whisper num2words, then python -m spacy download en_core_web_sm
#          (Kokoro's English pronunciation); diffusers transformers accelerate for FLUX.2; deep-filter: see deep_filter()
import gc
import importlib.util
import os
import platform
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

TORCH_IDS = {
    'mlx-community/VoxCPM2-bf16': 'openbmb/VoxCPM2',
    'mlx-community/Kokoro-82M-bf16': 'hexgrad/Kokoro-82M',
    'mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16': 'Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign',
    'mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16': 'Qwen/Qwen3-TTS-12Hz-1.7B-Base',
}
FLUX_KLEIN = 'black-forest-labs/FLUX.2-klein-4B'
WHISPER_NAMES = ('tiny', 'base', 'small', 'medium', 'large-v1', 'large-v2', 'large-v3', 'large-v3-turbo', 'turbo',
                 'distil-small.en', 'distil-medium.en', 'distil-large-v2', 'distil-large-v3', 'distil-large-v3.5')


def backend():
    forced = os.environ.get('SPEECH_BACKEND')
    if forced in ('mlx', 'torch'):
        return forced
    if forced:
        raise SystemExit(f'SPEECH_BACKEND={forced}: expected mlx or torch')
    apple_silicon = sys.platform == 'darwin' and platform.machine() == 'arm64'
    return 'mlx' if apple_silicon and importlib.util.find_spec('mlx') is not None else 'torch'


def _require(module, package):
    if importlib.util.find_spec(module) is None:
        raise SystemExit(f'{package} is not installed in this Python ({sys.executable}); backend {backend()} needs it: pip install {package}')
    return importlib.import_module(module)


def torch_device():
    torch = _require('torch', 'torch')
    if torch.cuda.is_available():
        return 'cuda'
    return 'mps' if torch.backends.mps.is_available() else 'cpu'


def torch_id(model):
    if model in TORCH_IDS:
        return TORCH_IDS[model]
    if model.startswith('mlx-community/'):
        raise SystemExit(f'{model}: no PyTorch counterpart known; add it to TORCH_IDS in Araclar/Ortak/LocalModels.py')
    return model


def seed(n):
    np.random.seed(n)
    if backend() == 'mlx':
        import mlx.core as mx
        mx.random.seed(n)
    else:
        import torch
        torch.manual_seed(n)


def free():
    gc.collect()
    if backend() == 'mlx':
        import mlx.core as mx
        mx.clear_cache()
    elif importlib.util.find_spec('torch') is not None:
        import torch
        if torch.cuda.is_available():
            torch.cuda.empty_cache()


def _join(results):
    return np.concatenate([np.asarray(r.audio, dtype=np.float32).reshape(-1) for r in results])


def _numpy(audio):
    if hasattr(audio, 'detach'):
        audio = audio.detach().float().cpu().numpy()
    return np.asarray(audio, dtype=np.float32).reshape(-1)


class VoxCPM:
    """VoxCPM2: cloning from a reference voice with a continuation prompt (the channel voice), or voice design."""

    def __init__(self, model):
        if backend() == 'mlx':
            from mlx_audio.tts.utils import load_model
            self.model = load_model(model)
            self.sample_rate = self.model.sample_rate
        else:
            voxcpm = _require('voxcpm', 'voxcpm')
            device = torch_device()
            # torch.compile needs a C++ toolchain; only CUDA on Linux and macOS gains enough from it to require one
            optimize = device == 'cuda' and sys.platform != 'win32'
            self.model = voxcpm.VoxCPM.from_pretrained(torch_id(model), load_denoiser=False, optimize=optimize, device=device)
            self.sample_rate = self.model.tts_model.sample_rate

    def clone(self, text, reference, prompt_audio, prompt_text, steps=10, cfg=2.0):
        if backend() == 'mlx':
            return _join(self.model.generate(text=text, ref_audio=reference, prompt_audio=prompt_audio, prompt_text=prompt_text,
                                             inference_timesteps=steps, cfg_value=cfg))
        # retries are left to the caller (Seslendir.py checks the length itself), as on the mlx side
        return _numpy(self.model.generate(text=text, reference_wav_path=reference, prompt_wav_path=prompt_audio, prompt_text=prompt_text,
                                          inference_timesteps=steps, cfg_value=cfg, retry_badcase=False))

    def design(self, text, instruct, steps=10, cfg=2.0):
        if backend() == 'mlx':
            return _join(self.model.generate(text=text, instruct=instruct, inference_timesteps=steps, cfg_value=cfg))
        # the PyTorch package takes the voice description in parentheses before the text
        return _numpy(self.model.generate(text=f'({instruct}){text}', inference_timesteps=steps, cfg_value=cfg, retry_badcase=False))


def _short_espeak_data():
    """espeak-ng, misaki's fallback for words missing from its dictionary, keeps its data path in a fixed buffer (160
    characters; 230 on Windows) and ends the whole process, with no Python error, when the path is longer. A Python
    environment deep in the file system crosses that, so the data is copied once to a short folder and used from there."""
    try:
        from importlib.metadata import version
        import espeakng_loader
        from misaki import espeak  # noqa: F401  (points espeak at the loader's own data folder)
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
    except ImportError:
        return
    source = Path(espeakng_loader.get_data_path())
    if len(str(source)) < 150:
        return
    from Platform import data_dir
    target = data_dir('EspeakNgData') / version('espeakng-loader')
    if not target.exists():
        partial = target.with_name(target.name + '.part')
        shutil.rmtree(partial, ignore_errors=True)
        shutil.copytree(source, partial)
        partial.rename(target)
    EspeakWrapper.set_data_path(str(target))


class Kokoro:
    """Kokoro-82M preset voices, 24 kHz. g2p(text) gives (phonemes, tokens) from misaki, the same on both backends."""

    sample_rate = 24000

    def __init__(self, model, lang):
        self.lang = lang
        _short_espeak_data()
        if backend() == 'mlx':
            from mlx_audio.tts.utils import load_model
            self.model = load_model(model)
            self.pipeline = self.model._get_pipeline(lang)
        else:
            kokoro = _require('kokoro', 'kokoro')
            # Kokoro runs on CUDA or the CPU (some of its operations are missing on MPS)
            self.pipeline = kokoro.KPipeline(lang_code=lang, repo_id=torch_id(model), device='cuda' if torch_device() == 'cuda' else 'cpu')

    def g2p(self, text):
        return self.pipeline.g2p(text)

    def speak(self, text, voice, speed):
        if backend() == 'mlx':
            return _join(self.model.generate(text, voice=voice, speed=speed, lang_code=self.lang, split_pattern=r'\n+'))
        return np.concatenate([_numpy(r.audio) for r in self.pipeline(text, voice=voice, speed=speed, split_pattern=r'\n+') if r.audio is not None])


class QwenTTS:
    """Qwen3-TTS: voice design (VoiceDesign model) and the speaker embedding used for voice similarity (Base model)."""

    def __init__(self, model):
        if backend() == 'mlx':
            from mlx_audio.tts.utils import load_model
            self.model = load_model(model)
        else:
            qwen = _require('qwen_tts', 'qwen-tts')
            import torch
            device = torch_device()
            self.model = qwen.Qwen3TTSModel.from_pretrained(torch_id(model), device_map=device,
                                                            dtype=torch.bfloat16 if device == 'cuda' else torch.float32)

    def design(self, text, instruct, language='English', temperature=None):
        """(audio, sample rate)"""
        if backend() == 'mlx':
            results = list(self.model.generate_voice_design(text=text, instruct=instruct, language=language, temperature=temperature))
            return _join(results), results[0].sample_rate
        extra = {} if temperature is None else {'temperature': temperature}
        wavs, sr = self.model.generate_voice_design(text=text, instruct=instruct, language=language, **extra)
        return _numpy(wavs[0]), sr

    def speaker_embedding(self, audio_24k):
        """Unit-length speaker vector of 24 kHz mono audio."""
        audio_24k = np.asarray(audio_24k, dtype=np.float32)
        if backend() == 'mlx':
            import mlx.core as mx
            v = np.array(self.model.extract_speaker_embedding(mx.array(audio_24k), 24000))
        else:
            import torch
            with torch.no_grad():
                v = _numpy(self.model.model.extract_speaker_embedding(audio=audio_24k, sr=24000))
        v = v.reshape(-1).astype(np.float64)
        return v / np.linalg.norm(v)


class Transcript:
    """text, and segments as dicts with a 'words' list of {'word', 'start', 'end'} (the mlx-audio layout)."""

    def __init__(self, text, segments):
        self.text = text
        self.segments = segments


def whisper_name(model):
    """faster-whisper model for an MLX Whisper id: mlx-community/whisper-large-v3-turbo-q4 -> large-v3-turbo."""
    if Path(model).is_dir():
        return model  # a local CTranslate2 conversion
    name = model.split('/')[-1].lower()
    name = name.removeprefix('whisper-').removeprefix('faster-whisper-')
    for suffix in ('-mlx', '-q4', '-q8', '-4bit', '-8bit', '-fp16', '-bf16', '-ct2'):
        name = name.removesuffix(suffix)
    if name.removesuffix('.en') in WHISPER_NAMES or name in WHISPER_NAMES:
        return name
    raise SystemExit(f'{model}: no faster-whisper model for it; give one of {", ".join(WHISPER_NAMES)} or a CTranslate2 folder')


class Whisper:
    def __init__(self, model):
        if backend() == 'mlx':
            from mlx_audio.stt.utils import load_model
            self.model = load_model(model)
            # Some MLX Whisper copies (for example mlx-community/whisper-large-v3-turbo-q4) carry no language processor;
            # the original model's processor is loaded then (tokeniser files only, not the weights)
            if getattr(self.model, '_processor', None) is None:
                from transformers import WhisperProcessor
                self.model._processor = WhisperProcessor.from_pretrained('openai/whisper-large-v3-turbo')
        else:
            fw = _require('faster_whisper', 'faster-whisper')
            cuda = torch_device() == 'cuda' if importlib.util.find_spec('torch') else False
            self.model = fw.WhisperModel(whisper_name(model), device='cuda' if cuda else 'cpu', compute_type='float16' if cuda else 'int8')

    def transcribe(self, audio_path, language='en', word_timestamps=False):
        if backend() == 'mlx':
            r = self.model.generate(str(audio_path), language=language, word_timestamps=word_timestamps)
            return Transcript(r.text, r.segments)
        # FFmpeg decodes the file (16 kHz mono float, what Whisper takes): faster-whisper's own decoder depends on the
        # PyAV version installed next to it, and newer PyAV releases break it
        pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(audio_path), '-map', '0:a:0', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                             capture_output=True, check=True).stdout
        parts, _ = self.model.transcribe(np.frombuffer(pcm, dtype=np.float32), language=language, word_timestamps=word_timestamps)
        segments = [{'start': s.start, 'end': s.end, 'text': s.text,
                     'words': [{'word': w.word, 'start': w.start, 'end': w.end} for w in (s.words or [])]} for s in parts]
        return Transcript(''.join(s['text'] for s in segments), segments)


def denoise(source, target):
    """DeepFilterNet3 noise removal, 48 kHz WAV in and out."""
    if backend() == 'mlx':
        from mlx_audio.sts.models.deepfilternet import DeepFilterNetModel
        DeepFilterNetModel.from_pretrained().enhance_file(str(source), str(target))
        return
    # The deepfilternet Python package has no wheels past Python 3.11 and breaks with torchaudio 2.1 and later; the
    # project's own deep-filter program runs the same DeepFilterNet3 model on every system. -D removes the model's delay,
    # so the cleaned copy lines up sample for sample with the original (ArsivSesi mixes the two)
    with tempfile.TemporaryDirectory() as out:
        r = subprocess.run([str(deep_filter()), '-D', '-o', out, str(source)], capture_output=True, encoding='utf-8', errors='replace')
        if r.returncode:
            raise SystemExit(f'deep-filter failed ({r.returncode}): {(r.stderr or r.stdout).strip()[-800:]}')
        shutil.move(str(Path(out) / Path(source).name), str(target))


DEEP_FILTER_RELEASE = 'https://github.com/Rikorose/DeepFilterNet/releases/download/v0.5.6/deep-filter-0.5.6-'
DEEP_FILTER_BUILDS = {('darwin', 'arm64'): 'aarch64-apple-darwin', ('darwin', 'x86_64'): 'x86_64-apple-darwin',
                      ('linux', 'x86_64'): 'x86_64-unknown-linux-musl', ('linux', 'aarch64'): 'aarch64-unknown-linux-gnu',
                      ('win32', 'amd64'): 'x86_64-pc-windows-msvc.exe'}


def deep_filter():
    """The deep-filter program: DEEP_FILTER, then PATH, then the data folder (Platform.data_dir('DeepFilter'))."""
    from Platform import data_dir, executable
    if os.environ.get('DEEP_FILTER'):
        return Path(os.environ['DEEP_FILTER'])
    if shutil.which('deep-filter'):
        return Path(shutil.which('deep-filter'))
    local = executable(data_dir('DeepFilter') / 'deep-filter')
    if local.exists():
        return local
    build = DEEP_FILTER_BUILDS.get((sys.platform, platform.machine().lower()))
    where = f'{DEEP_FILTER_RELEASE}{build}' if build else 'https://github.com/Rikorose/DeepFilterNet/releases/tag/v0.5.6'
    raise SystemExit(f'deep-filter not found (needed for DeepFilterNet off the MLX backend). Download {where}\n'
                     f'save it as {local} (or put it on PATH, or set DEEP_FILTER) and make it executable.\n'
                     'ArsivSesi --temizleyici se, the recommended mode, does not need it.')


class FluxEdit:
    """FLUX.2 [klein] 4B image editing: one input picture and a prompt."""

    def __init__(self, quantize=8):
        if backend() == 'mlx':
            from mflux.models.flux2.variants import Flux2KleinEdit
            self.model = Flux2KleinEdit(quantize=quantize)
        else:
            diffusers = _require('diffusers', 'diffusers')
            import torch
            device = torch_device()
            self.pipe = diffusers.Flux2KleinPipeline.from_pretrained(FLUX_KLEIN, torch_dtype=torch.bfloat16 if device != 'cpu' else torch.float32)
            if device == 'cuda':
                self.pipe.enable_model_cpu_offload()  # about 13 GB of VRAM otherwise
            else:
                self.pipe.to(device)
            if quantize:
                print('FluxEdit: quantize applies to mflux only; the PyTorch pipeline runs unquantized', flush=True)

    def edit(self, prompt, image_path, seed, steps, width, height, output_path):
        if backend() == 'mlx':
            self.model.generate_image(seed=seed, prompt=prompt, num_inference_steps=steps, width=width, height=height,
                                      image_paths=[str(image_path)]).save(str(output_path))
            return
        import torch
        from PIL import Image
        image = Image.open(image_path).convert('RGB')
        result = self.pipe(image=image, prompt=prompt, num_inference_steps=steps, width=width, height=height, guidance_scale=1.0,
                           generator=torch.Generator(device='cpu').manual_seed(seed)).images[0]
        result.save(str(output_path))
