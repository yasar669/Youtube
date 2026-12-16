# YuzTakip: the face and upper-body boxes of a video over time (shared tool, Rule 9).
# Used to keep the frame on the person speaking in filmed talks, interviews or stage footage (dynamic crop, zoom;
# Araclar/CekimPlakasi.py reads its output). The video's orientation (a phone's portrait recording stored sideways) is
# applied, so the boxes are on the upright picture as it plays: pixels, origin top left.
# Output JSON:
#   {"genislik": 576, "yukseklik": 1024, "fps": 31.58, "sure": 313.0,
#    "ornekler": [{"t": 0.0, "yuzler": [{"x":..,"y":..,"w":..,"h":..,"guven":..}], "bedenler": [{"x":..,"y":..,"w":..,"h":..}]}]}
# A sample is the first frame at or after each step of 1 / sample_fps (the earlier Swift tool's rule and arithmetic).
# FFmpeg decodes the video (in hardware where it can); only the frames that can be samples become pictures, and at most
# a few wait at once, so a long video does not fill the memory. The boxes come from the backend Ortak/VisionModels.py
# picks (VISION_BACKEND=apple or open):
#   apple  Vision is asked here, the way the Swift tool asked it: a BGRA pixel buffer carrying the stream's colour tags,
#          stored as recorded, with its orientation, both requests on one handler. Vision's boxes move by several pixels
#          (upper bodies by tens) between a CGImage and a pixel buffer of the same picture, or between a sideways and an
#          upright copy, which VisionModels' array path (a CGImage) cannot avoid. The decode follows Core Video's
#          (chroma taken as co-sited top left), within 3 levels of it.
#   open   the upright picture goes to VisionModels.face_boxes / upper_bodies.
# Needs ffmpeg and ffprobe 5.1 or newer on PATH.
# Usage (repo root): python -I Araclar/YuzTakip.py <video> <output.json> [sample_fps=10]
import json
import math
import queue
import re
import subprocess
import sys
import threading
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent / 'Ortak'))
import VisionModels  # noqa: E402

FRAME = re.compile(r'\bn:\s*\d+\s+pts:\s*(\S+)\s.*?\bs:(\d+)x(\d+)\b')
TIME_BASE = re.compile(r'config in time_base:\s*(\d+)/(\d+)')
# FFmpeg colour names -> swscale matrix, and -> Core Video tags (Core Video guesses BT.709 for untagged HD video)
MATRICES = {'bt709': 'bt709', 'bt470bg': 'bt601', 'smpte170m': 'bt601', 'fcc': 'fcc', 'smpte240m': 'smpte240m',
            'bt2020nc': 'bt2020', 'bt2020c': 'bt2020'}
CV_MATRIX = {'bt709': 'ITU_R_709_2', 'bt601': 'ITU_R_601_4', 'smpte240m': 'SMPTE_240M_1995', 'bt2020': 'ITU_R_2020'}
CV_PRIMARIES = {'bt709': 'ITU_R_709_2', 'smpte170m': 'SMPTE_C', 'bt470bg': 'EBU_3213', 'bt2020': 'ITU_R_2020',
                'smpte432': 'P3_D65'}
CV_TRANSFER = {'bt709': 'ITU_R_709_2', 'smpte170m': 'ITU_R_709_2', 'bt470bg': 'ITU_R_709_2', 'iec61966-2-1': 'sRGB',
               'smpte2084': 'SMPTE_ST_2084_PQ', 'arib-std-b67': 'ITU_R_2100_HLG', 'bt2020-10': 'ITU_R_2020',
               'linear': 'Linear'}
# clockwise turn that shows the stored picture upright -> CGImagePropertyOrientation (up 1, down 3, right 6, left 8)
ORIENTATIONS = {0: 1, 90: 6, 180: 3, 270: 8}


def fail(message, code=1):
    print(message, file=sys.stderr)
    raise SystemExit(code)


def rounded(v, scale):
    """Swift's (v * scale).rounded() / scale: halves away from zero."""
    a = abs(v * scale)
    whole = math.floor(a)
    return math.copysign(whole + (1 if a - whole >= 0.5 else 0), v) / scale


def number(v):
    v = float(v)
    return int(v) if v.is_integer() else v


def rate(text):
    num, _, den = (text or '').partition('/')
    try:
        return float(num) / float(den or 1)
    except (ValueError, ZeroDivisionError):
        return 0.0


def probe(video):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                        'stream=width,height,avg_frame_rate,r_frame_rate,color_space,color_range,color_primaries,color_transfer:'
                        'stream_side_data=rotation:stream_tags=rotate:format=duration', '-of', 'json', video],
                       capture_output=True, encoding='utf-8', errors='replace')
    if r.returncode != 0:
        fail(f'Video okunamadi: {r.stderr.strip()[-400:]}')
    info = json.loads(r.stdout or '{}')
    if not info.get('streams'):
        fail('Videoda goruntu izi yok')
    s = info['streams'][0]
    # the display matrix turns anticlockwise; the old rotate tag clockwise
    turn = next((-float(d['rotation']) for d in s.get('side_data_list', []) if 'rotation' in d), None)
    if turn is None:
        turn = float(s.get('tags', {}).get('rotate', 0) or 0)
    orientation = ORIENTATIONS.get(round(turn) % 360, 1)
    hd = s['width'] >= 1280 or s['height'] >= 720
    matrix = MATRICES.get(s.get('color_space'), 'bt709' if hd else 'bt601')
    tags = {'matrix': CV_MATRIX.get(matrix, 'ITU_R_709_2'),
            'primaries': CV_PRIMARIES.get(s.get('color_primaries'), 'ITU_R_709_2' if hd else 'SMPTE_C'),
            'transfer': CV_TRANSFER.get(s.get('color_transfer'), 'ITU_R_709_2')}
    try:
        duration = float(info['format']['duration'])
    except (KeyError, TypeError, ValueError):
        duration = 0.0
    # AVFoundation's nominal rate: the average, but the base rate when the average is only off by an edit list's shift
    average, base = rate(s.get('avg_frame_rate')), rate(s.get('r_frame_rate'))
    fps = base if average and base and abs(base - average) <= 0.01 * average else average or base or 30.0
    return {'width': s['width'], 'height': s['height'], 'orientation': orientation, 'duration': duration, 'fps': fps, 'matrix': matrix,
            'full': s.get('color_range') in ('pc', 'jpeg'), 'tags': tags}


def frames(video, step, matrix, full, pixels):
    """(seconds, uint8 array as stored, not turned; pixels: rgb24 or bgra) of the frames that can be samples, in
    presentation order. FFmpeg keeps a frame once it reaches the first step after the last kept one (the caller's rule
    without its float drift, with 0.1 microsecond of slack, so now and then an extra frame comes; the caller applies the
    exact rule) and logs each kept frame's timestamp through showinfo, read from its stderr alongside the pictures."""
    keep = (f"select='if(isnan(prev_selected_t),gte(t+0.0000011,0),"
            f"gte(t+0.0000011,{step!r}*(floor((prev_selected_t+0.0000009)/{step!r})+1)))',"
            f"showinfo,scale=in_color_matrix={matrix}:in_range={'full' if full else 'limited'}"
            f':flags=bilinear+accurate_rnd+full_chroma_int:in_h_chr_pos=0:in_v_chr_pos=0,format={pixels}')
    depth = 4 if pixels == 'bgra' else 3
    # hardware decoding where there is one (bit-exact; FFmpeg falls back to software by itself)
    decode = ['-hwaccel', 'videotoolbox' if sys.platform == 'darwin' else 'auto']
    process = subprocess.Popen(['ffmpeg', '-hide_banner', '-nostdin', '-nostats', *decode, '-noautorotate', '-i', video,
                                '-map', '0:v:0', '-vf', keep, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'],
                               stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    found, log = queue.Queue(), []

    def read_log():
        time_base = (0, 1)
        for raw in process.stderr:
            line = raw.decode('utf-8', 'replace')
            if 'showinfo' not in line:
                log.append(line)
                del log[:-30]
                continue
            config = TIME_BASE.search(line)
            if config:
                time_base = (int(config.group(1)), int(config.group(2)))
            frame = FRAME.search(line)
            if frame:
                pts = frame.group(1)
                t = int(pts) * time_base[0] / time_base[1] if pts.lstrip('-').isdigit() else math.nan
                found.put((t, int(frame.group(2)), int(frame.group(3))))
        found.put(None)

    ready = queue.Queue(maxsize=4)  # pictures waiting for the models; FFmpeg keeps decoding meanwhile

    def read_pictures():
        while (item := found.get()) is not None:
            t, w, h = item
            data = process.stdout.read(w * h * depth)
            if len(data) < w * h * depth:
                break
            ready.put((t, np.frombuffer(data, np.uint8).reshape(h, w, depth)))
        ready.put(None)

    threads = [threading.Thread(target=job, daemon=True) for job in (read_log, read_pictures)]
    for thread in threads:
        thread.start()
    finished = False
    try:
        while (item := ready.get()) is not None:
            yield item
        finished = True
    finally:
        if not finished:  # the caller stopped early: stop FFmpeg and let the reader see the end
            process.kill()
            while threads[1].is_alive():
                try:
                    ready.get(timeout=0.1)
                except queue.Empty:
                    pass
        code = process.wait()
        for thread in threads:
            thread.join(5)
        process.stdout.close()
        process.stderr.close()
        if finished and code != 0:
            fail('Video okunamadi: ' + ''.join(log).strip()[-600:])


class AppleVision:
    """Vision on a pixel buffer, as the Swift tool ran it (AVAssetReader BGRA buffer, orientation, one handler)."""

    def __init__(self, tags):
        import Quartz
        import Vision
        from Foundation import NSDictionary
        self.Q, self.V, self.none = Quartz, Vision, NSDictionary.dictionary()
        self.tags = [(Quartz.kCVImageBufferYCbCrMatrixKey, getattr(Quartz, 'kCVImageBufferYCbCrMatrix_' + tags['matrix'], None)),
                     (Quartz.kCVImageBufferColorPrimariesKey, getattr(Quartz, 'kCVImageBufferColorPrimaries_' + tags['primaries'], None)),
                     (Quartz.kCVImageBufferTransferFunctionKey, getattr(Quartz, 'kCVImageBufferTransferFunction_' + tags['transfer'], None))]
        self.surface = {Quartz.kCVPixelBufferIOSurfacePropertiesKey: {}}

    def buffer(self, bgra):
        Q = self.Q
        h, w = bgra.shape[:2]
        status, buffer = Q.CVPixelBufferCreate(None, w, h, Q.kCVPixelFormatType_32BGRA, self.surface, None)
        if status != 0:
            fail(f'CVPixelBufferCreate failed ({status})')
        Q.CVPixelBufferLockBaseAddress(buffer, 0)
        try:
            stride = Q.CVPixelBufferGetBytesPerRow(buffer)
            target = np.frombuffer(Q.CVPixelBufferGetBaseAddress(buffer).as_buffer(stride * h), np.uint8).reshape(h, stride)
            target[:, :w * 4] = bgra.reshape(h, w * 4)
        finally:
            Q.CVPixelBufferUnlockBaseAddress(buffer, 0)
        for key, value in self.tags:
            if value is not None:
                Q.CVBufferSetAttachment(buffer, key, value, Q.kCVAttachmentMode_ShouldPropagate)
        return buffer

    def __call__(self, bgra, orientation, W, H):
        V = self.V
        faces, bodies = V.VNDetectFaceRectanglesRequest.alloc().init(), V.VNDetectHumanRectanglesRequest.alloc().init()
        bodies.setUpperBodyOnly_(True)
        handler = V.VNImageRequestHandler.alloc().initWithCVPixelBuffer_orientation_options_(self.buffer(bgra), orientation, self.none)
        handler.performRequests_error_([faces, bodies], None)  # a failed request leaves its results empty, as in Swift

        def box(r):  # normalized, origin bottom left -> pixels, origin top left (Swift's arithmetic)
            b = r.boundingBox()
            return {'x': b.origin.x * W, 'y': (1 - (b.origin.y + b.size.height)) * H, 'w': b.size.width * W,
                    'h': b.size.height * H}
        return ([{**box(r), 'guven': float(r.confidence())} for r in faces.results() or []],
                [box(r) for r in bodies.results() or []])


def open_vision(rgb, orientation, W, H):
    upright = np.ascontiguousarray(np.rot90(rgb, {1: 0, 6: -1, 3: 2, 8: 1}[orientation]))
    sx, sy = W / upright.shape[1], H / upright.shape[0]

    def scaled(b):
        return {**b, 'x': b['x'] * sx, 'y': b['y'] * sy, 'w': b['w'] * sx, 'h': b['h'] * sy}
    return [scaled(f) for f in VisionModels.face_boxes(upright)], [scaled(b) for b in VisionModels.upper_bodies(upright)]


def main():
    if len(sys.argv) < 3:
        fail('Kullanim: YuzTakip <video> <cikti.json> [ornek_fps=10]', 2)
    video, target = sys.argv[1], Path(sys.argv[2])
    try:
        sample_fps = float(sys.argv[3]) if len(sys.argv) > 3 else 10.0
    except ValueError:
        sample_fps = 10.0
    info = probe(video)
    orientation = info['orientation']
    sideways = orientation in (6, 8)
    W, H = (info['height'], info['width']) if sideways else (info['width'], info['height'])
    fps = float(np.float32(info['fps']))  # Swift kept the frame rate as a 32-bit float (AVAssetTrack.nominalFrameRate)
    apple = VisionModels.backend() == 'apple'
    detect = AppleVision(info['tags']) if apple else open_vision

    def box(b):
        return {k: rounded(b[k], 10) for k in ('x', 'y', 'w', 'h')}

    samples, next_time, step = [], 0.0, 1.0 / sample_fps
    for t, image in frames(video, step, info['matrix'], info['full'], 'bgra' if apple else 'rgb24'):
        if not t + 1e-6 >= next_time:
            continue
        next_time += step
        while next_time <= t:
            next_time += step
        faces, bodies = detect(image, orientation, W, H)
        samples.append({'t': rounded(t, 1000), 'yuzler': [{**box(f), 'guven': rounded(f['guven'], 1000)} for f in faces],
                        'bedenler': [box(b) for b in bodies]})

    def clean(v):
        if isinstance(v, dict):
            return {k: clean(x) for k, x in v.items()}
        if isinstance(v, list):
            return [clean(x) for x in v]
        return number(v)

    result = {'genislik': W, 'yukseklik': H, 'fps': fps, 'sure': info['duration'], 'ornekler': samples}
    target.write_text(json.dumps(clean(result), sort_keys=True, separators=(',', ':')), encoding='utf-8')
    with_face = sum(1 for s in samples if s['yuzler'])
    print(f'{len(samples)} ornek, {with_face} tanesinde yuz bulundu ({int(W)}x{int(H)}, {fps:.2f} fps)')


if __name__ == '__main__':
    main()
