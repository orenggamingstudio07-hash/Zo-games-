let ctx = null;
function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16) {
  const c = getCtx();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime);
  gain.gain.setValueAtTime(vol, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + dur);
}

export const SoundFX = {
  bounce(on) { if (on) tone(240, 0.08, 'sine', 0.14); },
  smash(on) { if (on) tone(420, 0.09, 'triangle', 0.18); },
  passFloor(on, combo = 1) { if (on) tone(Math.min(1000, 340 + combo * 55), 0.1, 'sine', 0.16); },
  gameOver(on) {
    if (!on) return;
    tone(220, 0.18, 'sawtooth', 0.18);
    setTimeout(() => tone(140, 0.28, 'sawtooth', 0.18), 120);
  },
  win(on) {
    if (!on) return;
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.18), i * 100));
  },
};
