import { useState } from 'react';
import { useMedStore } from '../store/medicationStore';
import toast from 'react-hot-toast';
import { Heart, Activity, Smile, Frown, Meh, Plus } from 'lucide-react';

const MOODS = [
  { label: 'Great', icon: <Smile size={18} color="#22c55e" />, value: 'great' },
  { label: 'Okay', icon: <Meh size={18} color="#f59e0b" />, value: 'okay' },
  { label: 'Poor', icon: <Frown size={18} color="#ef4444" />, value: 'poor' },
];

export default function HealthLog() {
  const { healthLogs, addHealthLog } = useMedStore();
  const [form, setForm] = useState({ bp: '', weight: '', mood: 'okay', symptoms: '' });

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    addHealthLog(form);
    toast.success('Health log saved');
    setForm({ bp: '', weight: '', mood: 'okay', symptoms: '' });
  };

  return (
    <div className="health-log">
      <form onSubmit={submit} className="health-form">
        <div className="form-row">
          <div className="form-group">
            <label><Heart size={14} /> Blood Pressure</label>
            <input name="bp" value={form.bp} onChange={handle} placeholder="120/80" />
          </div>
          <div className="form-group">
            <label><Activity size={14} /> Weight (kg)</label>
            <input name="weight" value={form.weight} onChange={handle} placeholder="70" type="number" />
          </div>
        </div>
        <div className="form-group">
          <label>Mood</label>
          <div className="mood-selector">
            {MOODS.map(m => (
              <button
                key={m.value} type="button"
                className={`mood-btn ${form.mood === m.value ? 'active' : ''}`}
                onClick={() => setForm(f => ({ ...f, mood: m.value }))}
              >
                {m.icon} {m.label}
              </button>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label>Symptoms / Notes</label>
          <input name="symptoms" value={form.symptoms} onChange={handle} placeholder="Headache, dizziness..." />
        </div>
        <button type="submit" className="btn btn-primary"><Plus size={14} /> Log Health Data</button>
      </form>

      <div className="log-history">
        <h4>Recent Logs</h4>
        {healthLogs.length === 0 && <p className="muted">No health logs yet.</p>}
        {[...healthLogs].reverse().slice(0, 5).map(log => (
          <div key={log.id} className="log-entry">
            <span className="log-time">{new Date(log.time).toLocaleDateString()}</span>
            {log.bp && <span className="badge">BP: {log.bp}</span>}
            {log.weight && <span className="badge">Weight: {log.weight}kg</span>}
            <span className="badge">{MOODS.find(m => m.value === log.mood)?.icon} {log.mood}</span>
            {log.symptoms && <span className="muted"> · {log.symptoms}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
