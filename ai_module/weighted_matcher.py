from typing import Dict, List, Set

def weighted_score(extracted: Set[str], skill_weights: Dict[str, int]) -> Dict:
    total = sum(skill_weights.values()) if skill_weights else 0
    got = 0

    matched = []
    missing = []

    for skill, w in skill_weights.items():
        if skill in extracted:
            got += w
            matched.append(skill)
        else:
            missing.append(skill)

    score = 0 if total == 0 else round((got / total) * 100)

    return {
        "weighted_score": score,
        "matched_skills_weighted": sorted(matched),
        "missing_skills_weighted": sorted(missing),
        "total_weight": total,
        "achieved_weight": got
    }
