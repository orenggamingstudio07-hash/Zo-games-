import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import api from '../services/api';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post('/auth/login', { emailOrUsername: email, password });
      if (data.user?.role !== 'ADMIN') {
        setError('Admin role required.');
        setBusy(false);
        return;
      }
      localStorage.setItem('kh_admin_token', data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950">
      <form onSubmit={submit} className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-5">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-amber-400" />
          <div>
            <h1 className="text-xl font-bold">Knife Hit Admin</h1>
            <p className="text-xs text-slate-400">Worlds, Levels & Player Operations</p>
          </div>
        </div>
        {error && <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-sm text-red-300">{error}</div>}
        <input type="email" placeholder="Admin Email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700" />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700" />
        <button type="submit" disabled={busy} className="w-full py-2.5 rounded-lg bg-amber-400 text-slate-950 font-semibold">
          {busy ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
