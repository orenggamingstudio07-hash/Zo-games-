import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowLeft, Gem, Volume2, VolumeX } from 'lucide-react';
import { setDiamondBalance, toggleSound } from '../../redux/store';
import { exitAppFullscreen } from '../../components/unity/GameFullscreen';
import { usePoker } from './hooks/usePoker';
import { PokerLobby } from './PokerLobby';
import { PokerTable } from './PokerTable';
import './styles/poker.css';

export function PokerGame({ onExit }) {
  const dispatch = useDispatch();
  const { token, user, diamondBalance, soundEnabled } = useSelector((s) => s.auth);

  const syncBalance = useCallback(
    (val) => {
      if (val != null) dispatch(setDiamondBalance(val));
    },
    [dispatch]
  );

  const pk = usePoker({ token, user, onBalanceSync: syncBalance });

  const handleExit = async () => {
    await exitAppFullscreen();
    onExit?.();
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#090a12] flex items-center justify-center p-4">
        <div className="max-w-sm w-full rounded-3xl bg-[#131129] border border-purple-500/25 p-7 text-center space-y-4 text-white">
          <h2 className="text-xl font-black">Texas Hold&apos;em Poker</h2>
          <p className="text-xs text-slate-300">
            Please sign in to join Texas Hold&apos;em tables and play with virtual Diamonds.
          </p>
          <div className="flex gap-2 justify-center">
            <Link to="/login" className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-slate-950">
              Sign In
            </Link>
            <button type="button" onClick={handleExit} className="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold">
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh lg:h-dvh lg:overflow-hidden bg-gradient-to-b from-[#0b0a18] via-[#120e29] to-[#090a12] text-white flex flex-col">
      <header className="bg-gradient-to-r from-[#2e1065] via-[#4c1d95] to-[#1e1b4b] border-b border-purple-400/20 px-3 sm:px-5 py-1.5 sm:py-2 shadow-lg shrink-0">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={pk.table ? pk.leaveTable : handleExit}
              className="rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
              aria-label="Back"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <span className="text-xs sm:text-sm font-black tracking-wide text-amber-300">TEXAS HOLD&apos;EM POKER</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl bg-black/30 border border-cyan-400/25 px-2.5 py-1.5 text-xs font-extrabold text-cyan-300">
              <Gem className="h-3.5 w-3.5 text-cyan-400" />
              <span>{Number(diamondBalance ?? 0).toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={() => dispatch(toggleSound())}
              className="rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
              aria-label="Toggle sound"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
            </button>
          </div>
        </div>
      </header>

      {pk.error && (
        <div className="mx-auto mt-3 max-w-xl rounded-xl bg-rose-500/20 border border-rose-400/40 px-4 py-2 text-xs font-bold text-rose-200">
          {pk.error}
        </div>
      )}

      {pk.table ? (
        <PokerTable
          table={pk.table}
          user={user}
          busy={pk.busy}
          soundEnabled={soundEnabled}
          onStartHand={pk.startHand}
          onMatchmakeStart={pk.matchmakeStart}
          onAction={pk.act}
          onRebuy={pk.rebuy}
          onLeave={pk.leaveTable}
        />
      ) : (
        <PokerLobby
          tables={pk.tables}
          history={pk.history}
          stats={pk.stats}
          busy={pk.busy}
          soundEnabled={soundEnabled}
          onQuickPlay={pk.quickPlay}
          onPracticeBots={pk.practiceWithBots}
          onCreateTable={pk.createTable}
          onJoinTable={pk.joinTable}
          onRefresh={pk.refreshLobby}
        />
      )}
    </div>
  );
}
