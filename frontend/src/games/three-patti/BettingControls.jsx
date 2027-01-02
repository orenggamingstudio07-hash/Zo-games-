import { Eye, Flame, HandMetal, ShieldAlert, Swords, XCircle } from 'lucide-react';

export function BettingControls({
  table,
  mySeat,
  isMyTurn,
  busy,
  onSeeCards,
  onBet,
  onPack,
  onSideShow,
  onShow,
}) {
  if (!table || table.status !== 'PLAYING' || !mySeat || mySeat.packed) return null;

  const activeCount = (table.seats || []).filter((s) => !s.packed).length;
  const baseBet = mySeat.seen ? table.currentStake * 2 : table.currentStake;
  const cappedBet = table.bettingLimit > 0 ? Math.min(baseBet, table.bettingLimit) : baseBet;
  const raiseBet = table.bettingLimit > 0 ? Math.min(cappedBet * 2, table.bettingLimit) : cappedBet * 2;

  const canBet = isMyTurn && !busy && mySeat.balance >= cappedBet && !mySeat.allIn;
  const canRaise = isMyTurn && !busy && mySeat.balance >= raiseBet && raiseBet > cappedBet && !mySeat.allIn;
  const canSideShow = isMyTurn && !busy && mySeat.seen && activeCount >= 3;
  const canShow = isMyTurn && !busy && activeCount === 2;
  const canAllIn = isMyTurn && !busy && mySeat.balance > 0 && !mySeat.allIn;

  return (
    <div className="min-h-[58px] rounded-2xl bg-[#110e24]/95 border border-purple-500/35 px-3 py-2.5 shadow-[0_10px_35px_rgba(0,0,0,0.6)] flex flex-col sm:flex-row items-center justify-between gap-2.5">
      <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider shrink-0">
        <span
          className={`h-2 w-2 rounded-full ${
            isMyTurn ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'
          }`}
        />
        <span className={isMyTurn ? 'text-emerald-300' : 'text-slate-400'}>
          {isMyTurn ? 'Your Turn' : 'Waiting...'}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
      {!mySeat.seen && (
        <button
          type="button"
          disabled={busy}
          onClick={onSeeCards}
          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 px-3 py-2 text-xs font-extrabold text-cyan-200 hover:bg-cyan-500/30 disabled:opacity-40"
        >
          <Eye className="h-4 w-4" /> See Cards
        </button>
      )}

      <button
        type="button"
        disabled={!canBet}
        onClick={() => onBet(false, false)}
        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        <HandMetal className="h-4 w-4" /> {mySeat.seen ? `Chaal (${cappedBet})` : `Blind (${cappedBet})`}
      </button>

      <button
        type="button"
        disabled={!canRaise}
        onClick={() => onBet(true, false)}
        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:opacity-40"
      >
        <Flame className="h-4 w-4" /> Raise ({raiseBet})
      </button>

      {canSideShow && (
        <button
          type="button"
          onClick={onSideShow}
          className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-purple-500"
        >
          <Swords className="h-4 w-4" /> Side Show
        </button>
      )}

      {canShow && (
        <button
          type="button"
          onClick={onShow}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-indigo-400"
        >
          <Swords className="h-4 w-4" /> Show
        </button>
      )}

      {canAllIn && (
        <button
          type="button"
          onClick={() => onBet(false, true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-2 text-xs font-extrabold text-white hover:bg-orange-400"
        >
          <ShieldAlert className="h-4 w-4" /> All-In ({mySeat.balance})
        </button>
      )}

      <button
        type="button"
        disabled={!isMyTurn || busy}
        onClick={onPack}
        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/80 px-3 py-2 text-xs font-extrabold text-white hover:bg-rose-500 disabled:opacity-40"
      >
        <XCircle className="h-4 w-4" /> Pack
      </button>
      </div>
    </div>
  );
}
