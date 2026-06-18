import os
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-3.5-turbo")

# Character ramps ordered from darkest to lightest
DEFAULT_CHAR_RAMP: str = "@%#*+=-:. "
DETAILED_CHAR_RAMP: str = r"$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\|()1{}[]?-_+~<>i!lI;:,\"^`'. "
BLOCK_CHAR_RAMP: str = "##++==--::.. "
SLASH_CHAR_RAMP: str = r"///\\\\|||---... "
CHAR_RAMPS: dict[str, str] = {
    "default": DEFAULT_CHAR_RAMP,
    "detailed": DETAILED_CHAR_RAMP,
    "block": BLOCK_CHAR_RAMP,
    "slash": SLASH_CHAR_RAMP,
}

MAX_IMAGE_SIZE_BYTES: int = 10 * 1024 * 1024  # 10 MB
MAX_COLS: int = 300
MAX_ROWS: int = 200
