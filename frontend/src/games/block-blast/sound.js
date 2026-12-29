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
  place(on) { if (on) tone(360, 0.08, 'sine', 0.14); },
  clear(on) {
    if (!on) return;
    tone(520, 0.12, 'triangle', 0.18);
    setTimeout(() => tone(780, 0.15, 'triangle', 0.18), 70);
  },
  diamond(on) {
    if (!on) return;
    tone(880, 0.1, 'sine', 0.18);
    setTimeout(() => tone(1174, 0.18, 'sine', 0.18), 80);
  },
  error(on) { if (on) tone(190, 0.15, 'sawtooth', 0.14); },
  win(on) {
    if (!on) return;
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.18), i * 100));
  },
};
