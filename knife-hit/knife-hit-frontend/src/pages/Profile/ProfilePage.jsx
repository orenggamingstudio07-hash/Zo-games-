import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { useGameStore } from '../../store/gameStore';

export default function ProfilePage() {
  const { user, ensureSession } = useGameStore();
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    ensureSession()
      .then(() => api.get('/player/statistics'))
      .then((r) => setStats(r.data))
      .catch(() => navigate('/home'));
  }, [ensureSession, navigate]);

  return (
    <div className="min-h-[100dvh] w-full max-w-2xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      <header className="flex items-center justify-between">
        <button onClick={() => navigate('/home')} className="p-2.5 rounded-xl bg-white/10"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="font-display text-xl sm:text-2xl font-bold">Profile</h1>
        <div className="w-10" />
      </header>
      <div className="p-5 sm:p-6 rounded-3xl bg-white/10 border border-white/15 text-center">
        <h2 className="font-display text-xl sm:text-2xl font-bold truncate">{user?.username || 'Player'}</h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white/10 text-center"><div className="text-2xl font-bold text-[#F7C94A]">{user?.coins ?? 0}</div><div className="text-xs text-emerald-200">Coins</div></div>
        <div className="p-4 rounded-2xl bg-white/10 text-center"><div className="text-2xl font-bold text-red-400">{stats?.totalApples ?? 0}</div><div className="text-xs text-emerald-200">Apples</div></div>
        <div className="p-4 rounded-2xl bg-white/10 text-center"><div className="text-2xl font-bold text-emerald-400">{stats?.completedLevels ?? 0}</div><div className="text-xs text-emerald-200">Cleared</div></div>
        <div className="p-4 rounded-2xl bg-white/10 text-center"><div className="text-2xl font-bold text-cyan-300">{stats?.highestScore ?? 0}</div><div className="text-xs text-emerald-200">Best Score</div></div>
      </div>
    </div>
  );
}
