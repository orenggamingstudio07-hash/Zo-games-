import { Gem } from 'lucide-react';

export function PotDisplay({ pot = 0, pots = [], currentStake = 10, bettingLimit = 500 }) {
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <div className="inline-flex items-center gap-2 rounded-full bg-black/65 border border-amber-400/50 px-5 py-1.5 shadow-[0_0_24px_rgba(251,191,36,0.22)]">
        <Gem className="h-4 w-4 text-cyan-300" />
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200">Pot</span>
        <span className="text-base sm:text-lg font-black text-amber-300">
          {Number(pot ?? 0).toLocaleString()}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-bold text-emerald-100/90">
        <span className="rounded-full bg-black/40 border border-white/10 px-2.5 py-0.5">
          Stake: {Number(currentStake ?? 0).toLocaleString()}
        </span>
        <span className="rounded-full bg-black/40 border border-white/10 px-2.5 py-0.5">
          Limit: {Number(bettingLimit ?? 0).toLocaleString()}
        </span>
        {pots.length > 1 && (
          <span className="rounded-full bg-purple-500/35 border border-purple-400/30 px-2.5 py-0.5 text-purple-100">
            {pots.length} Pots
          </span>
        )}
      </div>
    </div>
  );
}
