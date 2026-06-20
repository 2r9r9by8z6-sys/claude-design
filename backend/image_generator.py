"""Gemini Nano Banana pixel art generator for Mission Control factories."""
from __future__ import annotations

import os
import uuid
from typing import Any

from emergentintegrations.llm.chat import LlmChat, UserMessage


def _build_prompt(factory: dict[str, Any]) -> str:
    fid = factory["id"]

    base_style = (
        "Isometric pixel art (32-bit retro game style, sharp pixels, NO anti-aliasing), "
        "single object centered on a pitch-black background (#030508), strong neon glow, "
        "tiny glowing windows, atmospheric particles, no text, no logos, no watermark, "
        "no UI elements, square 1024x1024 framing, dramatic rim lighting."
    )

    subjects = {
        "hq": (
            "A massive central cyberpunk headquarters fortress called 'Agent Manager HQ'. "
            "Imposing rectangular building with a stepped roof, antennas, holographic dome, "
            "rows of tiny glowing white and cyan windows arranged in a grid, a large green-lit "
            "main gate, satellite dishes on top. Neon white and electric green accents. "
            "Looks like the command center of a sci-fi factory network."
        ),
        "prospection": (
            "A small industrial pixel-art factory with three tall cylindrical storage tanks "
            "and two smoking chimneys, all rendered in saturated electric blue (#00C8FF). "
            "Glowing blue windows, a radar-style sensor on top. Industrial cyberpunk vibe."
        ),
        "analyse": (
            "A pixel-art research outpost with a large rotating parabolic radar dish on the roof "
            "and a giant glowing green CRT screen on the front wall displaying a pixelated waveform. "
            "Neon green (#00FF85) lights, lab tower vibe."
        ),
        "scoring": (
            "A pixel-art scoring station shaped like an arcade machine merged with an industrial building. "
            "Multiple vertical and horizontal yellow LED gauges and bars (#FFE600) glowing brightly on the facade, "
            "needle dials, a pixel-art scoreboard reading bars only."
        ),
        "mail": (
            "A pixel-art mail dispatch tower featuring a large purple envelope icon floating in front of the building "
            "and a tall transmission antenna on top emitting purple signal waves. "
            "Saturated violet/magenta (#B026FF) neon glow."
        ),
        "validation": (
            "A pixel-art medieval fortress reimagined as a sci-fi validation checkpoint. "
            "Crenellated battlements, watchtowers, a glowing orange (#FF9500) shield symbol on the gate, "
            "warm amber torches, retro game castle vibe."
        ),
        "followup": (
            "A pixel-art communications building with a huge parabolic satellite dish on top "
            "emitting concentric cyan signal rings (#00E0FF). Antenna array, glowing receiver lights, "
            "ground station vibe."
        ),
        "code": (
            "A pixel-art server farm building. Tall rack of servers visible through the front window with green LEDs (#7CFF00). "
            "Large CRT monitor on the facade showing pixelated code brackets '< />' in green. Cables, cooling fans."
        ),
        "debug": (
            "A pixel-art debug workshop building. A glowing red mechanical bug creature (#FF003C) sits on the roof, "
            "a small CRT console on the facade flashing 'ERROR' in red pixel letters. "
            "Wrenches, sparks, dangerous red lighting."
        ),
        "memoire": (
            "A pixel-art memory bank tower. A large pixel-art human brain made of glowing purple circuit nodes (#C77DFF) "
            "floats above the building, connected by neon wires to data node cubes around it. "
            "Saturated violet glow, neural network feel."
        ),
    }

    return f"{subjects[fid]} {base_style}"


async def generate_factory_image(factory: dict[str, Any]) -> str:
    """Return a base64-encoded PNG of the requested factory."""
    api_key = os.getenv("EMERGENT_LLM_KEY")
    if not api_key:
        raise RuntimeError("EMERGENT_LLM_KEY is not configured")

    chat = LlmChat(
        api_key=api_key,
        session_id=f"factory-{factory['id']}-{uuid.uuid4().hex[:6]}",
        system_message="You are a pixel art image generator. Always respond with a single high-quality image.",
    )
    chat.with_model("gemini", "gemini-3.1-flash-image-preview").with_params(modalities=["image", "text"])

    prompt = _build_prompt(factory)
    msg = UserMessage(text=prompt)
    _text, images = await chat.send_message_multimodal_response(msg)

    if not images:
        raise RuntimeError("Gemini returned no image")
    return images[0]["data"]
