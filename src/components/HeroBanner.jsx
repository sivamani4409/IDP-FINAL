import { useEffect, useRef } from 'react';

export default function HeroBanner({ user }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let t = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const symbols = ['💊', '❤️', '🩺', '💉', '🧬', '⚕️', '🩹', '🔬'];
    const particles = Array.from({ length: 18 }, (_, i) => ({
      symbol: symbols[i % symbols.length],
      angle: (i / 18) * Math.PI * 2,
      radius: 40 + (i % 3) * 28,
      speed: 0.004 + (i % 4) * 0.002,
      size: 14 + (i % 3) * 6,
      opacity: 0.18 + (i % 3) * 0.08,
    }));

    const draw = () => {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;

      particles.forEach(p => {
        const x = cx + Math.cos(p.angle + t * p.speed) * p.radius * (w / 320);
        const y = cy + Math.sin(p.angle + t * p.speed * 0.7) * p.radius * 0.5;
        ctx.globalAlpha = p.opacity;
        ctx.font = `${p.size}px serif`;
        ctx.fillText(p.symbol, x, y);
      });

      ctx.globalAlpha = 1;
      t++;
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="hero-banner">
      <canvas ref={canvasRef} className="hero-canvas" />
      <div className="hero-content">
        <div className="hero-badge">⚕️ Smart Health Management</div>
        <h2 className="hero-title">
          Your Health,<br />
          <span className="hero-accent">On Schedule</span>
        </h2>
        <p className="hero-sub">
          Track medications, monitor adherence, and stay on top of your health — all in one place.
        </p>
        <div className="hero-pills-row">
          <span className="hero-pill">💊 6 Medications</span>
          <span className="hero-pill">⏰ Smart Alarms</span>
          <span className="hero-pill">📅 Calendar View</span>
          <span className="hero-pill">👨‍👩‍👧 Caregiver Mode</span>
        </div>
      </div>

      <div className="hero-visual">
        <svg viewBox="0 0 200 200" className="stethoscope-svg" xmlns="http://www.w3.org/2000/svg">
          <polyline
            className="pulse-line"
            points="10,100 40,100 55,60 70,140 85,80 100,100 130,100 145,70 160,130 175,100 190,100"
            fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          />
          <circle className="pulse-dot" cx="100" cy="100" r="5" fill="white" />
        </svg>

        <div className="rotating-ring">
          {['💊','🩺','❤️','🧬','💉','🩹'].map((s, i) => (
            <span key={i} className="ring-symbol" style={{ '--i': i, '--total': 6 }}>{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
