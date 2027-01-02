import { Gem } from 'lucide-react';
import { PlayerCards } from './PlayerCards';

export function PokerPlayer({
  seat,
  isMe = false,
  isDealer = false,
  isSB = false,
  isBB = false,
  isTurn = false,
  showdown = false,
  turnSeconds = 0,
  handNumber = 1,
}) {
  if (!seat) return null;

  return (
    <div className={`relative flex flex-col items-center gap-1 transition-opacity ${seat.folded ? 'opacity-50' : ''}`}>
      <div
        className={`relative flex items-center gap-1.5 rounded-full pl-1.5 pr-2.5 py-1 border backdrop-blur-md transition-all ${
          isTurn
            ? 'bg-purple-950/95 border-amber-400 ring-2 ring-amber-400/60 shadow-[0_0_18px_rgba(251,191,36,0.35)]'
            : isMe
              ? 'bg-[#171332]/90 border-cyan-400/50 shadow-lg'
              : 'bg-black/65 border-white/15 shadow-md'
        }`}
      >
        {isDealer && (
          <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-amber-400 text-[9px] font-black text-slate-950 flex items-center justify-center shadow ring-2 ring-[#0a4e2c]">
            D
          </span>
        )}
        {isTurn && turnSeconds > 0 && (
          <span className="absolute -top-2 -left-1.5 rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] font-black text-white shadow">
            {turnSeconds}s
          </span>
        )}

        <div className="h-6 w-6 rounded-full bg-gradient-to-br from-purple-500 to-amber-400 text-[10px] font-black text-slate-950 flex items-center justify-center shrink-0">
          {(seat.username || 'P')[0].toUpperCase()}
        </div>

        <div className="min-w-0 text-left leading-tight">
          <div className="flex items-center gap-1">
            <span className="text-[10px] sm:text-[11px] font-extrabold text-white truncate max-w-[68px] sm:max-w-[84px]">
              {seat.username}{isMe ? ' (You)' : ''}
            </span>
            {seat.playerType === 'BOT' && (
              <span className="rounded bg-cyan-500/25 border border-cyan-400/40 px-1 text-[8px] font-black text-cyan-200">
                AI
              </span>
            )}
          </div>
          <div className="inline-flex items-center gap-0.5 text-[9px] sm:text-[10px] font-bold text-cyan-300">
            <Gem className="h-2.5 w-2.5 shrink-0" />
            <span>{Number(seat.stack ?? 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]">
        <PlayerCards
          cards={seat.holeCards || []}
          isMe={isMe}
          showdown={showdown}
          folded={seat.folded}
          seatIndex={seat.seatIndex ?? 0}
          handNumber={handNumber}
        />
      </div>

      <div className="h-4 flex items-center justify-center gap-1 text-[8px] sm:text-[9px] font-extrabold uppercase">
        {isSB && <span className="rounded-full bg-sky-500/30 border border-sky-400/40 text-sky-200 px-1.5 py-0.5">SB</span>}
        {isBB && <span className="rounded-full bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 px-1.5 py-0.5">BB</span>}
        {seat.streetBet > 0 && (
          <span className="rounded-full bg-amber-400/25 border border-amber-400/40 text-amber-200 px-1.5 py-0.5">
            Bet {seat.streetBet}
          </span>
        )}
        {seat.allIn && <span className="rounded-full bg-rose-500/35 text-rose-100 px-1.5 py-0.5">All-In</span>}
        {seat.lastAction && !['SB', 'BB', 'FOLD', 'ALL_IN'].includes(seat.lastAction) && (
          <span className="rounded-full bg-emerald-500/30 text-emerald-100 px-1.5 py-0.5">{seat.lastAction}</span>
        )}
      </div>
    </div>
  );
}
