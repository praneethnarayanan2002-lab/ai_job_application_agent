import { useState } from "react";

export default function ResumeOutput({ original, rewritten }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(rewritten);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="resume-output">
      <div className="pane">
        <h3>Original Resume</h3>
        <pre>{original}</pre>
      </div>
      <div className="pane">
        <div className="pane-header">
          <h3>Rewritten Resume</h3>
          <button onClick={copy}>{copied ? "Copied!" : "Copy"}</button>
        </div>
        <pre>{rewritten}</pre>
      </div>
    </div>
  );
}
