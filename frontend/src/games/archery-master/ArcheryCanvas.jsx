import { useEffect, useRef } from 'react';
import {
  ARENA_H,
  ARENA_W,
  BOW_X,
  BOW_Y,
  checkTargetHit,
  computeLaunchVelocity,
  predictTrajectory,
  stepArrow,
} from './ArcheryPhysics';
import { ArcherySoundFX } from './sound';

function drawArrowSprite(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Shaft
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(12, 0);
  ctx.stroke();
  // Tip
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(10, -4.5);
  ctx.lineTo(10, 4.5);
  ctx.closePath();
  ctx.fill();
  // Fletching
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(-42, -5);
  ctx.lineTo(-30, -2);
  ctx.lineTo(-36, 0);
  ctx.lineTo(-42, 5);
  ctx.lineTo(-30, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTarget(ctx, t, isBoss) {
  if (t.destroyed) return;
  const x = t.currX;
  const y = t.currY;
  const r = t.radius;

  ctx.save();
  // Wooden post for stationary targets
  if (!isBoss && t.type !== 'MOVING') {
    ctx.fillStyle = '#5C3A21';
    ctx.fillRect(x - 5, y + r - 4, 10, ARENA_H - 42 - (y + r - 4));
  }

  if (isBoss) {
    // Forest Guardian Boss aura
    ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r + 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer wood rim
  ctx.fillStyle = t.type === 'BREAKABLE' ? '#92400E' : '#78350F';
  ctx.beginPath();
  ctx.arc(x, y, r + 4, 0, Math.PI * 2);
  ctx.fill();

  // Concentric rings
  const rings = isBoss
    ? ['#064E3B', '#10B981', '#FDE047', '#EF4444']
    : ['#F8FAFC', '#0EA5E9', '#EF4444', '#FACC15'];
  const scales = [1.0, 0.76, 0.52, 0.28];
  scales.forEach((sc, idx) => {
    ctx.fillStyle = rings[idx];
    ctx.beginPath();
    ctx.arc(x, y, r * sc, 0, Math.PI * 2);
    ctx.fill();
  });

  if (t.hit && !isBoss && t.type !== 'BREAKABLE') {
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r + 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function ArcheryCanvas({
  level,
  paused,
  status,
  soundEnabled,
  onHudUpdate,
  onLevelComplete,
  onLevelFail,
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const propsRef = useRef({ paused, status, soundEnabled, onHudUpdate, onLevelComplete, onLevelFail });
  propsRef.current = { paused, status, soundEnabled, onHudUpdate, onLevelComplete, onLevelFail };

  useEffect(() => {
    if (!level) return;
    const targets = (level.targets || []).map((t) => ({
      ...t,
      baseX: t.x * ARENA_W,
      baseY: t.y * ARENA_H,
      currX: t.x * ARENA_W,
      currY: t.y * ARENA_H,
      hit: false,
      destroyed: false,
      hitsTaken: 0,
    }));

    const initWind = level.windMin === level.windMax
      ? level.windMin
      : level.windMin + Math.random() * (level.windMax - level.windMin);

    stateRef.current = {
      elapsed: 0,
      arrowsLeft: level.arrowCount,
      arrowsUsed: 0,
      score: 0,
      hits: 0,
      bullseyes: 0,
      bossPhase: 1,
      bossPhaseHits: 0,
      targets,
      windUnits: initWind, // positive = right, negative = left
      windDir: 1,
      flyingArrow: null,
      stuckArrows: [],
      fallingArrows: [],
      particles: [],
      popups: [],
      dragStart: null,
      dragCurrent: null,
      aimVel: null,
      ended: false,
      leaves: Array.from({ length: 14 }).map((_, i) => ({
        x: (i * 73) % ARENA_W,
        y: (i * 41) % (ARENA_H - 60),
        size: 3 + (i % 3),
      })),
    };
    onHudUpdate?.({
      arrowsLeft: level.arrowCount,
      score: 0,
      hits: 0,
      bullseyes: 0,
      wind: initWind,
      bossPhase: 1,
      targetsHit: 0,
      targetsTotal: targets.length,
    });
  }, [level]);

  const toCanvasCoords = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * ARENA_W,
      y: ((clientY - rect.top) / rect.height) * ARENA_H,
    };
  };

  const handlePointerDown = (e) => {
    const st = stateRef.current;
    if (!st || propsRef.current.paused || propsRef.current.status !== 'IN_PROGRESS' || st.ended) return;
    if (st.flyingArrow || st.arrowsLeft <= 0) return;
    const pt = toCanvasCoords(e.clientX, e.clientY);
    if (!pt) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    st.dragStart = pt;
    st.dragCurrent = pt;
    st.aimVel = null;
  };

  const handlePointerMove = (e) => {
    const st = stateRef.current;
    if (!st || !st.dragStart) return;
    const pt = toCanvasCoords(e.clientX, e.clientY);
    if (!pt) return;
    st.dragCurrent = pt;
    st.aimVel = computeLaunchVelocity(pt.x - st.dragStart.x, pt.y - st.dragStart.y);
  };

  const handlePointerUp = () => {
    const st = stateRef.current;
    if (!st || !st.dragStart) return;
    const vel = st.aimVel;
    st.dragStart = null;
    st.dragCurrent = null;
    st.aimVel = null;
    if (!vel || st.arrowsLeft <= 0 || st.flyingArrow || st.ended) return;

    st.arrowsLeft -= 1;
    st.arrowsUsed += 1;
    st.flyingArrow = {
      x: BOW_X + Math.cos(vel.angle) * 20,
      y: BOW_Y + Math.sin(vel.angle) * 20,
      prevX: BOW_X,
      prevY: BOW_Y,
      vx: vel.vx,
      vy: vel.vy,
      angle: vel.angle,
    };
    ArcherySoundFX.release(propsRef.current.soundEnabled);
    propsRef.current.onHudUpdate?.({
      arrowsLeft: st.arrowsLeft,
      score: st.score,
      hits: st.hits,
      bullseyes: st.bullseyes,
      wind: st.windUnits * st.windDir,
      bossPhase: st.bossPhase,
      targetsHit: st.targets.filter((t) => t.hit || t.destroyed).length,
      targetsTotal: st.targets.length,
    });
  };

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      const canvas = canvasRef.current;
      const st = stateRef.current;
      if (canvas && st && level) {
        const ctx = canvas.getContext('2d');
        const { paused: p, status: curStatus, soundEnabled: snd, onHudUpdate: hudCb, onLevelComplete: compCb, onLevelFail: failCb } = propsRef.current;

        if (!p && curStatus === 'IN_PROGRESS' && !st.ended) {
          st.elapsed += dt;

          // Update dynamic wind
          if (level.windDynamic && !level.boss) {
            st.windDir = Math.sin(st.elapsed * 0.7) >= 0 ? 1 : -1;
            const mid = (level.windMin + level.windMax) / 2;
            const amp = (level.windMax - level.windMin) / 2;
            st.windUnits = mid + Math.sin(st.elapsed * 1.1) * amp;
          } else if (level.boss) {
            const phaseCfg = level.bossPhases?.[st.bossPhase - 1];
            if (phaseCfg?.windPeriodic) {
              st.windDir = Math.sin(st.elapsed * 0.9) >= 0 ? 1 : -1;
              st.windUnits = phaseCfg.windStrength * (0.5 + 0.5 * Math.abs(Math.sin(st.elapsed * 1.2)));
            } else {
              st.windUnits = phaseCfg?.windStrength || 0;
            }
          }

          const windAccel = st.windUnits * st.windDir * 55;

          // Update moving targets
          st.targets.forEach((t) => {
            if (t.destroyed) return;
            let spd = t.moveSpeed || 0;
            let rad = t.radius;
            if (level.boss) {
              const pCfg = level.bossPhases?.[st.bossPhase - 1];
              if (pCfg) {
                spd = pCfg.moveSpeed;
                rad = pCfg.radius;
                t.radius = rad;
              }
            }
            if (t.type === 'MOVING' && spd > 0) {
              if (t.moveAxis === 'X') {
                t.currX = t.baseX + Math.sin(st.elapsed * spd) * (t.moveRange || 80);
              } else if (t.moveAxis === 'Y') {
                t.currY = t.baseY + Math.sin(st.elapsed * spd) * (t.moveRange || 80);
              }
            }
          });

          // Animate wind leaves
          st.leaves.forEach((lf) => {
            lf.x = (lf.x + (25 + windAccel * 0.3) * dt + ARENA_W) % ARENA_W;
            lf.y = (lf.y + 18 * dt) % (ARENA_H - 50);
          });

          // Step flying arrow
          if (st.flyingArrow) {
            st.flyingArrow = stepArrow(st.flyingArrow, dt, windAccel);
            const a = st.flyingArrow;

            let hitResolved = false;
            for (const t of st.targets) {
              const res = checkTargetHit(a.prevX, a.prevY, a.x, a.y, t);
              if (res) {
                hitResolved = true;
                st.hits += 1;
                if (res.isBullseye) st.bullseyes += 1;
                st.score += res.points;
                t.hit = true;
                t.hitsTaken += 1;

                if (res.isBullseye) ArcherySoundFX.bullseye(snd);
                else ArcherySoundFX.hitWood(snd);

                if (t.type === 'BREAKABLE') {
                  t.destroyed = true;
                  ArcherySoundFX.breakWood(snd);
                  for (let k = 0; k < 14; k++) {
                    st.particles.push({
                      x: res.hitX,
                      y: res.hitY,
                      vx: (Math.random() - 0.5) * 260,
                      vy: (Math.random() - 0.5) * 260,
                      life: 0.55,
                      color: '#92400E',
                    });
                  }
                } else {
                  st.stuckArrows.push({
                    targetId: t.id,
                    offsetX: res.hitX - t.currX,
                    offsetY: res.hitY - t.currY,
                    angle: a.angle,
                  });
                }

                st.popups.push({
                  x: res.hitX,
                  y: res.hitY - 18,
                  text: res.isBullseye ? `+${res.points} BULLSEYE!` : `+${res.points}`,
                  life: 0.9,
                  color: res.isBullseye ? '#FACC15' : '#FFFFFF',
                });

                // Boss phase progression
                if (level.boss) {
                  st.bossPhaseHits += 1;
                  const pCfg = level.bossPhases?.[st.bossPhase - 1];
                  if (pCfg && st.bossPhaseHits >= pCfg.requiredHits && st.bossPhase < 3) {
                    st.bossPhase += 1;
                    st.bossPhaseHits = 0;
                    st.popups.push({
                      x: ARENA_W * 0.5,
                      y: 120,
                      text: `BOSS PHASE ${st.bossPhase}!`,
                      life: 1.4,
                      color: '#34D399',
                    });
                  }
                }

                st.flyingArrow = null;
                break;
              }
            }

            // Ground or out-of-bounds miss
            if (!hitResolved && st.flyingArrow) {
              if (a.y >= ARENA_H - 42) {
                ArcherySoundFX.miss(snd);
                st.fallingArrows.push({ x: a.x, y: ARENA_H - 44, angle: a.angle, life: 1.5 });
                st.flyingArrow = null;
              } else if (a.x > ARENA_W + 40 || a.x < -40 || a.y > ARENA_H + 40) {
                ArcherySoundFX.miss(snd);
                st.flyingArrow = null;
              }
            }

            // Evaluate win/fail when arrow stops
            if (!st.flyingArrow) {
              const objMet = evaluateObjective(level, st);
              hudCb?.({
                arrowsLeft: st.arrowsLeft,
                score: st.score,
                hits: st.hits,
                bullseyes: st.bullseyes,
                wind: st.windUnits * st.windDir,
                bossPhase: st.bossPhase,
                targetsHit: st.targets.filter((t) => t.hit || t.destroyed).length,
                targetsTotal: st.targets.length,
              });

              if (objMet) {
                st.ended = true;
                ArcherySoundFX.win(snd);
                compCb?.({
                  score: st.score + st.arrowsLeft * 20,
                  arrowsUsed: st.arrowsUsed,
                  hits: st.hits,
                  bullseyes: st.bullseyes,
                });
              } else if (st.arrowsLeft <= 0) {
                st.ended = true;
                failCb?.({
                  score: st.score,
                  arrowsUsed: st.arrowsUsed,
                  hits: st.hits,
                  bullseyes: st.bullseyes,
                });
              }
            }
          }

          // Update particles & popups
          st.particles = st.particles.filter((pt) => {
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.vy += 420 * dt;
            pt.life -= dt;
            return pt.life > 0;
          });
          st.popups = st.popups.filter((pp) => {
            pp.y -= 28 * dt;
            pp.life -= dt;
            return pp.life > 0;
          });
          st.fallingArrows = st.fallingArrows.filter((fa) => {
            fa.life -= dt;
            return fa.life > 0;
          });
        }

        // Render Green Forest scene
        const sky = ctx.createLinearGradient(0, 0, 0, ARENA_H);
        sky.addColorStop(0, '#0F3D2E');
        sky.addColorStop(0.65, '#1B5E43');
        sky.addColorStop(1, '#14532D');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, ARENA_W, ARENA_H);

        // Distant pine silhouettes
        ctx.fillStyle = 'rgba(6, 40, 28, 0.55)';
        for (let i = 0; i < 10; i++) {
          const tx = i * 105 + 20;
          ctx.beginPath();
          ctx.moveTo(tx, ARENA_H - 42);
          ctx.lineTo(tx + 45, 220 + (i % 3) * 35);
          ctx.lineTo(tx + 90, ARENA_H - 42);
          ctx.fill();
        }

        // Grass ground
        ctx.fillStyle = '#166534';
        ctx.fillRect(0, ARENA_H - 42, ARENA_W, 42);
        ctx.fillStyle = '#22C55E';
        ctx.fillRect(0, ARENA_H - 44, ARENA_W, 4);

        // Wind leaves
        ctx.fillStyle = 'rgba(134, 239, 172, 0.55)';
        st.leaves.forEach((lf) => {
          ctx.beginPath();
          ctx.ellipse(lf.x, lf.y, lf.size * 1.4, lf.size * 0.7, 0.4, 0, Math.PI * 2);
          ctx.fill();
        });

        // Targets
        st.targets.forEach((t) => drawTarget(ctx, t, level.boss));

        // Stuck arrows
        st.stuckArrows.forEach((sa) => {
          const tgt = st.targets.find((t) => t.id === sa.targetId);
          if (tgt && !tgt.destroyed) {
            drawArrowSprite(ctx, tgt.currX + sa.offsetX, tgt.currY + sa.offsetY, sa.angle);
          }
        });

        // Falling arrows
        st.fallingArrows.forEach((fa) => drawArrowSprite(ctx, fa.x, fa.y, fa.angle));

        // Trajectory prediction dots
        if (st.aimVel) {
          const windAccel = st.windUnits * st.windDir * 55;
          const pts = predictTrajectory(BOW_X, BOW_Y, st.aimVel.vx, st.aimVel.vy, windAccel);
          pts.forEach((pt, idx) => {
            ctx.fillStyle = `rgba(250, 204, 21, ${Math.max(0.15, 0.85 - idx * 0.05)})`;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // Bow & Archer platform
        const bowAngle = st.aimVel ? st.aimVel.angle : -0.25;
        ctx.save();
        ctx.translate(BOW_X, BOW_Y);
        ctx.rotate(bowAngle);
        // Bow arc
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(-8, 0, 34, -Math.PI * 0.44, Math.PI * 0.44);
        ctx.stroke();
        // Bowstring
        const pullBack = st.aimVel ? (st.aimVel.powerPct / 100) * 18 : 0;
        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-2, -33);
        ctx.lineTo(-10 - pullBack, 0);
        ctx.lineTo(-2, 33);
        ctx.stroke();
        ctx.restore();

        if (!st.flyingArrow && st.arrowsLeft > 0 && !st.ended) {
          drawArrowSprite(ctx, BOW_X + Math.cos(bowAngle) * 10, BOW_Y + Math.sin(bowAngle) * 10, bowAngle);
        }

        // Flying arrow
        if (st.flyingArrow) {
          drawArrowSprite(ctx, st.flyingArrow.x, st.flyingArrow.y, st.flyingArrow.angle);
        }

        // Particles
        st.particles.forEach((pt) => {
          ctx.fillStyle = pt.color;
          ctx.fillRect(pt.x, pt.y, 5, 5);
        });

        // Floating popups
        st.popups.forEach((pp) => {
          ctx.font = 'bold 16px sans-serif';
          ctx.fillStyle = pp.color;
          ctx.textAlign = 'center';
          ctx.fillText(pp.text, pp.x, pp.y);
        });
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [level]);

  return (
    <canvas
      ref={canvasRef}
      width={ARENA_W}
      height={ARENA_H}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      data-testid="archery-canvas"
      className="w-full max-w-[960px] aspect-[16/9] max-h-[72dvh] rounded-2xl border border-emerald-400/30 shadow-2xl touch-none select-none cursor-crosshair mx-auto"
    />
  );
}

function evaluateObjective(level, st) {
  switch (level.objectiveType) {
    case 'SCORE_TARGET':
      return st.score >= level.objectiveValue;
    case 'BULLSEYE_HITS':
      return st.bullseyes >= level.objectiveValue;
    case 'HIT_ALL_TARGETS':
    case 'DESTROY_TARGETS':
      return st.targets.every((t) => t.hit || t.destroyed);
    default:
      return st.hits >= level.objectiveValue;
  }
}
