import { useState, useRef, useEffect } from 'react';

function polarToXY(angle, r) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: 50 + r * Math.cos(rad), y: 50 + r * Math.sin(rad) };
}

export default function ClockPicker({ value, onChange }) {
  const [h24, m] = value ? value.split(':').map(Number) : [8, 0];
  const ampm0 = h24 < 12 ? 'AM' : 'PM';
  const h12_0 = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24;

  const [mode, setMode]     = useState('hour');
  const [hour, setHour]     = useState(h12_0);
  const [minute, setMinute] = useState(m);
  const [ampm, setAmpm]     = useState(ampm0);
  const [open, setOpen]     = useState(false);
  const [pos, setPos]       = useState({ top: 0, left: 0 });

  const triggerRef = useRef(null);
  const dropRef    = useRef(null);

  // Position dropdown smartly so it never goes off screen
  const openDropdown = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const dropW = 280;
      const dropH = 340;
      let top  = rect.bottom + 8;
      let left = rect.left;

      // Flip up if not enough space below
      if (top + dropH > window.innerHeight - 10) top = rect.top - dropH - 8;
      // Shift left if overflows right edge
      if (left + dropW > window.innerWidth - 10) left = window.innerWidth - dropW - 10;
      if (left < 8) left = 8;

      setPos({ top, left });
    }
    setOpen(o => !o);
  };

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (
        dropRef.current && !dropRef.current.contains(e.target) &&
        triggerRef.current && !triggerRef.current.contains(e.target)
      ) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const emit = (h, mn, ap) => {
    let h24out = h % 12;
    if (ap === 'PM') h24out += 12;
    onChange(`${String(h24out).padStart(2,'0')}:${String(mn).padStart(2,'0')}`);
  };

  const handleClockClick = (e) => {
    const svg = e.currentTarget.getBoundingClientRect();
    const cx = svg.left + svg.width / 2;
    const cy = svg.top + svg.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (angle < 0) angle += 360;

    if (mode === 'hour') {
      const h = Math.round(angle / 30) % 12 || 12;
      setHour(h);
      emit(h, minute, ampm);
      setMode('minute');
    } else {
      const mn = Math.round(angle / 6) % 60;
      setMinute(mn);
      emit(hour, mn, ampm);
      setMode('hour');
      setOpen(false);
    }
  };

  const toggleAmpm = (val) => {
    setAmpm(val);
    emit(hour, minute, val);
  };

  const displayLabel = () => {
    const h = String(hour).padStart(2, '0');
    const mn = String(minute).padStart(2, '0');
    return `${h}:${mn} ${ampm}`;
  };

  const hourNums   = Array.from({ length: 12 }, (_, i) => i + 1);
  const minuteNums = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  const handAngle = mode === 'hour' ? (hour % 12) * 30 : minute * 6;
  const handEnd   = polarToXY(handAngle, 32);

  return (
    <div className="clock-picker-wrap" ref={triggerRef}>
      <button type="button" className="clock-trigger" onClick={openDropdown}>
        🕐 {displayLabel()}
      </button>

      {open && (
        <div
          className="clock-dropdown"
          ref={dropRef}
          style={{ top: pos.top, left: pos.left }}
        >
          {/* Mode tabs + AM/PM */}
          <div className="clock-mode-tabs">
            <button type="button" className={`clock-tab ${mode === 'hour' ? 'active' : ''}`} onClick={() => setMode('hour')}>
              {String(hour).padStart(2,'0')}
            </button>
            <span className="clock-tab-colon">:</span>
            <button type="button" className={`clock-tab ${mode === 'minute' ? 'active' : ''}`} onClick={() => setMode('minute')}>
              {String(minute).padStart(2,'0')}
            </button>
            <div className="ampm-toggle">
              <button type="button" className={ampm === 'AM' ? 'active' : ''} onClick={() => toggleAmpm('AM')}>AM</button>
              <button type="button" className={ampm === 'PM' ? 'active' : ''} onClick={() => toggleAmpm('PM')}>PM</button>
            </div>
          </div>

          {/* Clock face */}
          <svg viewBox="0 0 100 100" className="clock-face" onClick={handleClockClick}>
            <circle cx="50" cy="50" r="48" fill="#1e1b4b" />
            <circle cx="50" cy="50" r="48" fill="none" stroke="#6366f1" strokeWidth="1" />

            {(mode === 'hour' ? hourNums : minuteNums).map((n) => {
              const angle = mode === 'hour' ? n * 30 : n * 6;
              const pos2  = polarToXY(angle, 38);
              const isSelected = mode === 'hour' ? n === hour : n === minute;
              return (
                <g key={n}>
                  {isSelected && <circle cx={pos2.x} cy={pos2.y} r="7" fill="#6366f1" />}
                  <text
                    x={pos2.x} y={pos2.y}
                    textAnchor="middle" dominantBaseline="central"
                    fontSize="7" fontWeight={isSelected ? '700' : '400'}
                    fill={isSelected ? 'white' : '#a5b4fc'}
                  >
                    {mode === 'minute' ? String(n).padStart(2,'0') : n}
                  </text>
                </g>
              );
            })}

            <line x1="50" y1="50" x2={handEnd.x} y2={handEnd.y} stroke="#6366f1" strokeWidth="2" strokeLinecap="round" />
            <circle cx="50" cy="50" r="2.5" fill="#6366f1" />
            <circle cx={handEnd.x} cy={handEnd.y} r="4" fill="#6366f1" />
          </svg>

          <p className="clock-hint">{mode === 'hour' ? 'Click to select hour' : 'Click to select minute'}</p>
        </div>
      )}
    </div>
  );
}
