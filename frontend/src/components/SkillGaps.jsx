function ResourceLink({ text }) {
  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(text)}`;
  return (
    <a href={searchUrl} target="_blank" rel="noreferrer" className="gap-link">
      {text}
    </a>
  );
}

export default function SkillGaps({ gaps }) {
  if (!gaps || gaps.length === 0) return null;

  return (
    <div className="skill-gaps">
      <div className="skill-gaps-header">Skill Gaps & Learning Plan</div>
      <div className="gaps-grid">
        {gaps.map((gap, i) => (
          <div key={i} className="gap-card">
            <div className="gap-skill">{gap.skill}</div>
            <div className="gap-resource">
              <ResourceLink text={gap.resource} />
            </div>
            <div className="gap-time">⏱ {gap.time_to_learn}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
