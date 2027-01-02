import { RANK_LABELS, SUIT_COLORS, SUIT_SYMBOLS } from './gameConstants';

export function formatCard(card) {
  if (!card) return null;
  return {
    rank: RANK_LABELS[card.rank] || String(card.rank),
    suit: SUIT_SYMBOLS[card.suit] || '♠',
    colorClass: SUIT_COLORS[card.suit] || 'text-slate-900',
  };
}
