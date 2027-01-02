import { useEffect, useRef, useState } from 'react';
import { Loader2, LogOut, PlusCircle, Users } from 'lucide-react';
import { PokerPlayer } from './PokerPlayer';
import { CommunityCards } from './CommunityCards';
import { PotDisplay } from './PotDisplay';
import { BettingControls } from './BettingControls';
import { PokerGameResult } from './PokerGameResult';
import { PokerSoundFX } from './sound';

export function PokerTable({
  table,
  user,
  busy,
  soundEnabled = true,
  onStartHand,
  onMatchmakeStart,
  onAction,
  onRebuy,
  onLeave,
}) {
  const [turnSec, setTurnSec] = useState(30);
  const [matchSec, setMatchSec] = useState(10);
  const [rebuyAmt, setRebuyAmt] = useState(200);
  const matchStartedRef = useRef(false);
  const matchmakeStartRef = useRef(onMatchmakeStart);
  matchmakeStartRef.current = onMatchmakeStart;

  const isWaiting = table?.status === 'WAITING';

  useEffect(() => {
    if (!isWaiting) {
      matchStartedRef.current = false;
      setMatchSec(10);
      return undefined;
    }
    matchStartedRef.current = false;
    setMatchSec(10);
    const timer = setInterval(() => {
      setMatchSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!matchStartedRef.current) {
            matchStartedRef.current = true;
            matchmakeStartRef.current?.();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [table?.id, table?.status, isWaiting]);

  useEffect(() => {
    if (!table?.turnDeadline || table.status !== 'PLAYING') {
      setTurnSec(0);
      return undefined;
    }
    const update = () => {
      setTurnSec(Math.max(0, Math.ceil((new Date(table.turnDeadline).getTime() - Date.now()) / 1000)));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [table?.turnDeadline, table?.status]);

  const seats = table.seats || [];
  const mySeat = seats.find((s) => s.userId === user?.id);
  const isMyTurn = table.status === 'PLAYING' && mySeat && seats[table.currentTurnIndex]?.userId === user?.id;
  const showdown = table.status === 'ROUND_OVER' && table.street === 'SHOWDOWN';
  const winningCards = (table.lastWinners || []).flatMap((w) => w.bestFiveCards || []);

  const prevRef = useRef({ status: table.status, street: table.street, isMyTurn: false });
  useEffect(() => {
    const prev = prevRef.current;
    if (table.status === 'PLAYING' && prev.status !== 'PLAYING') {
      PokerSoundFX.deal(soundEnabled);
    } else if (table.status === 'ROUND_OVER' && prev.status !== 'ROUND_OVER') {
      const winIds = (table.lastWinners || []).map((w) => w.userId);
      if (winIds.includes(user?.id)) PokerSoundFX.win(soundEnabled);
      else PokerSoundFX.lose(soundEnabled);
    } else if (table.status === 'PLAYING') {
      if (table.street !== prev.street && ['FLOP', 'TURN', 'RIVER'].includes(table.street)) {
        PokerSoundFX.street(table.street, soundEnabled);
      }
      if (isMyTurn && !prev.isMyTurn) {
        PokerSoundFX.yourTurn(soundEnabled);
      }
    }
    prevRef.current = { status: table.status, street: table.street, isMyTurn };
  }, [table.status, table.street, table.lastWinners, isMyTurn, soundEnabled, user?.id]);

  if (isWaiting) {
    const progressPct = Math.round(((10 - matchSec) / 10) * 100);
    const displaySlots = Array.from({ length: Math.max(4, seats.length) }, (_, idx) => seats[idx] || null);

    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-lg w-full pk-wood-rim rounded-[32px] p-1.5 shadow-2xl">
          <div className="pk-felt rounded-[26px] border border-white/15 p-6 sm:p-8 text-center space-y-5">
            <div className="flex flex-col items-center gap-3">
              <div className="relative h-20 w-20 rounded-full bg-black/45 border-2 border-amber-400/50 flex flex-col items-center justify-center">
                <Loader2 className="h-16 w-16 text-amber-400/40 animate-spin absolute" />
                <span className="text-2xl font-black text-amber-300 leading-none">{matchSec}s</span>
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-black/40 border border-white/10 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-emerald-200">
                  <Users className="h-3 w-3 text-amber-300" /> Quick Match • Blinds {table.smallBlind}/{table.bigBlind}
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-2">
                  Finding Players...
                </h2>
                <p className="text-xs text-emerald-100/80 mt-0.5">
                  Matching you with players at the table
                </p>
              </div>
            </div>

            <div className="h-1.5 w-full rounded-full bg-black/45 overflow-hidden border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-amber-300 to-amber-400 transition-all duration-700"
                style={{ width: `${Math.max(8, progressPct)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-left">
              {displaySlots.map((s, idx) =>
                s ? (
                  <div
                    key={s.userId}
                    className="rounded-2xl bg-black/45 border border-emerald-400/40 px-3 py-2.5 flex items-center gap-2.5 shadow"
                  >
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 text-xs font-black text-slate-950 flex items-center justify-center shrink-0">
                      {(s.username || 'P')[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-white truncate">
                        {s.username}{s.userId === user?.id ? ' (You)' : ''}
                      </div>
                      <div className="text-[10px] font-bold text-emerald-300">Ready</div>
                    </div>
                  </div>
                ) : (
                  <div
                    key={`slot-${idx}`}
                    className="rounded-2xl bg-black/25 border border-dashed border-white/15 px-3 py-2.5 flex items-center gap-2.5 animate-pulse"
                  >
                    <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                      <Loader2 className="h-3.5 w-3.5 text-slate-400 animate-spin" />
                    </div>
                    <div className="text-[11px] font-semibold text-slate-300/75">
                      Searching...
                    </div>
                  </div>
                )
              )}
            </div>

            <button
              type="button"
              onClick={onLeave}
              className="w-full rounded-xl bg-black/45 border border-white/15 py-2.5 text-xs font-bold text-slate-200 hover:bg-black/65 transition"
            >
              Cancel Matchmaking
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Split seats cleanly around the oval table (supports 2-9 seats)
  const otherSeats = seats.filter((s) => s.userId !== user?.id);
  const topSeats = otherSeats.slice(0, Math.ceil(otherSeats.length / 2));
  const sideOrBottomOther = otherSeats.slice(Math.ceil(otherSeats.length / 2));

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 p-2 sm:p-3 max-w-6xl w-full mx-auto">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-xs shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-black text-white">{table.name || 'Quick Match'}</span>
          <span className="rounded-lg bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 text-[11px] font-bold text-emerald-200">
            Blinds {table.smallBlind}/{table.bigBlind}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {table.status !== 'PLAYING' && mySeat && mySeat.stack < table.maxBuyIn && (
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={table.bigBlind}
                max={table.maxBuyIn - mySeat.stack}
                value={rebuyAmt}
                onChange={(e) => setRebuyAmt(Number(e.target.value))}
                className="w-16 rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-[11px] text-white"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => onRebuy?.(rebuyAmt)}
                className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/25 border border-cyan-400/40 px-2.5 py-1 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/35"
              >
                <PlusCircle className="h-3 w-3" /> Rebuy
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={onLeave}
            className="inline-flex items-center gap-1 rounded-xl bg-rose-500/20 border border-rose-400/30 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-500/30"
          >
            <LogOut className="h-3.5 w-3.5" /> Leave &amp; Cash Out
          </button>
        </div>
      </div>

      {/* Oval Felt Table */}
      <div className="pk-wood-rim rounded-[44px] sm:rounded-[100px] p-1.5 sm:p-2.5 shadow-2xl flex-1 min-h-0 flex flex-col">
        <div className="pk-felt relative rounded-[38px] sm:rounded-[92px] border-2 border-amber-400/35 px-3 py-2.5 sm:px-6 sm:py-3.5 flex-1 min-h-0 flex flex-col justify-between gap-1.5">
          {/* Top Opponent Seats */}
          <div className="flex flex-wrap items-start justify-around gap-2 sm:gap-4">
            {topSeats.map((s) => (
              <PokerPlayer
                key={s.userId}
                seat={s}
                isMe={false}
                isDealer={s.seatIndex === table.dealerIndex}
                isSB={s.seatIndex === table.smallBlindIndex}
                isBB={s.seatIndex === table.bigBlindIndex}
                isTurn={table.status === 'PLAYING' && s.seatIndex === table.currentTurnIndex}
                showdown={showdown}
                turnSeconds={turnSec}
                handNumber={table.handNumber || 1}
              />
            ))}
          </div>

          {/* Center Pot & Community Cards */}
          <div className="flex flex-col items-center justify-center gap-2 py-2">
            <PotDisplay
              pot={table.pot}
              pots={table.pots || []}
              smallBlind={table.smallBlind}
              bigBlind={table.bigBlind}
            />

            {table.status === 'WAITING' ? (
              <div className="flex flex-col items-center gap-2 py-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-100">
                  <Users className="h-4 w-4 text-amber-300" />
                  {seats.length < 2
                    ? `Waiting for players (${seats.length}/2 minimum)...`
                    : `${seats.length} players ready`}
                </div>
                {seats.length >= 2 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onStartHand}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-6 py-2.5 text-xs font-black text-slate-950 shadow-lg hover:bg-amber-300"
                  >
                    <Play className="h-4 w-4 fill-current" /> Deal Hand
                  </button>
                )}
              </div>
            ) : (
              <CommunityCards
                cards={table.communityCards || []}
                street={table.street}
                winningCards={winningCards}
              />
            )}
          </div>

          {/* Bottom Seats (You + remaining opponents) */}
          <div className="flex flex-wrap items-end justify-around gap-2 sm:gap-4">
            {sideOrBottomOther.slice(0, Math.floor(sideOrBottomOther.length / 2)).map((s) => (
              <PokerPlayer
                key={s.userId}
                seat={s}
                isMe={false}
                isDealer={s.seatIndex === table.dealerIndex}
                isSB={s.seatIndex === table.smallBlindIndex}
                isBB={s.seatIndex === table.bigBlindIndex}
                isTurn={table.status === 'PLAYING' && s.seatIndex === table.currentTurnIndex}
                showdown={showdown}
                turnSeconds={turnSec}
                handNumber={table.handNumber || 1}
              />
            ))}
            {mySeat && (
              <PokerPlayer
                seat={mySeat}
                isMe
                isDealer={mySeat.seatIndex === table.dealerIndex}
                isSB={mySeat.seatIndex === table.smallBlindIndex}
                isBB={mySeat.seatIndex === table.bigBlindIndex}
                isTurn={isMyTurn}
                showdown={showdown}
                turnSeconds={turnSec}
                handNumber={table.handNumber || 1}
              />
            )}
            {sideOrBottomOther.slice(Math.floor(sideOrBottomOther.length / 2)).map((s) => (
              <PokerPlayer
                key={s.userId}
                seat={s}
                isMe={false}
                isDealer={s.seatIndex === table.dealerIndex}
                isSB={s.seatIndex === table.smallBlindIndex}
                isBB={s.seatIndex === table.bigBlindIndex}
                isTurn={table.status === 'PLAYING' && s.seatIndex === table.currentTurnIndex}
                showdown={showdown}
                turnSeconds={turnSec}
                handNumber={table.handNumber || 1}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Action Controls & Log */}
      <BettingControls
        table={table}
        mySeat={mySeat}
        isMyTurn={isMyTurn}
        busy={busy}
        onAction={(act, amt) => {
          PokerSoundFX.unlock();
          if (act === 'FOLD') PokerSoundFX.fold(soundEnabled);
          else if (act === 'CHECK') PokerSoundFX.check(soundEnabled);
          else if (act === 'CALL') PokerSoundFX.call(soundEnabled);
          else if (act === 'BET') PokerSoundFX.bet(soundEnabled);
          else if (act === 'RAISE') PokerSoundFX.raise(soundEnabled);
          else if (act === 'ALL_IN') PokerSoundFX.allIn(soundEnabled);
          onAction?.(act, amt);
        }}
      />

      <PokerGameResult
        table={table}
        busy={busy}
        onNextHand={() => {
          PokerSoundFX.unlock();
          onStartHand?.();
        }}
        onLeave={onLeave}
      />
    </div>
  );
}
