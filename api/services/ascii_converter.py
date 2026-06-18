import numpy as np
import cv2
from PIL import Image, ImageEnhance
import io
from config import CHAR_RAMPS, DEFAULT_CHAR_RAMP, MAX_COLS, MAX_ROWS


def image_bytes_to_ascii(
    image_bytes: bytes,
    cols: int = 120,
    contrast: float = 1.0,
    invert: bool = False,
    char_ramp: str = "default",
    return_colors: bool = False,
) -> tuple[list[list[str]], list[list[str]] | None]:
    """
    Convert raw image bytes into a 2D grid of ASCII characters using
    NumPy-vectorized brightness mapping.

    Steps:
    1. Decode image bytes via Pillow (handles JPG, PNG, GIF frame 0).
    2. Apply contrast enhancement.
    3. Resize to the requested column width while preserving aspect ratio,
       accounting for the 2:1 pixel-to-character height ratio of monospace fonts.
    4. Convert to greyscale and normalise to 0-255 with NumPy.
    5. Map each pixel intensity to a character in the selected ramp.

    Args:
    image_bytes: Raw binary image data.
        cols: Target column count (grid density). Clamped to MAX_COLS.
        contrast: Contrast multiplier applied via Pillow (1.0 = unchanged).
        invert: If True, dark pixels map to dense characters (light-on-dark).
        char_ramp: Key from CHAR_RAMPS or custom string.
        return_colors: If True, also returns a 2D grid of hex color strings.

    Returns:
        A tuple: (char_grid, color_grid). color_grid is None if return_colors is False.
    """
    cols = min(int(cols), MAX_COLS)

    # Decode image
    pil_img = Image.open(io.BytesIO(image_bytes))
    # For animated GIFs take first frame
    pil_img.seek(0) if hasattr(pil_img, "seek") else None
    pil_img = pil_img.convert("RGB")

    # Apply contrast
    if contrast != 1.0:
        enhancer = ImageEnhance.Contrast(pil_img)
        pil_img = enhancer.enhance(max(0.1, min(float(contrast), 5.0)))

    # Resize: account for monospace font's ~2:1 height/width ratio
    orig_w, orig_h = pil_img.size
    aspect = orig_h / orig_w
    rows = int(aspect * cols * 0.45)
    rows = max(1, min(rows, MAX_ROWS))
    pil_img = pil_img.resize((cols, rows), Image.LANCZOS)

    # Extract color grid if requested
    color_grid = None
    if return_colors:
        rgb_arr = np.array(pil_img.convert("RGB"))
        color_grid = [[f"#{r:02x}{g:02x}{b:02x}" for r, g, b in row] for row in rgb_arr]

    # Greyscale as numpy array, shape (rows, cols), dtype uint8
    grey: np.ndarray = np.array(pil_img.convert("L"))

    # Select ramp
    ramp: str = CHAR_RAMPS.get(char_ramp, char_ramp if char_ramp else DEFAULT_CHAR_RAMP)
    ramp_len = len(ramp)

    if invert:
        grey = 255 - grey

    # Vectorised mapping: pixel 0-255 -> index into ramp
    indices = (grey.astype(np.float32) / 255.0 * (ramp_len - 1)).astype(np.int32)
    indices = np.clip(indices, 0, ramp_len - 1)

    # Build 2D list of characters
    ramp_array = np.array(list(ramp))
    char_grid: list[list[str]] = ramp_array[indices].tolist()

    return char_grid, color_grid
