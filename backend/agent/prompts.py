from langchain_core.prompts import PromptTemplate

JD_ANALYSIS_PROMPT = PromptTemplate.from_template("""
Analyze the following job description and extract structured information.

Job Description:
{job_description}

Respond ONLY with valid JSON in this exact format:
{{
  "required_skills": ["skill1", "skill2"],
  "experience": "X years of ...",
  "responsibilities": ["resp1", "resp2"],
  "nice_to_have": ["skill1", "skill2"],
  "top_keywords": ["kw1", "kw2", "kw3", "kw4", "kw5"]
}}
""")

SCORER_PROMPT = PromptTemplate.from_template("""
Score how well the resume matches the job description analysis.

Resume:
{resume_text}

JD Analysis:
{jd_analysis}

Score from 0-100 across three dimensions. Respond ONLY with valid JSON:
{{
  "total": 0,
  "breakdown": {{
    "technical_skills": 0,
    "experience": 0,
    "keywords": 0
  }},
  "explanation": "Brief explanation of the score"
}}
""")

REWRITER_PROMPT = PromptTemplate.from_template("""
Rewrite the resume to better align with the job description.
IMPORTANT: Do NOT fabricate or invent any experience, skills, or achievements.
Only rephrase, reframe, and reorder existing content to highlight relevant experience.

Original Resume:
{resume_text}

Job Analysis:
{jd_analysis}

Return the full rewritten resume as plain text.
""")

COVER_LETTER_PROMPT = PromptTemplate.from_template("""
Write a professional, tailored cover letter based on the resume and job description.
Keep it to 3 paragraphs: hook, relevant experience alignment, closing.

Resume:
{resume_text}

Job Description:
{job_description}

JD Analysis:
{jd_analysis}

Return the cover letter as plain text only.
""")

GAP_ANALYSIS_PROMPT = PromptTemplate.from_template("""
Identify skills from the job description that are missing or weak in the resume.
For each gap, suggest a well-known course or platform (e.g. "Coursera - Machine Learning by Andrew Ng", "freeCodeCamp - JavaScript", "Udemy - Docker Mastery"). Do NOT invent URLs.

Resume:
{resume_text}

JD Analysis:
{jd_analysis}

Respond ONLY with valid JSON:
{{
  "skill_gaps": [
    {{
      "skill": "skill name",
      "resource": "Platform - Course/Resource Name",
      "time_to_learn": "e.g. 2 weeks"
    }}
  ]
}}
""")
