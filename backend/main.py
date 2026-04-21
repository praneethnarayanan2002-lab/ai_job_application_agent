import traceback
import ollama
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from agent.parser import parse_resume_pdf
from agent.chains import run_pipeline

app = FastAPI(title="AI Job Application Agent")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/models")
def list_models():
    try:
        models = ollama.list()
        names = [m["model"] for m in models.get("models", [])]
        return {"models": names}
    except Exception:
        return {"models": ["qwen2.5:3b"]}


@app.post("/analyze")
async def analyze(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
    model: str = Form("qwen2.5:3b"),
):
    if not resume.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF resumes are supported.")

    try:
        resume_text = await parse_resume_pdf(resume)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    try:
        result = run_pipeline(resume_text=resume_text, job_description=job_description, model=model)
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Pipeline error: {str(e)}")

    result["resume_text"] = resume_text
    return result
