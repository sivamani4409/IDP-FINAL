import { useMedStore } from '../store/medicationStore';
import { ShoppingCart, AlertTriangle, CheckCircle, Calendar } from 'lucide-react';

export default function RefillReminder() {
  const { medications } = useMedStore();

  const critical = medications.filter(m => m.stock <= 3);
  const low = medications.filter(m => m.stock > 3 && m.stock <= 7);
  const ok = medications.filter(m => m.stock > 7);

  return (
    <div className="refill-panel">
      <h4><ShoppingCart size={16} /> Refill Status</h4>

      {medications.length === 0 && <p className="muted">No medications tracked.</p>}

      {critical.length > 0 && (
        <div className="refill-group">
          <span className="refill-label critical"><AlertTriangle size={14} /> Critical (≤3 pills)</span>
          {critical.map(m => (
            <div key={m.id} className="refill-item critical">
              <span style={{ color: m.color }}>●</span> {m.name}
              <strong>{m.stock} left</strong>
            </div>
          ))}
        </div>
      )}

      {low.length > 0 && (
        <div className="refill-group">
          <span className="refill-label warn"><AlertTriangle size={14} /> Low (≤7 pills)</span>
          {low.map(m => (
            <div key={m.id} className="refill-item warn">
              <span style={{ color: m.color }}>●</span> {m.name}
              <strong>{m.stock} left</strong>
            </div>
          ))}
        </div>
      )}

      {ok.length > 0 && (
        <div className="refill-group">
          <span className="refill-label ok"><CheckCircle size={14} /> Sufficient</span>
          {ok.map(m => (
            <div key={m.id} className="refill-item ok">
              <span style={{ color: m.color }}>●</span> {m.name}
              <strong>{m.stock} left</strong>
            </div>
          ))}
        </div>
      )}

      <div className="appointment-reminder">
        <h4><Calendar size={16} /> Next Appointment</h4>
        <p className="muted">No appointments scheduled. (Feature: add appointment reminders)</p>
      </div>
    </div>
  );
}
