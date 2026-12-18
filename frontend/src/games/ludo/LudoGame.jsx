import { useState } from 'react';
import { gameSound } from '../../utils/sound';

export function LudoGame({ soundEnabled, onFinish }) {
  const [you, setYou] = useState(0);
  const [bot, setBot] = useState(0);
  const [dice, setDice] = useState(6);
  const [busy, setBusy] = useState(false);

  const roll = () => {
    if (busy) return;
    const d = Math.floor(Math.random() * 6) + 1;
    setDice(d);
    gameSound.playTone(580, 0.09, 'sine', soundEnabled);
    const nextY = Math.min(28, you + d);
    setYou(nextY);
    if (nextY >= 28) {
      gameSound.playWin(soundEnabled);
      onFinish(true, 180);
      return;
    }
    setBusy(true);
    setTimeout(() => {
      const bd = Math.floor(Math.random() * 6) + 1;
      const nextB = Math.min(28, bot + bd);
      setBot(nextB);
      if (nextB >= 28) {
        onFinish(false, 50);
        return;
      }
      setBusy(false);
    }, 500);
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-md">
      <div className="w-full rounded-2xl bg-pv-surface border border-pv-border p-4 space-y-3">
        <div className="flex justify-between text-xs font-bold">
          <span className="text-pv-red">Your Pawn: {you}/28</span>
          <span className="text-pv-green">Bot Pawn: {bot}/28</span>
        </div>
        <div className="h-4 rounded-full bg-pv-bg overflow-hidden border border-pv-border">
          <div className="h-full bg-pv-red transition-all" style={{ width: `${(you / 28) * 100}%` }} />
        </div>
        <div className="h-4 rounded-full bg-pv-bg overflow-hidden border border-pv-border">
          <div className="h-full bg-pv-green transition-all" style={{ width: `${(bot / 28) * 100}%` }} />
        </div>
      </div>
      <button type="button" onClick={roll} disabled={busy} className="rounded-xl bg-pv-gold px-8 py-3 text-sm font-extrabold text-pv-bg disabled:opacity-50">
        Roll Ludo Dice ({dice})
      </button>
    </div>
  );
}
