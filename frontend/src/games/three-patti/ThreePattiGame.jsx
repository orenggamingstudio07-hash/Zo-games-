import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowLeft, Gem, Volume2, VolumeX } from 'lucide-react';
import { setDiamondBalance, toggleSound } from '../../redux/store';
import { exitAppFullscreen } from '../../components/unity/GameFullscreen';
import { useThreePatti } from './hooks/useThreePatti';
import { ThreePattiLobby } from './ThreePattiLobby';
import { ThreePattiTable } from './ThreePattiTable';
import './styles/three-patti.css';

export function ThreePattiGame({ onExit }) {
  const dispatch = useDispatch();
  const { token, user, diamondBalance, soundEnabled } = useSelector((s) => s.auth);

  const syncBalance = useCallback(
    (val) => {
      if (val != null) dispatch(setDiamondBalance(val));
    },
    [dispatch]
  );

  const tp = useThreePatti({ token, user, onBalanceSync: syncBalance });

  const handleExit = async () => {
    await exitAppFullscreen();
    onExit?.();
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#090a12] flex items-center justify-center p-4">
        <div className="max-w-sm w-full rounded-3xl bg-[#131129] border border-purple-500/25 p-7 text-center space-y-4 text-white">
          <h2 className="text-xl font-black">Three Patti</h2>
          <p className="text-xs text-slate-300">
            Please sign in to join multiplayer tables and play Three Patti with virtual Diamonds.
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
    <div className="min-h-screen bg-gradient-to-b from-[#0b0a18] via-[#120e29] to-[#090a12] text-white flex flex-col">
      <header className="bg-gradient-to-r from-[#2e1065] via-[#4c1d95] to-[#1e1b4b] border-b border-purple-400/20 px-3 sm:px-5 py-2.5 shadow-lg">
        <div className="mx-auto max-w-5xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={tp.table ? tp.leaveTable : handleExit}
              className="rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
              aria-label="Back"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <span className="text-xs sm:text-sm font-black tracking-wide text-amber-300">THREE PATTI</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl bg-black/30 border border-cyan-400/25 px-2.5 py-1.5 text-xs font-extrabold text-cyan-300">
              <Gem className="h-3.5 w-3.5 text-cyan-400" />
              <span>{diamondBalance ?? 0}</span>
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

      {tp.error && (
        <div className="mx-auto mt-3 max-w-xl rounded-xl bg-rose-500/20 border border-rose-400/40 px-4 py-2 text-xs font-bold text-rose-200">
          {tp.error}
        </div>
      )}

      {tp.table ? (
        <ThreePattiTable
          table={tp.table}
          user={user}
          busy={tp.busy}
          soundEnabled={soundEnabled}
          onStartRound={tp.startRound}
          onMatchmakeStart={tp.matchmakeStart}
          onLeave={tp.leaveTable}
          onSeeCards={tp.seeCards}
          onBet={tp.bet}
          onPack={tp.pack}
          onSideShow={tp.requestSideShow}
          onRespondSideShow={tp.respondSideShow}
          onShow={tp.show}
        />
      ) : (
        <ThreePattiLobby
          tables={tp.tables}
          history={tp.history}
          busy={tp.busy}
          soundEnabled={soundEnabled}
          onQuickPlay={tp.quickPlay}
          onPracticeBots={tp.practiceWithBots}
          onCreateTable={tp.createTable}
          onJoinTable={tp.joinTable}
          onRefresh={tp.refreshLobby}
        />
      )}
    </div>
  );
}
