import re
from typing import Dict

def basic_ats_checks(text: str) -> Dict:
    t = text.lower()

    def has_section(name: str) -> bool:
        return bool(re.search(rf"\b{name}\b", t))

    checks = {
        "has_skills_section": has_section("skills"),
        "has_education_section": has_section("education"),
        "has_projects_section": has_section("projects") or has_section("project"),
        "has_experience_section": has_section("experience") or has_section("internship"),
        "uses_simple_format_hint": True  # placeholder (real format parsing later)
    }

    # Simple score out of 100
    score = 0
    score += 25 if checks["has_skills_section"] else 0
    score += 25 if checks["has_education_section"] else 0
    score += 25 if checks["has_projects_section"] else 0
    score += 25 if checks["has_experience_section"] else 0

    checks["ats_score"] = score
    return checks
