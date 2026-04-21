import { useState } from "react";
import UploadPanel from "./components/UploadPanel";
import ScoreCard from "./components/ScoreCard";
import ResumeOutput from "./components/ResumeOutput";
import CoverLetter from "./components/CoverLetter";
import SkillGaps from "./components/SkillGaps";
import AnalyzingLoader from "./components/AnalyzingLoader";
import "./App.css";

export default function App() {
  const [loading, setLoading] = useState(false);
  const [activeModel, setActiveModel] = useState("qwen2.5:3b");
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState("score");

  async function handleSubmit(resumeFile, jobDescription, model) {
    setLoading(true);
    setActiveModel(model);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("resume", resumeFile);
    formData.append("job_description", jobDescription);
    formData.append("model", model);

    try {
      const res = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Unknown error");
      }

      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const tabs = [
    { id: "score", label: "Match Score" },
    { id: "resume", label: "Rewritten Resume" },
    { id: "cover", label: "Cover Letter" },
    { id: "gaps", label: "Skill Gaps" },
  ];

  return (
    <>
      <div className="app-ribbon">
        <div className="ribbon-dot">W</div>
        <h1>AI Job Application Agent</h1>
      </div>
      <div className="ribbon-tabs">
        <span className="ribbon-tab active">Home</span>
      </div>

      <div className="page-area">
        <p className="subtitle">Paste a job description + upload your resume to get a tailored application package.</p>

        <UploadPanel onSubmit={handleSubmit} loading={loading} />

        {loading && <AnalyzingLoader model={activeModel} />}

        {error && <div className="error-banner">{error}</div>}

        {result && (
          <section className="results-section">
            <div className="tabs">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  className={activeTab === t.id ? "tab active" : "tab"}
                  onClick={() => setActiveTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="tab-content">
              {activeTab === "score" && <ScoreCard score={result.score} />}
              {activeTab === "resume" && (
                <ResumeOutput
                  original={result.resume_text}
                  rewritten={result.rewritten_resume}
                />
              )}
              {activeTab === "cover" && <CoverLetter text={result.cover_letter} />}
              {activeTab === "gaps" && <SkillGaps gaps={result.skill_gaps} />}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
