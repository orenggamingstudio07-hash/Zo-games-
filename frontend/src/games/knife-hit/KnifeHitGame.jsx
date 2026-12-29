import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Gem,
  Grid3X3,
  Heart,
  Info,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { api, getApiError } from '../../services/api';
import { setDiamondBalance, toggleSound } from '../../redux/store';
import { KnifeHitCanvas } from './KnifeHitCanvas';
import { exitAppFullscreen } from '../../components/unity/GameFullscreen';

export function KnifeHitGame({ onExit }) {
  const dispatch = useDispatch();
  const { token, diamondBalance, soundEnabled } = useSelector((s) => s.auth);

  const [session, setSession] = useState(null);
  const [level, setLevel] = useState(null);
  const [levelsData, setLevelsData] = useState(null);
  const [showLevels, setShowLevels] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [lives, setLives] = useState(3);
  const [remainingKnives, setRemainingKnives] = useState(6);
  const [score, setScore] = useState(0);
  const [apples, setApples] = useState(0);
  const [status, setStatus] = useState('LOADING'); // LOADING | IN_PROGRESS | PAUSED | COMPLETED | FAILED
  const [slowMotion, setSlowMotion] = useState(false);
  const [shieldActive, setShieldActive] = useState(false);
  const [rewardInfo, setRewardInfo] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const syncDiamonds = useCallback(
    (val) => {
      if (val != null) dispatch(setDiamondBalance(val));
    },
    [dispatch]
  );

  const fetchLevels = useCallback(async () => {
    try {
      const { data } = await api.get('/knife-hit/levels?page=1&size=100');
      const payload = data?.data;
      setLevelsData(payload);
      if (payload?.lives != null) setLives(payload.lives);
      syncDiamonds(payload?.diamonds);
      return payload;
    } catch {
      return null;
    }
  }, [syncDiamonds]);

  const startLevel = useCallback(
    async (lvlNum) => {
      setErrorMsg('');
      setStatus('LOADING');
      setSlowMotion(false);
      setShieldActive(false);
      setRewardInfo(null);
      try {
        const { data } = await api.post('/knife-hit/start', { levelNumber: Number(lvlNum) });
        const d = data?.data;
        setSession(d.session);
        setLevel(d.level);
        setLives(d.lives);
        setRemainingKnives(d.level.totalKnives);
        setScore(0);
        setApples(0);
        setStatus('IN_PROGRESS');
        syncDiamonds(d.diamonds);
      } catch (err) {
        setErrorMsg(getApiError(err, 'Unable to start Knife Hit level.'));
        setStatus('FAILED');
      }
    },
    [syncDiamonds]
  );

  useEffect(() => {
    if (!token) {
      setStatus('AUTH_REQUIRED');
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

  const handleThrowSuccess = useCallback(
    ({ remainingKnives: rem, score: sc, collectedApples: ap }) => {
      setRemainingKnives(rem);
      setScore(sc);
      setApples(ap);
    },
    []
  );

  const handleLevelClear = useCallback(
    async ({ score: finalScore, applesCollected }) => {
      setStatus('COMPLETED');
      try {
        const { data } = await api.post(`/knife-hit/${session.id}/complete`, {
          score: finalScore,
          applesCollected,
        });
        const d = data?.data;
        setRewardInfo(d);
        syncDiamonds(d?.diamonds);
        fetchLevels();
      } catch {
        setRewardInfo({ diamondsEarned: level?.rewardDiamonds || 5 });
      }
    },
    [session, level, syncDiamonds, fetchLevels]
  );

  const handleLevelFail = useCallback(
    async ({ score: finalScore, applesCollected }) => {
      setStatus('FAILED');
      try {
        const { data } = await api.post(`/knife-hit/${session.id}/fail`, {
          score: finalScore,
          applesCollected,
        });
        const d = data?.data;
        if (d?.lives != null) setLives(d.lives);
      } catch {
        // Ignore network failure on fail report
      }
    },
    [session]
  );

  const handleRefillLives = async () => {
    try {
      const { data } = await api.post('/knife-hit/lives/refill');
      const d = data?.data;
      setLives(d.lives);
      setErrorMsg('');
      await startLevel(level?.levelNumber || 1);
    } catch (err) {
      setErrorMsg(getApiError(err, 'Unable to refill lives.'));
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
          <h2 className="text-xl font-black text-white">Knife Hit</h2>
          <p className="text-xs text-slate-300">Please sign in to play and save your progress &amp; diamond rewards.</p>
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
              {level?.boss ? `BOSS LVL #${level.levelNumber}` : `WORLD ${level?.worldNumber || 1} • LVL #${level?.levelNumber || 1}`}
            </div>
            <div className="flex items-center justify-center gap-1 mt-0.5" aria-label="Lives">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 transition ${
                    i < lives ? 'fill-rose-500 text-rose-500' : 'text-white/25'
                  }`}
                />
              ))}
              <span className="ml-1 text-[11px] font-extrabold">{lives}/3</span>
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

      {/* Main Arena */}
      <main className="mx-auto w-full max-w-2xl flex-1 p-3 sm:p-4 flex flex-col justify-between gap-3">
        {errorMsg && (
          <div className="rounded-2xl bg-rose-500/15 border border-rose-400/30 px-4 py-2.5 text-xs font-bold text-rose-200 flex items-center justify-between gap-2">
            <span>{errorMsg}</span>
            {lives <= 0 && (
              <button
                type="button"
                onClick={handleRefillLives}
                className="rounded-lg bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-slate-950 shrink-0"
              >
                Refill 3/3 Lives
              </button>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-xs font-bold text-purple-200/85 px-1">
          <span>
            Knives Left: <strong className="text-amber-300">{remainingKnives}</strong>
          </span>
          <span>
            Apples: <strong className="text-rose-400">{apples}</strong> • Score:{' '}
            <strong className="text-white">{score}</strong>
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center rounded-3xl bg-[#131029]/80 border border-purple-500/20 p-2 sm:p-4 shadow-2xl">
          {status === 'LOADING' ? (
            <div className="py-20 text-sm font-bold text-purple-200">Loading Level...</div>
          ) : (
            <KnifeHitCanvas
              level={level}
              paused={status === 'PAUSED'}
              status={status}
              slowMotion={slowMotion}
              shieldActive={shieldActive}
              soundEnabled={soundEnabled}
              onThrowSuccess={handleThrowSuccess}
              onLevelClear={handleLevelClear}
              onLevelFail={handleLevelFail}
              onConsumeShield={() => setShieldActive(false)}
            />
          )}
        </div>

        {/* Bottom Controls */}
        <div className="rounded-2xl bg-[#16132d] border border-purple-500/25 p-2.5 sm:p-3 shadow-xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setSlowMotion((s) => !s)}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold border transition ${
                slowMotion
                  ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                  : 'bg-white/10 border-transparent text-purple-100 hover:bg-white/20'
              }`}
            >
              <Timer className="h-4 w-4" /> Slow
            </button>
            <button
              type="button"
              onClick={() => setShieldActive(true)}
              disabled={shieldActive}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold border transition ${
                shieldActive
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                  : 'bg-white/10 border-transparent text-purple-100 hover:bg-white/20'
              }`}
            >
              <Shield className="h-4 w-4" /> Shield
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => startLevel(level?.levelNumber || 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 transition"
            >
              <RotateCcw className="h-4 w-4" /> Restart
            </button>
            <button
              type="button"
              onClick={() => setStatus((s) => (s === 'PAUSED' ? 'IN_PROGRESS' : s === 'IN_PROGRESS' ? 'PAUSED' : s))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-purple-500 transition"
            >
              {status === 'PAUSED' ? (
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
      {status === 'PAUSED' && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-purple-500/30 p-7 text-center space-y-3">
            <h2 className="text-2xl font-black text-white">Game Paused</h2>
            <button type="button" onClick={() => setStatus('IN_PROGRESS')} className="w-full rounded-xl bg-purple-600 py-3 text-sm font-bold text-white">
              Resume
            </button>
            <button type="button" onClick={() => startLevel(level?.levelNumber || 1)} className="w-full rounded-xl bg-white/10 py-3 text-sm font-bold text-white">
              Restart Level
            </button>
            <button type="button" onClick={handleExit} className="w-full text-xs font-bold text-slate-300 pt-1">
              Exit to PlayVerse
            </button>
          </div>
        </div>
      )}

      {/* Level Completed Modal */}
      {status === 'COMPLETED' && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-emerald-400/35 p-7 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h2 className="text-2xl font-black text-white">Level #{level?.levelNumber} Cleared!</h2>
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/25 p-4 text-xs space-y-1.5 text-emerald-100">
              <div>
                Score: <strong className="text-emerald-300">{score + 150}</strong> • Apples: <strong>{apples}</strong>
              </div>
              {rewardInfo?.diamondsEarned > 0 && (
                <div className="font-extrabold text-cyan-300">+{rewardInfo.diamondsEarned} Diamonds Earned!</div>
              )}
            </div>
            {(level?.levelNumber || 1) < 100 ? (
              <button
                type="button"
                onClick={() => startLevel((level?.levelNumber || 1) + 1)}
                className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-black text-slate-950 hover:bg-emerald-400"
              >
                Next Level
              </button>
            ) : (
              <div className="text-xs font-bold text-amber-300">All 100 levels completed!</div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => startLevel(level?.levelNumber || 1)} className="rounded-xl bg-white/10 py-2.5 text-xs font-bold text-white">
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
      {status === 'FAILED' && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-rose-500/35 p-7 text-center space-y-4">
            <h2 className="text-2xl font-black text-rose-400">Knife Collision!</h2>
            <p className="text-xs text-slate-300">
              {lives > 0
                ? `Remaining Lives: ${lives}/3`
                : 'No lives remaining. Refill your lives to continue.'}
            </p>
            {lives > 0 ? (
              <button type="button" onClick={() => startLevel(level?.levelNumber || 1)} className="w-full rounded-xl bg-purple-600 py-3 text-sm font-bold text-white">
                Retry Level
              </button>
            ) : (
              <button type="button" onClick={handleRefillLives} className="w-full rounded-xl bg-amber-400 py-3 text-sm font-black text-slate-950">
                Refill 3/3 Lives
              </button>
            )}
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
              <h3 className="text-lg font-black text-white">Select Level (1–100)</h3>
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
                  className={`rounded-xl py-2 text-xs font-extrabold flex flex-col items-center justify-center gap-0.5 border transition ${
                    lvl.levelNumber === level?.levelNumber
                      ? 'bg-purple-600 border-purple-300 text-white'
                      : lvl.completed
                        ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                        : lvl.unlocked
                          ? lvl.boss
                            ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                            : 'bg-white/10 border-white/15 text-white hover:bg-white/20'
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
            <h3 className="text-lg font-black text-white">How to Play Knife Hit</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Tap anywhere on the arena (or press Space) to throw a knife into the rotating log. Slice apples for bonus points and avoid hitting stuck knives or red spikes! Every 10th level is a Boss battle.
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
