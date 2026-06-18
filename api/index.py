"""
GlyphGraph API - FastAPI Application

Endpoints:
  POST /api/convert  - Image bytes -> 2D ASCII character grid
  POST /api/parse    - Plain-English string -> subject metadata + ASCII lines
"""

import sys
import os

# Allow relative imports when running as a Vercel serverless function
sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
import uvicorn

from config import MAX_IMAGE_SIZE_BYTES, CHAR_RAMPS
from services.ascii_converter import image_bytes_to_ascii
from services.nlp_parser import parse_text_to_subject
from services.image_generator import generate_image_from_prompt

app = FastAPI(
    title="GlyphGraph API",
    description="ASCII art generation via image processing and natural language parsing.",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# ---------------------------------------------------------------------------
# CORS
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict to your frontend domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Request / Response models
# ---------------------------------------------------------------------------
class ConvertResponse(BaseModel):
    grid: list[list[str]] = Field(description="2D array of ASCII characters, row-major.")
    colors: list[list[str]] | None = Field(default=None, description="2D array of hex color strings, row-major.")
    rows: int
    cols: int


class ParseRequest(BaseModel):
    text: str = Field(min_length=1, max_length=500)
    mode: str = Field(default="silhouette", description="'silhouette' or 'ai_portrait'")
    cols: int = Field(default=80, ge=10, le=300)
    contrast: float = Field(default=1.0, ge=0.1, le=5.0)
    char_ramp: str = Field(default="default")


class ParseResponse(BaseModel):
    subject: str
    char_ramp: str
    lines: list[str]
    colors: list[list[str]] | None = Field(default=None, description="2D array of hex color strings, row-major.")
    source: str = Field(description="'openai', 'fallback', or 'ai_portrait'")
    image_url: str | None = Field(default=None, description="URL of generated image if generated.")


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------
@app.get("/api/health")
async def health() -> dict:
    """Simple liveness probe."""
    return {"status": "ok"}


# ---------------------------------------------------------------------------
# /api/convert  -  Image -> ASCII grid
# ---------------------------------------------------------------------------
@app.post("/api/convert", response_model=ConvertResponse)
async def convert_image(
    file: UploadFile = File(..., description="JPG, PNG, or GIF image to convert."),
    cols: int = Form(default=120, ge=10, le=300),
    contrast: float = Form(default=1.0, ge=0.1, le=5.0),
    invert: bool = Form(default=False),
    char_ramp: str = Form(default="default"),
    return_colors: bool = Form(default=False),
) -> ConvertResponse:
    """
    Convert an uploaded image to a 2D ASCII character grid.

    - **file**: binary image (JPG / PNG / GIF, max 10 MB)
    - **cols**: grid column count (density) - 10 to 300
    - **contrast**: contrast multiplier (0.1 - 5.0, 1.0 = unchanged)
    - **invert**: flip luminosity mapping
    - **char_ramp**: character set name ("default", "detailed", "block", "slash") or custom string
    - **return_colors**: whether to return character colors
    """
    # Validate file size
    image_bytes = await file.read()
    if len(image_bytes) > MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds maximum allowed size of 10 MB.")

    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    try:
        grid, colors = image_bytes_to_ascii(
            image_bytes=image_bytes,
            cols=cols,
            contrast=contrast,
            invert=invert,
            char_ramp=char_ramp,
            return_colors=return_colors,
        )
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Image processing failed: {str(exc)}")

    return ConvertResponse(
        grid=grid, 
        colors=colors,
        rows=len(grid), 
        cols=len(grid[0]) if grid else 0
    )


# ---------------------------------------------------------------------------
# /api/parse  -  Plain English -> subject metadata or AI portrait
# ---------------------------------------------------------------------------
@app.post("/api/parse", response_model=ParseResponse)
async def parse_text(body: ParseRequest) -> ParseResponse:
    """
    Parse a plain-English description of an ASCII art subject.

    - **text**: free-form description (e.g. "a standing bear made of slashes")
    - **mode**: "silhouette" (local library) or "ai_portrait" (image generated from text then processed to ASCII)
    """
    if body.mode == "ai_portrait":
        try:
            # Generate the image
            image_bytes, image_url = generate_image_from_prompt(body.text)
            
            # Convert the image to ASCII (with colors!)
            grid, colors = image_bytes_to_ascii(
                image_bytes=image_bytes,
                cols=body.cols,
                contrast=body.contrast,
                invert=False,
                char_ramp=body.char_ramp,
                return_colors=True,
            )
            
            lines = ["".join(row) for row in grid]
            return ParseResponse(
                subject=body.text,
                char_ramp=body.char_ramp,
                lines=lines,
                colors=colors,
                source="ai_portrait",
                image_url=image_url,
            )
        except Exception as exc:
            raise HTTPException(status_code=500, detail=f"AI portrait generation failed: {str(exc)}")

    # Default silhouette mode
    try:
        result = await parse_text_to_subject(body.text)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Parsing failed: {str(exc)}")

    return ParseResponse(**result)


# ---------------------------------------------------------------------------
# /api/ramps  -  List available character ramps
# ---------------------------------------------------------------------------
@app.get("/api/ramps")
async def list_ramps() -> dict:
    """Return available character ramp names and their strings."""
    return {"ramps": {k: v for k, v in CHAR_RAMPS.items()}}


# ---------------------------------------------------------------------------
# Dev entrypoint
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    uvicorn.run("index:app", host="0.0.0.0", port=8000, reload=True)
