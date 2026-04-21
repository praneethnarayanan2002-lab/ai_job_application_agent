export default function ScoreCard({ score }) {
  const { total, breakdown, explanation } = score;

  function barColor(val) {
    if (val >= 75) return "#22c55e";
    if (val >= 50) return "#f59e0b";
    return "#ef4444";
  }

  return (
    <div className="scorecard">
      <div className="total-score" style={{ color: barColor(total) }}>
        {total}<span>/100</span>
      </div>
      <p className="explanation">{explanation}</p>

      <div className="breakdown">
        {Object.entries(breakdown).map(([key, val]) => (
          <div key={key} className="breakdown-row">
            <span className="label">{key.replace(/_/g, " ")}</span>
            <div className="bar-bg">
              <div
                className="bar-fill"
                style={{ width: `${val}%`, background: barColor(val) }}
              />
            </div>
            <span className="val">{val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
