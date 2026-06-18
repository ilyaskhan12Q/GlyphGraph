"""
Natural language parser service.

When an OPENAI_API_KEY is present, this module uses the OpenAI Chat API to
extract a structured subject and preferred character set from a free-form
English description (e.g. "a standing bear made of slashes").

If no API key is configured, it falls back to simple keyword matching against
the pre-defined silhouette library.
"""

import re
from config import OPENAI_API_KEY, OPENAI_MODEL, CHAR_RAMPS
from services import silhouettes as sil_lib

_OPENAI_AVAILABLE = bool(OPENAI_API_KEY)

if _OPENAI_AVAILABLE:
    from openai import OpenAI

    _client = OpenAI(api_key=OPENAI_API_KEY)

_CHAR_KEYWORDS: dict[str, str] = {
    "slash": "slash",
    "block": "block",
    "detailed": "detailed",
    "dot": "default",
    "star": "default",
    "hash": "block",
}


def _keyword_fallback(text: str) -> dict:
    """
    Lightweight keyword-based fallback parser.

    Scans the input text for known subject nouns matching the silhouette
    library keys, and for character-set keywords.
    """
    text_lower = text.lower()

    # Detect subject
    subject = "unknown"
    for key in sil_lib.DEFAULT_SILHOUETTE_KEYS:
        if key in text_lower:
            subject = key
            break

    # Detect character ramp preference
    char_ramp = "default"
    for keyword, ramp_key in _CHAR_KEYWORDS.items():
        if keyword in text_lower:
            char_ramp = ramp_key
            break

    # Pull silhouette lines or indicate generation needed
    lines = sil_lib.SILHOUETTES.get(subject, [])
    return {
        "subject": subject,
        "char_ramp": char_ramp,
        "lines": lines,
        "source": "fallback",
    }


async def parse_text_to_subject(text: str) -> dict:
    """
    Parse a plain-English description into structured metadata.

    Returns a dict with:
        subject  - human-readable noun (e.g. "bear")
        char_ramp - key from CHAR_RAMPS (e.g. "slash")
        lines    - list of ASCII art lines (from library or model)
        source   - "openai" | "fallback"
    """
    if not text or not text.strip():
        return {"subject": "unknown", "char_ramp": "default", "lines": [], "source": "fallback"}

    if not _OPENAI_AVAILABLE:
        return _keyword_fallback(text)

    system_prompt = (
        "You are an ASCII art assistant. "
        "Given a plain-English description, respond ONLY with valid JSON containing:\n"
        '  "subject": single-word noun (e.g. "bear"),\n'
        '  "char_ramp": one of ["default", "detailed", "block", "slash"],\n'
        '  "lines": array of ASCII art strings representing the subject.\n'
        "Use only printable ASCII characters, no emojis."
    )

    try:
        response = _client.chat.completions.create(
            model=OPENAI_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": text},
            ],
            temperature=0.7,
            max_tokens=512,
            response_format={"type": "json_object"},
        )
        raw = response.choices[0].message.content or "{}"
        import json

        data = json.loads(raw)
        return {
            "subject": data.get("subject", "unknown"),
            "char_ramp": data.get("char_ramp", "default"),
            "lines": data.get("lines", []),
            "source": "openai",
        }
    except Exception:
        # Network error, rate limit, parse failure, etc. -> fall back gracefully
        return _keyword_fallback(text)
