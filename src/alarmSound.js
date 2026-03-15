// Simple interval-based alarm — most reliable approach
// Each beep is created fresh on demand, no pre-scheduling

export function unlockAudio() {
  // Create and immediately close a silent context to unlock audio
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
    setTimeout(() => ctx.close(), 100);
  } catch {}
}

function beep(freq, duration) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.value = 0.8;

    osc.start();
    osc.stop(ctx.currentTime + duration);

    // Close context after beep finishes
    setTimeout(() => { try { ctx.close(); } catch {} }, (duration + 0.1) * 1000);
  } catch (e) {
    console.warn('beep failed', e);
  }
}

// Plays alternating beeps every 500ms for durationSec seconds
// Returns a stop function
export function playAlarm(durationSec = 30) {
  let count = 0;
  const totalBeeps = durationSec * 2; // 2 beeps per second
  const freqs = [1400, 1000]; // alternating high/low

  const interval = setInterval(() => {
    if (count >= totalBeeps) {
      clearInterval(interval);
      return;
    }
    beep(freqs[count % 2], 0.22);
    count++;
  }, 500);

  // Return stop function
  return () => clearInterval(interval);
}
