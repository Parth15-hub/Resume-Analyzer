# backend/app.py

from flask import Flask, request, jsonify  # type: ignore[import]
from flask_cors import CORS
from pathlib import Path
from PyPDF2 import PdfReader

from ai_module.skill_extractor import extract_skills
from ai_module.job_roles import JOB_ROLES
from ai_module.matcher import compute_match
from ai_module.weighted_matcher import weighted_score
from ai_module.recommender import generate_recommendations
from ai_module.jd_matcher import compute_jd_match
from ai_module.ats_checker import ats_check
from ai_module.scoring import compute_overall_score  # ✅ Day 11

app = Flask(__name__)
CORS(app)

UPLOAD_DIR = Path(__file__).parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


# ---------------------------------------------------------
# Utility: Extract text from PDF
# ---------------------------------------------------------
def extract_text_from_pdf(pdf_path: Path) -> str:
    reader = PdfReader(str(pdf_path))
    pages_text = []
    for page in reader.pages:
        text = page.extract_text() or ""
        pages_text.append(text)
    return "\n".join(pages_text).strip()


# ---------------------------------------------------------
# Health check
# ---------------------------------------------------------
@app.get("/")
def health():
    return "✅ Backend running"


# ---------------------------------------------------------
# Resume Analysis Endpoint
# ---------------------------------------------------------
@app.post("/parse")
def parse_resume():

    # 1️⃣ Validate file
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded. Use key: file"}), 400

    f = request.files["file"]
    if not f.filename.lower().endswith(".pdf"):
        return jsonify({"error": "Only PDF is supported for now"}), 400

    # 2️⃣ Save file
    save_path = UPLOAD_DIR / f.filename
    f.save(save_path)

    # 3️⃣ Extract text
    text = extract_text_from_pdf(save_path)
    if not text:
        return jsonify({"error": "No text extracted from PDF."}), 400

    # 4️⃣ Extract skills
    skills = extract_skills(text) or []

    # 5️⃣ Job role
    job_role = (request.form.get("job_role") or "software_engineer").strip()
    print("Selected Job Role from frontend:", job_role)
    if job_role not in JOB_ROLES:
        return jsonify({
            "error": f"Invalid job role: {job_role}",
            "available_roles": list(JOB_ROLES.keys())
        }), 400
    role_info = JOB_ROLES[job_role]
    required = role_info["required_skills"]

    # 6️⃣ Basic match
    match = compute_match(set(skills), set(required))

    # 7️⃣ Weighted match
    weights = role_info.get("skill_weights", {})
    weighted = weighted_score(set(skills), weights)

    # 8️⃣ ATS check
    ats = ats_check(text)

    # 9️⃣ Compute FINAL overall score (Day 11)
    final_score = compute_overall_score(
        match_percentage=match.get("match_percentage", 0),
        weighted_score=weighted.get("weighted_score", 0),
        ats_score=ats.get("ats_score", 0),
        chars_extracted=len(text),
        skills_count=len(skills)
    )

    # 🔟 Recommendations
    recs = generate_recommendations(
        role_info["title"],
        match.get("missing_skills", []),
        len(text)
    )
    recs = (recs + ats.get("ats_recommendations", []))[:10]

    # 1️⃣1️⃣ Response
    return jsonify({

        # File info
        "filename": f.filename,
        "chars_extracted": len(text),
        "preview": text[:800],

        # Role
        "job_role": job_role,
        "job_title": role_info["title"],

        # Skills
        "skills_extracted": skills,
        "skills_count": len(skills),
        "required_skills": sorted(list(required)),

        # Basic Match
        **match,

        # Weighted
        "weighted_score": weighted.get("weighted_score", 0),
        "matched_skills_weighted": weighted.get("matched_skills_weighted", []),
        "missing_skills_weighted": weighted.get("missing_skills_weighted", []),

        # ATS
        "ats_score": ats.get("ats_score", 0),
        "ats_checks": ats.get("ats_checks", {}),
        "sections_found": ats.get("sections_found", {}),

        # ✅ Final scoring system (NEW)
        "overall_score": final_score["overall_score"],
        "score_breakdown": final_score["score_breakdown"],
        "confidence": final_score["confidence"],
        "why_this_score": final_score["why_this_score"],

        # Recommendations
        "recommendations": recs
    })


# ---------------------------------------------------------
# JD Matching Endpoint
# ---------------------------------------------------------
@app.post("/match-jd")
def match_jd():

    if "file" not in request.files:
        return jsonify({"error": "No file uploaded. Use key: file"}), 400

    jd_text = (request.form.get("jd_text") or "").strip()
    if not jd_text:
        return jsonify({"error": "Missing jd_text."}), 400

    f = request.files["file"]
    if not f.filename.lower().endswith(".pdf"):
        return jsonify({"error": "Only PDF is supported."}), 400

    save_path = UPLOAD_DIR / f.filename
    f.save(save_path)

    text = extract_text_from_pdf(save_path)
    if not text:
        return jsonify({"error": "No text extracted."}), 400

    skills = extract_skills(text) or []
    ats = ats_check(text)
    jd_result = compute_jd_match(skills, jd_text)

    # Final score for JD route too
    final_score = compute_overall_score(
        match_percentage=jd_result.get("jd_match_percentage", 0),
        weighted_score=jd_result.get("jd_match_percentage", 0),
        ats_score=ats.get("ats_score", 0),
        chars_extracted=len(text),
        skills_count=len(skills)
    )

    recs = []
    jd_missing = jd_result.get("jd_missing", [])
    if jd_missing:
        recs.append(f"Add these missing JD keywords: {', '.join(jd_missing[:10])}.")
    recs = (recs + ats.get("ats_recommendations", []))[:10]

    return jsonify({

        "filename": f.filename,
        "preview": text[:800],
        "chars_extracted": len(text),

        "skills_extracted": skills,
        "skills_count": len(skills),

        "jd_keywords": jd_result.get("jd_keywords", []),
        "jd_match_percentage": jd_result.get("jd_match_percentage", 0),
        "jd_matched": jd_result.get("jd_matched", []),
        "jd_missing": jd_result.get("jd_missing", []),

        "ats_score": ats.get("ats_score", 0),

        # Unified scoring
        "overall_score": final_score["overall_score"],
        "score_breakdown": final_score["score_breakdown"],
        "confidence": final_score["confidence"],
        "why_this_score": final_score["why_this_score"],

        "recommendations": recs
    })


# ---------------------------------------------------------
# Run
# ---------------------------------------------------------
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False, threaded=True)
