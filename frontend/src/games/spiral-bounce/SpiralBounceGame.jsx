import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Gem,
  Grid3X3,
  Info,
  Lock,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { api, getApiError } from '../../services/api';
import { setDiamondBalance, toggleSound } from '../../redux/store';
import { BALL_SKINS, TOWER_THEMES } from './themes';
import { SpiralBounceCanvas } from './SpiralBounceCanvas';
import { exitAppFullscreen } from '../../components/unity/GameFullscreen';

export function SpiralBounceGame({ onExit }) {
  const dispatch = useDispatch();
  const { token, diamondBalance, soundEnabled } = useSelector((s) => s.auth);

  const [session, setSession] = useState(null);
  const [level, setLevel] = useState(null);
  const [levelsData, setLevelsData] = useState(null);
  const [showLevels, setShowLevels] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [skinCode, setSkinCode] = useState('CLASSIC_BLUE');
  const [themeCode, setThemeCode] = useState('SKY_WORLD');
  const [status, setStatus] = useState('LOADING'); // LOADING | IN_PROGRESS | PAUSED | COMPLETED | GAME_OVER
  const [hud, setHud] = useState({ score: 0, combo: 0, floorsPassed: 0 });
  const [resultData, setResultData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const syncDiamonds = useCallback(
    (val) => {
      if (val != null) dispatch(setDiamondBalance(val));
    },
    [dispatch]
  );

  const fetchLevels = useCallback(async () => {
    try {
      const { data } = await api.get('/spiral-bounce/levels?page=1&size=100');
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
      setStatus('LOADING');
      setErrorMsg('');
      setHud({ score: 0, combo: 0, floorsPassed: 0 });
      setResultData(null);
      try {
        const { data } = await api.post('/spiral-bounce/start', { levelNumber: Number(lvlNum) });
        const d = data?.data;
        setSession(d.session);
        setLevel(d.level);
        setStatus('IN_PROGRESS');
        syncDiamonds(d.diamonds);
      } catch (err) {
        setErrorMsg(getApiError(err, 'Unable to start Spiral Bounce level.'));
        setStatus('GAME_OVER');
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

  const handleComplete = useCallback(
    async ({ score, floorsCompleted, highestCombo }) => {
      setStatus('COMPLETED');
      try {
        const { data } = await api.post(`/spiral-bounce/${session.id}/complete`, {
          score,
          floorsCompleted,
          highestCombo,
        });
        const d = data?.data;
        setResultData({ ...d, score, highestCombo });
        syncDiamonds(d?.diamonds);
        fetchLevels();
      } catch {
        setResultData({ score, highestCombo, diamondsEarned: level?.rewardDiamonds || 5 });
      }
    },
    [session, level, syncDiamonds, fetchLevels]
  );

  const handleGameOver = useCallback(
    async ({ score, floorsCompleted, highestCombo }) => {
      setStatus('GAME_OVER');
      try {
        const { data } = await api.post(`/spiral-bounce/${session.id}/game-over`, {
          score,
          floorsCompleted,
          highestCombo,
        });
        setResultData({ ...(data?.data || {}), score, floorsCompleted, highestCombo });
      } catch {
        setResultData({ score, floorsCompleted, highestCombo });
      }
    },
    [session]
  );

  const cycleTheme = () => {
    const keys = Object.keys(TOWER_THEMES);
    setThemeCode(keys[(keys.indexOf(themeCode) + 1) % keys.length]);
    const skinKeys = Object.keys(BALL_SKINS);
    setSkinCode(skinKeys[(skinKeys.indexOf(skinCode) + 1) % skinKeys.length]);
  };

  const handleExit = async () => {
    await exitAppFullscreen();
    onExit?.();
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#090a12] flex items-center justify-center p-4">
        <div className="max-w-sm w-full rounded-3xl bg-[#131129] border border-purple-500/25 p-7 text-center space-y-4">
          <h2 className="text-xl font-black text-white">Spiral Bounce</h2>
          <p className="text-xs text-slate-300">Please sign in to play and save your level progress &amp; diamond rewards.</p>
          <div className="flex gap-2 justify-center">
            <Link to="/login" className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-slate-950">
              Sign In
            </Link>
            <button type="button" onClick={handleExit} className="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white">
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const theme = TOWER_THEMES[themeCode] || TOWER_THEMES.SKY_WORLD;
  const progressPct = level ? Math.min(100, Math.round((hud.floorsPassed / level.platformCount) * 100)) : 0;

  return (
    <div className={`relative w-screen h-screen overflow-hidden bg-gradient-to-b ${theme.bg} text-white flex flex-col`}>
      {/* Top HUD */}
      <header className="relative z-20 bg-black/25 backdrop-blur-md border-b border-white/10 px-3 sm:px-5 py-2.5">
        <div className="mx-auto max-w-3xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExit}
              className="rounded-xl bg-white/15 p-2 hover:bg-white/25 transition"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-2.5 py-2 text-xs font-bold hover:bg-white/25 transition"
            >
              <Grid3X3 className="h-4 w-4" />
              <span className="hidden sm:inline">Levels</span>
            </button>
          </div>

          <div className="flex-1 max-w-[200px] text-center space-y-1">
            <div className="flex items-center justify-between text-[11px] font-extrabold tracking-wide">
              <span>LVL #{level?.levelNumber ?? 1}</span>
              <span className="text-amber-300">Score: {hud.score}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-black/40 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center gap-1 rounded-xl bg-black/35 border border-cyan-400/30 px-2.5 py-1.5 text-xs font-extrabold text-cyan-300">
              <Gem className="h-3.5 w-3.5 text-cyan-400" />
              <span>{diamondBalance ?? 0}</span>
            </div>
            <button
              type="button"
              onClick={cycleTheme}
              className="rounded-xl bg-white/15 p-2 hover:bg-white/25 transition"
              title="Switch Theme & Skin"
              aria-label="Switch Theme"
            >
              <Palette className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => dispatch(toggleSound())}
              className="rounded-xl bg-white/15 p-2 hover:bg-white/25 transition"
              aria-label="Toggle sound"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
            </button>
            <button
              type="button"
              onClick={() => setStatus((s) => (s === 'PAUSED' ? 'IN_PROGRESS' : s === 'IN_PROGRESS' ? 'PAUSED' : s))}
              className="rounded-xl bg-white/15 p-2 hover:bg-white/25 transition"
              aria-label="Pause"
            >
              {status === 'PAUSED' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              className="rounded-xl bg-white/15 p-2 hover:bg-white/25 transition"
              aria-label="How to play"
            >
              <Info className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {errorMsg && (
        <div className="relative z-20 mx-auto mt-2 rounded-xl bg-rose-500/80 px-4 py-2 text-xs font-bold text-white">
          {errorMsg}
        </div>
      )}

      {/* 3D Canvas */}
      <div className="relative flex-1 w-full">
        {status === 'LOADING' ? (
          <div className="h-full flex items-center justify-center text-sm font-bold text-purple-200">
            Loading 3D Tower...
          </div>
        ) : (
          <SpiralBounceCanvas
            level={level}
            paused={status === 'PAUSED'}
            status={status}
            skinCode={skinCode}
            themeCode={themeCode}
            soundEnabled={soundEnabled}
            onHudUpdate={setHud}
            onComplete={handleComplete}
            onGameOver={handleGameOver}
          />
        )}

        {hud.combo >= 3 && status === 'IN_PROGRESS' && (
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-4 py-1 text-xs font-black text-slate-950 shadow-lg animate-bounce">
            {hud.combo >= 5 ? `🔥 FIREBALL x${hud.combo}!` : `COMBO x${hud.combo}`}
          </div>
        )}
      </div>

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
            <Trophy className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="text-2xl font-black text-white">Level #{level?.levelNumber} Cleared!</h2>
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/25 p-4 text-xs space-y-1.5 text-emerald-100">
              <div>
                Score: <strong className="text-emerald-300">{resultData?.score ?? hud.score}</strong> • Best Combo:{' '}
                <strong>x{resultData?.highestCombo ?? hud.combo}</strong>
              </div>
              {resultData?.diamondsEarned > 0 && (
                <div className="font-extrabold text-cyan-300">+{resultData.diamondsEarned} Diamonds Earned!</div>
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
      {status === 'GAME_OVER' && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-rose-500/35 p-7 text-center space-y-4">
            <h2 className="text-2xl font-black text-rose-400">Shattered!</h2>
            <p className="text-xs text-slate-300">You smashed into a dark danger block! Score: {hud.score}</p>
            <button
              type="button"
              onClick={() => startLevel(level?.levelNumber || 1)}
              className="w-full rounded-xl bg-purple-600 py-3 text-sm font-bold text-white inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="h-4 w-4" /> Retry Level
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
            <h3 className="text-lg font-black text-white">How to Play Spiral Bounce</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Press and hold anywhere (or hold Space) to smash downward through colored platforms! Release before hitting dark danger blocks. Chain 5+ smashes to activate Fireball mode!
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
