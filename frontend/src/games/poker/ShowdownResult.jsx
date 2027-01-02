import { Trophy } from 'lucide-react';
import { PlayingCard } from './PlayingCard';

export function ShowdownResult({ table, busy, onNextHand, onLeave }) {
  if (!table || table.status !== 'ROUND_OVER' || !table.lastWinners?.length) return null;

  const canNext = (table.seats || []).filter((s) => s.stack > 0).length >= 2;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#16132d] border border-amber-400/40 p-6 text-center space-y-4 shadow-2xl">
        <Trophy className="mx-auto h-11 w-11 text-amber-400" />
        <h2 className="text-2xl font-black text-white">Hand #{table.handNumber} Complete</h2>

        {table.communityCards?.length > 0 && (
          <div className="flex justify-center gap-1.5">
            {table.communityCards.map((c, idx) => (
              <PlayingCard key={`cc-${idx}`} card={c} small />
            ))}
          </div>
        )}

        <div className="space-y-2.5">
          {table.lastWinners.map((w) => (
            <div key={w.userId} className="rounded-2xl bg-emerald-500/15 border border-emerald-400/35 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="text-white">{w.username}</span>
                <span className="text-amber-300">{w.handLabel}</span>
                <span className="text-cyan-300">+{Number(w.amountWon ?? 0).toLocaleString()}</span>
              </div>
              {w.holeCards?.length === 2 && (
                <div className="flex justify-center gap-1.5">
                  {w.holeCards.map((c, idx) => (
                    <PlayingCard key={`wh-${idx}`} card={c} small />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            disabled={busy || !canNext}
            onClick={onNextHand}
            className="rounded-xl bg-emerald-500 py-3 text-xs font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
          >
            {canNext ? 'Deal Next Hand' : 'Need 2+ Funded Players'}
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="rounded-xl bg-white/10 py-3 text-xs font-bold text-white hover:bg-white/20"
          >
            Leave & Cash Out
          </button>
        </div>
      </div>
    </div>
  );
}
