import { useState } from 'react';
import { gameSound } from '../../utils/sound';

const JUMPS = { 4: 14, 9: 31, 20: 38, 28: 44, 17: 7, 34: 12, 47: 26 };

export function SnakesLaddersGame({ soundEnabled, onFinish }) {
  const [playerPos, setPlayerPos] = useState(1);
  const [botPos, setBotPos] = useState(1);
  const [dice, setDice] = useState(1);
  const [turn, setTurn] = useState('PLAYER');

  const roll = () => {
    if (turn !== 'PLAYER') return;
    const d = Math.floor(Math.random() * 6) + 1;
    setDice(d);
    gameSound.playTone(480, 0.1, 'triangle', soundEnabled);

    let nextP = playerPos + d <= 50 ? playerPos + d : playerPos;
    if (JUMPS[nextP]) nextP = JUMPS[nextP];
    setPlayerPos(nextP);

    if (nextP === 50) {
      gameSound.playWin(soundEnabled);
      onFinish(true, 150);
      return;
    }

    setTurn('BOT');
    setTimeout(() => {
      const bd = Math.floor(Math.random() * 6) + 1;
      let nextB = botPos + bd <= 50 ? botPos + bd : botPos;
      if (JUMPS[nextB]) nextB = JUMPS[nextB];
      setBotPos(nextB);
      if (nextB === 50) {
        onFinish(false, 40);
        return;
      }
      setTurn('PLAYER');
    }, 550);
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-md">
      <div className="flex justify-between w-full text-xs font-bold">
        <span className="text-pv-gold">You: Tile {playerPos}/50</span>
        <span className="text-pv-diamond">Bot: Tile {botPos}/50</span>
      </div>
      <div className="grid grid-cols-10 gap-1 w-full bg-pv-surface p-2 rounded-2xl border border-pv-border">
        {Array.from({ length: 50 }, (_, idx) => {
          const tile = 50 - idx;
          const isP = playerPos === tile;
          const isB = botPos === tile;
          return (
            <div key={tile} className={`h-8 rounded flex items-center justify-center text-[10px] font-bold border ${isP ? 'bg-pv-gold text-pv-bg border-white' : isB ? 'bg-pv-diamond text-pv-bg border-white' : 'bg-pv-card border-pv-border/40 text-pv-muted'}`}>
              {isP ? 'YOU' : isB ? 'BOT' : tile}
            </div>
          );
        })}
      </div>
      <button type="button" onClick={roll} disabled={turn !== 'PLAYER'} className="rounded-xl bg-pv-green px-8 py-3 text-sm font-extrabold text-pv-bg disabled:opacity-50">
        Roll Dice (Last: {dice})
      </button>
    </div>
  );
}
