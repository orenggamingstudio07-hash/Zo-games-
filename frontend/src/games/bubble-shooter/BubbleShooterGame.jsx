import { useEffect, useRef, useState } from 'react';
import { gameSound } from '../../utils/sound';

const COLORS = ['#FF1688', '#00BFFF', '#FFD700', '#65DC00'];

export function BubbleShooterGame({ soundEnabled, onFinish }) {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [shotsLeft, setShotsLeft] = useState(12);
  const [targets, setTargets] = useState(() =>
    Array.from({ length: 18 }, (_, i) => ({
      x: 42 + (i % 6) * 48,
      y: 36 + Math.floor(i / 6) * 44,
      color: COLORS[i % COLORS.length],
      alive: true,
    }))
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#190525';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    targets.forEach((t) => {
      if (!t.alive) return;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 17, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }, [targets]);

  const handleClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    let hit = false;
    const nextTargets = targets.map((t) => {
      if (t.alive && Math.hypot(t.x - x, t.y - y) <= 24) {
        hit = true;
        return { ...t, alive: false };
      }
      return t;
    });

    if (hit) gameSound.playTone(720, 0.08, 'sine', soundEnabled);
    const nextScore = hit ? score + 25 : score;
    const nextShots = shotsLeft - 1;
    setTargets(nextTargets);
    setScore(nextScore);
    setShotsLeft(nextShots);

    if (nextTargets.every((t) => !t.alive) || nextShots <= 0) {
      const won = nextScore >= 100;
      if (won) gameSound.playWin(soundEnabled);
      onFinish(won, nextScore);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex gap-6 text-xs font-bold">
        <span className="text-pv-gold">Score: {score}</span>
        <span className="text-pv-diamond">Shots Left: {shotsLeft}</span>
      </div>
      <canvas
        ref={canvasRef}
        width={320}
        height={240}
        onClick={handleClick}
        className="rounded-2xl border-2 border-pv-border cursor-crosshair max-w-full"
      />
      <div className="text-[11px] text-pv-muted">Tap bubbles to pop &amp; score 100+ points!</div>
    </div>
  );
}
