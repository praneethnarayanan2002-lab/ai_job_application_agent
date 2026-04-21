import { useEffect, useState } from "react";

const STEPS = [
  { label: "Reading your resume...", icon: "📄" },
  { label: "Analyzing job description...", icon: "🔍" },
  { label: "Scoring skill match...", icon: "📊" },
  { label: "Rewriting your resume...", icon: "✍️" },
  { label: "Crafting cover letter...", icon: "💼" },
  { label: "Identifying skill gaps...", icon: "🎯" },
];

export default function AnalyzingLoader({ model }) {
  const [step, setStep] = useState(0);
  const [dots, setDots] = useState("");

  useEffect(() => {
    const stepTimer = setInterval(() => {
      setStep((s) => (s + 1) % STEPS.length);
    }, 4500);
    return () => clearInterval(stepTimer);
  }, []);

  useEffect(() => {
    const dotTimer = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."));
    }, 500);
    return () => clearInterval(dotTimer);
  }, []);

  return (
    <div className="loader-overlay">
      <div className="loader-card">
        <div className="loader-brain">
          <div className="brain-pulse">🧠</div>
        </div>

        <h2 className="loader-title">AI is analyzing your application</h2>
        <p className="loader-model">Model: <strong>{model}</strong></p>

        <div className="loader-steps">
          {STEPS.map((s, i) => (
            <div
              key={i}
              className={`loader-step ${i === step ? "active" : ""} ${i < step ? "done" : ""}`}
            >
              <span className="step-icon">{s.icon}</span>
              <span className="step-label">{s.label}</span>
              {i < step && <span className="step-check">✓</span>}
              {i === step && <span className="step-dots">{dots}</span>}
            </div>
          ))}
        </div>

        <div className="loader-bar-track">
          <div
            className="loader-bar-fill"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
        <p className="loader-hint">This may take 1–2 minutes with a local model</p>
      </div>
    </div>
  );
}
