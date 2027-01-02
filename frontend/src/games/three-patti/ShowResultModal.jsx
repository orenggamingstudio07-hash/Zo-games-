import { Trophy } from 'lucide-react';
import { PlayingCard } from './PlayingCard';

export function ShowResultModal({ table, busy, onPlayAgain, onLeave }) {
  if (!table || table.status !== 'ROUND_OVER' || !table.lastWinners?.length) return null;

  const canPlayAgain = (table.seats || []).length >= (table.minPlayers || 2);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#16132d] border border-amber-400/40 p-6 text-center space-y-4">
        <Trophy className="mx-auto h-12 w-12 text-amber-400" />
        <h2 className="text-2xl font-black text-white">Round #{table.roundNumber} Winner!</h2>

        <div className="space-y-3">
          {table.lastWinners.map((w) => (
            <div key={w.userId} className="rounded-2xl bg-emerald-500/15 border border-emerald-400/30 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="text-white">{w.username}</span>
                <span className="text-amber-300">{w.handLabel}</span>
                <span className="text-cyan-300">+{Number(w.amountWon ?? 0).toLocaleString()} Chips</span>
              </div>
              {w.cards?.length === 3 && (
                <div className="flex justify-center gap-1.5 pt-1">
                  {w.cards.map((c, idx) => (
                    <PlayingCard key={idx} card={c} small delayMs={idx * 70} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            disabled={busy || !canPlayAgain}
            onClick={onPlayAgain}
            className="rounded-xl bg-emerald-500 py-3 text-xs font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
          >
            {canPlayAgain ? 'Play Next Round' : 'Waiting for Players'}
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="rounded-xl bg-white/10 py-3 text-xs font-bold text-white hover:bg-white/20"
          >
            Back to Lobby
          </button>
        </div>
      </div>
    </div>
  );
}
