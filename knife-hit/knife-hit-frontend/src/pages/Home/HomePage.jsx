import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coins, Globe, Heart, Play, Settings, Trophy, User } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

export default function HomePage() {
  const { user, ensureSession } = useGameStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) ensureSession().catch(() => {});
  }, [user, ensureSession]);

  const handlePlay = async () => {
    const activeUser = user || (await ensureSession());
    navigate(`/play/${activeUser?.currentLevel || 1}`);
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-2xl mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col justify-between">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <button onClick={() => navigate('/profile')} className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl bg-white/10 border border-white/15 text-xs sm:text-sm font-semibold truncate max-w-[140px] sm:max-w-none">
          {user ? user.username : 'Player'}
        </button>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="px-2.5 sm:px-3 py-1.5 rounded-2xl bg-white/10 flex items-center gap-1 text-[#F0445E] font-bold text-xs sm:text-sm">
            <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-[#F0445E]" /> {user?.lives ?? 3}/3
          </div>
          <div className="px-2.5 sm:px-3 py-1.5 rounded-2xl bg-white/10 flex items-center gap-1 text-[#F7C94A] font-bold text-xs sm:text-sm">
            <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> {user?.coins ?? 250}
          </div>
          <button onClick={() => navigate('/settings')} className="p-2 rounded-2xl bg-white/10" aria-label="Settings">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="text-center my-auto py-6 sm:py-10">
        <span className="inline-block px-3 sm:px-4 py-1 rounded-full bg-white/10 text-[#F7C94A] text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-3">
          5 Worlds • 100 Levels
        </span>
        <h1 className="font-display text-4xl sm:text-7xl font-bold tracking-tight text-white drop-shadow-xl">
          KNIFE <span className="text-[#F7C94A]">HIT</span>
        </h1>
        <p className="text-sm sm:text-base text-emerald-200 mt-2 mb-6 sm:mb-8">
          World {user?.currentWorld || 1} • Level {user?.currentLevel || 1} • 🍎 {user?.apples ?? 0}
        </p>

        <button
          onClick={handlePlay}
          className="px-7 sm:px-10 py-3 sm:py-4 rounded-3xl bg-gradient-to-r from-[#F7C94A] to-[#EA580C] text-[#09251A] font-display text-xl sm:text-2xl font-bold shadow-[0_0_30px_rgba(247,201,74,0.45)] hover:scale-105 transition inline-flex items-center gap-2.5 sm:gap-3"
        >
          <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current" />
          PLAY LEVEL {user?.currentLevel || 1}
        </button>
      </main>

      <nav className="grid grid-cols-4 gap-2 sm:gap-3">
        <button onClick={() => navigate('/worlds')} className="p-2.5 sm:p-3 rounded-2xl bg-white/10 flex flex-col items-center gap-1 text-[11px] sm:text-xs">
          <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" /> Worlds
        </button>
        <button onClick={() => navigate('/levels/1')} className="p-2.5 sm:p-3 rounded-2xl bg-white/10 flex flex-col items-center gap-1 text-[11px] sm:text-xs">
          <Play className="w-4 h-4 sm:w-5 sm:h-5 text-[#F7C94A]" /> Levels
        </button>
        <button onClick={() => navigate('/leaderboard')} className="p-2.5 sm:p-3 rounded-2xl bg-white/10 flex flex-col items-center gap-1 text-[11px] sm:text-xs">
          <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" /> Ranks
        </button>
        <button onClick={() => navigate('/profile')} className="p-2.5 sm:p-3 rounded-2xl bg-white/10 flex flex-col items-center gap-1 text-[11px] sm:text-xs">
          <User className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" /> Profile
        </button>
      </nav>
    </div>
  );
}
