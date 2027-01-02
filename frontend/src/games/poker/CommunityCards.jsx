import { PlayingCard } from './PlayingCard';

export function CommunityCards({ cards = [], street = 'PRE_FLOP', winningCards = [] }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="rounded-full bg-black/35 border border-white/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-200">
        {street.replace('_', ' ')}
      </div>
      <div className="flex items-center justify-center gap-1 sm:gap-2 min-h-[56px] sm:min-h-[68px]">
        {[0, 1, 2, 3, 4].map((idx) => {
          const c = cards[idx];
          if (!c) {
            return (
              <div
                key={`empty-${idx}`}
                className="w-10 h-14 sm:w-12 sm:h-[68px] rounded-xl border border-dashed border-white/15 bg-black/20"
              />
            );
          }
          return (
            <PlayingCard
              key={`${c}-${idx}`}
              card={c}
              delayMs={idx * 70}
              highlight={winningCards.includes(c)}
            />
          );
        })}
      </div>
    </div>
  );
}
