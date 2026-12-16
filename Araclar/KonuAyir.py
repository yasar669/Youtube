# KonuAyir: cuts the main subject of a photo (person, object) out of its background (shared tool, Rule 9).
# Writes <output.png> with a transparent background and the face boxes (pixels, origin top left) to <output>.json next to
# it, and prints the same JSON:
#   {"genislik": 800, "yukseklik": 1000, "yuzler": [{"h": .., "w": .., "x": .., "y": ..}]}
# genislik / yukseklik are the picture's size times the scale, not rounded; the PNG is that size rounded up.
# The models come from Ortak/VisionModels.py (VISION_BACKEND=apple or open):
#   apple  (the default on a Mac) gives the earlier Swift tool's result: the picture is decoded by Core Image, which keeps
#          JPEG colours a little outside 0-1 until the end; the mask becomes alpha the way Core Image blended it
#          (coreimage_alpha); the scaling is Core Image's Lanczos (below).
#   open   decodes with Pillow (EXIF orientation applied, an embedded ICC profile converted to sRGB) and does the same
#          arithmetic.
# Scaling (the optional long edge): Lanczos-3 widened by the scale, on premultiplied colour in linear light, with the
# outside of the picture transparent; rows are counted from the bottom as in Core Image, so when the height does not
# scale to whole pixels the part row is the top one.
# Usage (repo root): python -I Araclar/KonuAyir.py <input> <output.png> [long_edge_px]
import io
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps, PngImagePlugin

try:
    from PIL import ImageCms
except ImportError:  # a Pillow built without LittleCMS: embedded profiles are ignored
    ImageCms = None

sys.path.insert(0, str(Path(__file__).resolve().parent / 'Ortak'))
import VisionModels  # noqa: E402

# Core Image keeps intermediate images in half floats; a smaller alpha is stored as zero and its colour is lost
HALF_ZERO = 3e-8


def fail(message, code=1):
    print(message, file=sys.stderr)
    raise SystemExit(code)


def coreimage_pixels(path):
    """Straight-alpha sRGB RGBA (float32) decoded by Core Image as the Swift tool read it: EXIF orientation applied,
    colour managed to sRGB, JPEG colours not clipped to 0-1."""
    import Quartz
    from Foundation import NSDictionary, NSURL
    url = NSURL.fileURLWithPath_(str(Path(path).resolve()))
    options = NSDictionary.dictionaryWithObject_forKey_(True, Quartz.kCIImageApplyOrientationProperty)
    image = Quartz.CIImage.imageWithContentsOfURL_options_(url, options)
    if image is None:
        fail('Resim okunamadi')
    extent = image.extent()
    w, h = int(extent.size.width), int(extent.size.height)
    rgba = np.empty((h, w, 4), np.float32)
    srgb = Quartz.CGColorSpaceCreateWithName(Quartz.kCGColorSpaceSRGB)
    Quartz.CIContext.context().render_toBitmap_rowBytes_bounds_format_colorSpace_(image, rgba, w * 16, extent, Quartz.kCIFormatRGBAf, srgb)
    alpha = rgba[..., 3]
    if (alpha < 1).any():  # Core Image renders premultiplied colour
        np.divide(rgba[..., :3], alpha[..., None], out=rgba[..., :3], where=alpha[..., None] > 0)
    return rgba


def pillow_pixels(path):
    """Straight-alpha sRGB RGBA (float32) decoded by Pillow: EXIF orientation applied, an embedded ICC profile converted
    to sRGB (Core Image does the same; VisionModels.load_rgb leaves the profile out)."""
    try:
        image = Image.open(path)
    except OSError:
        fail('Resim okunamadi')
    with image:
        icc = image.info.get('icc_profile')
        transparent = 'A' in image.getbands() or 'transparency' in image.info
        image = ImageOps.exif_transpose(image)
        if image.mode not in ('RGB', 'RGBA', 'L', 'CMYK'):
            image = image.convert('RGBA' if transparent else 'RGB')
        if icc and ImageCms is not None:
            try:
                profile = ImageCms.ImageCmsProfile(io.BytesIO(icc))
                image = ImageCms.profileToProfile(image, profile, ImageCms.createProfile('sRGB'), outputMode='RGBA' if image.mode == 'RGBA' else 'RGB')
            except (OSError, ValueError, ImageCms.PyCMSError):
                pass  # an unreadable profile: the colours are taken as sRGB
        return np.asarray(image.convert('RGBA'), np.float32) / 255


def to_linear(v):
    """sRGB to linear light, extended past 0-1 by mirroring (as Core Image does)."""
    a = np.abs(v)
    return np.copysign(np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4), v).astype(np.float32)


def from_linear(v):
    a = np.abs(v)
    return np.copysign(np.where(a <= 0.0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - 0.055), v).astype(np.float32)


def lanczos_taps(n_in, n_out, step, from_end):
    """Source indices and weights of a Lanczos-3 downscale along one axis: an output pixel every `step` source pixels,
    the window widened by `step`, the weights summing to one over the whole window so that the outside of the picture
    counts as transparent. from_end lays the output pixels from the far edge (Core Image's rows start at the bottom)."""
    support = 3 * step
    centres = (np.arange(n_out) + 0.5) * step
    if from_end:
        centres = n_in - centres[::-1]
    index = np.floor(centres - support).astype(np.int64)[:, None] + np.arange(int(math.ceil(2 * support)) + 2)
    x = (index + 0.5 - centres[:, None]) / step
    weights = np.sinc(x) * np.sinc(x / 3) * (np.abs(x) < 3)
    weights /= weights.sum(axis=1, keepdims=True)
    weights[(index < 0) | (index >= n_in)] = 0
    return np.clip(index, 0, n_in - 1), weights.astype(np.float32)


def resample(plane, rows, columns):
    (row_index, row_weights), (column_index, column_weights) = rows, columns
    tall = np.zeros((len(row_index), plane.shape[1]), np.float32)
    for k in range(row_weights.shape[1]):
        tall += row_weights[:, k, None] * plane[row_index[:, k]]
    out = np.zeros((len(row_index), len(column_index)), np.float32)
    for k in range(column_weights.shape[1]):
        out += column_weights[:, k] * tall[:, column_index[:, k]]
    return out


def number(v):
    """A JSON number written as the Swift tool wrote it: 800, not 800.0."""
    v = float(v)
    return int(v) if v.is_integer() else v


def main():
    if len(sys.argv) < 3:
        fail('Kullanim: KonuAyir <girdi> <cikti.png> [uzun_kenar_piksel]', 2)
    source, target = sys.argv[1], Path(sys.argv[2])
    try:
        long_edge = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
    except ValueError:
        long_edge = 0.0

    rgba = coreimage_pixels(source) if VisionModels.backend() == 'apple' else pillow_pixels(source)
    h, w = rgba.shape[:2]
    mask = VisionModels.subject_mask(source)
    if mask.shape != (h, w):
        mask = np.asarray(Image.fromarray(mask).resize((w, h), Image.BILINEAR))
    alpha = VisionModels.coreimage_alpha(mask) * rgba[..., 3]

    scale = min(1.0, long_edge / max(w, h)) if long_edge > 0 else 1.0
    if scale < 1:
        # the PNG covers the scaled picture rounded up to whole pixels
        out_w, out_h = (math.ceil(round(n * scale, 9)) for n in (w, h))
        rows, columns = lanczos_taps(h, out_h, 1 / scale, True), lanczos_taps(w, out_w, 1 / scale, False)
        colour = np.dstack([resample(to_linear(rgba[..., c]) * alpha, rows, columns) for c in range(3)])
        alpha = resample(alpha, rows, columns)
        seen = alpha > HALF_ZERO
        colour = np.where(seen[..., None], from_linear(colour / np.where(seen, alpha, 1)[..., None]), 0)
    else:
        colour = np.where((alpha > HALF_ZERO)[..., None], rgba[..., :3], 0)
    pixels = np.floor(np.clip(np.dstack([colour, alpha]), 0, 1) * 255 + 0.5).astype(np.uint8)
    png = PngImagePlugin.PngInfo()
    png.add(b'sRGB', b'\x00')  # as Core Image tagged it
    Image.fromarray(pixels).save(target, pnginfo=png)

    faces = [{k: number(face[k] * scale) for k in ('x', 'y', 'w', 'h')} for face in VisionModels.face_boxes(source)]
    info = {'genislik': number(w * scale), 'yukseklik': number(h * scale), 'yuzler': faces}
    text = json.dumps(info, indent=2, sort_keys=True, separators=(',', ' : '))
    target.with_suffix('.json').write_text(text, encoding='utf-8')
    print(text)


if __name__ == '__main__':
    main()
