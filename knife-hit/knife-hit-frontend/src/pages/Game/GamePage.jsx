import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Heart, Info, Shield, Timer, Volume2, VolumeX } from 'lucide-react';
import api from '../../services/api';
import { useGameStore } from '../../store/gameStore';
import KnifeHitCanvas from '../../components/game/KnifeHitCanvas';

export default function GamePage() {
  const { levelNumber } = useParams();
  const lvl = Number(levelNumber) || 1;
  const navigate = useNavigate();
  const { soundEnabled, setSoundEnabled, updateUserPatch, loadProfile, ensureSession } = useGameStore();

  const [session, setSession] = useState(null);
  const [level, setLevel] = useState(null);
  const [world, setWorld] = useState(null);
  const [lives, setLives] = useState(3);
  const [remainingKnives, setRemainingKnives] = useState(6);
  const [score, setScore] = useState(0);
  const [apples, setApples] = useState(0);
  const [status, setStatus] = useState('LOADING'); // LOADING | IN_PROGRESS | COMPLETED | FAILED
  const [slowMotion, setSlowMotion] = useState(false);
  const [shieldActive, setShieldActive] = useState(false);
  const [rewardInfo, setRewardInfo] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [error, setError] = useState('');

  const startLevel = useCallback(async () => {
    setError('');
    setStatus('LOADING');
    setSlowMotion(false);
    setShieldActive(false);
    setRewardInfo(null);
    try {
      await ensureSession();
      const { data } = await api.post('/games/start', { levelNumber: lvl });
      setSession(data.session);
      setLevel(data.level);
      setWorld(data.world);
      setLives(data.lives);
      setRemainingKnives(data.level.totalKnives);
      setScore(0);
      setApples(0);
      setStatus('IN_PROGRESS');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to start level');
    }
  }, [lvl, ensureSession]);

  useEffect(() => {
    startLevel();
  }, [startLevel]);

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
        const { data } = await api.post(`/games/${session.id}/complete`, {
          score: finalScore,
          applesCollected,
        });
        setRewardInfo(data);
        updateUserPatch({ coins: data.coins, apples: data.apples, currentLevel: data.nextLevel });
        loadProfile();
      } catch {
        setRewardInfo({ coinsEarned: level?.rewardCoins || 25 });
      }
    },
    [session, level, updateUserPatch, loadProfile]
  );

  const handleLevelFail = useCallback(
    async ({ score: finalScore, applesCollected }) => {
      setStatus('FAILED');
      try {
        const { data } = await api.post(`/games/${session.id}/fail`, {
          score: finalScore,
          applesCollected,
        });
        setLives(data.lives);
        updateUserPatch({ lives: data.lives });
      } catch {}
    },
    [session, updateUserPatch]
  );

  const refillLives = async () => {
    try {
      const { data } = await api.post('/lives/regenerate');
      setLives(data.lives);
      updateUserPatch({ lives: data.lives, coins: data.coins });
      startLevel();
    } catch (err) {
      setError(err.response?.data?.message || 'Not enough coins to refill lives');
    }
  };

  const claimFreeLives = async () => {
    try {
      const { data } = await api.post('/lives/claim');
      setLives(data.lives);
      updateUserPatch({ lives: data.lives, coins: data.coins });
      startLevel();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to claim free lives');
    }
  };

  if (error) {
    const isLivesOrCoins = error.toLowerCase().includes('lives') || error.toLowerCase().includes('coins');
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="text-red-400">{error}</p>
        {isLivesOrCoins && (
          <div className="flex flex-col gap-2.5 w-full max-w-xs">
            {!error.toLowerCase().includes('coins') && (
              <button onClick={refillLives} className="px-6 py-3 rounded-2xl bg-[#F7C94A] text-[#09251A] font-bold">
                Refill 3/3 Lives (50 Coins)
              </button>
            )}
            <button onClick={claimFreeLives} className="px-6 py-3 rounded-2xl bg-emerald-400 text-[#09251A] font-bold">
              Claim Free 3/3 Lives
            </button>
          </div>
        )}
        <button onClick={() => navigate('/home')} className="px-6 py-2.5 rounded-xl bg-white/10">Home</button>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full max-w-md sm:max-w-lg mx-auto px-3 sm:px-4 py-2 sm:py-4 flex flex-col justify-between gap-1.5">
      {/* Top Header */}
      <header className="flex items-center justify-between px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-gradient-to-r from-[#2D0B4E] to-[#110424] border border-purple-500/40 shadow-lg">
        <button onClick={() => navigate('/home')} aria-label="Back" className="p-1.5 rounded-lg bg-white/10">
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm">
          <span>LIVES {lives}/3</span>
          <div className="flex gap-0.5 ml-1">
            {[1, 2, 3].map((h) => (
              <Heart key={h} className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${h <= lives ? 'text-[#F0445E] fill-[#F0445E]' : 'text-white/25'}`} />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button onClick={() => setSoundEnabled(!soundEnabled)} className="p-1.5 rounded-lg bg-white/10">
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>
          <button onClick={() => setShowInfo(true)} className="p-1.5 rounded-lg bg-white/10">
            <Info className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* World & Level Banner */}
      <div className="text-center mt-1">
        <div className="text-[11px] sm:text-xs font-bold tracking-widest text-[#F7C94A] uppercase">
          WORLD {level?.worldNumber || 1} • {world?.worldName || 'LUMBER CAMP'}
        </div>
        <div className="font-display text-lg sm:text-xl font-bold flex items-center justify-center gap-2 sm:gap-3">
          <span>LEVEL {level?.levelNumber || lvl} {level?.boss ? '👑 BOSS' : ''}</span>
          <span className="text-xs sm:text-sm text-emerald-300">{score} PTS</span>
        </div>
        {(level?.difficulty || level?.challengeNote) && (
          <div className="mt-0.5 inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/10 text-[10px] sm:text-[11px] text-emerald-200">
            <span className="font-bold text-[#F7C94A]">{level.difficulty}</span>
            {level.challengeNote && <span>• {level.challengeNote}</span>}
          </div>
        )}
      </div>

      {/* Canvas Stage */}
      <div className="flex-1 min-h-0 flex items-center justify-center w-full">
        <KnifeHitCanvas
          level={level}
          paused={false}
          status={status}
          slowMotion={slowMotion}
          shieldActive={shieldActive}
          soundEnabled={soundEnabled}
          onThrowSuccess={handleThrowSuccess}
          onLevelClear={handleLevelClear}
          onLevelFail={handleLevelFail}
          onConsumeShield={() => setShieldActive(false)}
        />
      </div>

      {/* Bottom Bar: Remaining Knives + Power-ups */}
      <footer className="flex items-center justify-between px-3 sm:px-4 py-2 sm:py-3 rounded-2xl bg-black/30 border border-white/10">
        <div className="font-display text-base sm:text-lg font-bold text-[#D7E2EA]">
          KNIVES × {remainingKnives}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-red-400 mr-2">🍎 {apples}</span>
          <button
            onClick={() => setSlowMotion((v) => !v)}
            className={`p-2 rounded-xl border ${slowMotion ? 'bg-cyan-500/30 border-cyan-400' : 'bg-white/10 border-white/15'}`}
            title="Slow Motion"
          >
            <Timer className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShieldActive(true)}
            className={`p-2 rounded-xl border ${shieldActive ? 'bg-emerald-500/30 border-emerald-400' : 'bg-white/10 border-white/15'}`}
            title="Shield"
          >
            <Shield className="w-4 h-4" />
          </button>
        </div>
      </footer>

      {/* Info Modal */}
      {showInfo && (
        <div className="fixed inset-0 bg-black/75 z-40 flex items-center justify-center p-4">
          <div className="bg-[#123D27] border border-emerald-400/40 rounded-3xl p-6 max-w-xs w-full text-center space-y-3">
            <h3 className="font-display text-2xl font-bold">How to Play</h3>
            <p className="text-sm text-emerald-100">Tap or press Space to throw knives into the rotating log. Avoid hitting existing knives or red spikes!</p>
            <button onClick={() => setShowInfo(false)} className="w-full py-2.5 rounded-xl bg-[#F7C94A] text-[#09251A] font-bold">GOT IT</button>
          </div>
        </div>
      )}

      {/* CLEAR! Popup */}
      {status === 'COMPLETED' && (
        <div className="fixed inset-0 bg-black/80 z-40 flex items-center justify-center p-4">
          <div className="bg-[#123D27] border-2 border-emerald-400 rounded-3xl p-7 max-w-xs w-full text-center space-y-4">
            <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
            <h2 className="font-display text-4xl font-bold text-emerald-400">CLEAR!</h2>
            <p className="text-sm text-emerald-100">Level {lvl} Completed</p>
            <div className="bg-black/25 rounded-2xl p-4 text-sm space-y-1">
              <div>Score: <strong>{score + 150}</strong></div>
              <div>Coins Earned: <strong className="text-[#F7C94A]">+{rewardInfo?.coinsEarned ?? level?.rewardCoins}</strong></div>
              <div>Apples: <strong>🍎 {apples}</strong></div>
            </div>
            <button onClick={() => navigate(`/play/${lvl + 1}`)} className="w-full py-3 rounded-2xl bg-emerald-400 text-[#09251A] font-bold">
              GOT IT
            </button>
          </div>
        </div>
      )}

      {/* GAME OVER Popup */}
      {status === 'FAILED' && (
        <div className="fixed inset-0 bg-black/80 z-40 flex items-center justify-center p-4">
          <div className="bg-[#2A0B14] border-2 border-[#F0445E] rounded-3xl p-7 max-w-xs w-full text-center space-y-4">
            <h2 className="font-display text-3xl font-bold text-[#F0445E]">GAME OVER</h2>
            <div className="bg-black/30 rounded-2xl p-4 text-sm space-y-1">
              <div>Failed Level: <strong>{lvl}</strong></div>
              <div>Score: <strong>{score}</strong></div>
              <div>Remaining Lives: <strong className="text-[#F0445E]">{lives}/3</strong></div>
            </div>
            {lives > 0 ? (
              <button onClick={startLevel} className="w-full py-3 rounded-2xl bg-[#F0445E] font-bold">Retry</button>
            ) : (
              <div className="space-y-2">
                <button onClick={refillLives} className="w-full py-3 rounded-2xl bg-[#F7C94A] text-[#09251A] font-bold">Refill Lives (50 Coins)</button>
                <button onClick={claimFreeLives} className="w-full py-3 rounded-2xl bg-emerald-400 text-[#09251A] font-bold">Claim Free 3/3 Lives</button>
              </div>
            )}
            <button onClick={() => navigate('/home')} className="w-full py-2.5 rounded-2xl bg-white/10">Home</button>
          </div>
        </div>
      )}
    </div>
  );
}
