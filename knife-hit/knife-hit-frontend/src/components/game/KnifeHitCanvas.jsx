import React, { useEffect, useRef } from 'react';
import {
  checkAppleHit,
  checkKnifeCollision,
  checkObstacleCollision,
  computeAttachedAngle,
} from '../../game-engine/collisionEngine';
import { stepTargetRotation } from '../../game-engine/rotationEngine';
import { SoundFX } from '../../utils/sound';

const WORLD_PALETTES = {
  1: { logOuter: '#9B6838', logInner: '#D8B77D', ring: '#7A4E24', core: '#5C3818' },
  2: { logOuter: '#C28A48', logInner: '#F3D5A5', ring: '#9A6730', core: '#6E461C' },
  3: { logOuter: '#4A90E2', logInner: '#BAE6FD', ring: '#1D4ED8', core: '#1E3A8A' },
  4: { logOuter: '#7F1D1D', logInner: '#EA580C', ring: '#450A0A', core: '#1C1917' },
  5: { logOuter: '#4C1D95', logInner: '#A855F7', ring: '#2E1065', core: '#0F172A' },
};

function drawKnife(ctx, x, y, angleRad, length = 64) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);

  // Silver blade
  ctx.fillStyle = '#D7E2EA';
  ctx.beginPath();
  ctx.moveTo(0, -length);
  ctx.lineTo(7, -length + 18);
  ctx.lineTo(6, -16);
  ctx.lineTo(-6, -16);
  ctx.lineTo(-7, -length + 18);
  ctx.closePath();
  ctx.fill();

  // Blade highlight
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillRect(-2, -length + 16, 2.5, length - 34);

  // Guard
  ctx.fillStyle = '#F7C94A';
  ctx.fillRect(-10, -18, 20, 5);

  // Dark handle
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-5, -13, 10, 22);

  ctx.restore();
}

export default function KnifeHitCanvas({
  level,
  paused,
  status,
  slowMotion,
  shieldActive,
  soundEnabled,
  onThrowSuccess,
  onLevelClear,
  onLevelFail,
  onConsumeShield,
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);

  useEffect(() => {
    if (!level) return;
    stateRef.current = {
      targetAngle: 0,
      elapsed: 0,
      attachedAngles: [...(level.initialKnives || [])],
      obstacleAngles: [...(level.obstacles || [])],
      appleAngles: [...(level.applePositions || [])],
      remainingKnives: level.totalKnives,
      score: 0,
      collectedApples: 0,
      flyingKnifeY: null, // null when ready at launcher
      launcherY: 430,
      targetY: 165,
      targetRadius: level.targetSize || 95,
      particles: [],
      shakeTime: 0,
      ended: false,
    };
  }, [level]);

  const throwKnife = () => {
    const st = stateRef.current;
    if (!st || paused || status !== 'IN_PROGRESS' || st.ended) return;
    if (st.flyingKnifeY !== null || st.remainingKnives <= 0) return;
    st.flyingKnifeY = st.launcherY;
    SoundFX.throwKnife(soundEnabled);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        throwKnife();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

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
        const W = canvas.width;
        const H = canvas.height;
        const cx = W / 2;
        const cy = st.targetY;

        if (!paused && status === 'IN_PROGRESS' && !st.ended) {
          st.elapsed += dt;
          const rot = stepTargetRotation(
            st.targetAngle,
            st.elapsed,
            level.rotationSpeed,
            level.rotationDirection,
            slowMotion,
            level.rotationPattern
          );
          st.targetAngle += rot.speed * dt;

          // Update flying knife
          if (st.flyingKnifeY !== null) {
            st.flyingKnifeY -= 1450 * dt;
            const impactY = cy + st.targetRadius;
            if (st.flyingKnifeY <= impactY) {
              st.flyingKnifeY = null;
              const localAngle = computeAttachedAngle(st.targetAngle);

              const hitKnife = checkKnifeCollision(localAngle, st.attachedAngles);
              const hitObs = checkObstacleCollision(localAngle, st.obstacleAngles);

              if (hitKnife || hitObs) {
                if (shieldActive) {
                  onConsumeShield?.();
                  SoundFX.stickWood(soundEnabled);
                } else {
                  st.ended = true;
                  st.shakeTime = 0.35;
                  SoundFX.collide(soundEnabled);
                  onLevelFail?.({ score: st.score, applesCollected: st.collectedApples });
                }
              } else {
                // Check apple hit
                const appleIdx = checkAppleHit(localAngle, st.appleAngles);
                let hitApple = false;
                if (appleIdx >= 0) {
                  st.appleAngles.splice(appleIdx, 1);
                  st.collectedApples += 1;
                  hitApple = true;
                  SoundFX.apple(soundEnabled);
                } else {
                  SoundFX.stickWood(soundEnabled);
                }

                st.attachedAngles.push(localAngle);
                st.remainingKnives -= 1;
                st.score += 50 + (hitApple ? 100 : 0);

                // Wood impact particles
                for (let p = 0; p < 10; p++) {
                  st.particles.push({
                    x: cx,
                    y: impactY,
                    vx: (Math.random() - 0.5) * 220,
                    vy: Math.random() * 140 + 40,
                    life: 0.4,
                    color: hitApple ? '#F0445E' : '#D8B77D',
                  });
                }

                onThrowSuccess?.({
                  remainingKnives: st.remainingKnives,
                  score: st.score,
                  collectedApples: st.collectedApples,
                  hitApple,
                });

                if (st.remainingKnives <= 0) {
                  st.ended = true;
                  SoundFX.win(soundEnabled);
                  onLevelClear?.({ score: st.score + 150, applesCollected: st.collectedApples });
                }
              }
            }
          }
        }

        // Update particles & shake
        if (st.shakeTime > 0) st.shakeTime = Math.max(0, st.shakeTime - dt);
        st.particles = st.particles.filter((p) => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          return p.life > 0;
        });

        // Draw frame
        ctx.clearRect(0, 0, W, H);
        ctx.save();
        if (st.shakeTime > 0) {
          ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
        }

        // Forest pine silhouettes on sides
        ctx.fillStyle = 'rgba(7, 26, 17, 0.75)';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(10 + i * 25, H);
          ctx.lineTo(35 + i * 25, H - 150 - i * 30);
          ctx.lineTo(60 + i * 25, H);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(W - 60 - i * 25, H);
          ctx.lineTo(W - 35 - i * 25, H - 150 - i * 30);
          ctx.lineTo(W - 10 - i * 25, H);
          ctx.fill();
        }

        // Attached knives (drawn behind log edge)
        for (const a of st.attachedAngles) {
          const worldA = a + st.targetAngle;
          const kx = cx + Math.cos(worldA) * (st.targetRadius + 46);
          const ky = cy + Math.sin(worldA) * (st.targetRadius + 46);
          drawKnife(ctx, kx, ky, worldA - Math.PI / 2, 58);
        }

        // Obstacles (red/metal spikes)
        for (const o of st.obstacleAngles) {
          const worldO = o + st.targetAngle;
          const ox = cx + Math.cos(worldO) * (st.targetRadius + 8);
          const oy = cy + Math.sin(worldO) * (st.targetRadius + 8);
          ctx.save();
          ctx.translate(ox, oy);
          ctx.rotate(worldO + Math.PI / 2);
          ctx.fillStyle = '#F0445E';
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.lineTo(10, 6);
          ctx.lineTo(-10, 6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Apples on rim
        for (const ap of st.appleAngles) {
          const worldAp = ap + st.targetAngle;
          const ax = cx + Math.cos(worldAp) * (st.targetRadius + 14);
          const ay = cy + Math.sin(worldAp) * (st.targetRadius + 14);
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.arc(ax, ay, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#22C55E';
          ctx.fillRect(ax - 2, ay - 15, 4, 6);
        }

        // Rotating Wooden Log
        const pal = WORLD_PALETTES[level.worldNumber] || WORLD_PALETTES[1];
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(st.targetAngle);

        ctx.fillStyle = pal.logOuter;
        ctx.beginPath();
        ctx.arc(0, 0, st.targetRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pal.logInner;
        ctx.beginPath();
        ctx.arc(0, 0, st.targetRadius * 0.85, 0, Math.PI * 2);
        ctx.fill();

        // Concentric growth rings
        ctx.strokeStyle = pal.ring;
        ctx.lineWidth = 3;
        [0.65, 0.45, 0.25].forEach((r) => {
          ctx.beginPath();
          ctx.arc(0, 0, st.targetRadius * r, 0, Math.PI * 2);
          ctx.stroke();
        });

        ctx.fillStyle = pal.core;
        ctx.beginPath();
        ctx.arc(0, 0, st.targetRadius * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Flying knife or ready knife at launcher
        if (st.flyingKnifeY !== null) {
          drawKnife(ctx, cx, st.flyingKnifeY, 0, 64);
        } else if (st.remainingKnives > 0 && !st.ended) {
          drawKnife(ctx, cx, st.launcherY, 0, 64);
        }

        // Particles
        for (const p of st.particles) {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [level, paused, status, slowMotion, shieldActive, soundEnabled, onThrowSuccess, onLevelClear, onLevelFail, onConsumeShield]);

  return (
    <canvas
      ref={canvasRef}
      width={380}
      height={500}
      onPointerDown={throwKnife}
      data-testid="knife-hit-canvas"
      className="w-full max-w-[380px] max-h-[60dvh] aspect-[380/500] object-contain mx-auto cursor-pointer touch-none select-none"
    />
  );
}
