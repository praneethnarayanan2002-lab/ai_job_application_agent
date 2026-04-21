# AI Job Application Agent

I built this tool out of frustration with generic job applications. Every time I applied for a job, I'd spend hours tweaking my resume and writing a cover letter from scratch. This automates all of that — paste a job description, upload your resume, and get a fully tailored application package in minutes.

Everything runs locally on your machine using Ollama, so your resume never leaves your computer.

---

## What it does

Upload your resume as a PDF and paste the job description. The tool will:

- **Score your match** — gives you a 0–100 score broken down by technical skills, experience, and keywords
- **Rewrite your resume** — rewrites and rephrases your existing content to better align with the JD (it never invents experience)
- **Write a cover letter** — generates a professional 3-paragraph cover letter tailored to the role
- **Identify skill gaps** — lists what you're missing and suggests courses/resources to fill those gaps

---

## Tech Stack

- **Backend** — Python, FastAPI
- **LLM** — Ollama (runs locally — `qwen2.5:3b` recommended, works with any installed model)
- **Resume parsing** — pdfplumber
- **Frontend** — React + Vite
- **PDF export** — jsPDF

---

## Project Structure

```
ai_job_application_agent/
├── backend/
│   ├── main.py              # FastAPI — /analyze and /models endpoints
│   ├── agent/
│   │   ├── chains.py        # Parallel LLM pipeline
│   │   ├── parser.py        # PDF text extraction
│   │   └── prompts.py       # Prompt templates
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── App.jsx
│       └── components/
│           ├── UploadPanel.jsx      # File upload, JD input, model picker
│           ├── AnalyzingLoader.jsx  # Animated progress during analysis
│           ├── ScoreCard.jsx        # Match score breakdown
│           ├── ResumeOutput.jsx     # Side-by-side diff + PDF download
│           ├── CoverLetter.jsx      # Cover letter with copy button
│           └── SkillGaps.jsx        # Gap cards with resource links
└── venv/                    # Python virtual environment
```

---

## Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- [Ollama](https://ollama.com) installed

### 1. Pull a model

```bash
ollama pull qwen2.5:3b
```

`qwen2.5:3b` is fast (~2GB) and handles structured JSON output well. You can also use `llama3.1` or any other model you have installed — there's a model picker in the UI.

### 2. Start the backend

```bash
python3 -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

pip install -r backend/requirements.txt

cd backend
uvicorn main:app --reload
```

Backend runs at `http://localhost:8000`. Make sure Ollama is running before starting it.

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

## How it works

The pipeline has two stages. First, the job description is analyzed to extract required skills, responsibilities, and keywords. Then, four tasks run in parallel using Python's `ThreadPoolExecutor`:

```
parse_resume(pdf)
  → analyze_jd(job_description)          → jd_analysis
      ↓ (parallel)
      ├── score(resume, jd)              → match score
      ├── rewrite(resume, jd)            → tailored resume
      ├── cover_letter(resume, jd)       → cover letter
      └── find_gaps(resume, jd)          → skill gaps
```

Running the four tasks in parallel cuts the total time roughly in half vs running them one by one.

---

## API

### `POST /analyze`

Accepts `multipart/form-data`:

| Field | Type | Notes |
|---|---|---|
| `resume` | PDF file | Your resume |
| `job_description` | string | The full job posting text |
| `model` | string | Ollama model to use (default: `qwen2.5:3b`) |

### `GET /models`

Returns a list of all Ollama models installed on your machine.

---

## A few things to know

- The resume rewriter only rephrases what's already there — it won't add skills or experience you don't have
- Skill gap suggestions link to a Google search rather than direct URLs, since LLMs tend to hallucinate course links
- Nothing is sent to any external server — all inference happens on your machine through Ollama