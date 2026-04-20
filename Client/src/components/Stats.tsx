import './Stats.css';

interface StatsProps {
  counts: {
    open: number;
    inProgress: number;
    resolved: number;
    closed: number;
  };
}

export default function Stats({ counts }: StatsProps) {
  const total = counts.open + counts.inProgress + counts.resolved + counts.closed;

  return (
    <div className="stats">
      <div className="stat-card">
        <span className="stat-value">{total}</span>
        <span className="stat-label">Total</span>
      </div>
      <div className="stat-card stat-open">
        <span className="stat-value">{counts.open}</span>
        <span className="stat-label">Open</span>
      </div>
      <div className="stat-card stat-in-progress">
        <span className="stat-value">{counts.inProgress}</span>
        <span className="stat-label">In Progress</span>
      </div>
      <div className="stat-card stat-resolved">
        <span className="stat-value">{counts.resolved}</span>
        <span className="stat-label">Resolved</span>
      </div>
      <div className="stat-card stat-closed">
        <span className="stat-value">{counts.closed}</span>
        <span className="stat-label">Closed</span>
      </div>
    </div>
  );
}