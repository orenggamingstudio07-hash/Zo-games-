import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Menu, Search, X } from 'lucide-react';
import { SearchInput } from '../ui';

export function ZoBrandMark({ compact = false }) {
  return (
    <img
      src="/assets/zo-games/brand/zo-games-logo.png"
      alt="ZO Games"
      className={`w-auto object-contain select-none shrink-0 ${
        compact ? 'h-8 sm:h-9' : 'h-10'
      }`}
    />
  );
}

export function MobileHeader({ user, onOpenMenu, menuButtonRef, hidden = false }) {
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
    <header
      className={`lg:hidden sticky top-0 z-40 bg-[#0B0E14]/82 backdrop-blur-xl border-b border-white/[0.06] transition-transform duration-300 ease-out will-change-transform ${
        hidden && !searchOpen ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      <div className="h-[60px] px-3 min-[360px]:px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="h-9 w-9 flex items-center justify-center rounded-full bg-white/[0.06] text-slate-200 hover:bg-white/[0.12] hover:text-white transition-colors zo-focus-ring shrink-0"
          >
            <Menu className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          </button>

          <Link
            to="/"
            className="flex items-center min-h-[44px] min-w-0 zo-focus-ring rounded-xl pr-1"
          >
            <ZoBrandMark compact />
          </Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label={searchOpen ? 'Close search' : 'Search games'}
            aria-expanded={searchOpen}
            className="h-9 w-9 flex items-center justify-center rounded-full bg-white/[0.06] text-slate-200 hover:bg-white/[0.12] hover:text-white transition-colors zo-focus-ring"
          >
            {searchOpen ? (
              <X className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Search className="h-[17px] w-[17px]" strokeWidth={2} aria-hidden="true" />
            )}
          </button>

          {user && (
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="h-9 w-9 flex items-center justify-center rounded-full bg-white/[0.06] text-slate-200 hover:bg-white/[0.12] hover:text-white transition-colors zo-focus-ring"
            >
              <Bell className="h-[17px] w-[17px]" strokeWidth={2} aria-hidden="true" />
            </Link>
          )}

          {user ? (
            <Link
              to="/profile"
              aria-label="My Profile"
              className="h-9 w-9 flex items-center justify-center rounded-full bg-[#1C2333] text-white text-[13px] font-bold ring-2 ring-zo-gold/55 hover:ring-zo-gold transition-all zo-focus-ring"
            >
              {(user.displayName || user.username || 'P')[0].toUpperCase()}
            </Link>
          ) : (
            <Link
              to="/login"
              className="h-9 px-4 inline-flex items-center justify-center rounded-full bg-white text-[#0B0E14] text-[12.5px] font-bold hover:bg-slate-200 transition-colors zo-focus-ring whitespace-nowrap"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      {searchOpen && (
        <form
          onSubmit={handleSearch}
          className="px-3 min-[360px]:px-4 pb-3 pt-1.5 border-t border-white/[0.06] bg-[#0B0E14]/95"
        >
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
