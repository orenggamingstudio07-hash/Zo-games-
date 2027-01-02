import { useEffect, useState } from 'react';
import { Check, Coins, Flame, ShieldAlert, XCircle } from 'lucide-react';

export function BettingControls({ table, mySeat, isMyTurn, busy, onAction }) {
  const toCall = Math.max(0, (table?.currentBet || 0) - (mySeat?.streetBet || 0));
  const minBetOrRaise =
    (table?.currentBet || 0) === 0
      ? Math.min(mySeat?.stack || 0, table?.bigBlind || 20)
      : Math.min(
          (mySeat?.streetBet || 0) + (mySeat?.stack || 0),
          (table?.currentBet || 0) + Math.max(table?.bigBlind || 20, table?.minRaise || 20)
        );
  const maxTotal = (mySeat?.streetBet || 0) + (mySeat?.stack || 0);

  const [sliderVal, setSliderVal] = useState(minBetOrRaise);

  useEffect(() => {
    setSliderVal(minBetOrRaise);
  }, [minBetOrRaise, table?.street, table?.handNumber]);

  if (!table || table.status !== 'PLAYING' || !mySeat || mySeat.folded || mySeat.allIn) return null;

  const canCheck = isMyTurn && !busy && toCall === 0;
  const canCall = isMyTurn && !busy && toCall > 0 && mySeat.stack > 0;
  const canBet = isMyTurn && !busy && (table.currentBet || 0) === 0 && mySeat.stack > 0;
  const canRaise = isMyTurn && !busy && (table.currentBet || 0) > 0 && maxTotal > table.currentBet;
  const canAllIn = isMyTurn && !busy && mySeat.stack > 0;

  return (
    <div className="rounded-2xl bg-[#110e24]/95 border border-purple-500/35 px-3 py-2 shadow-[0_10px_35px_rgba(0,0,0,0.6)] space-y-1.5 shrink-0">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${isMyTurn ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
          <span className={isMyTurn ? 'text-emerald-300 uppercase tracking-wider' : 'text-slate-400 uppercase tracking-wider'}>
            {isMyTurn ? 'Your Turn' : 'Waiting for opponent...'}
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-300">
          <span>Stack: <strong className="text-cyan-300">{mySeat.stack}</strong></span>
          <span>Pot: <strong className="text-amber-300">{table.pot}</strong></span>
          {toCall > 0 && <span>To Call: <strong className="text-white">{Math.min(toCall, mySeat.stack)}</strong></span>}
        </div>
      </div>

      {(canBet || canRaise) && maxTotal > minBetOrRaise && (
        <div className="flex flex-wrap items-center gap-2 bg-black/30 rounded-xl px-3 py-1.5 border border-white/10">
          <input
            type="range"
            min={minBetOrRaise}
            max={maxTotal}
            step={Math.max(1, table.smallBlind || 5)}
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="flex-1 accent-amber-400 min-w-[120px]"
          />
          <input
            type="number"
            min={minBetOrRaise}
            max={maxTotal}
            value={sliderVal}
            onChange={(e) => setSliderVal(Math.max(minBetOrRaise, Math.min(maxTotal, Number(e.target.value) || minBetOrRaise)))}
            className="w-20 rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-xs font-bold text-amber-300 text-center"
          />
          <button
            type="button"
            onClick={() => setSliderVal(minBetOrRaise)}
            className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold text-slate-200 hover:bg-white/20"
          >
            Min
          </button>
          <button
            type="button"
            onClick={() => setSliderVal(Math.min(maxTotal, Math.max(minBetOrRaise, Math.round(table.pot / 2))))}
            className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold text-slate-200 hover:bg-white/20"
          >
            ½ Pot
          </button>
          <button
            type="button"
            onClick={() => setSliderVal(Math.min(maxTotal, Math.max(minBetOrRaise, table.pot)))}
            className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold text-slate-200 hover:bg-white/20"
          >
            Pot
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          disabled={!isMyTurn || busy}
          onClick={() => onAction('FOLD')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/85 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-rose-500 disabled:opacity-40"
        >
          <XCircle className="h-4 w-4" /> Fold
        </button>

        {canCheck && (
          <button
            type="button"
            onClick={() => onAction('CHECK')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-sky-400"
          >
            <Check className="h-4 w-4" /> Check
          </button>
        )}

        {canCall && (
          <button
            type="button"
            onClick={() => onAction('CALL')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400"
          >
            <Coins className="h-4 w-4" /> Call ({Math.min(toCall, mySeat.stack)})
          </button>
        )}

        {canBet && (
          <button
            type="button"
            onClick={() => onAction('BET', sliderVal)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            <Flame className="h-4 w-4" /> Bet ({sliderVal})
          </button>
        )}

        {canRaise && (
          <button
            type="button"
            onClick={() => onAction('RAISE', sliderVal)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            <Flame className="h-4 w-4" /> Raise to {sliderVal}
          </button>
        )}

        {canAllIn && (
          <button
            type="button"
            onClick={() => onAction('ALL_IN')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-orange-400"
          >
            <ShieldAlert className="h-4 w-4" /> All-In ({mySeat.stack})
          </button>
        )}
      </div>
    </div>
  );
}
