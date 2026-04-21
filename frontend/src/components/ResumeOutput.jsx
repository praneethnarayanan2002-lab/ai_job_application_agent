import { useState } from "react";
import { jsPDF } from "jspdf";

function DocPage({ text }) {
  if (!text) return <div className="doc-empty">No content</div>;

  const lines = text.split("\n");
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }

    const isHeading =
      line.length < 55 &&
      (line === line.toUpperCase() ||
        /^(EXPERIENCE|EDUCATION|SKILLS|SUMMARY|OBJECTIVE|PROJECTS|CERTIFICATIONS|AWARDS|PUBLICATIONS|REFERENCES|WORK HISTORY|PROFESSIONAL SUMMARY)/i.test(line));

    if (isHeading) {
      elements.push(<h2 key={i} className="doc-section">{line}</h2>);
    } else if (line.startsWith("•") || line.startsWith("-") || line.startsWith("*")) {
      elements.push(<li key={i} className="doc-bullet">{line.replace(/^[•\-*]\s*/, "")}</li>);
    } else {
      elements.push(<p key={i} className="doc-para">{line}</p>);
    }
    i++;
  }

  return <div className="doc-page">{elements}</div>;
}

function downloadPDF(text, filename) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const margin = 60;
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const lines = text.split("\n");

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) { y += 8; return; }

    const isHeading =
      line.length < 55 &&
      (line === line.toUpperCase() ||
        /^(EXPERIENCE|EDUCATION|SKILLS|SUMMARY|OBJECTIVE|PROJECTS|CERTIFICATIONS|AWARDS)/i.test(line));

    if (y > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }

    if (isHeading) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(43, 87, 154);
      doc.text(line, margin, y);
      y += 4;
      doc.setDrawColor(43, 87, 154);
      doc.line(margin, y, margin + maxWidth, y);
      y += 14;
    } else {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(30, 30, 30);
      const wrapped = doc.splitTextToSize(line, maxWidth);
      wrapped.forEach((wl) => {
        if (y > doc.internal.pageSize.getHeight() - margin) {
          doc.addPage();
          y = margin;
        }
        doc.text(wl, margin, y);
        y += 14;
      });
    }
  });

  doc.save(filename);
}

export default function ResumeOutput({ original, rewritten }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(rewritten);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="resume-output">
      <div className="doc-column">
        <div className="doc-column-header">Original Resume</div>
        <div className="doc-scroll">
          <DocPage text={original} />
        </div>
      </div>

      <div className="doc-column">
        <div className="doc-column-header rewritten">
          <span>Rewritten Resume</span>
          <div className="doc-actions">
            <button onClick={copy}>{copied ? "Copied!" : "Copy"}</button>
            <button onClick={() => downloadPDF(rewritten, "rewritten_resume.pdf")}>
              Download PDF
            </button>
          </div>
        </div>
        <div className="doc-scroll">
          <DocPage text={rewritten} />
        </div>
      </div>
    </div>
  );
}
