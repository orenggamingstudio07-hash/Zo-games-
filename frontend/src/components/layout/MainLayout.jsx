import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  Bell,
  Plus,
  User,
  Volume2,
  VolumeX,
  LogOut,
  Trophy,
  Home,
  Sparkles,
  Gamepad2,
} from 'lucide-react';
import { logout, toggleSound } from '../../redux/store';
import {
  NavHomeIcon,
  NavAstroIcon,
  NavChatIcon,
  NavGamesIcon,
  NavTvIcon,
  NavDiamondIcon,
  NavPassBadge,
} from './NavIcons';

export function MainLayout({ children }) {
  const { user, diamondBalance, soundEnabled } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchQ, setSearchQ] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const navCls = ({ isActive }) =>
    `flex flex-col items-center justify-center px-3.5 py-1.5 rounded-xl text-[11px] font-semibold transition duration-200 ${
      isActive
        ? 'bg-gradient-to-b from-[#6a1bb8] to-[#34065e] text-white border border-purple-400/30 shadow-[0_0_16px_rgba(139,32,232,0.45)]'
        : 'text-purple-100/90 hover:text-white hover:bg-white/5'
    }`;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) navigate(`/games?q=${encodeURIComponent(searchQ.trim())}`);
  };

  return (
    <div className="min-h-screen bg-pv-bg text-white flex flex-col">
      {/* Desktop Sticky Header (84px) */}
      <header className="hidden lg:block sticky top-0 z-50 h-[84px] bg-gradient-to-r from-pv-headerStart to-pv-headerEnd border-b border-pv-border/60 shadow-xl">
        <div className="mx-auto flex h-full w-[92%] max-w-[1800px] items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pv-gold to-amber-500 text-pv-bg font-gaming text-2xl font-extrabold shadow">
                PV
              </div>
              <span className="font-gaming text-2xl font-extrabold tracking-wider bg-gradient-to-r from-pv-gold to-amber-200 bg-clip-text text-transparent">
                PLAYVERSE
              </span>
            </Link>
            <div className="h-8 w-px bg-pv-border/70" />
            <nav className="flex items-center gap-1.5">
              <NavLink to="/" end className={navCls}><NavHomeIcon className="h-6 w-6 mb-0.5" />HOME</NavLink>
              <NavLink to="/astro" className={navCls}><NavAstroIcon className="h-6 w-6 mb-0.5" />Astro</NavLink>
              <NavLink to="/chat" className={navCls}><NavChatIcon className="h-6 w-6 mb-0.5" />Chat</NavLink>
              <NavLink to="/games" className={navCls}><NavGamesIcon className="h-6 w-6 mb-0.5" />Games</NavLink>
              <NavLink to="/live-tv" className={navCls}><NavTvIcon className="h-6 w-6 mb-0.5" />Live TV</NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-pv-muted" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search games..."
                className="w-56 rounded-full bg-pv-bg/70 border border-pv-border pl-9 pr-4 py-2 text-xs text-white placeholder:text-pv-muted focus:outline-none focus:ring-2 focus:ring-pv-purple"
              />
            </form>

            <Link to="/wallet" className="flex items-center gap-2 rounded-full bg-[#54189b]/90 border border-purple-300/40 px-3 py-1 shadow-inner">
              <NavDiamondIcon className="h-5 w-5 -ml-1" />
              <span className="text-sm font-extrabold tabular-nums">{diamondBalance.toLocaleString()}</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-b from-lime-400 to-green-600 text-white shadow">
                <Plus className="h-3.5 w-3.5 stroke-[3]" />
              </span>
            </Link>

            <button
              type="button"
              onClick={() => dispatch(toggleSound())}
              aria-label="Toggle Sound"
              className="rounded-full bg-pv-card p-2 border border-pv-border hover:bg-pv-cardHover"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-pv-gold" /> : <VolumeX className="h-4 w-4 text-pv-muted" />}
            </button>

            <Link to="/notifications" className="relative rounded-full bg-pv-card p-2 border border-pv-border hover:bg-pv-cardHover" aria-label="Notifications">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-pv-pink" />
            </Link>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-pv-purple to-pv-pink font-bold border-2 border-pv-gold"
                >
                  {user.username?.[0]?.toUpperCase() || 'P'}
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-pv-surface border border-pv-border shadow-2xl p-2 text-xs space-y-1">
                    <Link to="/profile" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-pv-card">My Profile</Link>
                    <Link to="/wallet" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-pv-card">My Diamonds</Link>
                    <Link to="/rewards" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-pv-card">My Rewards</Link>
                    <Link to="/tournaments" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-pv-card">Tournaments</Link>
                    <Link to="/support" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-pv-card">Help &amp; Support</Link>
                    <button
                      type="button"
                      onClick={() => { dispatch(logout()); setMenuOpen(false); navigate('/login'); }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-red-400 hover:bg-pv-card"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="rounded-xl bg-pv-green px-4 py-2 text-xs font-extrabold text-pv-bg hover:brightness-105">
                LOGIN
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-50 bg-gradient-to-b from-[#3d0a69] to-[#240342] border-b border-pv-border/60 pl-3 pt-2.5 pb-2">
        <div className="flex items-center justify-between gap-2 pr-3">
          <Link to="/rewards">
            <NavPassBadge />
          </Link>

          <Link to="/wallet" className="flex items-center gap-2.5 rounded-full bg-[#54189b]/90 px-3 py-1 border border-purple-300/40 shadow-inner">
            <NavDiamondIcon className="h-5 w-5 -ml-1.5" />
            <span className="text-xs font-extrabold tabular-nums">{diamondBalance.toLocaleString()}</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-b from-lime-400 to-green-600 text-white shadow">
              <Plus className="h-3.5 w-3.5 stroke-[3]" />
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link to="/notifications" className="relative p-1 text-white" aria-label="Notifications">
              <Bell className="h-5 w-5 fill-white" />
            </Link>
            {user ? (
              <Link to="/profile" className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-orange-500 to-rose-500 text-xs font-black text-white border-2 border-pv-gold shadow">
                {user.username?.[0]?.toUpperCase() || 'P'}
              </Link>
            ) : (
              <Link to="/login" className="rounded-full bg-pv-green px-2.5 py-1 text-[10px] font-extrabold text-pv-bg">
                LOGIN
              </Link>
            )}
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-1 overflow-x-auto no-scrollbar">
          <NavLink to="/" end className={navCls}><NavHomeIcon className="h-7 w-7 mb-0.5" />HOME</NavLink>
          <NavLink to="/astro" className={navCls}><NavAstroIcon className="h-7 w-7 mb-0.5" />Astro</NavLink>
          <NavLink to="/chat" className={navCls}><NavChatIcon className="h-7 w-7 mb-0.5" />Chat</NavLink>
          <NavLink to="/games" className={navCls}><NavGamesIcon className="h-7 w-7 mb-0.5" />Games</NavLink>
          <NavLink to="/live-tv" className={navCls}><NavTvIcon className="h-7 w-7 mb-0.5" />Live TV</NavLink>
          <Link to="/games" aria-label="Search games" className="ml-auto shrink-0 flex h-10 w-10 items-center justify-center rounded-l-xl bg-white text-[#3d0a69] shadow">
            <Search className="h-5 w-5 stroke-[2.5]" />
          </Link>
        </div>
      </header>

      <main className="mx-auto w-[92%] max-w-[1800px] flex-1 py-5 pb-24 lg:pb-10">
        {children}
      </main>

      {/* Desktop Footer */}
      <footer className="hidden lg:block border-t border-pv-border/60 bg-pv-surface py-8 text-xs text-pv-muted">
        <div className="mx-auto flex w-[92%] max-w-[1800px] flex-wrap items-center justify-between gap-4">
          <div className="font-gaming text-lg font-extrabold text-pv-gold">PLAYVERSE</div>
          <div className="flex flex-wrap gap-5">
            <Link to="/support" className="hover:text-white">About Us</Link>
            <Link to="/support" className="hover:text-white">Help Center</Link>
            <Link to="/support" className="hover:text-white">Community Guidelines</Link>
            <Link to="/support" className="hover:text-white">Privacy Policy</Link>
            <Link to="/support" className="hover:text-white">Terms &amp; Conditions</Link>
          </div>
          <div>© {new Date().getFullYear()} PlayVerse. Virtual diamonds have no cash value.</div>
        </div>
      </footer>

      {/* Mobile Floating Bottom Navigation */}
      <nav className="lg:hidden fixed inset-x-3 bottom-3 z-50 rounded-[26px] bg-[#1a0829]/95 backdrop-blur-md border border-purple-400/25 shadow-2xl px-2 py-1.5">
        <div className="grid grid-cols-5 gap-1">
          <NavLink to="/astro" className={({ isActive }) => `flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-semibold ${isActive ? 'bg-white/15 text-white' : 'text-pv-muted'}`}><Sparkles className="h-4 w-4 mb-0.5" />Astro</NavLink>
          <NavLink to="/tournaments" className={({ isActive }) => `flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-semibold ${isActive ? 'bg-white/15 text-white' : 'text-pv-muted'}`}><Trophy className="h-4 w-4 mb-0.5" />Events</NavLink>
          <NavLink to="/" end className={({ isActive }) => `flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-semibold ${isActive ? 'bg-white/15 text-white' : 'text-pv-muted'}`}><Home className="h-4 w-4 mb-0.5" />Home</NavLink>
          <NavLink to="/games" className={({ isActive }) => `flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-semibold ${isActive ? 'bg-white/15 text-white' : 'text-pv-muted'}`}><Gamepad2 className="h-4 w-4 mb-0.5" />Games</NavLink>
          <NavLink to="/profile" className={({ isActive }) => `flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-semibold ${isActive ? 'bg-white/15 text-white' : 'text-pv-muted'}`}><User className="h-4 w-4 mb-0.5" />Account</NavLink>
        </div>
      </nav>
    </div>
  );
}
