import json
import ollama
from concurrent.futures import ThreadPoolExecutor, as_completed

from .prompts import (
    JD_ANALYSIS_PROMPT,
    SCORER_PROMPT,
    REWRITER_PROMPT,
    COVER_LETTER_PROMPT,
    GAP_ANALYSIS_PROMPT,
)

DEFAULT_MODEL = "qwen2.5:3b"


def _invoke(prompt_text: str, model: str = DEFAULT_MODEL) -> str:
    response = ollama.chat(
        model=model,
        messages=[{"role": "user", "content": prompt_text}],
        options={"temperature": 0.2},
    )
    return response["message"]["content"]


def _parse_json(raw: str, model: str = DEFAULT_MODEL) -> dict:
    clean = raw.strip()
    if clean.startswith("```"):
        clean = clean.split("```", 2)[1]
        if clean.startswith("json"):
            clean = clean[4:]
        clean = clean.rsplit("```", 1)[0].strip()
    try:
        return json.loads(clean)
    except json.JSONDecodeError:
        fixed = _invoke(f"Fix this invalid JSON and return ONLY valid JSON, no explanation:\n{clean}", model)
        fixed = fixed.strip()
        if fixed.startswith("```"):
            fixed = fixed.split("```", 2)[1]
            if fixed.startswith("json"):
                fixed = fixed[4:]
            fixed = fixed.rsplit("```", 1)[0].strip()
        return json.loads(fixed)


def run_pipeline(resume_text: str, job_description: str, model: str = DEFAULT_MODEL) -> dict:
    jd_analysis = _parse_json(
        _invoke(JD_ANALYSIS_PROMPT.format(job_description=job_description), model), model
    )
    jd_str = json.dumps(jd_analysis)

    tasks = {
        "score":   lambda: _parse_json(_invoke(SCORER_PROMPT.format(resume_text=resume_text, jd_analysis=jd_str), model), model),
        "rewrite": lambda: _invoke(REWRITER_PROMPT.format(resume_text=resume_text, jd_analysis=jd_str), model),
        "cover":   lambda: _invoke(COVER_LETTER_PROMPT.format(resume_text=resume_text, job_description=job_description, jd_analysis=jd_str), model),
        "gaps":    lambda: _parse_json(_invoke(GAP_ANALYSIS_PROMPT.format(resume_text=resume_text, jd_analysis=jd_str), model), model),
    }

    results = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(fn): key for key, fn in tasks.items()}
        for future in as_completed(futures):
            results[futures[future]] = future.result()

    return {
        "jd_analysis": jd_analysis,
        "score": results["score"],
        "rewritten_resume": results["rewrite"],
        "cover_letter": results["cover"],
        "skill_gaps": results["gaps"].get("skill_gaps", []),
    }
