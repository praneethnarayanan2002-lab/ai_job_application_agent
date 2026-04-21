# AI Job Application Agent — Project Context

## What this project is
A multi-step LangChain agent that takes a resume PDF + job description and:
1. Extracts key requirements from the JD
2. Scores how well the resume matches (0–100, broken down by skills/experience/keywords)
3. Rewrites the resume to better align with the JD
4. Generates a tailored cover letter
5. Identifies skill gaps and suggests learning resources

## Tech stack
- **LLM**: Ollama running Llama 3.1 locally (`ollama pull llama3.1`)
- **Orchestration**: LangChain (chains, not agents — sequential pipeline)
- **Backend**: FastAPI
- **Frontend**: React (Vite)
- **Resume parsing**: pdfplumber
- **Output parsing**: LangChain OutputFixingParser (LLM responses won't always be valid JSON)

## Project structure
```
job-agent/
├── backend/
│   ├── main.py              # FastAPI app, /analyze POST endpoint
│   ├── agent/
│   │   ├── chains.py        # All LangChain chains
│   │   ├── parser.py        # PDF resume parser using pdfplumber
│   │   └── prompts.py       # Prompt templates (keep them here, not in chains.py)
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── App.jsx
│       └── components/
│           ├── UploadPanel.jsx   # Resume upload + JD text input
│           ├── ScoreCard.jsx     # Match score with breakdown
│           ├── ResumeOutput.jsx  # Side-by-side original vs rewritten resume
│           └── CoverLetter.jsx   # Cover letter with copy button
└── CLAUDE.md
```

## API contract
Single endpoint: `POST /analyze`
- **Input**: multipart form — `resume` (PDF file) + `job_description` (string)
- **Output JSON**:
```json
{
  "jd_analysis": {
    "required_skills": [],
    "experience": "",
    "responsibilities": [],
    "nice_to_have": [],
    "top_keywords": []
  },
  "score": {
    "total": 0,
    "breakdown": {
      "technical_skills": 0,
      "experience": 0,
      "keywords": 0
    },
    "explanation": ""
  },
  "rewritten_resume": "",
  "cover_letter": "",
  "skill_gaps": [
    {
      "skill": "",
      "resource": "",
      "time_to_learn": ""
    }
  ]
}
```

## LangChain pipeline order
```
parse_resume(pdf) 
  → jd_chain(job_description) → jd_analysis
  → scorer_chain(resume, jd_analysis) → score
  → rewriter_chain(resume, jd_analysis) → rewritten_resume
  → cover_letter_chain(resume, job_description, jd_analysis) → cover_letter
  → gap_chain(resume, jd_analysis) → skill_gaps
```

## Key implementation notes
- Use `OllamaLLM` from `langchain_ollama` package
- All chains return JSON strings — use `OutputFixingParser` to handle malformed outputs
- CORS must be enabled in FastAPI for React dev server (localhost:5173)
- Resume rewriter must NEVER fabricate — only rephrase/reframe existing content
- Run Ollama before starting the backend: `ollama serve`

## Commands
```bash
# Backend
cd backend
pip install fastapi uvicorn langchain langchain-ollama pdfplumber python-multipart
uvicorn main:app --reload

# Frontend
cd frontend
npm create vite@latest . -- --template react
npm install
npm run dev

# Ollama
ollama pull llama3.1
ollama serve
```

## Current status
- [ ] Project structure created
- [ ] resume parser (parser.py)
- [ ] LangChain chains (chains.py)
- [ ] FastAPI endpoint (main.py)
- [ ] React frontend scaffolded
- [ ] UploadPanel component
- [ ] ScoreCard component
- [ ] ResumeOutput component
- [ ] CoverLetter component
- [ ] End-to-end test with a real resume + JD
