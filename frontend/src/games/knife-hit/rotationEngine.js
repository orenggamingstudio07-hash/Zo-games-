const TWO_PI = Math.PI * 2;

export function normalizeAngle(angle) {
  const m = angle % TWO_PI;
  return m < 0 ? m + TWO_PI : m;
}

export function angularDistance(a, b) {
  const diff = Math.abs(normalizeAngle(a) - normalizeAngle(b));
  return Math.min(diff, TWO_PI - diff);
}

export function stepTargetRotation(
  currentAngle,
  elapsedSec,
  speed,
  direction,
  slowMotion = false,
  pattern = 'STEADY'
) {
  const mult = slowMotion ? 0.45 : 1.0;
  let dir = direction === 'ANTICLOCKWISE' ? -1 : 1;
  if (direction === 'ALTERNATING') {
    dir = Math.sin(elapsedSec * 1.1) >= 0 ? 1 : -1;
  }

  let patternFactor = 1.0;
  switch (pattern) {
    case 'PULSE': {
      patternFactor = 1.0 + 0.55 * Math.sin(elapsedSec * 2.4);
      break;
    }
    case 'STOP_AND_GO': {
      const cycle = elapsedSec % 2.8;
      if (cycle > 1.7 && cycle < 2.25) {
        patternFactor = 0.08;
      } else if (cycle >= 2.25) {
        patternFactor = 1.45;
      } else {
        patternFactor = 1.1;
      }
      break;
    }
    case 'WHIP_REVERSE': {
      const cycle = elapsedSec % 2.6;
      if (cycle > 1.75) {
        dir = -dir;
        patternFactor = 1.35;
      }
      break;
    }
    case 'CHAOS': {
      const wave = 1.0 + 0.6 * Math.sin(elapsedSec * 2.9);
      const flip = Math.sin(elapsedSec * 1.45 + Math.cos(elapsedSec * 0.7)) >= 0 ? 1 : -1;
      dir = dir * flip;
      patternFactor = Math.max(0.35, wave);
      break;
    }
    case 'ALTERNATING': {
      dir = Math.sin(elapsedSec * 1.25) >= 0 ? 1 : -1;
      break;
    }
    default:
      break;
  }

  return { dir, speed: speed * mult * dir * patternFactor };
}
