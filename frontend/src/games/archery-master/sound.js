let ctx = null;
function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.14) {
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

export const ArcherySoundFX = {
  release(on) { if (on) tone(310, 0.09, 'triangle', 0.16); },
  hitWood(on) { if (on) tone(175, 0.11, 'square', 0.12); },
  bullseye(on) {
    if (!on) return;
    tone(784, 0.1, 'sine', 0.18);
    setTimeout(() => tone(1046, 0.18, 'sine', 0.18), 75);
  },
  breakWood(on) {
    if (!on) return;
    tone(220, 0.09, 'sawtooth', 0.16);
    setTimeout(() => tone(130, 0.16, 'sawtooth', 0.16), 55);
  },
  miss(on) { if (on) tone(140, 0.12, 'sine', 0.1); },
  win(on) {
    if (!on) return;
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.16), i * 95));
  },
};
