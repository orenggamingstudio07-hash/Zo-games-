import { Gem } from 'lucide-react';
import { PlayerCards } from './PlayerCards';

export function ThreePattiPlayer({
  seat,
  isMe = false,
  isDealer = false,
  isTurn = false,
  roundOver = false,
  turnSeconds = 0,
  dealKey = 0,
}) {
  if (!seat) {
    return <div className="hidden sm:block sm:w-[150px]" aria-hidden="true" />;
  }

  const showLastAction =
    seat.lastAction &&
    !seat.packed &&
    !['BLIND', 'SEEN', 'BOOT', 'PACK'].includes(seat.lastAction);

  return (
    <div
      className={`relative flex flex-col items-center gap-1.5 transition-opacity ${
        seat.packed ? 'opacity-55' : ''
      }`}
    >
      {/* Compact Player Pill */}
      <div
        className={`relative flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1 border backdrop-blur-md transition-all ${
          isTurn
            ? 'bg-purple-950/95 border-amber-400 ring-2 ring-amber-400/60 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
            : isMe
              ? 'bg-[#171332]/90 border-cyan-400/50 shadow-lg'
              : 'bg-black/65 border-white/15 shadow-md'
        }`}
      >
        {isDealer && (
          <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-amber-400 text-[9px] font-black text-slate-950 flex items-center justify-center shadow ring-2 ring-[#0c2419]">
            D
          </span>
        )}

        {isTurn && turnSeconds > 0 && (
          <span className="absolute -top-2 -left-1.5 rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] font-black text-white shadow">
            {turnSeconds}s
          </span>
        )}

        <div
          className={`h-7 w-7 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 shadow ${
            isMe
              ? 'bg-gradient-to-br from-cyan-400 to-purple-500 text-slate-950'
              : 'bg-gradient-to-br from-purple-500 to-amber-400 text-slate-950'
          }`}
        >
          {(seat.username || 'P')[0].toUpperCase()}
        </div>

        <div className="min-w-0 text-left leading-tight">
          <div className="text-[11px] font-extrabold text-white truncate max-w-[78px] sm:max-w-[96px]">
            {seat.username}{isMe ? ' (You)' : ''}
          </div>
          <div className="inline-flex items-center gap-0.5 text-[10px] font-bold text-cyan-300">
            <Gem className="h-2.5 w-2.5 shrink-0" />
            <span>{Number(seat.balance ?? 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="h-4 flex items-center justify-center">
        {seat.botStatusMessage && (
          <div className="rounded-full bg-black/55 px-2 py-0.5 text-[9px] font-bold text-amber-200/95 leading-none whitespace-nowrap">
            {seat.botStatusMessage}
          </div>
        )}
      </div>

      {/* Cards directly on the felt */}
      <div className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.5)]">
        <PlayerCards
          cards={seat.cards || []}
          seen={seat.seen}
          isMe={isMe}
          roundOver={roundOver}
          packed={seat.packed}
          seatIndex={seat.seatIndex ?? 0}
          dealKey={dealKey}
        />
      </div>

      <div className="h-5 flex flex-wrap items-center justify-center gap-1 text-[9px] font-extrabold uppercase">
        {!seat.packed && (
          <>
            <span
              className={`rounded-full px-2 py-0.5 shadow-sm ${
                seat.seen
                  ? 'bg-amber-400/25 text-amber-200 border border-amber-400/40'
                  : 'bg-black/50 text-slate-200 border border-white/10'
              }`}
            >
              {seat.seen ? 'Seen' : 'Blind'}
            </span>
            {seat.allIn && (
              <span className="rounded-full bg-rose-500/35 border border-rose-400/45 text-rose-100 px-2 py-0.5">
                All-In
              </span>
            )}
            {showLastAction && (
              <span className="rounded-full bg-emerald-500/30 border border-emerald-400/40 text-emerald-100 px-2 py-0.5">
                {seat.lastAction.replace('_', ' ')}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
