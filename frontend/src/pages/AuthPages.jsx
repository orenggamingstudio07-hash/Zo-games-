import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { api, getApiError } from '../services/api';
import { setAuth, setDiamondBalance } from '../redux/store';

export function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { identifier, password });
      dispatch(setAuth(data.data));
      const w = await api.get('/wallet');
      dispatch(setDiamondBalance(w.data?.data?.diamondBalance ?? 100));
      toast.success('Welcome back to PlayVerse!');
      navigate('/');
    } catch (err) {
      toast.error(getApiError(err, 'Invalid credentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-pv-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-pv-surface border border-pv-border p-7 shadow-2xl">
        <h1 className="font-gaming text-3xl font-extrabold text-center text-pv-gold">PLAYVERSE LOGIN</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <input type="text" required placeholder="Username or Email" value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="w-full rounded-xl bg-pv-card border border-pv-border px-4 py-3 text-sm text-white" />
          <input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl bg-pv-card border border-pv-border px-4 py-3 text-sm text-white" />
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-pv-green py-3 text-sm font-extrabold text-pv-bg">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-pv-muted">
          New to PlayVerse? <Link to="/register" className="text-pv-gold font-bold">Create Account</Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { username, email, password });
      dispatch(setAuth(data.data));
      dispatch(setDiamondBalance(100));
      toast.success('Account created! 100 Diamonds credited.');
      navigate('/');
    } catch (err) {
      toast.error(getApiError(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-pv-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-pv-surface border border-pv-border p-7 shadow-2xl">
        <h1 className="font-gaming text-3xl font-extrabold text-center text-pv-gold">JOIN PLAYVERSE</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <input type="text" required minLength={3} placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full rounded-xl bg-pv-card border border-pv-border px-4 py-3 text-sm text-white" />
          <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl bg-pv-card border border-pv-border px-4 py-3 text-sm text-white" />
          <input type="password" required minLength={8} placeholder="Password (8+ chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl bg-pv-card border border-pv-border px-4 py-3 text-sm text-white" />
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-pv-green py-3 text-sm font-extrabold text-pv-bg">
            {loading ? 'Creating...' : 'Create Free Account'}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-pv-muted">
          Already have an account? <Link to="/login" className="text-pv-gold font-bold">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
