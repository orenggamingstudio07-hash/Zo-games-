import { useState } from 'react';
import { gameSound } from '../../utils/sound';

const SYMBOLS = ['★', '◆', '▲', '●', '✦', '❖', '⬟', '☀'];

function createDeck() {
  return [...SYMBOLS, ...SYMBOLS]
    .sort(() => Math.random() - 0.5)
    .map((symbol, idx) => ({ id: idx, symbol, flipped: false, matched: false }));
}

export function MemoryMatchGame({ soundEnabled, onFinish }) {
  const [cards, setCards] = useState(createDeck);
  const [selected, setSelected] = useState([]);
  const [moves, setMoves] = useState(0);

  const flip = (idx) => {
    if (cards[idx].flipped || cards[idx].matched || selected.length >= 2) return;
    gameSound.playTone(620, 0.06, 'sine', soundEnabled);
    const next = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextSel = [...selected, idx];
    setCards(next);
    setSelected(nextSel);

    if (nextSel.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextSel;
      if (next[a].symbol === next[b].symbol) {
        const matched = next.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
        setCards(matched);
        setSelected([]);
        if (matched.every((c) => c.matched)) {
          gameSound.playWin(soundEnabled);
          onFinish(true, Math.max(50, 200 - moves * 5));
        }
      } else {
        setTimeout(() => {
          setCards((prev) => prev.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c)));
          setSelected([]);
        }, 650);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-xs font-bold text-pv-gold">Moves: {moves} • Match all 8 pairs</div>
      <div className="grid grid-cols-4 gap-2.5 w-72 sm:w-80">
        {cards.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={() => flip(i)}
            className={`h-16 sm:h-20 rounded-xl border-2 font-bold text-2xl transition ${
              c.flipped || c.matched ? 'bg-pv-active border-pv-gold text-pv-gold' : 'bg-pv-card border-pv-border text-transparent'
            }`}
          >
            {c.flipped || c.matched ? c.symbol : '?'}
          </button>
        ))}
      </div>
    </div>
  );
}
