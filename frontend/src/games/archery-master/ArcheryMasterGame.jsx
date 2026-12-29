import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Crown,
  Gem,
  Grid3X3,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Star,
  Target,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { api, getApiError } from '../../services/api';
import { setDiamondBalance, toggleSound } from '../../redux/store';
import { ArcheryCanvas } from './ArcheryCanvas';
import { exitAppFullscreen } from '../../components/unity/GameFullscreen';

export function ArcheryMasterGame({ onExit }) {
  const dispatch = useDispatch();
  const { token, diamondBalance, soundEnabled } = useSelector((s) => s.auth);

  const [view, setView] = useState('LEVELS'); // LEVELS | PLAY
  const [overview, setOverview] = useState(null);
  const [session, setSession] = useState(null);
  const [level, setLevel] = useState(null);
  const [status, setStatus] = useState('IDLE'); // IDLE | LOADING | IN_PROGRESS | PAUSED | COMPLETED | FAILED
  const [hud, setHud] = useState({
    arrowsLeft: 5,
    score: 0,
    hits: 0,
    bullseyes: 0,
    wind: 0,
    bossPhase: 1,
    targetsHit: 0,
    targetsTotal: 1,
  });
  const [resultData, setResultData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const syncDiamonds = useCallback(
    (val) => {
      if (val != null) dispatch(setDiamondBalance(val));
    },
    [dispatch]
  );

  const loadOverview = useCallback(async () => {
    if (!token) return null;
    try {
      const { data } = await api.get('/archery/overview');
      const d = data?.data;
      setOverview(d);
      syncDiamonds(d?.diamonds);
      return d;
    } catch (err) {
      setErrorMsg(getApiError(err, 'Unable to load Archery Master levels.'));
      return null;
    }
  }, [token, syncDiamonds]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const startLevel = useCallback(
    async (lvlNum) => {
      setView('PLAY');
      setStatus('LOADING');
      setErrorMsg('');
      setResultData(null);
      try {
        const { data } = await api.post('/archery/start', { levelNumber: Number(lvlNum) });
        const d = data?.data;
        setSession(d.session);
        setLevel(d.level);
        setStatus('IN_PROGRESS');
        syncDiamonds(d.diamonds);
      } catch (err) {
        setErrorMsg(getApiError(err, 'Unable to start Archery level.'));
        setStatus('FAILED');
      }
    },
    [syncDiamonds]
  );

  const handleLevelComplete = useCallback(
    async ({ score, arrowsUsed, hits, bullseyes }) => {
      setStatus('COMPLETED');
      try {
        const { data } = await api.post(`/archery/${session.id}/complete`, {
          score,
          arrowsUsed,
          hits,
          bullseyes,
        });
        const d = data?.data;
        setResultData(d);
        syncDiamonds(d?.diamonds);
        loadOverview();
      } catch (err) {
        setResultData({ stars: 1, coinsEarned: 0, session: { score, hits, bullseyes } });
        setErrorMsg(getApiError(err, 'Could not save completion.'));
      }
    },
    [session, syncDiamonds, loadOverview]
  );

  const handleLevelFail = useCallback(
    async ({ score, arrowsUsed, hits, bullseyes }) => {
      setStatus('FAILED');
      try {
        await api.post(`/archery/${session.id}/fail`, { score, arrowsUsed, hits, bullseyes });
        loadOverview();
      } catch {
        // Non-fatal
      }
    },
    [session, loadOverview]
  );

  const handleExit = async () => {
    await exitAppFullscreen();
    onExit?.();
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#071d14] flex items-center justify-center p-4">
        <div className="max-w-sm w-full rounded-3xl bg-[#0d2e20] border border-emerald-400/25 p-7 text-center space-y-4 text-white">
          <Target className="mx-auto h-10 w-10 text-amber-400" />
          <h2 className="text-xl font-black">Archery Master</h2>
          <p className="text-xs text-emerald-100/80">
            Sign in to play World 1 – Green Forest (Levels 1–10) and earn Diamond rewards!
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
    <div className="min-h-screen bg-gradient-to-b from-[#071d14] via-[#0d2e20] to-[#06150e] text-white flex flex-col">
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-md border-b border-emerald-400/20 px-3 sm:px-5 py-2.5">
        <div className="mx-auto max-w-5xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={view === 'PLAY' ? () => { setStatus('IDLE'); setView('LEVELS'); } : handleExit}
              className="rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
              aria-label="Back"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <div>
              <div className="text-xs sm:text-sm font-black tracking-wide text-emerald-300">ARCHERY MASTER</div>
              <div className="text-[10px] font-bold text-emerald-100/70">World 1: Green Forest</div>
            </div>
          </div>

          {view === 'PLAY' && level && (
            <div className="hidden md:flex items-center gap-4 text-xs font-bold">
              <span className="rounded-lg bg-white/10 px-3 py-1">
                Lvl {level.levelNumber}: {level.name}
              </span>
              <span className="text-amber-300">Arrows: {hud.arrowsLeft}/{level.arrowCount}</span>
              <span className="text-emerald-300">Score: {hud.score}</span>
              <span className="inline-flex items-center gap-1 text-sky-300">
                <Wind className="h-3.5 w-3.5" /> {hud.wind >= 0 ? `→ ${hud.wind.toFixed(1)}` : `← ${Math.abs(hud.wind).toFixed(1)}`}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl bg-black/35 border border-cyan-400/30 px-2.5 py-1.5 text-xs font-extrabold text-cyan-300">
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
            {view === 'PLAY' && (
              <>
                <button
                  type="button"
                  onClick={() => setView('LEVELS')}
                  className="rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
                  aria-label="Levels"
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setStatus((s) => (s === 'PAUSED' ? 'IN_PROGRESS' : s === 'IN_PROGRESS' ? 'PAUSED' : s))}
                  className="rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
                  aria-label="Pause"
                >
                  {status === 'PAUSED' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {errorMsg && (
        <div className="mx-auto mt-3 max-w-xl rounded-xl bg-rose-500/20 border border-rose-400/40 px-4 py-2 text-xs font-bold text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* World & Level Selection View */}
      {view === 'LEVELS' && (
        <main className="mx-auto w-full max-w-4xl flex-1 p-4 sm:p-6 space-y-5">
          <div className="rounded-3xl bg-gradient-to-r from-emerald-900/70 to-teal-900/60 border border-emerald-400/25 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-emerald-300">World 1</div>
              <h1 className="text-2xl font-black text-white">Green Forest (Levels 1–10)</h1>
              <p className="text-xs text-emerald-100/80 mt-1">
                Drag to aim and release to shoot. Defeat the Forest Guardian Boss on Level 10 to unlock Level 11!
              </p>
            </div>
            {overview?.highestUnlockedLevel >= 11 && (
              <div className="rounded-2xl bg-amber-400/20 border border-amber-300/40 px-4 py-2 text-xs font-extrabold text-amber-200">
                🏆 Boss Defeated — Level 11 Unlocked!
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {(overview?.levels || []).map((lvl) => (
              <button
                key={lvl.levelNumber}
                type="button"
                disabled={!lvl.unlocked}
                onClick={() => startLevel(lvl.levelNumber)}
                className={`rounded-2xl p-3.5 text-left border transition flex flex-col justify-between min-h-[132px] ${
                  lvl.boss
                    ? lvl.unlocked
                      ? 'bg-gradient-to-br from-amber-900/50 to-rose-950/60 border-amber-400/50 hover:scale-[1.02]'
                      : 'bg-black/30 border-white/10 opacity-60 cursor-not-allowed'
                    : lvl.unlocked
                      ? 'bg-white/5 border-emerald-400/25 hover:bg-white/10 hover:scale-[1.02]'
                      : 'bg-black/30 border-white/5 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-emerald-300">
                    {lvl.boss ? 'BOSS #10' : `LVL ${lvl.levelNumber}`}
                  </span>
                  {!lvl.unlocked ? (
                    <Lock className="h-3.5 w-3.5 text-slate-400" />
                  ) : lvl.boss ? (
                    <Crown className="h-4 w-4 text-amber-400" />
                  ) : null}
                </div>
                <div>
                  <div className="text-xs font-bold text-white line-clamp-1">{lvl.name}</div>
                  <div className="text-[10px] text-emerald-100/70 line-clamp-2 mt-0.5">{lvl.objectiveText}</div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div className="flex gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= (lvl.stars || 0) ? 'fill-amber-400 text-amber-400' : 'text-white/20'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-extrabold text-cyan-300">+{lvl.rewardCoins}</span>
                </div>
              </button>
            ))}
          </div>
        </main>
      )}

      {/* Gameplay Screen */}
      {view === 'PLAY' && (
        <main className="mx-auto w-full max-w-5xl flex-1 p-3 sm:p-4 flex flex-col items-center justify-center gap-3">
          {level && (
            <div className="w-full max-w-[960px] flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-black/30 border border-emerald-400/20 px-4 py-2 text-xs">
              <div className="font-bold text-emerald-200">
                Objective: <span className="text-white">{level.objectiveText}</span>
              </div>
              <div className="flex items-center gap-3 font-extrabold">
                {level.boss && (
                  <span className="rounded-full bg-rose-500/25 border border-rose-400/40 px-2.5 py-0.5 text-rose-200">
                    Boss Phase {hud.bossPhase}/3 ({hud.hits}/8 Hits)
                  </span>
                )}
                <span className="text-amber-300">Arrows: {hud.arrowsLeft}</span>
                <span className="text-sky-300">
                  Wind: {hud.wind >= 0 ? `→ ${hud.wind.toFixed(1)}` : `← ${Math.abs(hud.wind).toFixed(1)}`}
                </span>
                <span className="text-emerald-300">Score: {hud.score}</span>
              </div>
            </div>
          )}

          {status === 'LOADING' ? (
            <div className="py-24 text-sm font-bold text-emerald-200">Preparing Forest Range...</div>
          ) : (
            <ArcheryCanvas
              level={level}
              paused={status === 'PAUSED'}
              status={status}
              soundEnabled={soundEnabled}
              onHudUpdate={setHud}
              onLevelComplete={handleLevelComplete}
              onLevelFail={handleLevelFail}
            />
          )}

          <div className="text-[11px] text-emerald-100/70">
            Drag back from anywhere on the range to aim &amp; set power, then release to shoot.
          </div>
        </main>
      )}

      {/* Pause Modal */}
      {status === 'PAUSED' && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#0d2e20] border border-emerald-400/30 p-7 text-center space-y-3">
            <h2 className="text-2xl font-black">Paused</h2>
            <button type="button" onClick={() => setStatus('IN_PROGRESS')} className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-black text-slate-950">
              Resume
            </button>
            <button type="button" onClick={() => startLevel(level.levelNumber)} className="w-full rounded-xl bg-white/10 py-3 text-sm font-bold">
              Restart Level
            </button>
            <button type="button" onClick={() => { setStatus('IDLE'); setView('LEVELS'); }} className="w-full text-xs font-bold text-emerald-200 pt-1">
              Back to Levels
            </button>
          </div>
        </div>
      )}

      {/* Level Completed / Boss Defeated Modal */}
      {status === 'COMPLETED' && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#0d2e20] border border-emerald-400/40 p-7 text-center space-y-4">
            <Trophy className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="text-2xl font-black">
              {level?.boss ? 'Forest Guardian Defeated!' : `Level #${level?.levelNumber} Complete!`}
            </h2>
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`h-8 w-8 ${
                    s <= (resultData?.stars || 1) ? 'fill-amber-400 text-amber-400' : 'text-white/20'
                  }`}
                />
              ))}
            </div>
            <div className="rounded-2xl bg-black/30 p-4 text-xs space-y-1.5">
              <div>Score: <strong className="text-emerald-300">{resultData?.session?.score ?? hud.score}</strong></div>
              <div>Hits: <strong>{hud.hits}</strong> • Bullseyes: <strong className="text-amber-300">{hud.bullseyes}</strong></div>
              {resultData?.coinsEarned > 0 ? (
                <div className="font-extrabold text-cyan-300">+{resultData.coinsEarned} Diamonds Earned!</div>
              ) : (
                <div className="text-emerald-200/70">Replay cleared (first-clear reward already claimed)</div>
              )}
              {level?.boss && (
                <div className="font-extrabold text-amber-300">Level 11 Unlocked!</div>
              )}
            </div>
            {(level?.levelNumber || 1) < 10 ? (
              <button
                type="button"
                onClick={() => startLevel((level?.levelNumber || 1) + 1)}
                className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-black text-slate-950"
              >
                Next Level
              </button>
            ) : null}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => startLevel(level.levelNumber)} className="rounded-xl bg-white/10 py-2.5 text-xs font-bold">
                Replay
              </button>
              <button type="button" onClick={() => { setStatus('IDLE'); setView('LEVELS'); }} className="rounded-xl bg-white/10 py-2.5 text-xs font-bold">
                Levels
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Level Failed Modal */}
      {status === 'FAILED' && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#0d2e20] border border-rose-500/40 p-7 text-center space-y-4">
            <h2 className="text-2xl font-black text-rose-400">Out of Arrows!</h2>
            <p className="text-xs text-emerald-100/80">
              Objective: {level?.objectiveText}. Score: {hud.score}
            </p>
            <button
              type="button"
              onClick={() => startLevel(level?.levelNumber || 1)}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-black text-slate-950 inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="h-4 w-4" /> Retry Level
            </button>
            <button type="button" onClick={() => { setStatus('IDLE'); setView('LEVELS'); }} className="w-full rounded-xl bg-white/10 py-2.5 text-xs font-bold">
              Back to Levels
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
