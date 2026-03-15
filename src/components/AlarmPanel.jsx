import { useMedStore } from '../store/medicationStore';
import { Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import { playAlarm, unlockAudio } from '../alarmSound';

export default function AlarmPanel() {
  const { medications } = useMedStore();

  const requestNotifPermission = async () => {
    unlockAudio(); // unlock on this click
    if (!('Notification' in window)) {
      toast.error('Browser notifications not supported');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      toast.success('🔔 Notifications enabled!');
      new Notification('MedReminder Active 💊', {
        body: 'You will receive alerts for all your medications.',
        icon: '/icon-192.png',
      });
    } else {
      toast.error('Notifications blocked. Please enable in browser settings.');
    }
  };

  const testAlarm = (med) => {
    unlockAudio();
    const stop = playAlarm(6); // 6 second test
    toast(`⏰ TEST: ${med.name} ${med.dosage}`, { duration: 6000, icon: '💊' });
    setTimeout(stop, 6000);
    if (Notification.permission === 'granted') {
      new Notification(`💊 ${med.name} Reminder`, {
        body: `Time to take ${med.dosage}`,
        icon: '/vite.svg',
      });
    }
  };

  const testSoundOnly = () => {
    unlockAudio();
    const stop = playAlarm(5);
    toast.success('🔊 Alarm sound test — 5 seconds', { duration: 5000 });
    setTimeout(stop, 5000);
  };

  const notifStatus = 'Notification' in window ? Notification.permission : 'unsupported';

  return (
    <div className="alarm-panel">
      <h4><Bell size={16} /> Medication Alarms</h4>

      <div
        className="notif-banner"
        onClick={requestNotifPermission}
        role="button"
        tabIndex={0}
      >
        {notifStatus === 'granted'
          ? <><span>🟢</span> Browser notifications are ON — alarms will fire at scheduled times</>
          : <><span>🔔</span> Click to enable browser notifications for medication alarms</>
        }
      </div>

      {/* Test sound button */}
      <button
        className="btn btn-primary"
        style={{ marginBottom: 16, width: '100%', justifyContent: 'center', fontSize: '1rem' }}
        onClick={testSoundOnly}
      >
        🔊 Test Alarm Sound (5 sec)
      </button>

      <div className="alarm-list">
        {medications.map(med => (
          <div key={med.id} className="alarm-item">
            <span className="alarm-time">{med.time}</span>
            <div className="alarm-info">
              <strong style={{ color: med.color }}>{med.name}</strong>
              <small>{med.dosage} · {med.frequency}</small>
            </div>
            <div className="alarm-active" title="Alarm active" />
            <button
              className="btn btn-sm"
              style={{ background: '#ede9fe', color: '#6366f1', marginLeft: 8 }}
              onClick={() => testAlarm(med)}
            >
              Test
            </button>
          </div>
        ))}
        {medications.length === 0 && <p className="muted">No medications scheduled.</p>}
      </div>

      <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 16 }}>
        ℹ️ Alarms fire automatically at the scheduled time while this tab is open.
        For SMS alerts, a backend service (e.g. Twilio) is required.
      </p>
    </div>
  );
}
