let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', volume = 0.2) {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export const LiquidSoundFX = {
  select(enabled) {
    if (!enabled) return;
    playTone(540, 0.08, 'sine', 0.14);
  },
  pour(enabled) {
    if (!enabled) return;
    playTone(360, 0.12, 'triangle', 0.16);
    setTimeout(() => playTone(480, 0.14, 'sine', 0.16), 70);
    setTimeout(() => playTone(620, 0.16, 'sine', 0.13), 150);
  },
  click(enabled) {
    if (!enabled) return;
    playTone(420, 0.05, 'sine', 0.11);
  },
  error(enabled) {
    if (!enabled) return;
    playTone(180, 0.16, 'sawtooth', 0.11);
    if (navigator.vibrate) navigator.vibrate(50);
  },
  win(enabled) {
    if (!enabled) return;
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.24, 'triangle', 0.18), i * 110);
    });
  },
};
