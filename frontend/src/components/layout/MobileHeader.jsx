import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Menu, Search, X } from 'lucide-react';
import { SearchInput } from '../ui';

export function MobileHeader({ user, onOpenMenu, menuButtonRef }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQ.trim();
    if (q) {
      setSearchOpen(false);
      navigate(`/games?q=${encodeURIComponent(q)}`);
    }
  };

  return (
    <header className="lg:hidden sticky top-0 z-40 bg-zo-surface border-b border-zo-border">
      <div className="h-14 px-3 min-[360px]:px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="h-[44px] w-[44px] -ml-1.5 flex items-center justify-center rounded-zo-std text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring shrink-0"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link
            to="/"
            className="flex items-center gap-2 min-h-[44px] min-w-0 zo-focus-ring rounded-zo-md px-1"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-zo-md bg-zo-navy text-white font-sans text-[12px] font-extrabold tracking-tight ring-1 ring-zo-primary/40 shrink-0">
              <span className="text-white">Z</span>
              <span className="text-zo-gold">O</span>
            </span>
            <span className="font-sans text-[16px] font-extrabold tracking-tight text-zo-navy truncate">
              ZO <span className="text-zo-primary">Games</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label={searchOpen ? 'Close search' : 'Search games'}
            aria-expanded={searchOpen}
            className="h-[44px] w-[44px] flex items-center justify-center rounded-zo-std text-zo-textMuted hover:text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring"
          >
            {searchOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Search className="h-5 w-5" aria-hidden="true" />}
          </button>

          {user && (
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="h-[44px] w-[44px] flex items-center justify-center rounded-zo-std text-zo-textMuted hover:text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
            </Link>
          )}

          {user ? (
            <Link
              to="/profile"
              aria-label="My Profile"
              className="h-[44px] w-[44px] flex items-center justify-center rounded-zo-std zo-focus-ring"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zo-primary text-white text-[13px] font-bold">
                {(user.displayName || user.username || 'P')[0].toUpperCase()}
              </span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="min-h-[44px] px-3.5 inline-flex items-center justify-center rounded-zo-std bg-zo-primary text-white text-[13px] font-semibold hover:bg-zo-primaryHover zo-focus-ring whitespace-nowrap"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={handleSearch} className="px-3 min-[360px]:px-4 pb-3 pt-1 border-t border-zo-border bg-zo-surface">
          <SearchInput
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            onClear={() => setSearchQ('')}
            placeholder="Search games..."
            autoFocus
          />
        </form>
      )}
    </header>
  );
}
