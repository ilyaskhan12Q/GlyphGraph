# Contributing to GlyphGraph

Thank you for your interest in contributing to GlyphGraph.

---

## Branch Strategy

| Branch                    | Purpose                                         |
|---------------------------|--------------------------------------------------|
| `main`                    | Production branch. Protected, auto-deploys.      |
| `develop`                 | Integration branch. Features merge here first.   |
| `feature/<short-name>`    | New feature development.                         |
| `fix/<short-name>`        | Bug fix branches.                                |

---

## Submitting a Pull Request

1. Fork the repository and create a branch from `develop`.
2. Write clear, descriptive commit messages. Use the imperative mood
   (e.g., "Add color mode to converter", not "Added color mode").
3. Add or update tests for any changed behaviour.
4. Ensure `api/` tests pass and the frontend builds without errors.
5. Open a PR against `develop` with a clear description of the change.
6. A maintainer will review and merge.

---

## Development Setup

### Backend (Python)

```bash
cd api
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python index.py                 # http://localhost:8000
```

API documentation is auto-generated at `http://localhost:8000/api/docs`.

### Frontend (React + Vite)

```bash
cd client
npm install
npm run dev                     # http://localhost:5173
```

---

## Code Standards

- **Python**: Follow PEP 8. Use type hints on all function signatures and
  return types. Keep functions under 40 lines where practical.
- **TypeScript**: Strict mode is enabled in `tsconfig.json`. Prefer explicit
  types over `any`.
- **CSS**: Component-level classes are defined in `index.css` using Tailwind
  `@apply` directives. Avoid inline styles except for dynamic values.
- **Commits**: Use the imperative mood. No emojis in commit messages,
  documentation, or the UI.
- **Naming**: Use `snake_case` for Python, `camelCase` for TypeScript
  variables and functions, `PascalCase` for React components.

---

## Project Layout

```
api/                 Python FastAPI backend
  services/          Business logic (converter, parser, generator)
  config.py          Environment and ramp configuration
  index.py           Route definitions and Pydantic models

client/              React frontend
  src/
    api/             API client functions
    components/      UI components (one file per component)
    store/           Zustand state management
```

---

## Testing

```bash
# Backend
cd api
pytest

# Frontend
cd client
npm test
```

---

## Reporting Issues

Open a GitHub issue with the following information:

- Steps to reproduce the problem.
- Expected behaviour vs. actual behaviour.
- Browser and OS version (for frontend issues).
- Python version and relevant environment details (for backend issues).
