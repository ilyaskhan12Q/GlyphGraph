# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2.0.0] - 2026-06-18

### Added
- **AI Portrait Generation**: Direct text description to colorized ASCII mapping via Pollinations.ai generation pipeline (with optional DALL-E support).
- **Per-Character Color Mode**: Added capability to extract RGB colors from source images and map them 1:1 to characters.
- **WebGL 3D Viewport**: Live interactive renderer using Three.js and custom GLSL post-processing ASCII shaders.
- **Professional Export Controls**: Copy-to-clipboard, raw text file download, and colored PNG canvas generator.
- **CI/CD Integration**: Added GitHub Actions workflow to run backend tests and frontend production builds.

### Changed
- **Zustand State Store**: Upgraded store states to synchronize resolution, contrast, inversion, color mode, and generation modes.
- **API Architecture**: Upgraded FastAPI endpoints (`/api/convert` and `/api/parse`) to handle custom parameters and optional color matrices.
- **Frontend Theme**: Refactored styling into a dark-themed, glassmorphic layout using tailwind custom utility components.

---

## [1.0.0] - 2026-05-03

### Added
- Core image-to-greyscale ASCII translation logic using NumPy matrix calculations.
- Basic API routes served via FastAPI.
- Frontend image upload wrapper with static default configurations.
