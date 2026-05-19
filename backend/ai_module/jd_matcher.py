import re

STOPWORDS = {
    "the","a","an","and","or","to","for","of","in","on","with","as","at","by","from",
    "is","are","was","were","be","been","being","this","that","these","those","it",
    "you","we","they","i","our","your","their"
}

def normalize(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").lower()).strip()

def extract_keywords_from_jd(jd_text: str) -> list[str]:
    jd = normalize(jd_text)
    tokens = re.findall(r"[a-zA-Z][a-zA-Z\+\#\.]{1,}", jd)  # words like c++, c#, node.js
    keywords = []
    for t in tokens:
        t = t.strip(".")
        if len(t) < 2: 
            continue
        if t in STOPWORDS:
            continue
        keywords.append(t)
    # unique preserve order
    seen = set()
    out = []
    for k in keywords:
        if k not in seen:
            seen.add(k)
            out.append(k)
    return out

def compute_jd_match(resume_skills: list[str], jd_text: str) -> dict:
    jd_keywords = extract_keywords_from_jd(jd_text)
    if not jd_keywords:
        return {
            "jd_keywords": [],
            "jd_match_percentage": 0,
            "jd_matched": [],
            "jd_missing": [],
        }

    resume_set = set([s.lower() for s in resume_skills])
    matched = [k for k in jd_keywords if k.lower() in resume_set]
    missing = [k for k in jd_keywords if k.lower() not in resume_set]

    match_pct = round((len(matched) / len(jd_keywords)) * 100)

    return {
        "jd_keywords": jd_keywords[:80],  # limit to avoid too long payload
        "jd_match_percentage": match_pct,
        "jd_matched": matched[:50],
        "jd_missing": missing[:50],
    }
