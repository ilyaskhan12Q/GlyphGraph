# GlyphGraph

A professional-grade web suite for generating ASCII art from images, natural
language descriptions, and 3D models. Supports AI-powered portrait generation,
full-color character mapping, and real-time 3D ASCII rendering through custom
WebGL shaders.

---

## Features

### Image to ASCII
Upload JPG, PNG, GIF, WebP, or BMP files and receive a real-time character
grid. Controls are provided for resolution (column count), contrast
adjustment, luminosity inversion, and character ramp selection. Color mode
preserves the original image colors on a per-character basis.

### Text to ASCII (AI Portrait)
Describe any subject in plain English. The system generates a photorealistic
image from the description using Pollinations.ai (or OpenAI DALL-E when an API
key is configured), then converts the generated image into a colorized ASCII
portrait. A fallback silhouette library is available for offline use.

### 3D ASCII Viewport
Interactive rotation and scaling of GLTF/GLB models rendered through a custom
post-processing ASCII fragment shader built on Three.js and React Three Fiber.
Upload your own models or explore the default torus knot demo.

### Export
Copy the output to clipboard, download as `.txt` for terminal display, or
export as `.png` with per-character color rendering on a dark background.

---

## Repository Structure

```
/
|- .gitignore                Root-level ignore rules
|- LICENSE                   MIT license
|- README.md                 This file
|- CONTRIBUTING.md           Contribution guidelines
|- SECURITY.md               Vulnerability reporting policy
|- vercel.json               Vercel deployment configuration
|- prd_rl_ascii_generator.md.resolved   Product requirements (RL research)
|
|- api/                      Python FastAPI backend
|  |- index.py               Application entrypoint and route definitions
|  |- config.py              Environment variables and character ramp config
|  |- requirements.txt       Python dependencies
|  |- services/
|     |- ascii_converter.py  Image bytes to ASCII grid (NumPy vectorised)
|     |- nlp_parser.py       Plain English to subject metadata (OpenAI/fallback)
|     |- silhouettes.py      Pre-defined ASCII silhouette library
|     |- image_generator.py  Text to image via Pollinations.ai or DALL-E
|
|- client/                   React (Vite) frontend
|  |- index.html             HTML entry point
|  |- package.json           Node dependencies and scripts
|  |- tsconfig.json          TypeScript configuration
|  |- tailwind.config.js     TailwindCSS theme and color tokens
|  |- postcss.config.js      PostCSS plugin chain
|  |- src/
|     |- main.tsx            React DOM bootstrap
|     |- App.tsx             Root component with tabbed navigation
|     |- index.css           Global styles, design tokens, component classes
|     |- store/index.ts      Zustand state management
|     |- api/client.ts       API client functions
|     |- components/
|        |- ImageAsciiView.tsx      Image upload and conversion UI
|        |- TextAsciiView.tsx       Text input and AI portrait UI
|        |- ThreeDAsciiViewport.tsx  3D model viewer with ASCII shader
|        |- ExportControls.tsx      Copy, download .txt, download .png
|
|- docs/
|  |- algorithm.md           Character-mapping algorithm documentation
```

---

## Architecture

```
Browser (React + Vite + Three.js)
        |
        | HTTP (REST / JSON)
        v
FastAPI Backend (Vercel Serverless or local)
  POST /api/convert   <-- image bytes          --> ASCII grid + optional color grid
  POST /api/parse     <-- text + mode          --> ASCII lines + color grid
  GET  /api/ramps     <-- GET                  --> available character ramps
  GET  /api/health    <-- GET                  --> liveness probe
```

The `/api/parse` endpoint supports two modes:

- `silhouette` -- Keyword matching against the built-in silhouette library, or
  structured JSON generation via OpenAI Chat API when a key is configured.
- `ai_portrait` -- Generates a photorealistic image from the prompt using
  Pollinations.ai (free, no API key) or DALL-E, then converts it through the
  same NumPy-vectorised pipeline used by `/api/convert`, returning both the
  character grid and per-character hex color data.

---

## Prerequisites

- Node.js >= 18
- Python >= 3.11
- (Optional) An OpenAI API key for AI-driven text parsing and DALL-E images

---

## Installation

### Backend

```bash
cd api
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file (optional):

```bash
OPENAI_API_KEY=sk-...        # enables AI text parsing and DALL-E
OPENAI_MODEL=gpt-3.5-turbo   # override the default model
```

Start the development server:

```bash
python index.py               # runs on http://localhost:8000
```

Interactive API docs are available at `http://localhost:8000/api/docs`.

### Frontend

```bash
cd client
npm install
npm run dev                   # runs on http://localhost:5173
```

---

## Environment Variables

| Variable        | Required | Description                                       |
|-----------------|----------|---------------------------------------------------|
| `OPENAI_API_KEY`| No       | Enables AI text parsing and DALL-E image generation |
| `OPENAI_MODEL`  | No       | Override model (default: `gpt-3.5-turbo`)          |

Store these in Vercel project settings for production deployments.

---

## API Reference

### POST /api/convert

Convert an uploaded image to a 2D ASCII character grid.

| Parameter      | Type    | Default   | Description                          |
|----------------|---------|-----------|--------------------------------------|
| `file`         | File    | required  | JPG, PNG, GIF, WebP, or BMP image   |
| `cols`         | int     | 120       | Grid column count (10-300)           |
| `contrast`     | float   | 1.0       | Contrast multiplier (0.1-5.0)       |
| `invert`       | bool    | false     | Flip luminosity mapping              |
| `char_ramp`    | string  | default   | Character set name or custom string  |
| `return_colors`| bool    | false     | Include per-character hex color grid |

### POST /api/parse

Parse a text description into ASCII art.

| Parameter   | Type    | Default     | Description                              |
|-------------|---------|-------------|------------------------------------------|
| `text`      | string  | required    | Free-form description (1-500 chars)      |
| `mode`      | string  | silhouette  | `silhouette` or `ai_portrait`            |
| `cols`      | int     | 80          | Grid column count for AI portrait mode   |
| `contrast`  | float   | 1.0         | Contrast multiplier for AI portrait mode |
| `char_ramp` | string  | default     | Character set name                       |

### GET /api/ramps

Returns available character ramp names and their character strings.

### GET /api/health

Simple liveness probe returning `{"status": "ok"}`.

---

## Deployment (Vercel)

1. Import the repository into Vercel.
2. Add environment variables in the Vercel dashboard.
3. Every push to `main` triggers an automated deployment via `vercel.json`.

The backend runs as a Vercel Python serverless function. The frontend can be
deployed separately or served as static assets.

---

## Technology Stack

| Layer     | Technology                                                    |
|-----------|---------------------------------------------------------------|
| Frontend  | React 19, TypeScript, Vite, TailwindCSS, Zustand             |
| 3D Engine | Three.js, React Three Fiber, custom GLSL ASCII shader        |
| Backend   | Python 3.11+, FastAPI, NumPy, Pillow, OpenCV                 |
| AI        | OpenAI API (optional), Pollinations.ai (free image generation)|
| Hosting   | Vercel (serverless Python + static frontend)                  |

---

## License

MIT -- see [LICENSE](LICENSE).
