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
  throwKnife(on) { if (on) tone(560, 0.06, 'sine', 0.12); },
  stickWood(on) { if (on) tone(190, 0.09, 'triangle', 0.22); },
  collide(on) {
    if (!on) return;
    tone(720, 0.08, 'sawtooth', 0.2);
    setTimeout(() => tone(160, 0.24, 'sawtooth', 0.2), 70);
  },
  apple(on) {
    if (!on) return;
    tone(880, 0.09, 'sine', 0.18);
    setTimeout(() => tone(1174, 0.15, 'sine', 0.18), 60);
  },
  win(on) {
    if (!on) return;
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.18), i * 100));
  },
};
