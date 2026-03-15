import { useState } from 'react';
import { useMedStore } from '../store/medicationStore';
import toast from 'react-hot-toast';
import { Users, UserPlus, Bell, CheckCircle, XCircle } from 'lucide-react';

export default function CaregiverPanel() {
  const { profiles, addProfile, medications, doseHistory, setActiveProfile, activeProfile } = useMedStore();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', role: 'caregiver' });

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addProfile(form);
    toast.success(`Profile "${form.name}" added`);
    setShowAdd(false);
    setForm({ name: '', role: 'caregiver' });
  };

  // Simulate missed dose alerts
  const missedToday = medications.filter(med => {
    const todayDoses = doseHistory.filter(d =>
      d.medId === med.id && new Date(d.time).toDateString() === new Date().toDateString()
    );
    return todayDoses.length === 0;
  });

  return (
    <div className="caregiver-panel">
      <div className="profiles-section">
        <div className="section-header">
          <h4><Users size={16} /> Profiles</h4>
          <button className="btn btn-sm" onClick={() => setShowAdd(!showAdd)}>
            <UserPlus size={14} /> Add
          </button>
        </div>

        {showAdd && (
          <form onSubmit={submit} className="inline-form">
            <input
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Name" required
            />
            <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
              <option value="patient">Patient</option>
              <option value="caregiver">Caregiver</option>
              <option value="clinician">Clinician</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm">Save</button>
          </form>
        )}

        <div className="profile-list">
          {profiles.map(p => (
            <div
              key={p.id}
              className={`profile-item ${activeProfile === p.id ? 'active' : ''}`}
              onClick={() => { setActiveProfile(p.id); toast(`Switched to ${p.name}`); }}
            >
              <div className="profile-avatar">{p.name[0].toUpperCase()}</div>
              <div>
                <strong>{p.name}</strong>
                <small>{p.role}</small>
              </div>
              {activeProfile === p.id && <CheckCircle size={16} color="#22c55e" />}
            </div>
          ))}
        </div>
      </div>

      <div className="alerts-section">
        <h4><Bell size={16} /> Missed Dose Alerts</h4>
        {missedToday.length === 0 ? (
          <div className="alert-ok">
            <CheckCircle size={16} color="#22c55e" /> All doses logged today
          </div>
        ) : (
          missedToday.map(med => (
            <div key={med.id} className="alert-item">
              <XCircle size={16} color="#ef4444" />
              <span>{med.name} — not yet logged today</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
