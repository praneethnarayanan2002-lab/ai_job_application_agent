import { useState } from "react";

export default function UploadPanel({ onSubmit, loading }) {
  const [resume, setResume] = useState(null);
  const [jd, setJd] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!resume || !jd.trim()) return;
    onSubmit(resume, jd);
  }

  return (
    <form onSubmit={handleSubmit} className="upload-panel">
      <div className="field">
        <label>Resume (PDF)</label>
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => setResume(e.target.files[0])}
          required
        />
        {resume && <span className="filename">{resume.name}</span>}
      </div>

      <div className="field">
        <label>Job Description</label>
        <textarea
          placeholder="Paste the full job description here..."
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          rows={12}
          required
        />
      </div>

      <button type="submit" disabled={loading || !resume || !jd.trim()}>
        {loading ? "Analyzing..." : "Analyze Application"}
      </button>
    </form>
  );
}
