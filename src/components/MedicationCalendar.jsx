import { useState } from 'react';
import { useMedStore } from '../store/medicationStore';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];
const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export default function MedicationCalendar() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(null);

  const { medications, doseHistory } = useMedStore();

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
    setSelectedDay(null);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
    setSelectedDay(null);
  };
  const goToday = () => { setViewYear(today.getFullYear()); setViewMonth(today.getMonth()); setSelectedDay(null); };

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  // For a given date string, get dose status per medication
  const getDayStatus = (dateStr) => {
    const dayDoses = doseHistory.filter(h => {
      const d = new Date(h.time);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` === dateStr;
    });
    if (dayDoses.length === 0) return 'none';
    const taken = dayDoses.filter(d => d.status === 'taken').length;
    const total = dayDoses.length;
    if (taken === total) return 'all';
    if (taken > 0) return 'partial';
    return 'missed';
  };

  const getDayDoses = (dateStr) => {
    return medications.map(med => {
      const doses = doseHistory.filter(h => {
        const d = new Date(h.time);
        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` === dateStr && h.medId === med.id;
      });
      const last = doses[doses.length - 1];
      return { med, status: last ? last.status : 'none' };
    });
  };

  const isFuture = (day) => {
    const cellDate = new Date(viewYear, viewMonth, day);
    cellDate.setHours(0,0,0,0);
    const t = new Date(); t.setHours(0,0,0,0);
    return cellDate > t;
  };

  const isToday = (day) => {
    return day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
  };

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const selDateStr = selectedDay
    ? `${viewYear}-${viewMonth}-${selectedDay}`
    : null;
  const selDoses = selDateStr ? getDayDoses(selDateStr) : [];

  return (
    <div className="cal-wrapper">
      {/* Navigation */}
      <div className="cal-header">
        <button className="cal-nav-btn" onClick={prevMonth}><ChevronLeft size={18} /></button>
        <div className="cal-title">
          <span>{MONTH_NAMES[viewMonth]} {viewYear}</span>
          <button className="cal-today-btn" onClick={goToday}>Today</button>
        </div>
        <button className="cal-nav-btn" onClick={nextMonth}><ChevronRight size={18} /></button>
      </div>

      {/* Legend */}
      <div className="cal-legend">
        <span className="leg-item"><span className="leg-dot all" />All taken</span>
        <span className="leg-item"><span className="leg-dot partial" />Partial</span>
        <span className="leg-item"><span className="leg-dot missed" />Missed</span>
        <span className="leg-item"><span className="leg-dot future" />Upcoming</span>
      </div>

      {/* Day headers */}
      <div className="cal-grid">
        {DAY_NAMES.map(d => (
          <div key={d} className="cal-day-name">{d}</div>
        ))}

        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} className="cal-cell empty" />;
          const dateStr = `${viewYear}-${viewMonth}-${day}`;
          const status = getDayStatus(dateStr);
          const future = isFuture(day);
          const todayCell = isToday(day);
          const selected = selectedDay === day;

          return (
            <div
              key={day}
              className={`cal-cell ${status} ${future ? 'future' : ''} ${todayCell ? 'today' : ''} ${selected ? 'selected' : ''}`}
              onClick={() => !future && setSelectedDay(selected ? null : day)}
            >
              <span className="cal-day-num">{day}</span>
              {!future && status !== 'none' && (
                <span className="cal-icon">
                  {status === 'all' ? '✅' : status === 'partial' ? '🔶' : '❌'}
                </span>
              )}
              {future && medications.length > 0 && (
                <span className="cal-icon future-icon">💊</span>
              )}
              {todayCell && <span className="today-dot" />}
            </div>
          );
        })}
      </div>

      {/* Detail panel for selected day */}
      {selectedDay && (
        <div className="cal-detail">
          <h4>
            {MONTH_NAMES[viewMonth]} {selectedDay}, {viewYear} — Dose Details
          </h4>
          {selDoses.length === 0 && <p className="muted">No medications tracked.</p>}
          <div className="cal-detail-list">
            {selDoses.map(({ med, status }) => (
              <div key={med.id} className="cal-detail-item">
                <span className="cal-detail-dot" style={{ background: med.color }} />
                <div className="cal-detail-info">
                  <strong>{med.name}</strong>
                  <small>{med.dosage} · {med.time}</small>
                </div>
                <span className={`cal-status-badge ${status}`}>
                  {status === 'taken'   ? '✅ Taken'   :
                   status === 'skipped' ? '⏭️ Skipped' :
                   status === 'delayed' ? '⏰ Snoozed' :
                                          '❌ Not logged'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
