"""Prepare a display derivative of the registered six-inch Victorian mosaic."""
from pathlib import Path

from PIL import Image

archive = Path(__file__).resolve().parents[1] / "dist/data/historical"
source = archive / "os-gosport-peninsula-six-inch.jpg"
destination = archive / "os-gosport-peninsula-six-inch-resampled.webp"

with Image.open(source) as scan:
    # The registered mosaic is monochrome. Keep black and paper white fixed.
    # A mild monotonic curve improves faint ink contrast without adding halos.
    curve = [round(255 * (level / 255) ** 1.18) for level in range(256)]
    gray = scan.convert("L").point(curve)
    # Bilinear interpolation cannot overshoot or ring around ink strokes.
    sampled = gray.resize((gray.width * 2, gray.height * 2), Image.Resampling.BILINEAR)
    sampled.save(destination, quality=90, method=6)

# Original pixel → registered overview pixel. Fitted using archival-to-archival
# matches. Held-out match RMS was 0.24 overview pixels, not absolute accuracy.
import hashlib
import sys
from PIL import ImageOps

original = Path(sys.argv[1])
if hashlib.sha256(original.read_bytes()).hexdigest() != "26d489a2ff6d8ad97cba381ec0927e457a9c00a5f1630344b9612252987b5183":
    raise ValueError("Unexpected Commons Sheet 083 bytes")
a, b, c = 0.21304944003555673, -0.00013705570389438426, 438.53785312093345
d, e, f = 0.0003348713956647888, 0.2128594497439079, 380.2047811710344
det = a*e-b*d
left, top, right, bottom = 800, 1000, 1700, 1530
x, y = left-c, top-f
with Image.open(original) as original_scan:
    registered = original_scan.convert("L").transform(
        ((right-left)*4,(bottom-top)*4), Image.Transform.AFFINE,
        (e/(4*det), -b/(4*det), (e*x-b*y)/det,
         -d/(4*det), a/(4*det), (a*y-d*x)/det),
        Image.Resampling.BICUBIC)
    ImageOps.autocontrast(registered, cutoff=(0.2, 0)).save(
        archive / "os-hampshire-083-native-alverstoke.webp", quality=92, method=6)
