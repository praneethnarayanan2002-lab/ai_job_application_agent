import { useState } from "react";

export default function CoverLetter({ text }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="cover-letter">
      <div className="cover-header">
        <h3>Cover Letter</h3>
        <button onClick={copy}>{copied ? "Copied!" : "Copy"}</button>
      </div>
      <div className="cover-body">
        <div className="cover-doc">{text}</div>
      </div>
    </div>
  );
}
