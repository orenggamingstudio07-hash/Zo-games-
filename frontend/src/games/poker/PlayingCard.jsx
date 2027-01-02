import { formatCard } from './utils/cardUtils';

export function PlayingCard({ card, faceDown = false, small = false, delayMs = 0, highlight = false }) {
  const sizeCls = small
    ? 'w-9 h-13 sm:w-11 sm:h-16 text-[11px] rounded-lg'
    : 'w-12 h-[68px] sm:w-14 sm:h-20 text-xs sm:text-sm rounded-xl';

  if (faceDown || !card) {
    return (
      <div
        style={{ animationDelay: `${delayMs}ms` }}
        className={`${sizeCls} pk-card-enter bg-gradient-to-br from-purple-700 via-indigo-800 to-purple-950 border border-amber-300/70 shadow-lg flex items-center justify-center select-none`}
      >
        <div className="w-4/5 h-4/5 rounded border border-amber-300/35 bg-[radial-gradient(circle,rgba(245,184,46,0.24)_1px,transparent_1px)] bg-[length:6px_6px]" />
      </div>
    );
  }

  const fmt = formatCard(card);
  return (
    <div
      style={{ animationDelay: `${delayMs}ms` }}
      className={`${sizeCls} pk-card-enter bg-white shadow-xl flex flex-col justify-between p-1 sm:p-1.5 font-extrabold select-none ${fmt.colorClass} ${
        highlight ? 'border-2 border-amber-400 ring-2 ring-amber-400/50' : 'border border-slate-300'
      }`}
    >
      <div className="leading-none">{fmt.rank}</div>
      <div className={small ? 'text-center text-sm sm:text-base leading-none' : 'text-center text-lg sm:text-xl leading-none'}>
        {fmt.suit}
      </div>
      <div className="leading-none self-end rotate-180">{fmt.rank}</div>
    </div>
  );
}
