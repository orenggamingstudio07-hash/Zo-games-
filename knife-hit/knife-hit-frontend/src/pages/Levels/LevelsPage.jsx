import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import api from '../../services/api';
import { useGameStore } from '../../store/gameStore';

export default function LevelsPage() {
  const { worldNumber } = useParams();
  const wNum = Number(worldNumber) || 1;
  const [levels, setLevels] = useState([]);
  const [unlocked, setUnlocked] = useState({ highestUnlockedLevel: 1, completedLevels: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const ensureSession = useGameStore((s) => s.ensureSession);
  const navigate = useNavigate();

  const loadLevels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const levelsRes = await api.get(`/worlds/${wNum}/levels`);
      setLevels(Array.isArray(levelsRes.data) ? levelsRes.data : []);
      try {
        await ensureSession();
        const unlockedRes = await api.get('/levels/unlocked');
        if (unlockedRes.data) setUnlocked(unlockedRes.data);
      } catch {
        // Keep default unlocked state (level 1 unlocked) if session check fails
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load levels. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  }, [wNum, ensureSession]);

  useEffect(() => {
    loadLevels();
  }, [loadLevels]);

  return (
    <div className="min-h-[100dvh] w-full max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      <header className="flex items-center justify-between mb-4">
        <button onClick={() => navigate('/worlds')} className="p-2.5 rounded-xl bg-white/10"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="font-display text-xl sm:text-2xl font-bold">World {wNum} Levels</h1>
        <div className="w-10" />
      </header>

      {/* World Switcher (All 5 Worlds / 100 Levels) */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-5">
        {[1, 2, 3, 4, 5].map((w) => (
          <button
            key={w}
            onClick={() => navigate(`/levels/${w}`)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              w === wNum
                ? 'bg-[#F7C94A] text-[#09251A]'
                : 'bg-white/10 text-emerald-200 hover:bg-white/20'
            }`}
          >
            W{w}
          </button>
        ))}
      </div>

      {loading && (
        <div className="text-center py-12 text-emerald-200 text-sm">Loading World {wNum} levels...</div>
      )}

      {!loading && error && (
        <div className="text-center py-10 space-y-3">
          <p className="text-red-400 text-sm">{error}</p>
          <button onClick={loadLevels} className="px-5 py-2.5 rounded-xl bg-[#F7C94A] text-[#09251A] font-bold text-sm">
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-2 min-[360px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 sm:gap-3">
          {levels.map((lvl) => {
            const isUnlocked = lvl.levelNumber <= unlocked.highestUnlockedLevel;
            const isDone = unlocked.completedLevels?.includes(lvl.levelNumber);
            return (
              <button
                key={lvl.levelNumber}
                disabled={!isUnlocked}
                onClick={() => navigate(`/play/${lvl.levelNumber}`)}
                className={`p-3 rounded-2xl bg-white/10 border border-white/15 flex flex-col items-center justify-center ${
                  isUnlocked ? 'hover:scale-105 hover:border-[#F7C94A]' : 'opacity-40 cursor-not-allowed'
                }`}
              >
                <span className="font-display text-lg font-bold">{lvl.levelNumber}</span>
                <span className="text-[10px] text-emerald-200">{lvl.boss ? '👑 Boss' : `${lvl.totalKnives} Knives`}</span>
                {lvl.challengeNote && (
                  <span className="text-[9px] text-[#F7C94A]/90 truncate max-w-full mt-0.5">{lvl.challengeNote}</span>
                )}
                {isDone ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-1" /> : !isUnlocked ? <Lock className="w-3.5 h-3.5 mt-1" /> : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
