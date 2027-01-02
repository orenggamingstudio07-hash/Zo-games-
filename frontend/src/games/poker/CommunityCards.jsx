import { PlayingCard } from './PlayingCard';

export function CommunityCards({ cards = [], street = 'PRE_FLOP', winningCards = [] }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-200/80">
        {street.replace('_', ' ')}
      </div>
      <div className="flex items-center justify-center gap-1.5 sm:gap-2 min-h-[68px] sm:min-h-[80px]">
        {[0, 1, 2, 3, 4].map((idx) => {
          const c = cards[idx];
          if (!c) {
            return (
              <div
                key={`empty-${idx}`}
                className="w-12 h-[68px] sm:w-14 sm:h-20 rounded-xl border border-dashed border-white/15 bg-black/20"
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
