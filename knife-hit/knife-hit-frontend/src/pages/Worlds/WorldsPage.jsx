import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { useGameStore } from '../../store/gameStore';

export default function WorldsPage() {
  const [worlds, setWorlds] = useState([]);
  const ensureSession = useGameStore((s) => s.ensureSession);
  const navigate = useNavigate();

  useEffect(() => {
    ensureSession()
      .then(() => api.get('/worlds'))
      .then((r) => setWorlds(r.data))
      .catch(() => navigate('/home'));
  }, [ensureSession, navigate]);

  return (
    <div className="min-h-[100dvh] w-full max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      <header className="flex items-center justify-between">
        <button onClick={() => navigate('/home')} className="p-2.5 rounded-xl bg-white/10"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="font-display text-xl sm:text-2xl font-bold">Worlds</h1>
        <div className="w-10" />
      </header>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {worlds.map((w) => (
          <button
            key={w.worldNumber}
            onClick={() => navigate(`/levels/${w.worldNumber}`)}
            className="w-full p-5 rounded-3xl bg-white/10 border border-white/15 flex items-center justify-between hover:bg-white/15 transition text-left"
          >
            <div>
              <div className="text-xs text-[#F7C94A] font-bold">WORLD {w.worldNumber}</div>
              <div className="font-display text-xl font-bold">{w.worldName}</div>
            </div>
            <span className="text-xs bg-black/30 px-3 py-1.5 rounded-full">{w.totalLevels} Levels</span>
          </button>
        ))}
      </div>
    </div>
  );
}
