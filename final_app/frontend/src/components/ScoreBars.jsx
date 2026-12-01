export default function ScoreBars({ scores, colorByLabel = false }) {
  const rows = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  return (
    <div className="bars">
      {rows.map(([name, value]) => (
        <div className="bar-row" key={name}>
          <span className="name" title={name}>{name}</span>
          <span className="bar-track" role="img" aria-label={`${name} ${(value * 100).toFixed(1)} percent`}>
            <span className={`bar-fill ${colorByLabel ? name : ""}`} style={{ width: `${Math.max(value * 100, 0.5)}%`, display: "block" }} />
          </span>
          <span className="val">{(value * 100).toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
}
