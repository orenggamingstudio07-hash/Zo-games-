import { useState } from 'react';
import { gameSound } from '../../utils/sound';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWinner(board) {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every(Boolean) ? 'DRAW' : null;
}

export function TicTacToeGame({ soundEnabled, onFinish }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [locked, setLocked] = useState(false);

  const handleMove = (idx) => {
    if (board[idx] || locked) return;
    const next = [...board];
    next[idx] = 'X';
    gameSound.playTone(540, 0.08, 'sine', soundEnabled);
    setBoard(next);

    const w1 = checkWinner(next);
    if (w1) {
      setLocked(true);
      if (w1 === 'X') gameSound.playWin(soundEnabled);
      onFinish(w1 === 'X', w1 === 'X' ? 100 : 40);
      return;
    }

    setLocked(true);
    setTimeout(() => {
      const empties = next.map((v, i) => (v ? null : i)).filter((v) => v !== null);
      if (empties.length > 0) {
        const botIdx = empties[Math.floor(Math.random() * empties.length)];
        next[botIdx] = 'O';
        gameSound.playTone(360, 0.08, 'triangle', soundEnabled);
        setBoard([...next]);
        const w2 = checkWinner(next);
        if (w2) {
          onFinish(w2 === 'X', w2 === 'DRAW' ? 50 : 20);
          return;
        }
      }
      setLocked(false);
    }, 350);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-xs font-bold text-pv-gold">You (X) vs PlayVerse Bot (O)</div>
      <div className="grid grid-cols-3 gap-3 w-64 sm:w-72">
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleMove(i)}
            className="h-20 sm:h-24 rounded-2xl bg-pv-card border-2 border-pv-border font-gaming text-4xl font-extrabold flex items-center justify-center hover:border-pv-purple transition"
            style={{ color: cell === 'X' ? '#FFD700' : '#00BFFF' }}
          >
            {cell}
          </button>
        ))}
      </div>
    </div>
  );
}
