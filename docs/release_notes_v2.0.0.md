# Release Notes - GlyphGraph v2.0.0

GlyphGraph v2.0.0 represents a major upgrade, transforming the codebase from a
basic greyscale converter to a complete full-stack suite featuring AI-driven
portrait generation, color output, and interactive 3D rendering.

---

## Key Features

### 1. Colorized ASCII Art
The vectorised conversion engine now extracts red, green, and blue (RGB)
triplets alongside luminosity metrics. The frontend maps these to individual character spans, preserving visual colors.

### 2. Natural Language AI Portraits
Users can type plain English descriptions to create ASCII portraits. The
backend fetches high-resolution, context-accurate images from Pollinations.ai or DALL-E, then translates them into colorized character arrays.

### 3. GLSL Post-Processing 3D Viewport
Added an interactive Three.js component that loads GLTF/GLB models. A custom
post-processing fragment shader dynamically processes the coordinates and lighting into real-time ASCII characters.

### 4. Direct Visual Export
Enables direct export of colorized text canvas as high-resolution PNG images
on dark backgrounds, ready for external use.

---

## Upgrade Guide

### Backend Migration
Dependencies in `api/requirements.txt` have changed. Ensure you reinstall
before booting the server:

```bash
cd api
source .venv/bin/activate
pip install -r requirements.txt
```

### Frontend Configuration
The frontend project now utilizes standard configuration variables in `client/.env.local`. Specify target endpoints:

```bash
VITE_API_URL=http://localhost:8000
```
