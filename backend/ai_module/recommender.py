from typing import List, Dict

def generate_recommendations(job_title: str, missing_skills: List[str], chars_extracted: int) -> List[str]:
    recs = []

    if missing_skills:
        top_missing = missing_skills[:3]
        recs.append(f"Add or learn these key missing skills for {job_title}: {', '.join(top_missing)}.")

    # Resume length heuristic
    if chars_extracted < 1500:
        recs.append("Your resume seems short. Add 1–2 projects with tech stack + measurable results.")
    elif chars_extracted > 7000:
        recs.append("Your resume seems long. Consider keeping it 1 page (freshers) or 1–2 pages (experienced).")

    # General advice
    recs.append("Add 2–3 quantifiable achievements (e.g., reduced time by 20%, improved accuracy by 15%).")
    recs.append("Include a clear 'Skills' section with grouped categories (Languages, Frameworks, Tools).")

    return recs
