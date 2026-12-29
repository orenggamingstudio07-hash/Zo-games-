import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

export default function SettingsPage() {
  const { soundEnabled, setSoundEnabled } = useGameStore();
  const navigate = useNavigate();

  return (
    <div className="min-h-[100dvh] w-full max-w-xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      <header className="flex items-center justify-between">
        <button onClick={() => navigate('/home')} className="p-2.5 rounded-xl bg-white/10"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="font-display text-xl sm:text-2xl font-bold">Settings</h1>
        <div className="w-10" />
      </header>
      <div className="p-6 rounded-3xl bg-white/10 border border-white/15">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="flex items-center gap-3"><Volume2 className="w-5 h-5 text-[#F7C94A]" /> Sound Effects</span>
          <input type="checkbox" checked={soundEnabled} onChange={(e) => setSoundEnabled(e.target.checked)} className="w-5 h-5 accent-[#F7C94A]" />
        </label>
      </div>
    </div>
  );
}
