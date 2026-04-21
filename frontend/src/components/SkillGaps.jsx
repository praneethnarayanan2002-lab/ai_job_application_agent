export default function SkillGaps({ gaps }) {
  if (!gaps || gaps.length === 0) return null;

  return (
    <div className="skill-gaps">
      <h3>Skill Gaps & Learning Plan</h3>
      <div className="gaps-grid">
        {gaps.map((gap, i) => (
          <div key={i} className="gap-card">
            <div className="gap-skill">{gap.skill}</div>
            <div className="gap-resource">{gap.resource}</div>
            <div className="gap-time">{gap.time_to_learn}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
