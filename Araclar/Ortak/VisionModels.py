# VisionModels: the face and subject models the image tools use, on macOS, Windows and Linux (shared, Rule 9).
# Two backends answer the same questions:
#   apple  macOS Vision through PyObjC. The channel's portraits and its character were measured with it; the default on
#          a Mac. Results match the earlier Swift tools exactly (same requests, same image decoding).
#   open   every system: OpenCV YuNet (face boxes), MediaPipe (face landmarks, upper bodies from the pose model) and
#          rembg with BiRefNet (subject mask). Model files download once into Platform.data_dir('VisionModels').
# VISION_BACKEND=apple or open overrides the choice; SUBJECT_MODEL picks another rembg model (default
# birefnet-general-lite, about 220 MB; birefnet-portrait is sharper on hair, about 970 MB).
#
# An image is a file path or an RGB / RGBA uint8 numpy array. Every result is in pixels of that image, origin top left:
#   subject_mask(image)    float32 H x W, 0-1 (the raw model mask; see coreimage_alpha)
#   face_boxes(image)      [{'x', 'y', 'w', 'h', 'guven'}]           apple: Vision's order; open: largest first
#   upper_bodies(image)    [{'x', 'y', 'w', 'h'}]                     head and torso (open: close to Vision's, not equal)
#   face_landmarks(image)  {'kutu': box, 'noktalar': {region: [[x, y], ...]}} of the largest face, or None.
#                          Regions and point counts follow Vision's (LANDMARK_REGIONS); the open backend picks the
#                          matching MediaPipe face-mesh points in the same order.
# Install: apple  pip install pyobjc-framework-Vision pyobjc-framework-Quartz opencv-python
#          open   pip install opencv-python mediapipe "rembg[cpu]"   (rembg[gpu] with an NVIDIA card)
import importlib.util
import os
import sys
import urllib.request
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from Platform import data_dir  # noqa: E402

# Vision's landmark regions (VNFaceLandmarks2D), in the order and with the names the tools write
LANDMARK_REGIONS = (
    ('yuzHatti', 'faceContour'), ('solGoz', 'leftEye'), ('sagGoz', 'rightEye'), ('solKas', 'leftEyebrow'),
    ('sagKas', 'rightEyebrow'), ('burun', 'nose'), ('burunSirti', 'noseCrest'), ('ortaHat', 'medianLine'),
    ('disDudak', 'outerLips'), ('icDudak', 'innerLips'), ('solGozBebegi', 'leftPupil'), ('sagGozBebegi', 'rightPupil'),
)

MODELS = {
    'yunet': 'https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx',
    'face_landmarker': 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
    'pose_landmarker': 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
}


def backend():
    forced = os.environ.get('VISION_BACKEND')
    if forced in ('apple', 'open'):
        return forced
    if forced:
        raise SystemExit(f'VISION_BACKEND={forced}: expected apple or open')
    return 'apple' if sys.platform == 'darwin' and importlib.util.find_spec('Vision') is not None else 'open'


# MediaPipe and OpenCV print INFO and WARNING lines on every model load; only errors reach the console
os.environ.setdefault('GLOG_minloglevel', '2')
os.environ.setdefault('TF_CPP_MIN_LOG_LEVEL', '2')
os.environ.setdefault('OPENCV_LOG_LEVEL', 'ERROR')


def _require(module, package):
    if importlib.util.find_spec(module) is None:
        raise SystemExit(f'{package} is not installed in this Python ({sys.executable}); vision backend {backend()} needs it: pip install {package}')
    return importlib.import_module(module)


def load_rgb(path, alpha=False):
    """The picture as uint8 RGB (or RGBA), EXIF orientation applied and an embedded colour profile converted to sRGB."""
    from PIL import Image, ImageCms, ImageOps
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im)
        profile = im.info.get('icc_profile')
        mode = 'RGBA' if alpha else 'RGB'
        if profile and im.mode in ('RGB', 'RGBA', 'CMYK'):
            import io
            source = ImageCms.ImageCmsProfile(io.BytesIO(profile))
            im = ImageCms.profileToProfile(im.convert('RGBA' if im.mode == 'RGBA' else 'RGB'), source, ImageCms.createProfile('sRGB'),
                                           outputMode='RGBA' if im.mode == 'RGBA' else 'RGB')
        return np.asarray(im.convert(mode)).copy()


def coreimage_alpha(mask):
    """The alpha the Swift tools wrote from a Vision mask: Core Image read the mask as sRGB and blended in linear light,
    which firms up soft edges. Applied to either backend's mask, the cut-out keeps that edge."""
    m = np.clip(mask, 0, 1)
    return np.where(m <= 0.04045, m / 12.92, ((m + 0.055) / 1.055) ** 2.4).astype(np.float32)


def model_file(name):
    target = data_dir('VisionModels') / Path(MODELS[name]).name
    if not target.exists():
        target.parent.mkdir(parents=True, exist_ok=True)
        partial = target.with_name(target.name + '.part')
        print(f'downloading {MODELS[name]}', file=sys.stderr)
        urllib.request.urlretrieve(MODELS[name], partial)
        partial.rename(target)
    return target


def _size(image):
    if isinstance(image, np.ndarray):
        return image.shape[1], image.shape[0]
    from PIL import Image, ImageOps
    with Image.open(image) as im:
        return ImageOps.exif_transpose(im).size


def _pixels(image):
    return image[..., :3] if isinstance(image, np.ndarray) else load_rgb(image)


def _box(x, y, w, h, **extra):
    return {'x': float(x), 'y': float(y), 'w': float(w), 'h': float(h), **extra}


# ---------- apple ----------

def _apple_handler(image):
    """A Vision request handler. A path is read by Core Image with its EXIF orientation (as the Swift tools did); an
    array becomes an sRGB CGImage."""
    import Quartz
    import Vision
    from Foundation import NSDictionary, NSURL
    none = NSDictionary.dictionary()  # PyObjC 13 rejects an empty Python dict here
    if not isinstance(image, np.ndarray):
        url = NSURL.fileURLWithPath_(str(Path(image).resolve()))
        ci = Quartz.CIImage.imageWithContentsOfURL_options_(url, NSDictionary.dictionaryWithObject_forKey_(True, Quartz.kCIImageApplyOrientationProperty))
        if ci is None:
            raise SystemExit(f'cannot read {image}')
        return Vision.VNImageRequestHandler.alloc().initWithCIImage_options_(ci, none)
    pixels = np.ascontiguousarray(image if image.shape[2] == 4 else np.dstack([image, np.full(image.shape[:2], 255, np.uint8)]))
    h, w = pixels.shape[:2]
    provider = Quartz.CGDataProviderCreateWithCFData(pixels.tobytes())
    info = Quartz.kCGImageAlphaLast if image.shape[2] == 4 else Quartz.kCGImageAlphaNoneSkipLast
    cg = Quartz.CGImageCreate(w, h, 8, 32, w * 4, Quartz.CGColorSpaceCreateWithName(Quartz.kCGColorSpaceSRGB), info, provider, None, False, Quartz.kCGRenderingIntentDefault)
    return Vision.VNImageRequestHandler.alloc().initWithCGImage_options_(cg, none)


def _apple_perform(image, *requests):
    handler = _apple_handler(image)
    ok, error = handler.performRequests_error_(list(requests), None)
    if not ok:
        raise SystemExit(f'Vision failed: {error}')
    return handler


def _apple_rect(r, w, h):
    return r.origin.x * w, (1 - (r.origin.y + r.size.height)) * h, r.size.width * w, r.size.height * h  # 1 - maxY, as Swift


def _apple_subject_mask(image):
    import Quartz
    import Vision
    request = Vision.VNGenerateForegroundInstanceMaskRequest.alloc().init()
    handler = _apple_perform(image, request)
    results = request.results() or []
    if not results:
        raise SystemExit('no subject found')
    buffer, error = results[0].generateScaledMaskForImageForInstances_fromRequestHandler_error_(results[0].allInstances(), handler, None)
    if buffer is None:
        raise SystemExit(f'Vision mask failed: {error}')
    Quartz.CVPixelBufferLockBaseAddress(buffer, Quartz.kCVPixelBufferLock_ReadOnly)
    try:
        w, h = Quartz.CVPixelBufferGetWidth(buffer), Quartz.CVPixelBufferGetHeight(buffer)
        stride = Quartz.CVPixelBufferGetBytesPerRow(buffer)
        raw = Quartz.CVPixelBufferGetBaseAddress(buffer).as_buffer(stride * h)
        return np.frombuffer(raw, dtype=np.float32).reshape(h, stride // 4)[:, :w].copy()
    finally:
        Quartz.CVPixelBufferUnlockBaseAddress(buffer, Quartz.kCVPixelBufferLock_ReadOnly)


def _apple_faces(image):
    import Vision
    request = Vision.VNDetectFaceRectanglesRequest.alloc().init()
    _apple_perform(image, request)
    w, h = _size(image)
    return [_box(*_apple_rect(r.boundingBox(), w, h), guven=float(r.confidence())) for r in request.results() or []]


def _apple_bodies(image):
    import Vision
    request = Vision.VNDetectHumanRectanglesRequest.alloc().init()
    request.setUpperBodyOnly_(True)
    _apple_perform(image, request)
    w, h = _size(image)
    return [_box(*_apple_rect(r.boundingBox(), w, h)) for r in request.results() or []]


def _apple_landmarks(image):
    import Vision
    request = Vision.VNDetectFaceLandmarksRequest.alloc().init()
    _apple_perform(image, request)
    faces = request.results() or []
    if not faces or faces[0].landmarks() is None:
        return None
    w, h = _size(image)
    face, marks, points = faces[0], faces[0].landmarks(), {}
    for name, attribute in LANDMARK_REGIONS:
        region = getattr(marks, attribute)()
        if region is None:
            continue
        n = region.pointCount()
        image_points = region.pointsInImageOfSize_((w, h))
        points[name] = [[float(image_points[i].x), float(h - image_points[i].y)] for i in range(n)]
    return {'kutu': _box(*_apple_rect(face.boundingBox(), w, h)), 'noktalar': points}


# ---------- open ----------

# MediaPipe face-mesh indices for each Vision region: same point count, same order. Measured, not drawn: for every
# Vision point on public-domain NASA portraits, the closest mesh point of the matching MediaPipe region (within 0.05 face
# widths). Vision names the eye on the image's left "sol" (leftEye), which is MediaPipe's RIGHT_EYE.
MESH_REGIONS = {
    'yuzHatti': [356, 454, 323, 288, 397, 365, 378, 377, 152, 176, 149, 136, 58, 132, 93, 234, 127],
    'solGoz': [246, 159, 157, 133, 153, 144],
    'sagGoz': [263, 387, 385, 398, 380, 373],
    'solKas': [70, 66, 107, 55, 65, 46],
    'sagKas': [300, 334, 336, 285, 282, 276],
    'burun': [6, 220, 98, 97, 94, 326, 327, 344],
    'burunSirti': [168, 6, 195, 4, 220, 440],
    'ortaHat': [168, 6, 195, 4, 94, 0, 12, 14, 16, 175],
    'disDudak': [40, 39, 37, 0, 267, 269, 270, 291, 321, 405, 17, 84, 91, 61],
    'icDudak': [81, 13, 311, 402, 14, 178],
    'solGozBebegi': [468],
    'sagGozBebegi': [473],
}

_cache = {}


def _open_faces(image):
    cv2 = _require('cv2', 'opencv-python')
    rgb = _pixels(image)
    h, w = rgb.shape[:2]
    if 'yunet' not in _cache:
        # score 0.8: at 0.6 YuNet also boxes faces that are not there (0.64-0.76 on the reference videos)
        _cache['yunet'] = cv2.FaceDetectorYN.create(str(model_file('yunet')), '', (w, h), 0.8, 0.3, 5000)
    detector = _cache['yunet']
    detector.setInputSize((w, h))
    _, found = detector.detect(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR))
    # YuNet's box is taller than Vision's (it takes in the forehead); Vision's is a square centred lower, on the nose.
    # Measured on the reference portraits: side 0.87 of YuNet's height, centre 0.587 of it down
    boxes = []
    for f in found if found is not None else []:
        side = 0.87 * f[3]
        boxes.append(_box(f[0] + f[2] / 2 - side / 2, f[1] + 0.587 * f[3] - side / 2, side, side, guven=float(f[14])))
    return sorted(boxes, key=lambda b: -b['w'] * b['h'])


def _mp_image(image):
    mp = _require('mediapipe', 'mediapipe')
    return mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(_pixels(image)))


def _open_bodies(image):
    _require('mediapipe', 'mediapipe')
    from mediapipe.tasks.python import BaseOptions, vision
    if 'pose' not in _cache:
        options = vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=str(model_file('pose_landmarker'))), num_poses=6)
        _cache['pose'] = vision.PoseLandmarker.create_from_options(options)
    mp_image = _mp_image(image)
    w, h = mp_image.width, mp_image.height
    bodies = []
    for pose in _cache['pose'].detect(mp_image).pose_landmarks:
        # head (0-10), shoulders (11, 12), elbows (13, 14); the box reaches half a shoulder width above the eyes
        pts = np.array([[p.x * w, p.y * h] for p in pose[:15]])
        shoulder = abs(pts[11, 0] - pts[12, 0])
        # Vision's upper-body box is wider and reaches lower than the landmarks; widened to match it roughly
        cx, half = (pts[:, 0].min() + pts[:, 0].max()) / 2, 0.675 * (pts[:, 0].max() - pts[:, 0].min())
        x0, x1 = cx - half, cx + half
        y0 = pts[:11, 1].min() - 0.5 * shoulder
        y1 = y0 + 1.25 * (max(pts[13, 1], pts[14, 1]) - y0)
        x0, y0, x1, y1 = max(0, x0), max(0, y0), min(w, x1), min(h, y1)
        bodies.append(_box(x0, y0, x1 - x0, y1 - y0))
    return bodies


def _open_landmarks(image):
    _require('mediapipe', 'mediapipe')
    from mediapipe.tasks.python import BaseOptions, vision
    if 'face' not in _cache:
        options = vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=str(model_file('face_landmarker'))), num_faces=4)
        _cache['face'] = vision.FaceLandmarker.create_from_options(options)
    mp_image = _mp_image(image)
    w, h = mp_image.width, mp_image.height
    faces = _cache['face'].detect(mp_image).face_landmarks
    if not faces:
        return None
    meshes = [np.array([[p.x * w, p.y * h] for p in face]) for face in faces]
    mesh = max(meshes, key=lambda m: np.ptp(m[:, 0]) * np.ptp(m[:, 1]))
    x0, y0 = mesh.min(axis=0)
    x1, y1 = mesh.max(axis=0)
    points = {name: [[float(mesh[i, 0]), float(mesh[i, 1])] for i in idx] for name, idx in MESH_REGIONS.items()}
    return {'kutu': _box(x0, y0, x1 - x0, y1 - y0), 'noktalar': points}


def _open_subject_mask(image):
    rembg = _require('rembg', 'rembg[cpu]')
    from PIL import Image
    name = os.environ.get('SUBJECT_MODEL', 'birefnet-general-lite')
    if ('rembg', name) not in _cache:
        os.environ.setdefault('U2NET_HOME', str(data_dir('VisionModels') / 'Rembg'))
        _cache[('rembg', name)] = rembg.new_session(name)
    mask = rembg.remove(Image.fromarray(_pixels(image)), session=_cache[('rembg', name)], only_mask=True)
    return np.asarray(mask, dtype=np.float32) / 255


# ---------- public ----------

def subject_mask(image):
    return _apple_subject_mask(image) if backend() == 'apple' else _open_subject_mask(image)


def face_boxes(image):
    return _apple_faces(image) if backend() == 'apple' else _open_faces(image)


def upper_bodies(image):
    return _apple_bodies(image) if backend() == 'apple' else _open_bodies(image)


def face_landmarks(image):
    return _apple_landmarks(image) if backend() == 'apple' else _open_landmarks(image)
