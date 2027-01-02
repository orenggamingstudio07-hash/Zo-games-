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
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-IN';
    utter.rate = 1.08;
    utter.pitch = 1.02;
    utter.volume = 0.95;
    synth.speak(utter);
  } catch {
    // Ignore speech synthesis restrictions
  }
}

function tone(freq, dur, type = 'triangle', vol = 0.28, delayMs = 0, endFreq = null) {
  const trigger = () => {
    withReadyCtx((c) => {
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    });
  };

  if (delayMs > 0) {
    setTimeout(trigger, delayMs);
  } else {
    trigger();
  }
}

function cardSwish(vol = 0.22, dur = 0.075, delayMs = 0) {
  const trigger = () => {
    withReadyCtx((c) => {
      const sampleCount = Math.floor(c.sampleRate * dur);
      const buffer = c.createBuffer(1, sampleCount, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const src = c.createBufferSource();
      src.buffer = buffer;

      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1900, c.currentTime);

      const gain = c.createGain();
      gain.gain.setValueAtTime(vol, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start();
    });
  };

  if (delayMs > 0) {
    setTimeout(trigger, delayMs);
  } else {
    trigger();
  }
}

export const ThreePattiSoundFX = {
  unlock() {
    const c = getCtx();
    if (c && c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // Ignore
      }
    }
  },
  click(on) {
    if (!on) return;
    tone(580, 0.07, 'triangle', 0.22);
  },
  deal(on) {
    if (!on) return;
    [0, 95, 190, 285, 380, 475].forEach((d, i) => {
      cardSwish(0.24, 0.07, d);
      tone(360 + i * 45, 0.07, 'triangle', 0.16, d);
    });
    speak('Cards dealt', on);
  },
  flip(on) {
    if (!on) return;
    cardSwish(0.24, 0.07, 0);
    tone(520, 0.09, 'triangle', 0.26, 0, 880);
    tone(980, 0.11, 'sine', 0.22, 55);
    speak('Seen', on);
  },
  blind(on) {
    if (!on) return;
    tone(920, 0.08, 'triangle', 0.24);
    tone(1280, 0.09, 'sine', 0.2, 40);
    speak('Blind', on);
  },
  chaal(on) {
    if (!on) return;
    tone(1480, 0.08, 'sine', 0.26, 0, 1850);
    tone(2150, 0.1, 'triangle', 0.24, 40);
    speak('Chaal', on);
  },
  chip(on) {
    this.chaal(on);
  },
  raise(on) {
    if (!on) return;
    tone(1200, 0.08, 'sine', 0.26);
    tone(1650, 0.09, 'triangle', 0.26, 55);
    tone(2250, 0.13, 'sine', 0.28, 115);
    speak('Raise', on);
  },
  allIn(on) {
    if (!on) return;
    [440, 554, 659, 880, 1318].forEach((f, i) => tone(f, 0.18, 'triangle', 0.28, i * 55));
    speak('All In', on);
  },
  pack(on) {
    if (!on) return;
    cardSwish(0.2, 0.08, 0);
    tone(360, 0.14, 'sine', 0.26, 0, 180);
    speak('Pack', on);
  },
  sideShow(on) {
    if (!on) return;
    tone(660, 0.11, 'triangle', 0.28);
    tone(990, 0.18, 'triangle', 0.28, 95);
    speak('Side Show', on);
  },
  show(on) {
    if (!on) return;
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.28, i * 65));
    speak('Show', on);
  },
  yourTurn(on) {
    if (!on) return;
    tone(660, 0.1, 'sine', 0.24);
    tone(880, 0.14, 'sine', 0.24, 80);
    speak('Your turn', on);
  },
  tick(on) {
    if (!on) return;
    tone(1050, 0.045, 'square', 0.12);
  },
  win(on) {
    if (!on) return;
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.26, 'triangle', 0.3, i * 95));
    speak('You win', on);
  },
  lose(on) {
    if (!on) return;
    tone(330, 0.18, 'sine', 0.24);
    tone(220, 0.28, 'sine', 0.22, 130);
    speak('Round over', on);
  },
};
