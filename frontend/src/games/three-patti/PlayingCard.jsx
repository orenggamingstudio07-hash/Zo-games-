import { formatCard } from './utils/cardUtils';

export function PlayingCard({ card, faceDown = false, small = false, delayMs = 0, fanClass = '' }) {
  const sizeCls = small
    ? 'w-10 h-14 sm:w-11 sm:h-16 text-[11px] rounded-lg'
    : 'w-14 h-20 sm:w-16 sm:h-24 text-sm sm:text-base rounded-xl';

  if (faceDown || !card) {
    return (
      <div
        style={{ animationDelay: `${delayMs}ms` }}
        className={`${sizeCls} ${fanClass} tp-card-enter bg-gradient-to-br from-purple-700 via-indigo-800 to-purple-950 border border-amber-300/70 shadow-lg flex items-center justify-center select-none`}
      >
        <div className="w-4/5 h-4/5 rounded border border-amber-300/35 bg-[radial-gradient(circle,rgba(245,184,46,0.24)_1px,transparent_1px)] bg-[length:6px_6px]" />
      </div>
    );
  }

  const fmt = formatCard(card);
  return (
    <div
      style={{ animationDelay: `${delayMs}ms` }}
      className={`${sizeCls} ${fanClass} tp-card-enter bg-white border border-slate-300 shadow-xl flex flex-col justify-between p-1 sm:p-1.5 font-extrabold select-none ${fmt.colorClass}`}
    >
      <div className="leading-none">{fmt.rank}</div>
      <div className={small ? 'text-center text-sm sm:text-base leading-none' : 'text-center text-lg sm:text-2xl leading-none'}>
        {fmt.suit}
      </div>
      <div className="leading-none self-end rotate-180">{fmt.rank}</div>
    </div>
  );
}
