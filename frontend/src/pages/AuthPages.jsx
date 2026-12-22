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
      dispatch(setDiamondBalance(w.data?.data?.diamondBalance ?? 0));
      toast.success('Welcome back to ZO Games!');
      navigate('/');
    } catch (err) {
      toast.error(getApiError(err, 'Invalid credentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zo-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#161B36] ring-1 ring-white/[0.06] p-6 sm:p-7">
        <div className="flex flex-col items-center gap-3 mb-6">
          <img
            src="/assets/zo-games/brand/zo-games-logo.png"
            alt="ZO Games"
            className="h-12 w-auto object-contain select-none"
          />
          <h1 className="font-display text-[20px] font-bold tracking-tight text-white">
            Sign in to your account
          </h1>
        </div>
        <form onSubmit={submit} className="space-y-3.5">
          <input
            type="text"
            required
            placeholder="Username or Email"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full min-h-[44px] rounded-xl bg-[#101426] ring-1 ring-white/[0.08] px-3.5 py-2.5 text-[14px] text-white placeholder:text-zo-textMuted/70 focus:outline-none focus:ring-2 focus:ring-zo-primary"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full min-h-[44px] rounded-xl bg-[#101426] ring-1 ring-white/[0.08] px-3.5 py-2.5 text-[14px] text-white placeholder:text-zo-textMuted/70 focus:outline-none focus:ring-2 focus:ring-zo-primary"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] rounded-xl bg-zo-primary hover:bg-zo-primaryHover py-2.5 text-[14px] font-semibold text-white transition-colors disabled:opacity-60 zo-focus-ring"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="mt-5 text-center text-[13px] text-zo-textMuted">
          New to ZO Games?{' '}
          <Link to="/register" className="text-white font-semibold hover:underline">
            Create Account
          </Link>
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
      let bal = data.data?.diamondBalance ?? 0;
      try {
        const w = await api.get('/wallet');
        bal = w.data?.data?.diamondBalance ?? bal;
      } catch {
        // Keep 0 starting balance
      }
      dispatch(setDiamondBalance(bal));
      toast.success('Account created! Welcome to ZO Games.');
      navigate('/');
    } catch (err) {
      toast.error(getApiError(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zo-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#161B36] ring-1 ring-white/[0.06] p-6 sm:p-7">
        <div className="flex flex-col items-center gap-3 mb-6">
          <img
            src="/assets/zo-games/brand/zo-games-logo.png"
            alt="ZO Games"
            className="h-12 w-auto object-contain select-none"
          />
          <h1 className="font-display text-[20px] font-bold tracking-tight text-white">
            Create your account
          </h1>
        </div>
        <form onSubmit={submit} className="space-y-3.5">
          <input
            type="text"
            required
            minLength={3}
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full min-h-[44px] rounded-xl bg-[#101426] ring-1 ring-white/[0.08] px-3.5 py-2.5 text-[14px] text-white placeholder:text-zo-textMuted/70 focus:outline-none focus:ring-2 focus:ring-zo-primary"
          />
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-[44px] rounded-xl bg-[#101426] ring-1 ring-white/[0.08] px-3.5 py-2.5 text-[14px] text-white placeholder:text-zo-textMuted/70 focus:outline-none focus:ring-2 focus:ring-zo-primary"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (8+ chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full min-h-[44px] rounded-xl bg-[#101426] ring-1 ring-white/[0.08] px-3.5 py-2.5 text-[14px] text-white placeholder:text-zo-textMuted/70 focus:outline-none focus:ring-2 focus:ring-zo-primary"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] rounded-xl bg-zo-primary hover:bg-zo-primaryHover py-2.5 text-[14px] font-semibold text-white transition-colors disabled:opacity-60 zo-focus-ring"
          >
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p className="mt-5 text-center text-[13px] text-zo-textMuted">
          Already have an account?{' '}
          <Link to="/login" className="text-white font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
