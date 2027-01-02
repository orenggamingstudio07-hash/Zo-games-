import { Gem } from 'lucide-react';

export function PotDisplay({ pot = 0, pots = [], smallBlind = 10, bigBlind = 20 }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <div className="inline-flex items-center gap-2 rounded-full bg-black/65 border border-amber-400/50 px-4 py-1 shadow-[0_0_20px_rgba(251,191,36,0.22)]">
        <Gem className="h-3.5 w-3.5 text-cyan-300" />
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-200">Pot</span>
        <span className="text-sm sm:text-base font-black text-amber-300">
          {Number(pot ?? 0).toLocaleString()}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-[9px] font-bold text-emerald-100/85">
        <span className="rounded-full bg-black/40 border border-white/10 px-2 py-0.5">
          Blinds: {smallBlind}/{bigBlind}
        </span>
        {pots.length > 1 && (
          <span className="rounded-full bg-purple-500/35 border border-purple-400/35 px-2 py-0.5 text-purple-100">
            {pots.length} Pots (Main + Side)
          </span>
        )}
      </div>
    </div>
  );
}
