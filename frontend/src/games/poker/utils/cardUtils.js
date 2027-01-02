const SUIT_SYMBOLS = {
  S: '♠',
  H: '♥',
  D: '♦',
  C: '♣',
};

export function formatCard(card) {
  if (!card || typeof card !== 'string') return { rank: '?', suit: '', colorClass: 'text-slate-800' };
  const suitKey = card.slice(-1).toUpperCase();
  const rank = card.slice(0, -1).toUpperCase();
  const suit = SUIT_SYMBOLS[suitKey] || suitKey;
  const isRed = suitKey === 'H' || suitKey === 'D';
  return {
    rank,
    suit,
    isRed,
    colorClass: isRed ? 'text-rose-600' : 'text-slate-900',
  };
}
