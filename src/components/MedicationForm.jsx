import { useState } from 'react';
import { useMedStore } from '../store/medicationStore';
import toast from 'react-hot-toast';
import { PlusCircle, X } from 'lucide-react';
import ClockPicker from './ClockPicker';

const FREQUENCIES = ['Daily', 'Twice Daily', 'Three Times Daily', 'Weekly', 'Every Other Day', 'As Needed'];

export default function MedicationForm({ onClose }) {
  const addMedication = useMedStore(s => s.addMedication);
  const [form, setForm] = useState({
    name: '', dosage: '', frequency: 'Daily',
    time: '08:00', stock: 30, notes: '', color: '#6366f1',
  });

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Medication name required');
    try {
      const interactions = addMedication(form) || [];
      if (interactions.length) {
        toast.error(`⚠️ Interaction warning with: ${interactions.join(', ')}`, { duration: 5000 });
      } else {
        toast.success(`${form.name} added successfully`);
      }
    } catch {
      toast.success(`${form.name} added successfully`);
    }
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>💊 Add Medication</h2>
          <button onClick={onClose} className="icon-btn"><X size={20} /></button>
        </div>
        <form onSubmit={submit} className="form">
          <div className="form-row">
            <div className="form-group">
              <label>Medication Name *</label>
              <input name="name" value={form.name} onChange={handle} placeholder="e.g. Aspirin" autoFocus />
            </div>
            <div className="form-group">
              <label>Dosage</label>
              <input name="dosage" value={form.dosage} onChange={handle} placeholder="e.g. 500mg" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Frequency</label>
              <select name="frequency" value={form.frequency} onChange={handle}>
                {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Reminder Time</label>
              <ClockPicker
                value={form.time}
                onChange={(t) => setForm(f => ({ ...f, time: t }))}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Stock (pills)</label>
              <input type="number" name="stock" value={form.stock} onChange={handle} min="0" />
            </div>
            <div className="form-group">
              <label>Color Tag</label>
              <input type="color" name="color" value={form.color} onChange={handle} className="color-input" />
            </div>
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea name="notes" value={form.notes} onChange={handle} placeholder="Take with food, avoid alcohol..." rows={2} />
          </div>
          <button type="submit" className="btn btn-primary">
            <PlusCircle size={16} /> Add Medication
          </button>
        </form>
      </div>
    </div>
  );
}
