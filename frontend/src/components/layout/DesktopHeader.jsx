import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Gem, LogOut, Menu, User, Volume2, VolumeX } from 'lucide-react';
import { SearchInput } from '../ui';
import { ZoBrandMark } from './MobileHeader';

const DESKTOP_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/games', label: 'Games' },
  { to: '/tournaments', label: 'Events' },
  { to: '/leaderboard', label: 'Ranks' },
  { to: '/chat', label: 'Chat' },
];

export function DesktopHeader({
  user,
  diamondBalance,
  soundEnabled,
  onToggleSound,
  onLogout,
  onOpenMenu,
  hidden = false,
}) {
  const [searchQ, setSearchQ] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQ.trim();
    if (q) navigate(`/games?q=${encodeURIComponent(q)}`);
  };

  return (
    <header
      className={`hidden lg:block sticky top-0 z-40 h-[68px] bg-[#0B0E14]/82 backdrop-blur-xl border-b border-white/[0.06] transition-transform duration-300 ease-out will-change-transform ${
        hidden && !menuOpen ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      <div className="mx-auto flex h-full w-full max-w-[1280px] items-center justify-between gap-4 px-5 xl:px-6">
        <div className="flex items-center gap-5 min-w-0">
          <Link to="/" className="flex items-center min-h-[44px] shrink-0 zo-focus-ring rounded-xl pr-1">
            <ZoBrandMark />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-0.5 rounded-full bg-white/[0.04] p-1"
          >
            {DESKTOP_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `min-h-[34px] px-3.5 inline-flex items-center rounded-full text-[13px] font-medium whitespace-nowrap transition-all duration-zo-fast zo-focus-ring ${
                    isActive
                      ? 'bg-white/[0.12] text-white font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <form onSubmit={handleSearch} className="w-44 xl:w-56">
            <SearchInput
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              onClear={() => setSearchQ('')}
              placeholder="Search games..."
            />
          </form>

          <Link
            to="/wallet"
            aria-label={`Virtual diamond balance: ${Number(diamondBalance || 0).toLocaleString()}`}
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white text-[13px] font-semibold zo-numeric transition-colors zo-focus-ring shrink-0"
          >
            <Gem className="h-3.5 w-3.5 text-zo-gold shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{Number(diamondBalance || 0).toLocaleString()}</span>
          </Link>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="h-9 w-9 flex items-center justify-center rounded-full bg-white/[0.06] text-slate-300 hover:text-white hover:bg-white/[0.12] transition-colors zo-focus-ring shrink-0"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-zo-gold" strokeWidth={2} aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            )}
          </button>

          {user && (
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="h-9 w-9 flex items-center justify-center rounded-full bg-white/[0.06] text-slate-300 hover:text-white hover:bg-white/[0.12] transition-colors zo-focus-ring shrink-0"
            >
              <Bell className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          )}

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open all navigation links"
            className="h-9 w-9 flex items-center justify-center rounded-full bg-white/[0.06] text-slate-300 hover:text-white hover:bg-white/[0.12] transition-colors zo-focus-ring shrink-0"
          >
            <Menu className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Account menu"
                aria-expanded={menuOpen}
                className="h-9 pl-1 pr-3 inline-flex items-center gap-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] transition-colors zo-focus-ring"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1C2333] text-white text-[12px] font-bold ring-2 ring-zo-gold/55 shrink-0">
                  {(user.displayName || user.username || 'P')[0].toUpperCase()}
                </span>
                <span className="hidden xl:inline text-[13px] font-semibold text-white max-w-[96px] truncate">
                  {user.displayName || user.username}
                </span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-[#141923] border border-white/[0.08] shadow-2xl p-1.5 text-[13px] space-y-0.5 z-50">
                  <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                    <div className="font-semibold text-white truncate">{user.displayName || user.username}</div>
                    <div className="text-[11px] text-slate-400 zo-numeric">{user.playerId}</div>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="min-h-[40px] px-3 rounded-xl flex items-center gap-2 text-slate-200 hover:bg-white/[0.06]"
                  >
                    <User className="h-4 w-4 text-slate-400" aria-hidden="true" /> My Profile
                  </Link>
                  <Link
                    to="/wallet"
                    onClick={() => setMenuOpen(false)}
                    className="min-h-[40px] px-3 rounded-xl flex items-center gap-2 text-slate-200 hover:bg-white/[0.06]"
                  >
                    <Gem className="h-4 w-4 text-zo-gold" aria-hidden="true" /> Virtual Wallet
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full min-h-[40px] px-3 rounded-xl flex items-center gap-2 text-rose-400 hover:bg-rose-500/10 text-left font-medium"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="h-9 px-4 inline-flex items-center justify-center rounded-full bg-white text-[#0B0E14] text-[13px] font-bold hover:bg-slate-200 transition-colors zo-focus-ring whitespace-nowrap"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
