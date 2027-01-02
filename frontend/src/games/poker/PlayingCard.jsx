import { formatCard } from './utils/cardUtils';

export function PlayingCard({ card, faceDown = false, small = false, delayMs = 0, highlight = false }) {
  const sizeCls = small
    ? 'w-8 h-12 sm:w-10 sm:h-14 text-[10px] rounded-lg'
    : 'w-10 h-14 sm:w-12 sm:h-[68px] text-xs sm:text-sm rounded-xl';

  if (faceDown || !card) {
    return (
      <div
        style={{ animationDelay: `${delayMs}ms` }}
        className={`${sizeCls} pk-card-enter bg-white p-[3px] border border-slate-300 shadow-lg flex items-center justify-center select-none`}
      >
        <div
          className="w-full h-full rounded-[6px] bg-indigo-900 border border-indigo-300/40 flex items-center justify-center"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 2px, transparent 2px, transparent 6px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 2px, transparent 2px, transparent 6px)',
          }}
        >
          <div className="h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-indigo-950/80 border border-white/25 flex items-center justify-center text-[10px] sm:text-xs text-white/80">
            ♠
          </div>
        </div>
      </div>
    );
  }

  const fmt = formatCard(card);
  return (
    <div
      style={{ animationDelay: `${delayMs}ms` }}
      className={`${sizeCls} pk-card-enter bg-white shadow-lg flex flex-col justify-between p-1 sm:p-1.5 font-extrabold select-none ${fmt.colorClass} ${
        highlight ? 'border-2 border-amber-400 ring-2 ring-amber-400/50' : 'border border-slate-300'
      }`}
    >
      <div className="leading-none">{fmt.rank}</div>
      <div className={small ? 'text-center text-sm sm:text-base leading-none' : 'text-center text-lg sm:text-2xl leading-none'}>
        {fmt.suit}
      </div>
      <div className="leading-none self-end rotate-180">{fmt.rank}</div>
    </div>
  );
}
