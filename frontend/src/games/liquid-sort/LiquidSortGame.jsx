import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Gem,
  Grid3X3,
  Lightbulb,
  Lock,
  PlusSquare,
  RotateCcw,
  Shuffle,
  Star,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { api, getApiError } from '../../services/api';
import { setDiamondBalance, toggleSound } from '../../redux/store';
import { getLiquidStyle } from './colors';
import { LiquidSoundFX } from './sound';
import { LiquidBottle } from './LiquidBottle';
import { ConfettiOverlay } from './ConfettiOverlay';
import { exitAppFullscreen } from '../../components/unity/GameFullscreen';

export function LiquidSortGame({ onExit }) {
  const dispatch = useDispatch();
  const { token, diamondBalance, soundEnabled } = useSelector((s) => s.auth);

  const [levelNum, setLevelNum] = useState(1);
  const [levelsData, setLevelsData] = useState(null);
  const [showLevels, setShowLevels] = useState(false);
  const [game, setGame] = useState(null);
  const [selectedBottle, setSelectedBottle] = useState(null);
  const [pouringPair, setPouringPair] = useState(null);
  const [hintPair, setHintPair] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottleRefs = useRef([]);

  const syncDiamonds = useCallback(
    (val) => {
      if (val != null) dispatch(setDiamondBalance(val));
    },
    [dispatch]
  );

  const fetchLevels = useCallback(async (page = 1) => {
    try {
      const { data } = await api.get(`/liquid-sort/levels?page=${page}&size=30`);
      const payload = data?.data;
      setLevelsData(payload);
      return payload;
    } catch {
      return null;
    }
  }, []);

  const startLevel = useCallback(
    async (targetLevel) => {
      setLoading(true);
      setErrorMsg('');
      setSelectedBottle(null);
      setHintPair(null);
      try {
        const { data } = await api.post('/liquid-sort/start', { levelNumber: targetLevel });
        const g = data?.data;
        setGame(g);
        setLevelNum(g.levelNumber);
        syncDiamonds(g.diamonds);
      } catch (err) {
        setErrorMsg(getApiError(err, 'Unable to start Liquid Sort level.'));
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
      const lvls = await fetchLevels(1);
      if (!mounted) return;
      const initialLvl = lvls?.highestUnlockedLevel || 1;
      await startLevel(initialLvl);
    })();
    return () => {
      mounted = false;
    };
  }, [token, fetchLevels, startLevel]);

  const canClientPreviewPour = (srcIdx, dstIdx) => {
    if (!game?.bottles || srcIdx === dstIdx) return false;
    const src = game.bottles[srcIdx];
    const dst = game.bottles[dstIdx];
    if (!src.length || dst.length >= 4) return false;
    if (!dst.length) return true;
    return src[src.length - 1] === dst[dst.length - 1];
  };

  const handleBottleClick = async (idx) => {
    if (!game || game.status !== 'IN_PROGRESS' || pouringPair) return;
    setErrorMsg('');

    if (selectedBottle === null) {
      if (game.bottles[idx].length === 0) return;
      LiquidSoundFX.select(soundEnabled);
      setSelectedBottle(idx);
      return;
    }

    if (selectedBottle === idx) {
      setSelectedBottle(null);
      return;
    }

    const from = selectedBottle;
    const to = idx;
    setSelectedBottle(null);
    setHintPair(null);

    const fromEl = bottleRefs.current[from];
    const toEl = bottleRefs.current[to];
    let pourOffset = null;
    let stream = null;

    if (fromEl && toEl) {
      const W = fromEl.offsetWidth;
      const H = fromEl.offsetHeight;
      const toW = toEl.offsetWidth;
      const toH = toEl.offsetHeight;
      const pourRight = fromEl.offsetLeft <= toEl.offsetLeft;
      const angleDeg = pourRight ? 78 : -78;
      const rad = (78 * Math.PI) / 180;
      const mouthDist = 0.418 * H;
      const mouthDx = (pourRight ? 1 : -1) * mouthDist * Math.sin(rad);
      const mouthDy = -mouthDist * Math.cos(rad);
      const targetCenterX = toEl.offsetLeft + toW / 2;
      const pourMouthY = toEl.offsetTop - 0.18 * H;
      const lipOffsetX = (pourRight ? 1 : -1) * 0.048 * W;
      const lipOffsetY = 0.225 * W;
      const pourCenterX = targetCenterX - mouthDx - lipOffsetX;
      const pourCenterY = pourMouthY - mouthDy;
      const dx = pourCenterX - (fromEl.offsetLeft + W / 2);
      const dy = pourCenterY - (fromEl.offsetTop + H / 2);
      pourOffset = { x: dx, y: dy, rotate: angleDeg };

      const srcLayers = game.bottles[from] || [];
      const dstLayers = game.bottles[to] || [];
      const topColor = srcLayers[srcLayers.length - 1];
      if (topColor) {
        const style = getLiquidStyle(topColor);
        const estimatedNewLen = Math.min(4, dstLayers.length + 1);
        const targetLiquidY = toEl.offsetTop + toH * ((198 - estimatedNewLen * 34) / 220);
        const streamStartY = pourMouthY + lipOffsetY;
        stream = {
          x: targetCenterX,
          top: streamStartY,
          height: Math.max(20, targetLiquidY - streamStartY),
          topColor: style.top,
          bottomColor: style.bottom,
        };
      }
    }

    try {
      const { data } = await api.post(`/liquid-sort/${game.gameId}/pour`, {
        fromBottle: from,
        toBottle: to,
      });
      const updated = data?.data;
      setPouringPair({ from, to, pourOffset, stream: null });
      LiquidSoundFX.pour(soundEnabled);

      setTimeout(() => {
        setPouringPair({ from, to, pourOffset, stream });
        setGame(updated);
        syncDiamonds(updated.diamonds);
      }, 170);

      setTimeout(() => {
        setPouringPair(null);
        if (updated.status === 'COMPLETED') {
          LiquidSoundFX.win(soundEnabled);
          fetchLevels(Math.ceil((updated.levelNumber + 1) / 30));
        }
      }, 560);
    } catch (err) {
      setPouringPair(null);
      LiquidSoundFX.error(soundEnabled);
      setErrorMsg(getApiError(err, 'Invalid move'));
    }
  };

  const runAction = async (endpoint) => {
    if (!game) return;
    setErrorMsg('');
    setHintPair(null);
    try {
      LiquidSoundFX.click(soundEnabled);
      const { data } = await api.post(`/liquid-sort/${game.gameId}/${endpoint}`);
      const updated = data?.data;
      setGame(updated);
      syncDiamonds(updated.diamonds);
    } catch (err) {
      LiquidSoundFX.error(soundEnabled);
      setErrorMsg(getApiError(err, 'Action failed'));
    }
  };

  const handleHint = async () => {
    if (!game) return;
    setErrorMsg('');
    try {
      LiquidSoundFX.click(soundEnabled);
      const { data } = await api.post(`/liquid-sort/${game.gameId}/hint`);
      const h = data?.data;
      setHintPair({ from: h.fromBottle, to: h.toBottle });
      syncDiamonds(h.diamonds);
    } catch (err) {
      LiquidSoundFX.error(soundEnabled);
      setErrorMsg(getApiError(err, 'No hint available'));
    }
  };

  if (!token) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#0b0016] p-4 text-white">
        <div className="w-full max-w-md rounded-3xl bg-[#161B36] border border-white/10 p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-amber-400">Sign In to Play Liquid Sort</h1>
          <p className="text-xs text-slate-300">
            Sign in to save your level progress across 300 puzzles and earn Diamonds.
          </p>
          <div className="flex justify-center gap-3">
            <Link to="/login" className="rounded-xl bg-amber-400 px-6 py-2.5 text-xs font-extrabold text-[#101426]">
              Sign In
            </Link>
            <button
              type="button"
              onClick={() => {
                exitAppFullscreen();
                onExit?.();
              }}
              className="rounded-xl bg-white/10 px-5 py-2.5 text-xs font-bold"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 h-[100dvh] w-screen bg-gradient-to-b from-[#17062e] via-[#100320] to-[#080012] text-white flex flex-col overflow-hidden">
      {game?.status === 'COMPLETED' && <ConfettiOverlay />}

      {/* Compact Top Bar */}
      <header className="shrink-0 flex items-center justify-between gap-2 bg-[#140024]/90 border-b border-white/10 px-3 sm:px-5 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              exitAppFullscreen();
              onExit?.();
            }}
            aria-label="Back"
            className="rounded-xl bg-white/10 hover:bg-white/15 p-2 transition"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-extrabold text-amber-400 truncate">
              LIQUID SORT • LV {game?.levelNumber || levelNum}
            </div>
            <div className="text-[10px] sm:text-xs text-purple-200/80 truncate">
              {game?.difficulty || 'Beginner'} • Moves: {game?.totalMoves ?? 0}
              {game?.moveLimit ? ` / ${game.moveLimit}` : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              fetchLevels(Math.ceil((game?.levelNumber || 1) / 30));
              setShowLevels(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 px-2.5 py-1.5 text-xs font-bold"
          >
            <Grid3X3 className="h-3.5 w-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Levels</span>
          </button>

          <button
            type="button"
            onClick={() => dispatch(toggleSound())}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="rounded-xl bg-white/10 hover:bg-white/15 p-2"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-amber-400" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
          </button>

          <div className="flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-bold">
            <Gem className="h-3.5 w-3.5 text-cyan-300" />
            <span>{(game?.diamonds ?? diamondBalance ?? 0).toLocaleString()}</span>
          </div>
        </div>
      </header>

      {errorMsg && (
        <div className="mx-auto mt-2 px-4 py-1.5 rounded-xl bg-red-500/25 border border-red-400/50 text-xs text-red-100">
          {errorMsg}
        </div>
      )}

      {/* Main Bottle Stage */}
      <main className="relative flex-1 min-h-0 flex flex-wrap items-center justify-center content-center gap-2 sm:gap-5 px-3 py-4 overflow-y-auto">
        {loading ? (
          <div className="text-sm text-purple-200 animate-pulse">Preparing bottles...</div>
        ) : (
          <>
            <AnimatePresence>
              {pouringPair?.stream && (
                <motion.div
                  key="pour-stream"
                  initial={{ scaleY: 0, opacity: 0.95 }}
                  animate={{ scaleY: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  style={{
                    position: 'absolute',
                    left: pouringPair.stream.x - 4,
                    top: pouringPair.stream.top,
                    width: 6,
                    height: pouringPair.stream.height,
                    transformOrigin: 'top center',
                    borderRadius: 9999,
                    background: `linear-gradient(to bottom, ${pouringPair.stream.topColor}, ${pouringPair.stream.bottomColor})`,
                    boxShadow: `0 0 10px ${pouringPair.stream.topColor}`,
                    pointerEvents: 'none',
                    zIndex: 15,
                  }}
                />
              )}
            </AnimatePresence>

            {game?.bottles?.map((layers, idx) => (
              <LiquidBottle
                key={idx}
                ref={(el) => {
                  bottleRefs.current[idx] = el;
                }}
                index={idx}
                layers={layers}
                selected={selectedBottle === idx}
                isHintSource={hintPair?.from === idx}
                isHintTarget={hintPair?.to === idx}
                isValidTarget={selectedBottle !== null && canClientPreviewPour(selectedBottle, idx)}
                isPouringOut={pouringPair?.from === idx}
                isReceiving={pouringPair?.to === idx}
                pourOffset={pouringPair?.from === idx ? pouringPair.pourOffset : null}
                onClick={handleBottleClick}
              />
            ))}
          </>
        )}
      </main>

      {/* Bottom Controls */}
      <footer className="shrink-0 mx-auto w-full max-w-xl px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 grid grid-cols-5 gap-2">
        <button
          type="button"
          onClick={() => runAction('undo')}
          disabled={!game?.canUndo || loading}
          className="rounded-2xl bg-white/10 border border-white/10 py-2.5 flex flex-col items-center gap-1 hover:bg-white/15 disabled:opacity-40 transition"
        >
          <Undo2 className="w-4 h-4 sm:w-5 sm:h-5 text-sky-400" />
          <span className="text-[11px] font-semibold">Undo</span>
        </button>

        <button
          type="button"
          onClick={() => setShowRestartConfirm(true)}
          disabled={loading}
          className="rounded-2xl bg-white/10 border border-white/10 py-2.5 flex flex-col items-center gap-1 hover:bg-white/15 disabled:opacity-40 transition"
        >
          <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400" />
          <span className="text-[11px] font-semibold">Restart</span>
        </button>

        <button
          type="button"
          onClick={handleHint}
          disabled={loading}
          className="rounded-2xl bg-white/10 border border-white/10 py-2.5 flex flex-col items-center gap-1 hover:bg-white/15 disabled:opacity-40 transition"
        >
          <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
          <span className="text-[11px] font-semibold">Hint</span>
        </button>

        <button
          type="button"
          onClick={() => runAction('add-bottle')}
          disabled={(game?.extraBottlesAdded ?? 0) >= 2 || loading}
          className="rounded-2xl bg-white/10 border border-white/10 py-2.5 flex flex-col items-center gap-1 hover:bg-white/15 disabled:opacity-40 transition"
        >
          <PlusSquare className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
          <span className="text-[11px] font-semibold">+Bottle</span>
        </button>

        <button
          type="button"
          onClick={() => runAction('shuffle')}
          disabled={loading}
          className="rounded-2xl bg-white/10 border border-white/10 py-2.5 flex flex-col items-center gap-1 hover:bg-white/15 disabled:opacity-40 transition"
        >
          <Shuffle className="w-4 h-4 sm:w-5 sm:h-5 text-pink-400" />
          <span className="text-[11px] font-semibold">Shuffle</span>
        </button>
      </footer>

      {/* Restart Modal */}
      {showRestartConfirm && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-40">
          <div className="rounded-3xl bg-[#1a0b30] border border-white/15 p-6 max-w-sm w-full text-center space-y-4">
            <h3 className="text-xl font-extrabold">Restart Level?</h3>
            <p className="text-xs text-purple-200">Reset all bottles to their starting positions.</p>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowRestartConfirm(false)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-bold">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowRestartConfirm(false);
                  runAction('restart');
                }}
                className="flex-1 py-2.5 rounded-xl bg-amber-400 text-[#101426] text-xs font-extrabold"
              >
                Restart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Level Completed Modal */}
      {game?.status === 'COMPLETED' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-40">
          <div className="rounded-3xl bg-[#1a0b30] border border-amber-400/35 p-7 max-w-sm w-full text-center space-y-4 shadow-2xl">
            <h3 className="text-2xl font-extrabold text-amber-400">Level {game.levelNumber} Complete!</h3>
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-9 h-9 ${s <= game.starsEarned ? 'text-amber-400 fill-amber-400' : 'text-white/20'}`}
                />
              ))}
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 text-xs space-y-1">
              <div>Moves: <strong>{game.totalMoves}</strong></div>
              <div>Diamonds Earned: <strong className="text-cyan-300">+{game.diamondsEarned}</strong></div>
            </div>
            <div className="flex flex-col gap-2.5">
              {game.levelNumber < 300 && (
                <button
                  type="button"
                  onClick={() => startLevel(game.levelNumber + 1)}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-[#0b1020] font-extrabold text-sm"
                >
                  Next Level
                </button>
              )}
              <button type="button" onClick={() => runAction('restart')} className="w-full py-2.5 rounded-2xl bg-white/10 text-xs font-bold">
                Replay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Level Failed Modal */}
      {game?.status === 'FAILED' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-40">
          <div className="rounded-3xl bg-[#1a0b30] border border-red-400/35 p-7 max-w-sm w-full text-center space-y-4">
            <h3 className="text-2xl font-extrabold text-red-400">Out of Moves</h3>
            <p className="text-xs text-purple-200">You reached the move limit for Level {game.levelNumber}.</p>
            <button
              type="button"
              onClick={() => runAction('restart')}
              className="w-full py-3 rounded-2xl bg-amber-400 text-[#101426] font-extrabold text-sm"
            >
              Retry Level
            </button>
          </div>
        </div>
      )}

      {/* Levels Picker Modal */}
      {showLevels && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50" onClick={() => setShowLevels(false)}>
          <div
            className="w-full max-w-md rounded-3xl bg-[#160829] border border-white/15 p-5 space-y-4 max-h-[82vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-amber-400">Select Level</h3>
                <div className="text-[11px] text-purple-200">
                  Unlocked: {levelsData?.highestUnlockedLevel || 1} / {levelsData?.maxLevel || 300} • Stars: {levelsData?.totalStars || 0}
                </div>
              </div>
              <button type="button" onClick={() => setShowLevels(false)} className="rounded-lg bg-white/10 p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2 overflow-y-auto pr-1">
              {(levelsData?.levels || []).map((lv) => (
                <button
                  key={lv.levelNumber}
                  type="button"
                  disabled={!lv.unlocked}
                  onClick={() => {
                    setShowLevels(false);
                    startLevel(lv.levelNumber);
                  }}
                  className={`rounded-xl py-2.5 px-1 flex flex-col items-center gap-0.5 text-xs font-bold border transition ${
                    lv.levelNumber === game?.levelNumber
                      ? 'bg-amber-400 text-[#101426] border-amber-300'
                      : lv.unlocked
                      ? 'bg-white/10 border-white/15 hover:bg-white/20 text-white'
                      : 'bg-white/5 border-white/5 text-white/30 cursor-not-allowed'
                  }`}
                >
                  {lv.unlocked ? <span>{lv.levelNumber}</span> : <Lock className="h-3.5 w-3.5" />}
                  {lv.unlocked && (
                    <div className="flex gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-2.5 w-2.5 ${s <= lv.stars ? 'text-amber-400 fill-amber-400' : 'text-white/20'}`}
                        />
                      ))}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
