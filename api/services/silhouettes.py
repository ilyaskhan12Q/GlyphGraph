"""
Pre-defined ASCII silhouette library used as fallback when an LLM is absent
or fails to produce structured output.
"""

SILHOUETTES: dict[str, list[str]] = {
    "bear": [
        "(\\  /)(\\  /)",
        " \\\\(oo)//  ",
        "  (__)    ",
        "  /  \\   ",
        " /    \\  ",
    ],
    "tree": [
        "    /\\    ",
        "   /  \\   ",
        "  / ** \\  ",
        " /  **  \\ ",
        "/________\\",
        "    ||    ",
        "    ||    ",
    ],
    "cat": [
        " /\\_____/\\",
        "(  o   o  )",
        " =( Y )=  ",
        "  )   (   ",
        " (_)-(_)  ",
    ],
    "house": [
        "    /\\    ",
        "   /  \\   ",
        "  / ** \\  ",
        " /______\\ ",
        " |  []  | ",
        " |______|  ",
    ],
    "cube": [
        "  +------+",
        " /|     /|",
        "+------+ |",
        "| +----|-+",
        "|/     |/ ",
        "+------+  ",
    ],
    "fish": [
        "><((((*>   ",
    ],
    "arrow": [
        "  ->->->",
    ],
    "mountain": [
        "      /\\      ",
        "     /  \\     ",
        "    / ** \\    ",
        "   /      \\   ",
        "  /________\\  ",
    ],
}

DEFAULT_SILHOUETTE_KEYS: list[str] = list(SILHOUETTES.keys())
