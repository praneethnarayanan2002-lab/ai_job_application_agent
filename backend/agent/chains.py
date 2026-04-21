import json
from langchain_ollama import OllamaLLM
from langchain_core.output_parsers import StrOutputParser
from langchain.output_parsers import OutputFixingParser
from langchain_core.output_parsers.json import JsonOutputParser

from .prompts import (
    JD_ANALYSIS_PROMPT,
    SCORER_PROMPT,
    REWRITER_PROMPT,
    COVER_LETTER_PROMPT,
    GAP_ANALYSIS_PROMPT,
)

_llm = OllamaLLM(model="llama3.1", temperature=0.2)
_str_parser = StrOutputParser()


def _json_chain(prompt):
    """Returns a chain that tries to parse JSON, with LLM-based fixing on failure."""
    base_chain = prompt | _llm | _str_parser

    def run_with_fix(inputs: dict) -> dict:
        raw = base_chain.invoke(inputs)
        # Strip markdown code fences if present
        clean = raw.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
        try:
            return json.loads(clean)
        except json.JSONDecodeError:
            # Ask the LLM to fix its own output
            fix_prompt = f"Fix this invalid JSON and return only valid JSON:\n{clean}"
            fixed = _llm.invoke(fix_prompt)
            fixed_clean = fixed.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
            return json.loads(fixed_clean)

    return run_with_fix


def run_pipeline(resume_text: str, job_description: str) -> dict:
    jd_chain = _json_chain(JD_ANALYSIS_PROMPT)
    scorer_chain = _json_chain(SCORER_PROMPT)
    gap_chain = _json_chain(GAP_ANALYSIS_PROMPT)

    rewriter_chain = REWRITER_PROMPT | _llm | _str_parser
    cover_letter_chain = COVER_LETTER_PROMPT | _llm | _str_parser

    jd_analysis = jd_chain({"job_description": job_description})

    jd_analysis_str = json.dumps(jd_analysis)

    score = scorer_chain({"resume_text": resume_text, "jd_analysis": jd_analysis_str})
    rewritten_resume = rewriter_chain.invoke({"resume_text": resume_text, "jd_analysis": jd_analysis_str})
    cover_letter = cover_letter_chain.invoke({
        "resume_text": resume_text,
        "job_description": job_description,
        "jd_analysis": jd_analysis_str,
    })
    gaps_result = gap_chain({"resume_text": resume_text, "jd_analysis": jd_analysis_str})

    return {
        "jd_analysis": jd_analysis,
        "score": score,
        "rewritten_resume": rewritten_resume,
        "cover_letter": cover_letter,
        "skill_gaps": gaps_result.get("skill_gaps", []),
    }
