import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Gem, LogOut, Menu, User, Volume2, VolumeX } from 'lucide-react';
import { SearchInput } from '../ui';

const DESKTOP_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/games', label: 'Games' },
  { to: '/tournaments', label: 'Tournaments' },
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
}) {
  const [searchQ, setSearchQ] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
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
    <header className="hidden lg:block sticky top-0 z-40 h-16 bg-zo-surface border-b border-zo-border">
      <div className="mx-auto flex h-full w-full max-w-[1280px] items-center justify-between gap-3 px-4 xl:px-6">
        {/* Left: Brand + Primary Nav */}
        <div className="flex items-center gap-4 min-w-0">
          <Link to="/" className="flex items-center gap-2.5 min-h-[44px] shrink-0 zo-focus-ring rounded-zo-md px-1">
            <span className="flex h-9 w-9 items-center justify-center rounded-zo-md bg-zo-navy text-white font-sans text-[13px] font-extrabold tracking-tight ring-1 ring-zo-primary/40">
              <span className="text-white">Z</span>
              <span className="text-zo-gold">O</span>
            </span>
            <span className="font-sans text-[18px] font-extrabold tracking-tight text-zo-navy whitespace-nowrap">
              ZO <span className="text-zo-primary">Games</span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-1">
            {DESKTOP_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `min-h-[44px] px-3 inline-flex items-center rounded-zo-std text-[13px] font-semibold whitespace-nowrap transition-colors duration-zo-fast zo-focus-ring ${
                    isActive
                      ? 'bg-zo-selected text-zo-primary'
                      : 'text-zo-textMuted hover:text-zo-text hover:bg-zo-surfaceMuted'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right: Search + Wallet + Utilities + Account */}
        <div className="flex items-center gap-2 shrink-0">
          <form onSubmit={handleSearch} className="w-40 xl:w-56">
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
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-zo-std bg-zo-navy text-white text-[13px] font-bold zo-numeric hover:bg-zo-navySoft transition-colors duration-zo-fast zo-focus-ring shrink-0"
          >
            <Gem className="h-4 w-4 text-zo-gold shrink-0" aria-hidden="true" />
            <span>{Number(diamondBalance || 0).toLocaleString()}</span>
          </Link>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="h-[44px] w-[44px] flex items-center justify-center rounded-zo-std border border-zo-border bg-zo-surface text-zo-textMuted hover:text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring shrink-0"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-zo-primary" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
          </button>

          {user && (
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="h-[44px] w-[44px] flex items-center justify-center rounded-zo-std border border-zo-border bg-zo-surface text-zo-textMuted hover:text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring shrink-0"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open all navigation links"
            className="h-[44px] w-[44px] flex items-center justify-center rounded-zo-std border border-zo-border bg-zo-surface text-zo-textMuted hover:text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring shrink-0"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Account menu"
                aria-expanded={menuOpen}
                className="h-[44px] px-2.5 inline-flex items-center gap-2 rounded-zo-std border border-zo-border bg-zo-surface hover:bg-zo-surfaceMuted zo-focus-ring"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zo-primary text-white text-[12px] font-bold shrink-0">
                  {(user.displayName || user.username || 'P')[0].toUpperCase()}
                </span>
                <span className="hidden xl:inline text-[13px] font-semibold text-zo-text max-w-[96px] truncate">
                  {user.displayName || user.username}
                </span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-zo-lg bg-zo-surface border border-zo-border shadow-zo-elevated p-1.5 text-[13px] space-y-0.5 z-50">
                  <div className="px-3 py-2 border-b border-zo-border mb-1">
                    <div className="font-semibold text-zo-text truncate">{user.displayName || user.username}</div>
                    <div className="text-[11px] text-zo-textMuted zo-numeric">{user.playerId}</div>
                  </div>
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="min-h-[44px] px-3 rounded-zo-md flex items-center gap-2 text-zo-text hover:bg-zo-surfaceMuted">
                    <User className="h-4 w-4 text-zo-textMuted" aria-hidden="true" /> My Profile
                  </Link>
                  <Link to="/wallet" onClick={() => setMenuOpen(false)} className="min-h-[44px] px-3 rounded-zo-md flex items-center gap-2 text-zo-text hover:bg-zo-surfaceMuted">
                    <Gem className="h-4 w-4 text-zo-gold" aria-hidden="true" /> Virtual Wallet
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full min-h-[44px] px-3 rounded-zo-md flex items-center gap-2 text-zo-error hover:bg-zo-errorSoft text-left font-medium"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-zo-std bg-zo-primary text-white text-[13px] font-semibold hover:bg-zo-primaryHover zo-focus-ring whitespace-nowrap"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
