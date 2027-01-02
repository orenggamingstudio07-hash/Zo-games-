import { useEffect, useRef, useState } from 'react';
import { Loader2, LogOut, Users } from 'lucide-react';
import { ThreePattiPlayer } from './ThreePattiPlayer';
import { PotDisplay } from './PotDisplay';
import { BettingControls } from './BettingControls';
import { SideShowModal } from './SideShowModal';
import { GameResult } from './GameResult';
import { ThreePattiSoundFX } from './sound';

export function ThreePattiTable({
  table,
  user,
  busy,
  soundEnabled = true,
  onStartRound,
  onMatchmakeStart,
  onLeave,
  onSeeCards,
  onBet,
  onPack,
  onSideShow,
  onRespondSideShow,
  onShow,
}) {
  const [turnSec, setTurnSec] = useState(30);
  const [matchSec, setMatchSec] = useState(10);
  const [actionBanner, setActionBanner] = useState('');
  const matchStartedRef = useRef(false);
  const matchmakeStartRef = useRef(onMatchmakeStart);
  matchmakeStartRef.current = onMatchmakeStart;
  const bannerTimerRef = useRef(null);

  const showBanner = (msg) => {
    if (!msg) return;
    setActionBanner(msg);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => setActionBanner(''), 1800);
  };

  useEffect(() => {
    if (table?.status !== 'WAITING') {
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
  }, [table?.id, table?.status]);

  useEffect(() => {
    if (!table?.turnDeadline || table.status !== 'PLAYING') {
      setTurnSec(0);
      return undefined;
    }
    const update = () => {
      const diff = Math.max(0, Math.ceil((new Date(table.turnDeadline).getTime() - Date.now()) / 1000));
      setTurnSec(diff);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [table?.turnDeadline, table?.status]);

  const seats = table.seats || [];
  const mySeat = seats.find((s) => s.userId === user?.id);
  const isMyTurn =
    table.status === 'PLAYING' &&
    mySeat &&
    seats[table.currentTurnIndex]?.userId === user?.id;
  const roundOver = table.status === 'ROUND_OVER';

  const prevRef = useRef({
    status: table.status,
    pot: table.pot,
    stake: table.currentStake,
    isMyTurn: false,
    hasSideShow: false,
    packedCount: 0,
    seatActions: {},
  });
  const localActionAtRef = useRef(0);

  useEffect(() => {
    const prev = prevRef.current;
    const packedCount = seats.filter((s) => s.packed).length;
    const hasSideShow = Boolean(table.pendingSideShow);
    const nextSeatActions = {};
    seats.forEach((s) => {
      nextSeatActions[s.userId] = `${s.lastAction || ''}:${s.seen ? '1' : '0'}:${s.totalBetInRound || 0}`;
    });

    if (table.status === 'PLAYING' && prev.status !== 'PLAYING') {
      ThreePattiSoundFX.deal(soundEnabled);
      showBanner('Dealing Cards...');
    } else if (table.status === 'ROUND_OVER' && prev.status !== 'ROUND_OVER') {
      const winnerIds =
        table.lastResult?.winnerIds ||
        (table.lastResult?.winners || []).map((w) => w.userId);
      if (winnerIds.includes(user?.id)) {
        ThreePattiSoundFX.win(soundEnabled);
      } else {
        ThreePattiSoundFX.lose(soundEnabled);
      }
    } else if (table.status === 'PLAYING') {
      const recentlyClicked = Date.now() - localActionAtRef.current < 900;
      const changedSeat = seats.find(
        (s) =>
          s.userId !== user?.id &&
          prev.seatActions[s.userId] &&
          prev.seatActions[s.userId] !== nextSeatActions[s.userId]
      );

      if (changedSeat) {
        const act = changedSeat.lastAction;
        if (act === 'PACK') { ThreePattiSoundFX.pack(soundEnabled); showBanner(`${changedSeat.username} • Pack`); }
        else if (act === 'ALL_IN') { ThreePattiSoundFX.allIn(soundEnabled); showBanner(`${changedSeat.username} • All-In`); }
        else if (act === 'RAISE') { ThreePattiSoundFX.raise(soundEnabled); showBanner(`${changedSeat.username} • Raise`); }
        else if (act === 'CHAAL') { ThreePattiSoundFX.chaal(soundEnabled); showBanner(`${changedSeat.username} • Chaal`); }
        else if (act === 'BLIND') { ThreePattiSoundFX.blind(soundEnabled); showBanner(`${changedSeat.username} • Blind`); }
        else if (act === 'SEEN') { ThreePattiSoundFX.flip(soundEnabled); showBanner(`${changedSeat.username} • Seen`); }
        else if (act === 'SIDE_SHOW') { ThreePattiSoundFX.sideShow(soundEnabled); showBanner(`${changedSeat.username} • Side Show`); }
        else if (act === 'SHOW') { ThreePattiSoundFX.show(soundEnabled); showBanner(`${changedSeat.username} • Show`); }
      } else if (!recentlyClicked) {
        if (table.pot > prev.pot) {
          if (table.currentStake > prev.stake) ThreePattiSoundFX.raise(soundEnabled);
          else ThreePattiSoundFX.chaal(soundEnabled);
        }
        if (packedCount > prev.packedCount) {
          ThreePattiSoundFX.pack(soundEnabled);
        }
      }

      if (hasSideShow && !prev.hasSideShow) {
        ThreePattiSoundFX.sideShow(soundEnabled);
      }
      if (isMyTurn && !prev.isMyTurn) {
        ThreePattiSoundFX.yourTurn(soundEnabled);
      }
    }

    prevRef.current = {
      status: table.status,
      pot: table.pot,
      stake: table.currentStake,
      isMyTurn,
      hasSideShow,
      packedCount,
      seatActions: nextSeatActions,
    };
  }, [table.status, table.pot, table.currentStake, table.pendingSideShow, table.lastResult, seats, isMyTurn, soundEnabled, user?.id]);

  useEffect(() => {
    if (isMyTurn && turnSec > 0 && turnSec <= 5) {
      ThreePattiSoundFX.tick(soundEnabled);
    }
  }, [isMyTurn, turnSec, soundEnabled]);

  if (table.status === 'WAITING') {
    const progressPct = Math.round(((10 - matchSec) / 10) * 100);
    const displaySlots = Array.from({ length: Math.max(4, seats.length) }, (_, idx) => seats[idx] || null);

    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-lg w-full tp-wood-rim rounded-[32px] p-1.5 shadow-2xl">
          <div className="tp-felt rounded-[26px] border border-amber-400/35 p-6 sm:p-8 text-center space-y-5">
            {/* Countdown Ring & Title */}
            <div className="flex flex-col items-center gap-3">
              <div className="relative h-20 w-20 rounded-full bg-black/45 border-2 border-amber-400/50 flex flex-col items-center justify-center shadow-[0_0_28px_rgba(251,191,36,0.25)]">
                <Loader2 className="h-16 w-16 text-amber-400/40 animate-spin absolute" />
                <span className="text-2xl font-black text-amber-300 leading-none">{matchSec}s</span>
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-black/40 border border-white/10 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-emerald-200">
                  <Users className="h-3 w-3 text-amber-300" /> Quick Match • Boot {table.bootAmount}
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-2">
                  Finding Players...
                </h2>
                <p className="text-xs text-emerald-100/80 mt-0.5">
                  Matching you with players at the table
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 w-full rounded-full bg-black/45 overflow-hidden border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-amber-300 to-amber-400 transition-all duration-700"
                style={{ width: `${Math.max(8, progressPct)}%` }}
              />
            </div>

            {/* Visual Seat Slots */}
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
              onClick={() => {
                ThreePattiSoundFX.unlock();
                ThreePattiSoundFX.click(soundEnabled);
                onLeave?.();
              }}
              className="w-full rounded-xl bg-black/45 border border-white/15 py-2.5 text-xs font-bold text-slate-200 hover:bg-black/65 transition"
            >
              Cancel Matchmaking
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Arrange up to 6 seats cleanly around the oval table
  const paddedSeats = Array.from({ length: 6 }, (_, i) => seats[i] || null);
  const topSeats = [paddedSeats[1], paddedSeats[2], paddedSeats[3]];
  const bottomSeats = [paddedSeats[5], paddedSeats[0], paddedSeats[4]];

  return (
    <div className="flex-1 flex flex-col justify-between gap-2.5 p-2.5 sm:p-4 max-w-5xl w-full mx-auto">
      {/* Table Info Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/5 border border-white/10 px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="font-black text-white">{table.name || 'Quick Match'}</span>
          <span className="rounded-lg bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 text-[11px] font-bold text-emerald-200">
            Boot: {table.bootAmount}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            ThreePattiSoundFX.unlock();
            ThreePattiSoundFX.click(soundEnabled);
            onLeave?.();
          }}
          className="inline-flex items-center gap-1 rounded-xl bg-rose-500/20 border border-rose-400/30 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-500/30 transition"
        >
          <LogOut className="h-3.5 w-3.5" /> Leave Table
        </button>
      </div>

      {/* Oval Felt Table */}
      <div className="tp-wood-rim rounded-[56px] sm:rounded-[130px] p-2 sm:p-3.5 shadow-2xl w-full">
        <div className="tp-felt relative rounded-[48px] sm:rounded-[118px] border-2 border-amber-400/35 px-2.5 py-3.5 sm:px-8 sm:py-5 flex flex-col justify-between h-[390px] sm:h-[455px] overflow-hidden">
          <div className="pointer-events-none absolute inset-4 sm:inset-6 rounded-[44px] sm:rounded-[96px] border border-dashed border-amber-300/15" />

          {/* Top Seats (Spread Left / Center / Right) */}
          <div className="relative z-10 flex justify-around sm:grid sm:grid-cols-3 w-full items-start justify-items-center gap-2 sm:gap-4">
            {topSeats.map((s, idx) => (
              <ThreePattiPlayer
                key={s?.userId || `top-${idx}`}
                seat={s}
                isMe={s?.userId === user?.id}
                isDealer={s && s.seatIndex === table.dealerIndex}
                isTurn={table.status === 'PLAYING' && s && s.seatIndex === table.currentTurnIndex}
                roundOver={roundOver}
                turnSeconds={turnSec}
                dealKey={table.roundNumber || 1}
              />
            ))}
          </div>

          {/* Center Deck, Live Action Banner & Pot */}
          <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 py-0.5 shrink-0">
            <div className="h-7 flex items-center justify-center">
              {actionBanner && (
                <div className="tp-action-pop rounded-full bg-black/75 border border-amber-400/50 px-3.5 py-1 text-[11px] font-black text-amber-200 shadow-lg whitespace-nowrap">
                  {actionBanner}
                </div>
              )}
            </div>
            <div className="flex items-center justify-center gap-4">
              {table.status === 'PLAYING' && (
                <div className="relative hidden sm:block h-11 w-8 shrink-0" aria-hidden="true">
                  <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-md bg-purple-950 border border-amber-300/40" />
                  <div className="absolute inset-0 rounded-md bg-gradient-to-br from-purple-700 via-indigo-800 to-purple-950 border border-amber-300/75 shadow-lg flex items-center justify-center">
                    <div className="w-3/4 h-3/4 rounded-sm border border-amber-300/35" />
                  </div>
                </div>
              )}
              <PotDisplay
                pot={table.pot}
                pots={table.pots || []}
                currentStake={table.currentStake}
                bettingLimit={table.bettingLimit}
              />
            </div>
          </div>

          {/* Bottom Seats */}
          <div className="relative z-10 flex justify-center sm:grid sm:grid-cols-3 w-full items-end justify-items-center gap-2 sm:gap-4">
            {bottomSeats.map((s, idx) => (
              <ThreePattiPlayer
                key={s?.userId || `bot-${idx}`}
                seat={s}
                isMe={s?.userId === user?.id}
                isDealer={s && s.seatIndex === table.dealerIndex}
                isTurn={table.status === 'PLAYING' && s && s.seatIndex === table.currentTurnIndex}
                roundOver={roundOver}
                turnSeconds={turnSec}
                dealKey={table.roundNumber || 1}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Player Action Bar */}
      <BettingControls
        table={table}
        mySeat={mySeat}
        isMyTurn={isMyTurn}
        busy={busy}
        onSeeCards={() => {
          localActionAtRef.current = Date.now();
          ThreePattiSoundFX.unlock();
          ThreePattiSoundFX.flip(soundEnabled);
          onSeeCards?.();
        }}
        onBet={(isRaise, isAllIn) => {
          localActionAtRef.current = Date.now();
          ThreePattiSoundFX.unlock();
          if (isAllIn) ThreePattiSoundFX.allIn(soundEnabled);
          else if (isRaise) ThreePattiSoundFX.raise(soundEnabled);
          else if (mySeat?.seen) ThreePattiSoundFX.chaal(soundEnabled);
          else ThreePattiSoundFX.blind(soundEnabled);
          onBet?.(isRaise, isAllIn);
        }}
        onPack={() => {
          localActionAtRef.current = Date.now();
          ThreePattiSoundFX.unlock();
          ThreePattiSoundFX.pack(soundEnabled);
          onPack?.();
        }}
        onSideShow={() => {
          localActionAtRef.current = Date.now();
          ThreePattiSoundFX.unlock();
          ThreePattiSoundFX.sideShow(soundEnabled);
          onSideShow?.();
        }}
        onShow={() => {
          localActionAtRef.current = Date.now();
          ThreePattiSoundFX.unlock();
          ThreePattiSoundFX.show(soundEnabled);
          onShow?.();
        }}
      />

      <SideShowModal
        sideShow={table.pendingSideShow}
        myUserId={user?.id}
        busy={busy}
        onRespond={(accept) => {
          ThreePattiSoundFX.unlock();
          if (accept) ThreePattiSoundFX.sideShow(soundEnabled);
          else ThreePattiSoundFX.pack(soundEnabled);
          onRespondSideShow?.(accept);
        }}
      />

      <GameResult
        table={table}
        busy={busy}
        onPlayAgain={() => {
          ThreePattiSoundFX.unlock();
          ThreePattiSoundFX.deal(soundEnabled);
          onStartRound?.();
        }}
        onLeave={() => {
          ThreePattiSoundFX.unlock();
          ThreePattiSoundFX.click(soundEnabled);
          onLeave?.();
        }}
      />
    </div>
  );
}
