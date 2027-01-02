let ctx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  return ctx;
}

function withReadyCtx(fn) {
  const c = getCtx();
  if (!c) return;
  if (c.state === 'suspended') {
    c.resume().then(() => fn(c)).catch(() => {});
  } else {
    fn(c);
  }
}

function speak(text, on) {
  if (!on || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-IN';
    u.rate = 1.08;
    u.volume = 0.9;
    synth.speak(u);
  } catch {
    // Ignore
  }
}

function tone(freq, dur, type = 'triangle', vol = 0.25, delayMs = 0, endFreq = null) {
  const run = () => {
    withReadyCtx((c) => {
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    });
  };
  if (delayMs > 0) setTimeout(run, delayMs);
  else run();
}

export const PokerSoundFX = {
  unlock() {
    const c = getCtx();
    if (c && c.state === 'suspended') c.resume().catch(() => {});
  },
  click(on) { if (on) tone(560, 0.06, 'triangle', 0.2); },
  deal(on) {
    if (!on) return;
    [360, 420, 480, 540].forEach((f, i) => tone(f, 0.07, 'triangle', 0.18, i * 80));
    speak('Cards dealt', on);
  },
  check(on) {
    if (!on) return;
    tone(420, 0.06, 'sine', 0.2);
    tone(420, 0.06, 'sine', 0.2, 85);
    speak('Check', on);
  },
  call(on) {
    if (!on) return;
    tone(1450, 0.08, 'sine', 0.24, 0, 1800);
    tone(2050, 0.09, 'triangle', 0.22, 40);
    speak('Call', on);
  },
  bet(on) {
    if (!on) return;
    tone(1320, 0.08, 'sine', 0.24);
    tone(1780, 0.1, 'triangle', 0.24, 45);
    speak('Bet', on);
  },
  raise(on) {
    if (!on) return;
    tone(1200, 0.08, 'sine', 0.24);
    tone(1650, 0.09, 'triangle', 0.25, 55);
    tone(2200, 0.12, 'sine', 0.26, 110);
    speak('Raise', on);
  },
  allIn(on) {
    if (!on) return;
    [440, 554, 659, 880, 1318].forEach((f, i) => tone(f, 0.16, 'triangle', 0.26, i * 55));
    speak('All In', on);
  },
  fold(on) {
    if (!on) return;
    tone(340, 0.13, 'sine', 0.22, 0, 180);
    speak('Fold', on);
  },
  street(streetName, on) {
    if (!on) return;
    tone(520, 0.08, 'triangle', 0.22);
    tone(720, 0.1, 'sine', 0.22, 65);
    speak(streetName, on);
  },
  yourTurn(on) {
    if (!on) return;
    tone(660, 0.09, 'sine', 0.22);
    tone(880, 0.12, 'sine', 0.22, 75);
  },
  win(on) {
    if (!on) return;
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.24, 'triangle', 0.28, i * 95));
    speak('You win', on);
  },
  lose(on) {
    if (!on) return;
    tone(330, 0.16, 'sine', 0.2);
    tone(220, 0.24, 'sine', 0.18, 120);
  },
};
