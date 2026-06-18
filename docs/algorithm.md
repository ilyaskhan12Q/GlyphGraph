# Character Mapping Algorithm

## Overview

GlyphGraph converts image pixel data into a printable character grid by mapping
each pixel's luminosity (brightness) to a character drawn from an ordered
"character ramp": a string of ASCII characters arranged from visually
dense/dark to sparse/light.

When color mode is enabled, the converter additionally extracts per-pixel RGB
values from the resized image and returns them as a parallel hex color grid,
allowing the frontend to render each character in its original image color.

---

## Pipeline

### 1. Image Decoding and Pre-processing

The raw binary data is decoded via Pillow, which supports JPG, PNG, GIF
(first frame only), WebP, and BMP. The image is converted to the RGB colour
space to ensure a consistent three-channel input regardless of source format
(e.g., RGBA or palette-mode PNGs are normalised).

### 2. Contrast Enhancement

An optional contrast multiplier (range 0.1 - 5.0, default 1.0) is applied
before resizing using `PIL.ImageEnhance.Contrast`. Enhancing contrast before
downsampling improves edge detail retention in the final character grid.

### 3. Aspect-Ratio Correct Resizing

The target column count (grid density) is clamped to [10, 300]. The row count
is derived from the original image aspect ratio with a correction factor of
0.45 to compensate for the approximately 2:1 height-to-width character cell
ratio inherent in monospace fonts:

```
rows = aspect_ratio * cols * 0.45
```

The image is then downsampled to (cols, rows) using the LANCZOS resampling
filter, which is the highest quality algorithm available in Pillow and
produces minimal aliasing.

### 4. Color Extraction (Optional)

When color mode is enabled, the resized RGB image is converted to a NumPy
array of shape `(rows, cols, 3)`. Each pixel's RGB triplet is formatted as a
hex string (`#rrggbb`) and stored in a 2D list matching the character grid
dimensions. This step occurs before greyscale conversion to preserve the
original color information.

### 5. Greyscale Conversion and Normalisation

The resized image is converted to a single-channel greyscale array via
`Image.convert("L")` and transferred to a NumPy array of dtype `uint8`,
producing a 2D matrix of shape `(rows, cols)` where each element is an
intensity value in [0, 255].

If inversion is requested, the matrix is transformed:

```
grey = 255 - grey
```

This causes dense characters to represent bright pixels (suitable for
light-on-dark terminal themes).

### 6. Vectorised Character Mapping

Each intensity value is scaled to an integer index into the character ramp
using a single NumPy expression, avoiding any Python-level loops:

```python
indices = (grey.astype(float32) / 255.0 * (ramp_len - 1)).astype(int32)
indices = np.clip(indices, 0, ramp_len - 1)
```

The ramp is converted to a NumPy character array so that indexing is a
vectorised gather operation:

```python
ramp_array = np.array(list(ramp))
char_grid = ramp_array[indices].tolist()
```

This produces the final 2D list of single-character strings.

---

## Character Ramps

| Name       | Characters | Description                                  |
|------------|------------|----------------------------------------------|
| `default`  | 10         | Standard ramp suitable for most images       |
| `detailed` | 70         | High-fidelity mapping preserving fine tones  |
| `block`    | 13         | Bold block style with prominent edges        |
| `slash`    | 18         | Slash/pipe characters for a line-art look    |

Users may also supply a custom ramp string directly from the client.

---

## AI Portrait Pipeline

When the user provides a text prompt in AI portrait mode, the system follows
an extended pipeline:

1. The text prompt is sent to Pollinations.ai (or OpenAI DALL-E if an API key
   is configured) to generate a 512x512 photorealistic image.
2. The generated image bytes are fed into the standard converter pipeline
   described above with `return_colors=True`.
3. The resulting character grid and color grid are returned to the frontend,
   which renders each character as a colored `<span>` element.

This approach allows the system to generate ASCII art of any subject without
requiring a pre-built silhouette library.

---

## Performance

NumPy vectorisation ensures that the per-pixel mapping loop runs entirely in
compiled C code. Processing a 120-column grid from a 1 MP image (before
resizing) completes in under 50 ms on a single CPU core, well within the
Vercel serverless function timeout budget.

The color extraction step adds approximately 10-20 ms overhead due to the
Python-level hex string formatting loop. For grids exceeding 200 columns, this
remains under 100 ms total.
