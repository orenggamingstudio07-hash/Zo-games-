import { Trophy } from 'lucide-react';

export function GameHistory({ history = [] }) {
  return (
    <div className="rounded-2xl bg-[#16132d] border border-white/10 p-4 sm:p-5 space-y-3 flex flex-col">
      <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">Recent Matches</h3>
      {!history.length ? (
        <div className="flex-1 flex items-center justify-center rounded-xl bg-black/25 border border-white/5 p-6 text-xs text-slate-400 text-center">
          No Three Patti rounds completed yet.
        </div>
      ) : (
        <div className="space-y-2">
          {history.slice(0, 4).map((h) => (
            <div
              key={h.id}
              className="rounded-xl bg-black/25 border border-white/10 px-3.5 py-2.5 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-7 w-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Trophy className="h-3.5 w-3.5 text-amber-400" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">
                    {h.tableName} • Round #{h.roundNumber}
                  </div>
                  <div className="text-[11px] text-slate-300 truncate">
                    {(h.winners || []).map((w) => `${w.username} (${w.handLabel})`).join(', ')}
                  </div>
                </div>
              </div>
              <div className="font-extrabold text-cyan-300 shrink-0 ml-2">
                Pot {Number(h.potTotal ?? 0).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
