import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useMedStore } from '../store/medicationStore';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Clock, Trash2, AlertTriangle, Package, Pencil } from 'lucide-react';
import ClockPicker from './ClockPicker';

// Formats "HH:MM" 24h → "hh:mm AM/PM"
function fmt(t) {
  const [h, m] = t.split(':').map(Number);
  const ap = h < 12 ? 'AM' : 'PM';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${String(h12).padStart(2,'0')}:${String(m).padStart(2,'0')} ${ap}`;
}

function EditTimeModal({ med, onClose }) {
  const updateMedication = useMedStore(s => s.updateMedication);
  const [time, setTime] = useState(med.time);

  const save = () => {
    updateMedication(med.id, { time });
    toast.success(`⏰ ${med.name} alarm set to ${fmt(time)}`);
    onClose();
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 340 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>⏰ Change Alarm Time</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: 16 }}>
          Setting alarm for <strong style={{ color: med.color }}>{med.name}</strong>
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
          <ClockPicker value={time} onChange={setTime} />
        </div>
        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={save}>
          Save Time
        </button>
      </div>
    </div>,
    document.body
  );
}

export default function MedicationList() {
  const { medications, logDose, removeMedication, getDoseHistory } = useMedStore();
  const [editingMed, setEditingMed] = useState(null);

  if (!medications.length) {
    return (
      <div className="empty-state">
        <Package size={48} className="empty-icon" />
        <p>No medications added yet. Click "Add Medication" to get started.</p>
      </div>
    );
  }

  const handleDose = (med, status) => {
    logDose(med.id, status);
    const msgs = {
      taken:   `✅ ${med.name} marked as taken`,
      skipped: `⏭️ ${med.name} skipped`,
      delayed: `⏰ ${med.name} snoozed 30 min`,
    };
    toast(msgs[status], { icon: null });
  };

  return (
    <>
      <div className="med-grid">
        {medications.map(med => {
          const history  = getDoseHistory(med.id);
          const lastDose = history[history.length - 1];
          const lowStock = med.stock <= 7;

          return (
            <div key={med.id} className="med-card" style={{ borderLeftColor: med.color }}>
              <div className="med-card-header">
                <div>
                  <h3 style={{ color: med.color }}>{med.name}</h3>
                  <span className="med-dosage">{med.dosage} · {med.frequency}</span>
                </div>
                <button
                  onClick={() => { removeMedication(med.id); toast.success('Removed'); }}
                  className="icon-btn danger"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="med-meta">
                {/* Time badge with edit pencil */}
                <span className="badge" style={{ cursor: 'pointer', gap: 6 }} onClick={() => setEditingMed(med)} title="Change alarm time">
                  <Clock size={12} />
                  {fmt(med.time)}
                  <Pencil size={11} style={{ opacity: 0.6 }} />
                </span>
                <span className={`badge ${lowStock ? 'badge-warn' : ''}`}>
                  {lowStock && <AlertTriangle size={12} />} {med.stock} pills left
                </span>
                <span className="badge">Score: {med.adherenceScore}%</span>
              </div>

              {med.notes && <p className="med-notes">{med.notes}</p>}

              {lastDose && (
                <p className="last-dose">
                  Last: <strong>{lastDose.status}</strong> at {new Date(lastDose.time).toLocaleTimeString()}
                </p>
              )}

              <div className="dose-actions">
                <button onClick={() => handleDose(med, 'taken')} className="btn btn-taken">
                  <CheckCircle size={14} /> Taken
                </button>
                <button onClick={() => handleDose(med, 'skipped')} className="btn btn-skipped">
                  <XCircle size={14} /> Skip
                </button>
                <button onClick={() => handleDose(med, 'delayed')} className="btn btn-delayed">
                  <Clock size={14} /> Snooze
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editingMed && (
        <EditTimeModal med={editingMed} onClose={() => setEditingMed(null)} />
      )}
    </>
  );
}
