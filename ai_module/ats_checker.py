import re
from typing import Dict, List

SECTION_PATTERNS = {
    "summary": [r"\bsummary\b", r"\bprofessional summary\b", r"\babout me\b", r"\bprofile\b"],
    "skills": [r"\bskills\b", r"\btechnical skills\b", r"\bcore skills\b"],
    "projects": [r"\bprojects\b", r"\bpersonal projects\b", r"\bacademic projects\b"],
    "experience": [r"\bexperience\b", r"\bwork experience\b", r"\binternship\b", r"\bemployment\b"],
    "education": [r"\beducation\b", r"\bacademics\b", r"\bqualifications\b"],
    "certifications": [r"\bcertifications\b", r"\bcourses\b", r"\bachievements\b"],
    "contact": [r"\bemail\b", r"\bphone\b", r"\bmobile\b", r"\blinkedin\b", r"\bgithub\b"],
}

BAD_FORMAT_HINTS = [
    r"\btable\b",
    r"\btextbox\b",
    r"\btext box\b",
    r"\bcolumn\b",
    r"\btwo[-\s]?column\b",
]

def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").lower()).strip()

def find_sections(text: str) -> Dict[str, bool]:
    t = _norm(text)
    found = {}
    for section, patterns in SECTION_PATTERNS.items():
        found[section] = any(re.search(p, t) for p in patterns)
    return found

def has_email(text: str) -> bool:
    return bool(re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text or ""))

def has_phone(text: str) -> bool:
    # simple: 10+ digits phone like Indian numbers
    return bool(re.search(r"(\+?\d[\d\s\-()]{8,}\d)", text or ""))

def has_links(text: str) -> bool:
    t = text or ""
    return ("linkedin.com" in t.lower()) or ("github.com" in t.lower()) or bool(re.search(r"https?://", t.lower()))

def count_bullets(text: str) -> int:
    # bullet lines: • - * or starting with digit.
    lines = (text or "").splitlines()
    cnt = 0
    for ln in lines:
        s = ln.strip()
        if not s:
            continue
        if s.startswith(("•", "-", "*")):
            cnt += 1
        if re.match(r"^\d+\.", s):
            cnt += 1
    return cnt

def count_quantified_achievements(text: str) -> int:
    # looks for numbers with % or k/m or plain digits
    return len(re.findall(r"\b\d+(\.\d+)?\s?(%|k|m|cr|lpa|x)?\b", (text or "").lower()))

def length_score(chars: int) -> int:
    # Best range: 2000–8000 chars for extracted text (rough heuristic)
    if chars < 1200:
        return 0
    if 1200 <= chars < 2000:
        return 8
    if 2000 <= chars <= 8000:
        return 15
    if 8000 < chars <= 12000:
        return 10
    return 5

def ats_check(text: str) -> Dict:
    t = text or ""
    chars = len(t)
    sections = find_sections(t)

    bullets = count_bullets(t)
    quant = count_quantified_achievements(t)

    checks = {
        "has_email": has_email(t),
        "has_phone": has_phone(t),
        "has_links": has_links(t),
        "has_sections_min": sum(1 for k in ["skills", "education", "experience", "projects"] if sections.get(k)) >= 3,
        "has_skills_section": sections.get("skills", False),
        "has_projects_or_experience": sections.get("projects", False) or sections.get("experience", False),
        "uses_bullets": bullets >= 5,
        "has_quantified_impact": quant >= 5,
        "reasonable_length": chars >= 1200,
    }

    # Scoring weights (total 100)
    score = 0
    score += 12 if checks["has_email"] else 0
    score += 8 if checks["has_phone"] else 0
    score += 8 if checks["has_links"] else 0
    score += 15 if checks["has_sections_min"] else 0
    score += 10 if checks["has_skills_section"] else 0
    score += 10 if checks["has_projects_or_experience"] else 0
    score += 12 if checks["uses_bullets"] else 0
    score += 18 if checks["has_quantified_impact"] else 0
    score += length_score(chars)

    score = max(0, min(100, int(round(score))))

    recommendations: List[str] = []
    if not checks["has_email"]:
        recommendations.append("Add a professional email address in the header (ATS needs contact info).")
    if not checks["has_phone"]:
        recommendations.append("Add a phone number in the header (ATS and recruiters expect it).")
    if not checks["has_links"]:
        recommendations.append("Add LinkedIn/GitHub links if applicable (helps recruiters verify work).")
    if not checks["has_skills_section"]:
        recommendations.append("Add a clear 'Skills' section with grouped categories (Languages, Frameworks, Tools).")
    if not checks["has_projects_or_experience"]:
        recommendations.append("Add a 'Projects' or 'Experience/Internship' section with 2–4 strong points each.")
    if not checks["uses_bullets"]:
        recommendations.append("Use bullet points for responsibilities/achievements (ATS scans bullet structure well).")
    if not checks["has_quantified_impact"]:
        recommendations.append("Add 2–3 quantifiable achievements (e.g., improved speed by 20%, built X users).")
    if not checks["reasonable_length"]:
        recommendations.append("Resume looks too short—add more details (projects, tools, achievements) to reach 1 page.")

    return {
        "ats_score": score,
        "ats_checks": checks,
        "sections_found": sections,
        "ats_recommendations": recommendations
    }
