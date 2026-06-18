# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| 2.x     | Yes       |
| 1.x     | No        |

---

## Reporting Vulnerabilities

If you discover a security vulnerability in GlyphGraph, please do NOT open a
public GitHub issue.

Report it privately by emailing: **security@glyphgraph.example.com**

Include as much detail as possible:

- A description of the vulnerability and its potential impact.
- Steps to reproduce the issue (proof of concept if available).
- Affected versions or components.

We will acknowledge receipt within 48 hours and aim to issue a patch within 14
days for critical issues.

---

## Scope

The following components are in scope for security reports:

- FastAPI backend endpoints (`/api/convert`, `/api/parse`, `/api/ramps`)
- Environment variable handling and secret exposure
- Client-side file upload validation and data processing
- Image processing pipeline (Pillow, NumPy, OpenCV)
- External API integrations (OpenAI, Pollinations.ai)
- CORS configuration and request origin handling

---

## Out of Scope

- Third-party dependencies (report directly to their maintainers)
- Issues already publicly disclosed
- Denial-of-service attacks against development servers
- Social engineering attacks

---

## Security Considerations

### API Keys
OpenAI API keys are loaded from environment variables and are never exposed to
the client. The `.env` file is excluded from version control via `.gitignore`.

### File Uploads
Uploaded images are validated for size (max 10 MB) and processed entirely in
memory. No uploaded files are persisted to disk.

### CORS
The backend allows all origins by default for development convenience. In
production deployments, restrict `allow_origins` to your frontend domain.

### External Requests
The AI portrait feature makes outbound HTTP requests to Pollinations.ai or
OpenAI. These requests contain only the user-provided text prompt and do not
transmit any uploaded image data or user credentials.
