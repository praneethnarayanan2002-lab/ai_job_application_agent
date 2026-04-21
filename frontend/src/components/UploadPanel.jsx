import { useState, useEffect } from "react";

export default function UploadPanel({ onSubmit, loading }) {
  const [resume, setResume] = useState(null);
  const [jd, setJd] = useState("");
  const [model, setModel] = useState("qwen2.5:3b");
  const [models, setModels] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8000/models")
      .then((r) => r.json())
      .then((data) => {
        if (data.models?.length) {
          setModels(data.models);
          setModel(data.models[0]);
        }
      })
      .catch(() => {});
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (!resume || !jd.trim()) return;
    onSubmit(resume, jd, model);
  }

  return (
    <form onSubmit={handleSubmit} className="upload-panel">
      <div className="upload-top-row">
        <div className="field" style={{ flex: 1 }}>
          <label>Resume (PDF)</label>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setResume(e.target.files[0])}
            required
          />
          {resume && <span className="filename">{resume.name}</span>}
        </div>

        <div className="field model-field">
          <label>Model</label>
          <select value={model} onChange={(e) => setModel(e.target.value)}>
            {models.length
              ? models.map((m) => <option key={m} value={m}>{m}</option>)
              : <option value={model}>{model}</option>
            }
          </select>
        </div>
      </div>

      <div className="field">
        <label>Job Description</label>
        <textarea
          placeholder="Paste the full job description here..."
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          rows={10}
          required
        />
      </div>

      <button type="submit" disabled={loading || !resume || !jd.trim()}>
        Analyze Application
      </button>
    </form>
  );
}
