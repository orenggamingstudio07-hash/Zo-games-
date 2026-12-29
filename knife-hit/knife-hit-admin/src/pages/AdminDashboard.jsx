import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Coins, Globe, Layers, LogOut, Users } from 'lucide-react';
import api from '../services/api';

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [worlds, setWorlds] = useState([]);
  const [levels, setLevels] = useState([]);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const loadAll = () => {
    Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/users'),
      api.get('/admin/worlds'),
      api.get('/admin/levels'),
    ])
      .then(([d, u, w, l]) => {
        setStats(d.data);
        setUsers(u.data);
        setWorlds(w.data);
        setLevels(l.data);
      })
      .catch(() => { localStorage.removeItem('kh_admin_token'); navigate('/login'); });
  };

  useEffect(() => { loadAll(); }, []);

  const toggleUser = async (u) => {
    await api.patch(`/admin/users/${u.id}/status`, { active: !u.active });
    loadAll();
  };

  const grantCoins = async (u) => {
    await api.post(`/admin/users/${u.id}/grant-coins`, { amount: 200, reason: 'Admin grant' });
    setMsg(`Granted 200 coins to ${u.username}`);
    loadAll();
  };

  const toggleLevel = async (lvl) => {
    await api.put(`/admin/levels/${lvl.id}`, { ...lvl, active: !lvl.active });
    loadAll();
  };

  const filteredUsers = users.filter(
    (u) => u.username?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      <aside className="w-full md:w-60 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 p-4 flex md:flex-col justify-between">
        <div>
          <div className="font-bold text-lg text-amber-400 mb-6 px-2">Knife Hit Admin</div>
          <nav className="flex md:flex-col gap-1.5">
            <button onClick={() => setTab('overview')} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm ${tab === 'overview' ? 'bg-slate-800 text-amber-400' : 'text-slate-400'}`}>
              <BarChart3 className="w-4 h-4" /> Dashboard
            </button>
            <button onClick={() => setTab('users')} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm ${tab === 'users' ? 'bg-slate-800 text-amber-400' : 'text-slate-400'}`}>
              <Users className="w-4 h-4" /> Players
            </button>
            <button onClick={() => setTab('worlds')} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm ${tab === 'worlds' ? 'bg-slate-800 text-amber-400' : 'text-slate-400'}`}>
              <Globe className="w-4 h-4" /> Worlds ({worlds.length})
            </button>
            <button onClick={() => setTab('levels')} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm ${tab === 'levels' ? 'bg-slate-800 text-amber-400' : 'text-slate-400'}`}>
              <Layers className="w-4 h-4" /> Levels ({levels.length})
            </button>
          </nav>
        </div>
        <button onClick={() => { localStorage.removeItem('kh_admin_token'); navigate('/login'); }} className="flex items-center gap-2 px-3 py-2 text-sm text-red-400">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </aside>

      <main className="flex-1 p-6 space-y-6">
        {msg && <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-sm text-emerald-300">{msg}</div>}

        {tab === 'overview' && stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5"><div className="text-xs text-slate-400">Total Players</div><div className="text-2xl font-bold mt-1">{stats.totalPlayers}</div></div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5"><div className="text-xs text-slate-400">Total Games</div><div className="text-2xl font-bold mt-1">{stats.totalGames}</div></div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5"><div className="text-xs text-slate-400">Apples Collected</div><div className="text-2xl font-bold mt-1 text-red-400">{stats.totalApplesCollected}</div></div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5"><div className="text-xs text-slate-400">Completion Rate</div><div className="text-2xl font-bold mt-1 text-emerald-400">{stats.averageCompletionRate}%</div></div>
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-4">
            <input type="text" placeholder="Search players..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full max-w-sm px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm" />
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-800/60 text-slate-400 text-xs uppercase">
                  <tr><th className="p-3">Username</th><th className="p-3">Coins</th><th className="p-3">Lives</th><th className="p-3">Best Score</th><th className="p-3">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="p-3 font-medium">{u.username}</td>
                      <td className="p-3 text-amber-400">{u.coins}</td>
                      <td className="p-3 text-red-400">{u.lives}/3</td>
                      <td className="p-3">{u.highestScore}</td>
                      <td className="p-3 flex gap-2">
                        <button onClick={() => toggleUser(u)} className="px-2.5 py-1 rounded bg-slate-800 text-xs">{u.active ? 'Disable' : 'Enable'}</button>
                        <button onClick={() => grantCoins(u)} className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 text-xs flex items-center gap-1"><Coins className="w-3 h-3" /> +200</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'worlds' && (
          <div className="grid sm:grid-cols-3 gap-4">
            {worlds.map((w) => (
              <div key={w.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-amber-400 font-bold">WORLD {w.worldNumber}</div>
                <div className="font-bold text-lg">{w.worldName}</div>
                <div className="text-xs text-slate-400 mt-1">{w.backgroundTheme} • {w.totalLevels} levels</div>
              </div>
            ))}
          </div>
        )}

        {tab === 'levels' && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-800/60 text-slate-400 text-xs uppercase">
                <tr><th className="p-3">Level</th><th className="p-3">World</th><th className="p-3">Knives</th><th className="p-3">Speed</th><th className="p-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {levels.slice(0, 50).map((lvl) => (
                  <tr key={lvl.id}>
                    <td className="p-3 font-bold">#{lvl.levelNumber} {lvl.boss ? '👑' : ''}</td>
                    <td className="p-3">{lvl.worldNumber}</td>
                    <td className="p-3">{lvl.totalKnives}</td>
                    <td className="p-3">{lvl.rotationSpeed}</td>
                    <td className="p-3">
                      <button onClick={() => toggleLevel(lvl)} className={`px-2.5 py-1 rounded text-xs ${lvl.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                        {lvl.active ? 'Published' : 'Hidden'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
