import re
from typing import List
from .skills_db import SKILLS

ALIASES = {
    "js": "javascript",
    "reactjs": "react",
    "react.js": "react",
    "nodejs": "node",
    "node.js": "node",
    "expressjs": "express",
    "express.js": "express",
    "mongo db": "mongodb",
    "mongo": "mongodb",
    "oops concept": "oops",
    "object oriented programming": "oops",
    "object-oriented programming": "oops",
    "dsa": "data structures",
    "data structure": "data structures",
    "database management system": "dbms",
    "os": "operating systems",
    "cn": "computer networks",
    "restful api": "rest api",
    "apis": "api",
    "ml": "machine learning",
}

def normalize_text(text: str) -> str:
    text = text.lower()
    text = text.replace("\u2019", "'")
    text = re.sub(r"[^a-z0-9+#.\s-]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text

def extract_skills(text: str) -> List[str]:
    cleaned = normalize_text(text)
    found = set()

    searchable = f" {cleaned} "

    for alias, canonical in ALIASES.items():
        pattern = r"(?<![a-z0-9+#])" + re.escape(alias) + r"(?![a-z0-9+#])"
        if re.search(pattern, searchable):
            found.add(canonical)

    for skill in SKILLS:
        pattern = r"(?<![a-z0-9+#])" + re.escape(skill) + r"(?![a-z0-9+#])"
        if re.search(pattern, searchable):
            found.add(skill)

    return sorted(found)