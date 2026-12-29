const TWO_PI = Math.PI * 2;

export function normalizeAngle(angle) {
  const mod = angle % TWO_PI;
  return mod < 0 ? mod + TWO_PI : mod;
}

export function isAngleInArc(angle, startAngle, arcSize) {
  if (arcSize <= 0) return false;
  const a = normalizeAngle(angle);
  const s = normalizeAngle(startAngle);
  const end = s + arcSize;
  if (end <= TWO_PI) {
    return a >= s && a <= end;
  }
  return a >= s || a <= end - TWO_PI;
}

export function classifyFloorHit(ballWorldAngle, towerRotationY, platform) {
  const localAngle = normalizeAngle(ballWorldAngle - towerRotationY);

  if (isAngleInArc(localAngle, platform.gapStartAngle, platform.gapAngleSize)) {
    return 'GAP';
  }
  if (Array.isArray(platform.dangerZones)) {
    for (const dz of platform.dangerZones) {
      if (isAngleInArc(localAngle, dz.startAngle, dz.angleSize)) {
        return 'DANGER';
      }
    }
  }
  return 'SAFE';
}

export function stepBallPhysics(state, dt, platforms, towerRotationY, options = {}) {
  const gravity = options.gravity ?? -30;
  const bounceVel = options.bounceVelocity ?? 8.2;
  const ballRadius = options.ballRadius ?? 0.38;
  const ballWorldAngle = options.ballWorldAngle ?? Math.PI / 2;
  const speedMultiplier = options.speedMultiplier ?? 1.0;
  const isDiving = options.isDiving ?? false;

  let { y, vy, combo, highestCombo, score, floorsPassed, passedSet } = state;
  const clampedDt = Math.min(dt, 0.04);

  const prevY = y;
  if (isDiving) {
    const comboBoost = Math.min(4.5, combo * 0.35);
    vy = Math.min(vy - 65 * clampedDt, -(11.5 + comboBoost) * speedMultiplier);
  } else {
    vy += gravity * speedMultiplier * clampedDt;
    if (vy < -22) vy = -22;
  }
  y += vy * clampedDt;

  let event = null;

  if (vy < 0) {
    for (const plat of platforms) {
      if (passedSet.has(plat.floorIndex)) continue;
      const surfaceY = plat.yPosition + 0.22 + ballRadius;

      if (prevY >= surfaceY - 0.5 && y <= surfaceY) {
        const hit = classifyFloorHit(ballWorldAngle, towerRotationY, plat);

        if (hit === 'GAP') {
          passedSet.add(plat.floorIndex);
          floorsPassed += 1;
          combo += 1;
          highestCombo = Math.max(highestCombo, combo);
          score += 25 * combo;
          event = { type: 'PASS_GAP', floorIndex: plat.floorIndex, combo, y: plat.yPosition };
          continue;
        }

        if (isDiving) {
          if (hit === 'DANGER') {
            event = { type: 'GAME_OVER', floorIndex: plat.floorIndex, y: plat.yPosition };
            return { ...state, y: surfaceY, vy: 0, combo, highestCombo, score, floorsPassed, event };
          }

          passedSet.add(plat.floorIndex);
          floorsPassed += 1;
          combo += 1;
          highestCombo = Math.max(highestCombo, combo);
          score += 50 * combo;
          y = surfaceY;
          event = { type: 'SMASH', floorIndex: plat.floorIndex, y: plat.yPosition, combo };
          break;
        }

        y = surfaceY;
        vy = bounceVel;
        combo = 0;
        event = { type: 'BOUNCE', floorIndex: plat.floorIndex, y: plat.yPosition };
        break;
      }
    }
  }

  if (y <= 0.65) {
    event = { type: 'LEVEL_COMPLETE' };
  }

  return { ...state, y, vy, combo, highestCombo, score, floorsPassed, passedSet, event };
}
