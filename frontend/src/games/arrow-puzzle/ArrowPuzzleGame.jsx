import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Gem,
  Grid3X3,
  Heart,
  Info,
  Lightbulb,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { api, getApiError } from '../../services/api';
import { setDiamondBalance, toggleSound } from '../../redux/store';
import { ArrowBoard } from './ArrowBoard';
import { exitAppFullscreen } from '../../components/unity/GameFullscreen';

function playTone(freq, duration = 0.12, type = 'sine', enabled = true) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    osc.onended = () => ctx.close().catch(() => {});
  } catch {
    // Ignore audio context errors
  }
}

export function ArrowPuzzleGame({ onExit }) {
  const dispatch = useDispatch();
  const { token, diamondBalance, soundEnabled } = useSelector((s) => s.auth);

  const [game, setGame] = useState(null);
  const [levelsData, setLevelsData] = useState(null);
  const [showLevels, setShowLevels] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [blockedId, setBlockedId] = useState(null);
  const [escapingId, setEscapingId] = useState(null);
  const [hintId, setHintId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const syncDiamonds = useCallback(
    (val) => {
      if (val != null) dispatch(setDiamondBalance(val));
    },
    [dispatch]
  );

  const fetchLevels = useCallback(async () => {
    try {
      const { data } = await api.get('/arrow-puzzle/levels?page=1&size=55');
      const payload = data?.data;
      setLevelsData(payload);
      syncDiamonds(payload?.diamonds);
      return payload;
    } catch {
      return null;
    }
  }, [syncDiamonds]);

  const startLevel = useCallback(
    async (lvlNum) => {
      setLoading(true);
      setErrorMsg('');
      setBlockedId(null);
      setEscapingId(null);
      setHintId(null);
      try {
        const { data } = await api.post('/arrow-puzzle/start', { levelNumber: Number(lvlNum) });
        const g = data?.data;
        setGame(g);
        syncDiamonds(g?.diamonds);
      } catch (err) {
        setErrorMsg(getApiError(err, 'Unable to start Arrow Escape Puzzle level.'));
      } finally {
        setLoading(false);
      }
    },
    [syncDiamonds]
  );

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let mounted = true;
    (async () => {
      const lvls = await fetchLevels();
      if (!mounted) return;
      const initialLvl = lvls?.highestUnlockedLevel || 1;
      await startLevel(initialLvl);
    })();
    return () => {
      mounted = false;
    };
  }, [token, fetchLevels, startLevel]);

  const handleSelectArrow = async (arrowId) => {
    if (!game || busy || game.status !== 'IN_PROGRESS') return;
    setBusy(true);
    setErrorMsg('');
    setHintId(null);
    try {
      const { data } = await api.post(`/arrow-puzzle/${game.id}/move`, { arrowId });
      const res = data?.data;
      syncDiamonds(res?.diamonds);
      if (res?.escaped) {
        playTone(580, 0.14, 'triangle', soundEnabled);
        setEscapingId(arrowId);
        setTimeout(() => {
          setGame(res.game);
          setEscapingId(null);
          setBusy(false);
          if (res.game?.status === 'COMPLETED') {
            playTone(880, 0.28, 'sine', soundEnabled);
            fetchLevels();
          }
        }, 430);
      } else {
        playTone(190, 0.18, 'sawtooth', soundEnabled);
        setBlockedId(arrowId);
        setGame(res.game);
        setTimeout(() => {
          setBlockedId(null);
          setBusy(false);
        }, 400);
      }
    } catch (err) {
      setBusy(false);
      setErrorMsg(getApiError(err, 'Move failed.'));
    }
  };

  const handleRestart = async () => {
    if (!game || busy) return;
    setErrorMsg('');
    setHintId(null);
    try {
      const { data } = await api.post(`/arrow-puzzle/${game.id}/restart`);
      const g = data?.data;
      setGame(g);
      syncDiamonds(g?.diamonds);
    } catch (err) {
      setErrorMsg(getApiError(err, 'Unable to restart level.'));
    }
  };

  const handlePauseToggle = async () => {
    if (!game || busy) return;
    try {
      const endpoint = game.status === 'PAUSED' ? 'resume' : 'pause';
      const { data } = await api.post(`/arrow-puzzle/${game.id}/${endpoint}`);
      setGame(data?.data);
    } catch (err) {
      setErrorMsg(getApiError(err, 'Unable to update pause state.'));
    }
  };

  const handleHint = async () => {
    if (!game || busy || game.status !== 'IN_PROGRESS') return;
    try {
      const { data } = await api.post(`/arrow-puzzle/${game.id}/hint`);
      setHintId(data?.data?.hintArrowId || null);
      playTone(720, 0.1, 'sine', soundEnabled);
    } catch (err) {
      setErrorMsg(getApiError(err, 'No hint available.'));
    }
  };

  const handleExit = async () => {
    await exitAppFullscreen();
    onExit?.();
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#090a12] flex items-center justify-center p-4">
        <div className="max-w-sm w-full rounded-3xl bg-[#131129] border border-purple-500/25 p-7 text-center space-y-4">
          <h2 className="text-xl font-black text-white">Arrow Escape Puzzle</h2>
          <p className="text-xs text-slate-300">Please sign in to play and save your level progress &amp; diamond rewards.</p>
          <div className="flex gap-2 justify-center">
            <Link to="/login" className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-slate-950">
              Sign In
            </Link>
            <button
              type="button"
              onClick={handleExit}
              className="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0b0a18] via-[#120e29] to-[#090a12] text-white flex flex-col">
      {/* Top Bar */}
      <header className="bg-gradient-to-r from-[#2e1065] via-[#4c1d95] to-[#1e1b4b] border-b border-purple-400/20 px-3 sm:px-5 py-2.5 shadow-lg">
        <div className="mx-auto max-w-3xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExit}
              className="rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
              aria-label="Exit game"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                fetchLevels();
                setShowLevels(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-2 text-xs font-bold hover:bg-white/20 transition"
            >
              <Grid3X3 className="h-4 w-4 text-purple-200" />
              <span className="hidden sm:inline">Levels</span>
            </button>
          </div>

          <div className="text-center">
            <div className="text-[11px] font-extrabold tracking-widest text-purple-200 uppercase">
              Level #{game?.levelNumber ?? 1}
            </div>
            <div className="flex items-center justify-center gap-1 mt-0.5" aria-label="Lives">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 transition ${
                    i < (game?.remainingLives ?? 3)
                      ? 'fill-rose-500 text-rose-500'
                      : 'text-white/25'
                  }`}
                />
              ))}
              <span className="ml-1 text-[11px] font-extrabold">{game?.remainingLives ?? 3}/3</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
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
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              className="rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
              aria-label="How to play"
            >
              <Info className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Board Area */}
      <main className="mx-auto w-full max-w-2xl flex-1 p-3 sm:p-4 flex flex-col justify-between gap-3">
        {errorMsg && (
          <div className="rounded-2xl bg-rose-500/15 border border-rose-400/30 px-4 py-2.5 text-xs font-bold text-rose-200">
            {errorMsg}
          </div>
        )}

        <div className="flex items-center justify-between text-xs font-bold text-purple-200/80 px-1">
          <span>
            Remaining Arrows: <strong className="text-white">{game?.remainingArrows ?? 0}</strong>
          </span>
          <span>
            Moves Used: <strong className="text-white">{game?.movesUsed ?? 0}</strong>
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center">
          {loading ? (
            <div className="w-full rounded-3xl bg-white/5 border border-purple-500/20 p-12 text-center text-sm font-bold text-purple-200">
              Loading Level...
            </div>
          ) : (
            <ArrowBoard
              gridWidth={game?.gridWidth ?? 6}
              gridHeight={game?.gridHeight ?? 6}
              arrows={game?.arrows ?? []}
              blockedArrowId={blockedId}
              escapingArrowId={escapingId}
              hintArrowId={hintId}
              zoom={zoom}
              disabled={busy || game?.status !== 'IN_PROGRESS'}
              onSelectArrow={handleSelectArrow}
            />
          )}
        </div>

        {/* Bottom Controls */}
        <div className="rounded-2xl bg-[#16132d] border border-purple-500/25 p-2.5 sm:p-3 shadow-xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}
              className="rounded-xl bg-white/10 p-2.5 hover:bg-white/20 transition"
              aria-label="Zoom Out"
            >
              <ZoomOut className="h-4 w-4 text-purple-100" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
              className="rounded-xl bg-white/10 p-2.5 hover:bg-white/20 transition"
              aria-label="Zoom In"
            >
              <ZoomIn className="h-4 w-4 text-purple-100" />
            </button>
            <button
              type="button"
              onClick={handleHint}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 border border-emerald-400/30 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/30 transition"
            >
              <Lightbulb className="h-4 w-4" /> Hint
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 transition"
            >
              <RotateCcw className="h-4 w-4" /> Restart
            </button>
            <button
              type="button"
              onClick={handlePauseToggle}
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-purple-500 transition"
            >
              {game?.status === 'PAUSED' ? (
                <>
                  <Play className="h-4 w-4" /> Resume
                </>
              ) : (
                <>
                  <Pause className="h-4 w-4" /> Pause
                </>
              )}
            </button>
          </div>
        </div>
      </main>

      {/* Pause Overlay */}
      {game?.status === 'PAUSED' && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-purple-500/30 p-7 text-center space-y-3">
            <h2 className="text-2xl font-black text-white">Game Paused</h2>
            <button type="button" onClick={handlePauseToggle} className="w-full rounded-xl bg-purple-600 py-3 text-sm font-bold text-white">
              Resume
            </button>
            <button type="button" onClick={handleRestart} className="w-full rounded-xl bg-white/10 py-3 text-sm font-bold text-white">
              Restart Level
            </button>
            <button type="button" onClick={handleExit} className="w-full text-xs font-bold text-slate-300 pt-1">
              Exit to PlayVerse
            </button>
          </div>
        </div>
      )}

      {/* Level Completed Modal */}
      {game?.status === 'COMPLETED' && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-emerald-400/35 p-7 text-center space-y-4">
            <Trophy className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="text-2xl font-black text-white">Level #{game.levelNumber} Complete!</h2>
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/25 p-4 text-xs space-y-1.5 text-emerald-100">
              <div>
                Score: <strong className="text-emerald-300">{game.score}</strong> • Stars:{' '}
                <strong className="text-amber-300">{'★'.repeat(game.stars)}</strong>
              </div>
              <div>
                Moves Used: <strong>{game.movesUsed}</strong>
              </div>
              {game.diamondsEarned > 0 && (
                <div className="font-extrabold text-cyan-300">+{game.diamondsEarned} Diamonds Earned!</div>
              )}
            </div>
            {game.levelNumber < 55 ? (
              <button
                type="button"
                onClick={() => startLevel(game.levelNumber + 1)}
                className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-black text-slate-950 hover:bg-emerald-400"
              >
                Next Level
              </button>
            ) : (
              <div className="text-xs font-bold text-amber-300">All 55 levels completed!</div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={handleRestart} className="rounded-xl bg-white/10 py-2.5 text-xs font-bold text-white">
                Replay
              </button>
              <button type="button" onClick={handleExit} className="rounded-xl bg-white/10 py-2.5 text-xs font-bold text-white">
                Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {game?.status === 'FAILED' && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-rose-500/35 p-7 text-center space-y-4">
            <h2 className="text-2xl font-black text-rose-400">Game Over</h2>
            <p className="text-xs text-slate-300">You ran out of lives on Level #{game.levelNumber}.</p>
            <button type="button" onClick={handleRestart} className="w-full rounded-xl bg-purple-600 py-3 text-sm font-bold text-white">
              Retry Level
            </button>
            <button type="button" onClick={handleExit} className="w-full rounded-xl bg-white/10 py-2.5 text-xs font-bold text-white">
              Exit
            </button>
          </div>
        </div>
      )}

      {/* Levels Picker Modal */}
      {showLevels && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setShowLevels(false)}>
          <div
            className="w-full max-w-md max-h-[80vh] overflow-y-auto rounded-3xl bg-[#16132d] border border-purple-500/30 p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">Select Level (1–55)</h3>
              <button type="button" onClick={() => setShowLevels(false)} className="rounded-lg bg-white/10 p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {(levelsData?.levels || []).map((lvl) => (
                <button
                  key={lvl.levelNumber}
                  type="button"
                  disabled={!lvl.unlocked}
                  onClick={() => {
                    setShowLevels(false);
                    startLevel(lvl.levelNumber);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-extrabold flex flex-col items-center justify-center gap-0.5 border transition ${
                    lvl.levelNumber === game?.levelNumber
                      ? 'bg-purple-600 border-purple-300 text-white'
                      : lvl.completed
                        ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                        : lvl.unlocked
                          ? 'bg-white/10 border-white/15 text-white hover:bg-white/20'
                          : 'bg-black/30 border-white/5 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {lvl.unlocked ? lvl.levelNumber : <Lock className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Info Modal */}
      {infoOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={() => setInfoOpen(false)}>
          <div
            className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-purple-500/30 p-6 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-black text-white">How to Play</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Tap an arrow whose path to the edge of the board is completely clear of other arrows. If another arrow blocks its path, you lose 1 life! Clear all arrows to earn stars and Diamonds.
            </p>
            <button type="button" onClick={() => setInfoOpen(false)} className="w-full rounded-xl bg-purple-600 py-2.5 text-xs font-bold text-white">
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
