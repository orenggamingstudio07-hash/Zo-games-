import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy } from 'lucide-react';
import api from '../../services/api';

export default function LeaderboardPage() {
  const [rows, setRows] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/leaderboard/top-10').then((r) => setRows(r.data)).catch(() => {});
  }, []);

  return (
    <div className="min-h-[100dvh] w-full max-w-2xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      <header className="flex items-center justify-between mb-5">
        <button onClick={() => navigate('/home')} className="p-2.5 rounded-xl bg-white/10"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2"><Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-[#F7C94A]" /> Top 10</h1>
        <div className="w-10" />
      </header>
      <div className="rounded-3xl bg-white/10 border border-white/15 divide-y divide-white/10">
        {rows.length === 0 ? (
          <div className="p-6 text-center text-emerald-200">No scores recorded yet.</div>
        ) : (
          rows.map((r) => (
            <div key={r.userId} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center font-bold text-sm">{r.rank}</span>
                <div>
                  <div className="font-semibold">{r.username}</div>
                  <div className="text-xs text-emerald-200">Level {r.currentLevel} • 🍎 {r.apples}</div>
                </div>
              </div>
              <div className="font-display text-lg font-bold text-[#F7C94A]">{r.highestScore}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
