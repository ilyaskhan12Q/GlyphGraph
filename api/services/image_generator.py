"""
Image generation service using Pollinations.ai (free, no-key)
or OpenAI DALL-E if an API key is present.
"""

import urllib.request
import urllib.parse
import logging
from config import OPENAI_API_KEY

logger = logging.getLogger(__name__)

def generate_image_from_prompt(prompt: str) -> tuple[bytes, str]:
    """
    Generate an image from a text prompt.
    
    Args:
        prompt: Plain English description of the image.
        
    Returns:
        A tuple of (image_bytes, image_url).
    """
    # 1. Try OpenAI DALL-E if key is available
    if OPENAI_API_KEY:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=OPENAI_API_KEY)
            response = client.images.generate(
                model="dall-e-2",
                prompt=prompt,
                size="256x256",
                quality="standard",
                n=1
            )
            image_url = response.data[0].url
            
            # Fetch the image bytes from URL
            req = urllib.request.Request(image_url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=15) as res:
                return res.read(), image_url
        except Exception as e:
            logger.error(f"Failed to generate image via DALL-E: {e}. Falling back to Pollinations.")

    # 2. Fallback to Pollinations.ai (free, keyless)
    try:
        # Clean and encode prompt for URL
        clean_prompt = prompt.strip()
        encoded_prompt = urllib.parse.quote(clean_prompt)
        image_url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?width=512&height=512&nologo=true&private=true"
        
        req = urllib.request.Request(image_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=20) as res:
            return res.read(), image_url
    except Exception as e:
        logger.error(f"Failed to generate image via Pollinations: {e}")
        raise RuntimeError(f"Could not generate image: {e}")
