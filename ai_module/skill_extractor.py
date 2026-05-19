import re
from typing import List
from .skills_db import SKILLS

def normalize_text(text: str) -> str:
    text = text.lower()
    text = text.replace("\u2019", "'")  # curly apostrophe fix
    text = re.sub(r"[^a-z0-9+\s#]", " ", text)  # keep + and # for c++ / c#
    text = re.sub(r"\s+", " ", text).strip()
    return text

def extract_skills(text: str) -> List[str]:
    cleaned = normalize_text(text)

    found = set()
    # For multi-word skills like "data structures", "spring boot"
    for skill in SKILLS:
        pattern = r"\b" + re.escape(skill) + r"\b"
        if re.search(pattern, cleaned):
            found.add(skill)

    # Return sorted for stable output
    return sorted(found)
