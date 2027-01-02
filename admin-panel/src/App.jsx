import { useEffect, useState } from 'react';
import { BrowserRouter, NavLink, Route, Routes, Navigate } from 'react-router-dom';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { LayoutDashboard, Users, Gamepad2, Image, Settings, FileText, LogOut, ShieldCheck, Gem } from 'lucide-react';
import { GameManagement } from './components/GameManagement';
import { DiamondManagement } from './components/DiamondManagement';
import { ArcheryAdmin } from './components/ArcheryAdmin';
import { ThreePattiAdmin } from './components/ThreePattiAdmin';
import { PokerAdmin } from './components/PokerAdmin';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5008/api/v1';
const adminApi = axios.create({ baseURL: API_URL });
adminApi.interceptors.request.use((c) => {
  const t = localStorage.getItem('pv_admin_token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

function AdminLogin({ onLogin }) {
  const [identifier, setIdentifier] = useState('admin@playverse.local');
  const [password, setPassword] = useState('AdminPass123!');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const { data } = await adminApi.post('/auth/login', { identifier, password });
      const role = data?.data?.user?.role;
      if (!role || role === 'USER') {
        setErr('Administrator role required.');
        return;
      }
      localStorage.setItem('pv_admin_token', data.data.accessToken);
      onLogin();
    } catch (error) {
      setErr(error?.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pv-bg p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-pv-surface border border-pv-border p-7 space-y-4">
        <div className="flex items-center gap-2 text-pv-gold font-black text-xl"><ShieldCheck className="h-7 w-7" /> PlayVerse Admin</div>
        {err && <div className="rounded-lg bg-red-950/60 border border-red-500/40 p-2.5 text-xs text-red-200">{err}</div>}
        <input type="text" required autoComplete="username" placeholder="Admin Email or Username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="w-full rounded-xl bg-pv-card border border-pv-border px-4 py-3 text-sm" />
        <input type="password" required autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl bg-pv-card border border-pv-border px-4 py-3 text-sm" />
        <button type="submit" className="w-full rounded-xl bg-pv-green py-3 text-sm font-extrabold text-pv-bg">Sign In</button>
      </form>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => { adminApi.get('/admin/dashboard').then((r) => setStats(r.data?.data)).catch(() => {}); }, []);
  const chartData = [
    { name: 'Users', count: stats?.totalUsers ?? 0 },
    { name: 'Games', count: stats?.totalGames ?? 0 },
    { name: 'Matches', count: stats?.completedMatches ?? 0 },
    { name: 'Tournaments', count: stats?.totalTournaments ?? 0 },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-pv-gold">Admin Overview</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {chartData.map((c) => (
          <div key={c.name} className="rounded-2xl bg-pv-surface border border-pv-border p-5">
            <div className="text-xs text-purple-200">{c.name}</div>
            <div className="text-3xl font-black text-pv-gold mt-1">{c.count}</div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl bg-pv-surface border border-pv-border p-5 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#63238C" />
            <XAxis dataKey="name" stroke="#C9B8D8" />
            <YAxis stroke="#C9B8D8" />
            <Tooltip contentStyle={{ backgroundColor: '#190525', borderColor: '#63238C' }} />
            <Bar dataKey="count" fill="#8B20E8" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function AdminList({ title, endpoint, cols }) {
  const [rows, setRows] = useState([]);
  useEffect(() => { adminApi.get(endpoint).then((r) => setRows(Array.isArray(r.data?.data) ? r.data.data : [])).catch(() => {}); }, [endpoint]);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-pv-gold">{title}</h1>
      <div className="rounded-2xl bg-pv-surface border border-pv-border overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-pv-card border-b border-pv-border text-pv-gold uppercase">
            <tr>{cols.map((c) => <th key={c.key} className="p-3">{c.label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-pv-border/50">
            {rows.map((r, i) => (
              <tr key={r.id || i}>{cols.map((c) => <td key={c.key} className="p-3">{String(r[c.key] ?? '-')}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [cfg, setCfg] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { adminApi.get('/admin/settings').then((r) => setCfg(r.data?.data)).catch(() => {}); }, []);
  const save = async (e) => {
    e.preventDefault();
    const { data } = await adminApi.put('/admin/settings', cfg);
    setCfg(data.data);
    setMsg('Platform settings saved and audited.');
  };
  if (!cfg) return <div>Loading...</div>;
  return (
    <form onSubmit={save} className="max-w-lg rounded-2xl bg-pv-surface border border-pv-border p-6 space-y-4">
      <h1 className="text-xl font-black text-pv-gold">Platform Branding &amp; Settings</h1>
      {msg && <div className="rounded-lg bg-emerald-950/60 border border-emerald-500/40 p-2 text-xs text-emerald-300">{msg}</div>}
      <input type="text" value={cfg.platformName} onChange={(e) => setCfg({ ...cfg, platformName: e.target.value })} className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2 text-sm" />
      <input type="text" value={cfg.supportEmail} onChange={(e) => setCfg({ ...cfg, supportEmail: e.target.value })} className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2 text-sm" />
      <button type="submit" className="rounded-xl bg-pv-green px-6 py-2.5 text-xs font-extrabold text-pv-bg">Save Settings</button>
    </form>
  );
}

export default function App() {
  const [authed, setAuthed] = useState(Boolean(localStorage.getItem('pv_admin_token')));
  if (!authed) return <AdminLogin onLogin={() => setAuthed(true)} />;

  const linkCls = ({ isActive }) => `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold ${isActive ? 'bg-pv-active text-white' : 'text-purple-200 hover:bg-pv-card'}`;

  return (
    <BrowserRouter>
      <div className="min-h-screen flex">
        <aside className="w-60 bg-pv-surface border-r border-pv-border p-4 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="text-lg font-black text-pv-gold px-2 py-3 mb-2">PLAYVERSE ADMIN</div>
            <NavLink to="/" end className={linkCls}><LayoutDashboard className="h-4 w-4" /> Dashboard</NavLink>
            <NavLink to="/users" className={linkCls}><Users className="h-4 w-4" /> Users</NavLink>
            <NavLink to="/games" className={linkCls}><Gamepad2 className="h-4 w-4" /> Games</NavLink>
            <NavLink to="/archery" className={linkCls}><Gamepad2 className="h-4 w-4" /> Archery Master</NavLink>
            <NavLink to="/three-patti" className={linkCls}><Gamepad2 className="h-4 w-4" /> Three Patti</NavLink>
            <NavLink to="/poker" className={linkCls}><Gamepad2 className="h-4 w-4" /> Texas Hold&apos;em Poker</NavLink>
            <NavLink to="/diamonds" className={linkCls}><Gem className="h-4 w-4" /> Diamonds &amp; Rates</NavLink>
            <NavLink to="/banners" className={linkCls}><Image className="h-4 w-4" /> Banners</NavLink>
            <NavLink to="/audit" className={linkCls}><FileText className="h-4 w-4" /> Audit Logs</NavLink>
            <NavLink to="/settings" className={linkCls}><Settings className="h-4 w-4" /> Settings</NavLink>
          </div>
          <button type="button" onClick={() => { localStorage.removeItem('pv_admin_token'); setAuthed(false); }} className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-red-400">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </aside>
        <main className="flex-1 p-6 bg-pv-bg">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/users" element={<AdminList title="User Management" endpoint="/admin/users" cols={[{ key: 'playerId', label: 'Player ID' }, { key: 'username', label: 'Username' }, { key: 'role', label: 'Role' }, { key: 'status', label: 'Status' }]} />} />
            <Route path="/games" element={<GameManagement adminApi={adminApi} />} />
            <Route path="/archery" element={<ArcheryAdmin adminApi={adminApi} />} />
            <Route path="/three-patti" element={<ThreePattiAdmin adminApi={adminApi} />} />
            <Route path="/poker" element={<PokerAdmin adminApi={adminApi} />} />
            <Route path="/diamonds" element={<DiamondManagement adminApi={adminApi} />} />
            <Route path="/banners" element={<AdminList title="Banner Management" endpoint="/admin/banners" cols={[{ key: 'title', label: 'Title' }, { key: 'badgeText', label: 'Badge' }, { key: 'active', label: 'Active' }]} />} />
            <Route path="/audit" element={<AdminList title="Audit Logs" endpoint="/admin/audit-logs" cols={[{ key: 'action', label: 'Action' }, { key: 'entityType', label: 'Entity' }, { key: 'createdAt', label: 'Time' }]} />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
