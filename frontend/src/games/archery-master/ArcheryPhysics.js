export const ARENA_W = 960;
export const ARENA_H = 540;
export const BOW_X = 128;
export const BOW_Y = 345;
export const GRAVITY = 540;
export const MAX_DRAG = 150;
export const MAX_SPEED = 980;

export function computeLaunchVelocity(dx, dy) {
  // Pull-back drag: pulling left/down aims right/up
  const pullX = -dx;
  const pullY = -dy;
  const dist = Math.hypot(pullX, pullY);
  if (dist < 12) return null;
  const clamped = Math.min(dist, MAX_DRAG);
  const powerRatio = clamped / MAX_DRAG;
  const speed = 260 + powerRatio * (MAX_SPEED - 260);
  const angle = Math.atan2(pullY, pullX);
  return {
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle,
    powerPct: Math.round(powerRatio * 100),
  };
}

export function predictTrajectory(startX, startY, vx, vy, windAccel = 0, steps = 14, stepDt = 0.045) {
  const pts = [];
  let x = startX;
  let y = startY;
  let cvx = vx;
  let cvy = vy;
  for (let i = 1; i <= steps; i++) {
    cvx += windAccel * stepDt;
    cvy += GRAVITY * stepDt;
    x += cvx * stepDt;
    y += cvy * stepDt;
    if (x > ARENA_W || y > ARENA_H - 36) break;
    pts.push({ x, y });
  }
  return pts;
}

export function stepArrow(arrow, dt, windAccel = 0) {
  const prevX = arrow.x;
  const prevY = arrow.y;
  const vx = arrow.vx + windAccel * dt;
  const vy = arrow.vy + GRAVITY * dt;
  const x = prevX + vx * dt;
  const y = prevY + vy * dt;
  const angle = Math.atan2(vy, vx);
  return { ...arrow, prevX, prevY, x, y, vx, vy, angle };
}

export function checkTargetHit(prevX, prevY, nextX, nextY, target) {
  if (!target || target.destroyed) return null;
  const cx = target.currX;
  const cy = target.currY;
  const r = target.radius;

  // Closest point on segment [prev, next] to circle center (cx, cy)
  const segX = nextX - prevX;
  const segY = nextY - prevY;
  const lenSq = segX * segX + segY * segY;
  let t = 0;
  if (lenSq > 0.0001) {
    t = Math.max(0, Math.min(1, ((cx - prevX) * segX + (cy - prevY) * segY) / lenSq));
  }
  const hitX = prevX + t * segX;
  const hitY = prevY + t * segY;
  const dist = Math.hypot(hitX - cx, hitY - cy);

  if (dist <= r) {
    const ratio = dist / r;
    const isBullseye = ratio <= 0.30;
    const points = isBullseye ? 100 : ratio <= 0.65 ? 70 : 40;
    return { hitX, hitY, dist, ratio, isBullseye, points };
  }
  return null;
}
