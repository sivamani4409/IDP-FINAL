import { create } from 'zustand';

const DRUG_INTERACTIONS = {
  warfarin:   ['aspirin', 'ibuprofen', 'naproxen'],
  aspirin:    ['warfarin', 'ibuprofen'],
  ibuprofen:  ['warfarin', 'aspirin', 'naproxen'],
  naproxen:   ['ibuprofen', 'aspirin'],
  metformin:  ['alcohol'],
  lisinopril: ['potassium', 'spironolactone'],
};

const DEMO_MEDS = [
  { id: '1', name: 'Aspirin',      dosage: '100mg',  frequency: 'Daily',       time: '08:00', stock: 28, notes: 'Take with water after breakfast',          color: '#ef4444', adherenceScore: 92, createdAt: new Date().toISOString() },
  { id: '2', name: 'Metformin',    dosage: '500mg',  frequency: 'Twice Daily', time: '07:00', stock: 45, notes: 'Take with meals to reduce stomach upset',   color: '#3b82f6', adherenceScore: 85, createdAt: new Date().toISOString() },
  { id: '3', name: 'Lisinopril',   dosage: '10mg',   frequency: 'Daily',       time: '09:00', stock: 5,  notes: 'Blood pressure medication — do not skip',   color: '#8b5cf6', adherenceScore: 78, createdAt: new Date().toISOString() },
  { id: '4', name: 'Vitamin D3',   dosage: '1000IU', frequency: 'Daily',       time: '12:00', stock: 60, notes: 'Take with a fatty meal for best absorption', color: '#f59e0b', adherenceScore: 95, createdAt: new Date().toISOString() },
  { id: '5', name: 'Omeprazole',   dosage: '20mg',   frequency: 'Daily',       time: '07:30', stock: 3,  notes: 'Take 30 minutes before eating',             color: '#10b981', adherenceScore: 70, createdAt: new Date().toISOString() },
  { id: '6', name: 'Atorvastatin', dosage: '40mg',   frequency: 'Daily',       time: '22:00', stock: 20, notes: 'Take at night for best effect',             color: '#ec4899', adherenceScore: 88, createdAt: new Date().toISOString() },
];

const DEMO_USERS = ['john', 'sarah', 'admin'];
const STORE_KEY  = 'med-reminder-user-data';

// Load/save per-user data from localStorage
function loadUserData(username) {
  try {
    const all = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
    if (all[username]) return all[username];
    // Demo accounts get pre-loaded meds on first login
    if (DEMO_USERS.includes(username)) {
      return { medications: DEMO_MEDS, doseHistory: [], healthLogs: [] };
    }
    // New registrations start empty
    return { medications: [], doseHistory: [], healthLogs: [] };
  } catch {
    return { medications: [], doseHistory: [], healthLogs: [] };
  }
}

function saveUserData(username, data) {
  try {
    const all = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
    all[username] = data;
    localStorage.setItem(STORE_KEY, JSON.stringify(all));
  } catch {}
}

export const useMedStore = create((set, get) => ({
  username:      null,
  medications:   [],
  doseHistory:   [],
  healthLogs:    [],
  profiles:      [{ id: 'default', name: 'Me', role: 'patient' }],
  activeProfile: 'default',

  // Call this right after login
  loadForUser: (username) => {
    const data = loadUserData(username);
    set({ username, ...data, profiles: [{ id: 'default', name: 'Me', role: 'patient' }], activeProfile: 'default' });
  },

  // Call this on logout
  clearUser: () => set({ username: null, medications: [], doseHistory: [], healthLogs: [], profiles: [{ id: 'default', name: 'Me', role: 'patient' }], activeProfile: 'default' }),

  _save: () => {
    const { username, medications, doseHistory, healthLogs } = get();
    if (username) saveUserData(username, { medications, doseHistory, healthLogs });
  },

  addMedication: (med) => {
    const newMed = {
      ...med,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      stock: Number(med.stock) || 30,
      adherenceScore: 100,
    };
    const existing = get().medications.map(m => m.name.toLowerCase());
    const interactions = (DRUG_INTERACTIONS[med.name.toLowerCase()] || [])
      .filter(d => existing.includes(d));
    set(s => ({ medications: [...s.medications, newMed] }));
    get()._save();
    return interactions;
  },

  removeMedication: (id) => {
    set(s => ({ medications: s.medications.filter(m => m.id !== id) }));
    get()._save();
  },

  updateMedication: (id, changes) => {
    set(s => ({ medications: s.medications.map(m => m.id === id ? { ...m, ...changes } : m) }));
    get()._save();
  },

  logDose: (medId, status) => {
    const entry = { id: Date.now().toString(), medId, status, time: new Date().toISOString() };
    set(s => {
      const newHistory = [...s.doseHistory, entry];
      const updated = s.medications.map(m => {
        if (m.id !== medId) return m;
        const mHist = newHistory.filter(d => d.medId === medId);
        const taken = mHist.filter(d => d.status === 'taken').length;
        const score = Math.round((taken / mHist.length) * 100);
        const stock = status === 'taken' ? Math.max(0, m.stock - 1) : m.stock;
        return { ...m, adherenceScore: score, stock };
      });
      return { medications: updated, doseHistory: newHistory };
    });
    get()._save();
  },

  addHealthLog: (log) => {
    set(s => ({
      healthLogs: [...s.healthLogs, { ...log, id: Date.now().toString(), time: new Date().toISOString() }],
    }));
    get()._save();
  },

  getDoseHistory: (medId) => get().doseHistory.filter(d => d.medId === medId),

  addProfile: (profile) =>
    set(s => ({ profiles: [...s.profiles, { ...profile, id: Date.now().toString() }] })),

  setActiveProfile: (id) => set({ activeProfile: id }),

  getAdherenceScore: () => {
    const meds = get().medications;
    if (!meds.length) return 0;
    return Math.round(meds.reduce((acc, m) => acc + m.adherenceScore, 0) / meds.length);
  },
}));
