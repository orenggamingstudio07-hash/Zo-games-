import { Gem, Trophy, Users, Zap } from 'lucide-react';
import { POKER_HAND_RANKINGS } from './utils/pokerConstants';
import { PokerSoundFX } from './sound';

export function PokerLobby({
  history = [],
  busy,
  soundEnabled = true,
  onQuickPlay,
}) {
  return (
    <div className="mx-auto w-full max-w-4xl flex-1 flex flex-col justify-center p-4 sm:p-6 space-y-5">
      {/* Quick Play Hero */}
      <div className="pk-wood-rim rounded-[28px] p-1.5 shadow-2xl">
        <div className="pk-felt rounded-[22px] border border-white/15 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[11px] font-extrabold uppercase tracking-wider text-emerald-200">
              <span className="inline-flex items-center gap-1 rounded-full bg-black/40 border border-white/10 px-2.5 py-0.5">
                <Users className="h-3 w-3 text-amber-300" /> 2–9 Players
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-black/40 border border-white/10 px-2.5 py-0.5">
                <Gem className="h-3 w-3 text-cyan-300" /> Blinds: 10/20
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Texas Hold&apos;em Poker
            </h1>
            <p className="text-xs text-emerald-100/85 max-w-md">
              Tap Quick Play to enter the 10-second matchmaking lobby. Play Check, Call, Bet, Raise, and All-In!
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => {
              PokerSoundFX.unlock();
              PokerSoundFX.click(soundEnabled);
              onQuickPlay?.();
            }}
            className="inline-flex items-center gap-2.5 rounded-2xl bg-amber-400 px-8 py-4 text-sm font-black text-slate-950 shadow-xl hover:bg-amber-300 active:scale-95 transition disabled:opacity-50 shrink-0"
          >
            <Zap className="h-5 w-5 fill-current" />
            {busy ? 'Joining...' : 'Quick Play'}
          </button>
        </div>
      </div>

      {/* Hand Rankings & Recent Hands */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        <div className="rounded-2xl bg-[#16132d] border border-white/10 p-4 sm:p-5 space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">Hand Rankings</h3>
          <ol className="space-y-1 text-[11px] text-slate-300">
            {POKER_HAND_RANKINGS.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl bg-[#16132d] border border-white/10 p-4 sm:p-5 space-y-3 flex flex-col">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">Recent Hands</h3>
          {!history.length ? (
            <div className="flex-1 flex items-center justify-center rounded-xl bg-black/25 border border-white/5 p-6 text-xs text-slate-400 text-center">
              No Poker hands completed yet.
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
                        {h.tableName} • Hand #{h.handNumber}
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
      </div>
    </div>
  );
}
