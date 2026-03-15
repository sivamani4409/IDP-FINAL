import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Toaster, toast } from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { playAlarm, unlockAudio } from './alarmSound';
import MedicationList from './components/MedicationList';
import MedicationForm from './components/MedicationForm';
import AdherenceChart from './components/AdherenceChart';
import HealthLog from './components/HealthLog';
import CaregiverPanel from './components/CaregiverPanel';
import RefillReminder from './components/RefillReminder';
import AlarmPanel from './components/AlarmPanel';
import MedicationCalendar from './components/MedicationCalendar';
import HeroBanner from './components/HeroBanner';
import LoginPage from './components/LoginPage';
import WordArtName from './components/WordArtName';
import { useMedStore } from './store/medicationStore';
import './App.css';
import './hero.css';
import './login.css';
import './wordart.css';
import './logout.css';

const TABS = [
  { id: 'medications', label: 'Medications', icon: '💊' },
  { id: 'calendar',    label: 'Calendar',    icon: '📅' },
  { id: 'alarms',      label: 'Alarms',      icon: '⏰' },
  { id: 'adherence',   label: 'Adherence',   icon: '📊' },
  { id: 'health',      label: 'Health Log',  icon: '❤️' },
  { id: 'caregiver',   label: 'Caregiver',   icon: '👨‍👩‍👧' },
  { id: 'refill',      label: 'Refills',     icon: '🛒' },
];

export default function App() {
  const [tab, setTab]         = useState('medications');
  const [showForm, setShowForm] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      const u = JSON.parse(sessionStorage.getItem('med-user'));
      if (u) useMedStore.getState().loadForUser(u.username);
      return u;
    } catch { return null; }
  });

  const { medications, getAdherenceScore } = useMedStore();

  const handleLogin = (u) => {
    sessionStorage.setItem('med-user', JSON.stringify(u));
    setUser(u);
    useMedStore.getState().loadForUser(u.username);
    toast.success(`Welcome back, ${u.name.split(' ')[0]}! 👋`);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('med-user');
    useMedStore.getState().clearUser();
    setUser(null);
    toast('Signed out successfully');
  };

  // Unlock AudioContext on first user interaction (browser requirement)
  useEffect(() => {
    const unlock = () => { unlockAudio(); };
    window.addEventListener('click', unlock, { once: true });
    window.addEventListener('touchstart', unlock, { once: true });
    return () => {
      window.removeEventListener('click', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, []);

  const stopAlarmRef = useRef(null);
  const firedRef     = useRef(new Set()); // track already-fired alarms per minute
  const [activeAlarm, setActiveAlarm] = useState(null);

  const triggerAlarm = (med) => {
    if (stopAlarmRef.current) stopAlarmRef.current();
    const stop = playAlarm(30);
    stopAlarmRef.current = stop;
    setActiveAlarm({ name: med.name, dosage: med.dosage, color: med.color });
    setTimeout(() => {
      setActiveAlarm(null);
      stopAlarmRef.current = null;
    }, 30000);
  };

  const dismissAlarm = () => {
    if (stopAlarmRef.current) { stopAlarmRef.current(); stopAlarmRef.current = null; }
    setActiveAlarm(null);
  };

  const snoozeAlarm = () => {
    if (stopAlarmRef.current) { stopAlarmRef.current(); stopAlarmRef.current = null; }
    const snoozedMed = activeAlarm;
    setActiveAlarm(null);
    toast('😴 Snoozed for 5 minutes', { duration: 4000 });
    setTimeout(() => {
      if (snoozedMed) {
        const stop = playAlarm(30);
        stopAlarmRef.current = stop;
        setActiveAlarm(snoozedMed);
        setTimeout(() => { setActiveAlarm(null); stopAlarmRef.current = null; }, 30000);
      }
    }, 5 * 60 * 1000);
  };
  // Check every 10s so we never miss a minute
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
      // Reset fired set each new minute
      const minuteKey = currentTime;
      medications.forEach(med => {
        const key = `${med.id}-${minuteKey}`;
        if (med.time === currentTime && !firedRef.current.has(key)) {
          firedRef.current.add(key);
          // Clean old keys (keep only last 5 minutes)
          if (firedRef.current.size > 50) firedRef.current.clear();
          triggerAlarm(med);
          if (Notification.permission === 'granted') {
            new Notification(`💊 ${med.name} Reminder`, {
              body: `Time to take ${med.dosage} — ${med.frequency}`,
              icon: '/vite.svg',
            });
          }
        }
      });
    }, 10000);
    return () => clearInterval(interval);
  }, [medications]);

  if (!user) return <LoginPage onLogin={handleLogin} />;

  const lowStock = medications.filter(m => m.stock <= 7).length;
  const score    = getAdherenceScore();

  return (
    <div className="app">
      <Toaster position="top-right" toastOptions={{ style: { borderRadius: '12px', fontFamily: 'Inter, sans-serif' } }} />

      {/* Top bar */}
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo">💊</div>
          <div>
            <h1>MedReminder</h1>
            <span>Smart Medication Manager</span>
          </div>
        </div>
        <div className="header-stats">
          {lowStock > 0 && <div className="header-badge warn">⚠️ {lowStock} low stock</div>}
          <div className="header-badge">
            {score >= 80 ? '🟢' : score >= 50 ? '🟡' : '🔴'} {score}% adherence
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Sign out">
            {user.avatar} <span>{user.name.split(' ')[0]}</span>
            <span className="logout-label">Logout</span>
          </button>
        </div>
      </header>

      {/* Hero with word-art name */}
      <HeroBanner user={user} />

      {/* Word art name section */}
      <WordArtName user={user} />

      <nav className="tab-nav">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            <span>{t.icon}</span> <span>{t.label}</span>
          </button>
        ))}
        <button className="logout-tab-btn" onClick={handleLogout}>
          🚪 <span>Logout</span>
        </button>
      </nav>

      <main className="app-main">
        {tab === 'medications' && (
          <>
            <div className="section-header">
              <h2>💊 My Medications</h2>
              <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                <Plus size={16} /> Add Medication
              </button>
            </div>
            <MedicationList />
          </>
        )}
        {tab === 'calendar'  && (
          <>
            <div className="section-header"><h2>📅 Medication Calendar</h2></div>
            <MedicationCalendar />
          </>
        )}
        {tab === 'alarms'    && <AlarmPanel />}
        {tab === 'adherence' && <AdherenceChart />}
        {tab === 'health'    && <HealthLog />}
        {tab === 'caregiver' && <CaregiverPanel />}
        {tab === 'refill'    && <RefillReminder />}
      </main>

      {showForm && createPortal(
        <MedicationForm onClose={() => setShowForm(false)} />,
        document.body
      )}

      {/* Active alarm overlay */}
      {activeAlarm && createPortal(
        <div className="alarm-overlay">
          <div className="alarm-overlay-box">
            <div className="alarm-overlay-icon">💊</div>
            <h2>Medication Reminder</h2>
            <p className="alarm-med-name" style={{ color: activeAlarm.color }}>{activeAlarm.name}</p>
            <p className="alarm-med-dose">{activeAlarm.dosage}</p>
            <p className="alarm-ringing">🔔 Alarm ringing...</p>
            <div className="alarm-btn-row">
              <button className="btn alarm-snooze-btn" onClick={snoozeAlarm}>
                😴 Snooze 5 min
              </button>
              <button className="btn alarm-stop-btn" onClick={dismissAlarm}>
                ✋ Stop
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
