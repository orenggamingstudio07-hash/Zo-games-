import { Gem, Users, Zap } from 'lucide-react';
import { GameHistory } from './GameHistory';
import { HAND_RANKINGS_LEGEND } from './utils/gameConstants';
import { ThreePattiSoundFX } from './sound';

export function ThreePattiLobby({
  history = [],
  busy,
  soundEnabled = true,
  onQuickPlay,
}) {
  return (
    <div className="mx-auto w-full max-w-4xl flex-1 flex flex-col justify-center p-4 sm:p-6 space-y-5">
      {/* Premium Casino Hero */}
      <div className="tp-wood-rim rounded-[28px] p-1.5 shadow-2xl">
        <div className="tp-felt rounded-[22px] border border-amber-400/35 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            {/* Decorative Fanned Cards */}
            <div className="relative h-20 w-24 shrink-0 hidden sm:flex items-center justify-center">
              <div className="absolute -rotate-12 -translate-x-4 h-16 w-11 rounded-lg bg-white text-slate-900 border border-slate-300 shadow-lg flex flex-col items-center justify-center font-black text-xs">
                <span>A</span>
                <span className="text-sm leading-none">♠</span>
              </div>
              <div className="absolute z-10 -translate-y-1 h-16 w-11 rounded-lg bg-white text-rose-600 border border-slate-300 shadow-xl flex flex-col items-center justify-center font-black text-xs">
                <span>K</span>
                <span className="text-sm leading-none">♥</span>
              </div>
              <div className="absolute rotate-12 translate-x-4 h-16 w-11 rounded-lg bg-white text-slate-900 border border-slate-300 shadow-lg flex flex-col items-center justify-center font-black text-xs">
                <span>Q</span>
                <span className="text-sm leading-none">♠</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[11px] font-extrabold uppercase tracking-wider text-emerald-200">
                <span className="inline-flex items-center gap-1 rounded-full bg-black/40 border border-white/10 px-2.5 py-0.5">
                  <Users className="h-3 w-3 text-amber-300" /> 2–6 Players
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-black/40 border border-white/10 px-2.5 py-0.5">
                  <Gem className="h-3 w-3 text-cyan-300" /> Boot: 10
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Three Patti
              </h1>
              <p className="text-xs text-emerald-100/85 max-w-md">
                Tap Quick Play to enter the 10-second matchmaking lobby and play Blind, Seen, Chaal, Side Show & Show.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => {
              ThreePattiSoundFX.unlock();
              ThreePattiSoundFX.click(soundEnabled);
              onQuickPlay?.();
            }}
            className="inline-flex items-center gap-2.5 rounded-2xl bg-amber-400 px-8 py-4 text-sm font-black text-slate-950 shadow-[0_0_24px_rgba(251,191,36,0.35)] hover:bg-amber-300 active:scale-95 transition disabled:opacity-50 shrink-0"
          >
            <Zap className="h-5 w-5 fill-current" />
            {busy ? 'Joining...' : 'Quick Play'}
          </button>
        </div>
      </div>

      {/* Balanced Hand Rankings & Recent Matches */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        <div className="rounded-2xl bg-[#16132d] border border-white/10 p-4 sm:p-5 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">Hand Rankings</h3>
          <div className="space-y-2">
            {HAND_RANKINGS_LEGEND.map((h) => {
              const [num, ...rest] = h.split('. ');
              return (
                <div
                  key={h}
                  className="rounded-xl bg-black/25 border border-white/10 px-3 py-2 flex items-center gap-2.5 text-xs"
                >
                  <span className="h-5 w-5 rounded-md bg-amber-400/15 border border-amber-400/30 text-[10px] font-black text-amber-300 flex items-center justify-center shrink-0">
                    {num}
                  </span>
                  <span className="font-semibold text-slate-200">{rest.join('. ')}</span>
                </div>
              );
            })}
          </div>
        </div>
        <GameHistory history={history} />
      </div>
    </div>
  );
}
