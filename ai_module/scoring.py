from typing import Dict, List

def clamp(n: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, n))

def compute_overall_score(
    match_percentage: int,
    weighted_score: int,
    ats_score: int,
    chars_extracted: int,
    skills_count: int
) -> Dict:
    """
    Returns:
      overall_score (0-100)
      breakdown
      confidence (0-1)
      why_this_score (list[str])
    """

    # --- Normalize inputs ---
    skill_match = clamp(match_percentage, 0, 100)
    weighted = clamp(weighted_score, 0, 100)
    ats = clamp(ats_score, 0, 100)

    # --- Weights (tunable) ---
    # Skill match is main signal, ATS is second, weighted match adds nuance
    W_SKILL = 0.45
    W_WEIGHTED = 0.30
    W_ATS = 0.25

    overall = (W_SKILL * skill_match) + (W_WEIGHTED * weighted) + (W_ATS * ats)
    overall = int(round(clamp(overall, 0, 100)))

    # --- Confidence heuristic ---
    # more extracted text + more skills => higher confidence
    conf = 0.35
    if chars_extracted >= 2000: conf += 0.20
    if chars_extracted >= 5000: conf += 0.15
    if skills_count >= 8: conf += 0.15
    if skills_count >= 15: conf += 0.10
    if ats >= 70: conf += 0.05
    conf = float(clamp(conf, 0.30, 0.95))

    # --- Explainability (why) ---
    why: List[str] = []
    why.append(f"Skill match score is {skill_match}/100 based on required skills for the selected role.")
    why.append(f"Weighted skill score is {weighted}/100 (important skills carry more weight).")
    why.append(f"ATS score is {ats}/100 based on resume structure, contact details, and sections.")
    if chars_extracted < 1200:
        why.append("Low confidence: resume text extracted is short (PDF may be image-based or too brief).")
    if skills_count < 6:
        why.append("Low confidence: few skills detected—add a dedicated Skills section.")
    why = why[:6]

    return {
        "overall_score": overall,
        "score_breakdown": {
            "skill_match": int(skill_match),
            "weighted_skill_match": int(weighted),
            "ats": int(ats)
        },
        "confidence": conf,
        "why_this_score": why
    }
