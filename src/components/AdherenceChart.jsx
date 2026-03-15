import { useMedStore } from '../store/medicationStore';

export default function AdherenceChart() {
  const { medications, doseHistory, getAdherenceScore } = useMedStore();
  const score = getAdherenceScore();

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toDateString();
  });

  const dayStats = days.map(day => {
    const entries = doseHistory.filter(h => new Date(h.time).toDateString() === day);
    const taken = entries.filter(e => e.status === 'taken').length;
    return { day: day.split(' ')[0], taken, total: entries.length };
  });

  const statusText = score >= 80 ? 'Excellent' : score >= 50 ? 'Needs Attention' : 'Critical';
  const statusSub = score >= 80 ? 'Keep it up! 🎉' : score >= 50 ? 'Try not to miss doses' : 'Please take your medications';

  return (
    <div className="adherence-panel">
      <div className="adherence-hero">
        <div className="score-circle">
          <span className="score-number">{score}%</span>
          <span className="score-label">Adherence</span>
        </div>
        <div className="score-status">
          <h3>{statusText}</h3>
          <p>{statusSub}</p>
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-emoji">💊</span>
          <span>{medications.length}</span>
          <small>Medications</small>
        </div>
        <div className="stat-card">
          <span className="stat-emoji">✅</span>
          <span>{doseHistory.filter(d => d.status === 'taken').length}</span>
          <small>Doses Taken</small>
        </div>
        <div className="stat-card">
          <span className="stat-emoji">⏭️</span>
          <span>{doseHistory.filter(d => d.status === 'skipped').length}</span>
          <small>Skipped</small>
        </div>
      </div>

      <div className="streak-bar">
        <h4>🔥 7-Day Streak</h4>
        <div className="streak-days">
          {dayStats.map((d, i) => (
            <div key={i} className="streak-day">
              <div
                className="streak-dot"
                style={{
                  background: d.taken > 0 ? '#dcfce7' : d.total > 0 ? '#fee2e2' : '#f1f5f9',
                }}
                title={`${d.day}: ${d.taken} taken`}
              >
                {d.taken > 0 ? '✅' : d.total > 0 ? '❌' : '⬜'}
              </div>
              <span>{d.day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
