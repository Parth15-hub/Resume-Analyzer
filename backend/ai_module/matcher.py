from typing import Dict, List, Set

def compute_match(extracted: Set[str], required: Set[str]) -> Dict:
    matched = sorted(extracted.intersection(required))
    missing = sorted(required.difference(extracted))

    if len(required) == 0:
        score = 0
    else:
        score = round((len(matched) / len(required)) * 100)

    return {
        "matched_skills": matched,
        "missing_skills": missing,
        "match_percentage": score
    }
