from flask import Flask, request, jsonify
from flask_cors import CORS
import re

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"], supports_credentials=True)


@app.route("/", methods=["GET"])
def root():
    return jsonify({
        "service": "JobTrack NLP Service",
        "version": "1.0.0",
        "endpoints": {
            "health": "GET /health",
            "resume_match": "POST /analyze/resume-match"
        }
    })


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/analyze/resume-match", methods=["POST"])
def analyze_resume_match():
    try:
        data = request.get_json() or {}
        resume_text = data.get("resume_text", "") or ""
        job_description = data.get("job_description", "") or ""

        if not resume_text or not job_description:
            return jsonify({
                "error": "Both resume_text and job_description are required",
                "match_score": 0,
                "matched_skills": [],
                "missing_skills": [],
                "suggestions": ["Provide both resume text and job description for analysis."]
            }), 400

        # Simple keyword-based matching (scikit-learn fallback)
        resume_words = set(re.findall(r'\w+', resume_text.lower()))
        jd_words = set(re.findall(r'\w+', job_description.lower()))

        common_skills = resume_words.intersection(jd_words)
        missing_skills = jd_words - resume_words

        total_jd_words = len(jd_words)
        match_score = round((len(common_skills) / total_jd_words) * 100, 2) if total_jd_words > 0 else 0.0

        suggestions = []
        if match_score < 30:
            suggestions.append("Consider adding more relevant keywords from the job description to your resume.")
        elif match_score < 60:
            suggestions.append("Good match, but consider highlighting more required skills from the job description.")
        else:
            suggestions.append("Strong match! Your resume aligns well with the job description.")

        return jsonify({
            "match_score": match_score,
            "matched_skills": sorted(list(common_skills))[:20],
            "missing_skills": sorted(list(missing_skills))[:20],
            "suggestions": suggestions,
            "note": "This is a keyword-based matching estimate, not a guarantee of hiring suitability."
        })

    except Exception as e:
        return jsonify({
            "error": str(e),
            "match_score": 0,
            "matched_skills": [],
            "missing_skills": [],
            "suggestions": ["An error occurred during analysis."]
        }), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)
