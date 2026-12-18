import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  Gamepad2,
  Gift,
  HelpCircle,
  Home,
  LogIn,
  LogOut,
  MessageSquare,
  Trophy,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { Badge } from '../ui';

const PRIMARY_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/games', label: 'All Games', icon: Gamepad2 },
  { to: '/tournaments', label: 'Tournaments', icon: Trophy },
  { to: '/wallet', label: 'Virtual Wallet', icon: Wallet, auth: true },
  { to: '/profile', label: 'Profile', icon: User, auth: true },
];

const SECONDARY_ITEMS = [
  { to: '/rewards', label: 'Rewards', icon: Gift, auth: true, note: 'Legacy' },
  { to: '/leaderboard', label: 'Leaderboards', icon: Trophy, note: 'Basic' },
  { to: '/friends', label: 'Friends', icon: Users, auth: true, note: 'Basic' },
  { to: '/chat', label: 'Chat', icon: MessageSquare, auth: true },
  { to: '/notifications', label: 'Notifications', icon: Bell, auth: true },
  { to: '/support', label: 'Help & Support', icon: HelpCircle, note: 'Static' },
];

export function NavigationDrawer({ open, onClose, user, onLogout, returnFocusRef }) {
  const closeBtnRef = useRef(null);
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);

  // Close drawer automatically on route navigation
  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      if (open) onClose();
    }
  }, [location.pathname, open, onClose]);

  // Escape key, focus management & scroll lock
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      returnFocusRef?.current?.focus?.();
    };
  }, [open, onClose, returnFocusRef]);

  if (!open) return null;

  const renderItem = (item) => {
    const Icon = item.icon;
    const active = location.pathname === item.to;
    return (
      <Link
        key={item.to}
        to={item.to}
        onClick={onClose}
        aria-current={active ? 'page' : undefined}
        className={`min-h-[44px] px-3 py-2 rounded-zo-std flex items-center justify-between gap-2 text-[14px] font-medium transition-colors duration-zo-fast zo-focus-ring ${
          active
            ? 'bg-zo-selected text-zo-primary font-semibold'
            : 'text-zo-text hover:bg-zo-surfaceMuted'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-zo-primary' : 'text-zo-textMuted'}`} aria-hidden="true" />
          <span className="truncate">{item.label}</span>
        </span>
        {item.note && <Badge variant="neutral">{item.note}</Badge>}
      </Link>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex bg-zo-overlay transition-opacity duration-zo-panel ease-zo-ease"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
      onClick={onClose}
    >
      <aside
        className="h-full w-[84%] max-w-[320px] bg-zo-surface text-zo-text border-r border-zo-border shadow-zo-modal flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="bg-zo-navy text-white px-4 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-zo-primary text-white text-[15px] font-bold shrink-0">
              {user ? (user.displayName || user.username || 'P')[0].toUpperCase() : 'G'}
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-bold truncate">
                {user ? user.displayName || user.username : 'Guest Player'}
              </div>
              <div className="text-[12px] text-white/70 truncate zo-numeric">
                {user ? `${user.playerId || 'Player'} • Level ${user.level || 1}` : 'Sign in to sync progress'}
              </div>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="h-[44px] w-[44px] -mr-1.5 flex items-center justify-center rounded-zo-std text-white/80 hover:text-white hover:bg-white/10 zo-focus-ring shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Navigation Links */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          <div className="space-y-1">
            <div className="px-3 py-1 zo-label text-zo-textMuted">Platform</div>
            {PRIMARY_ITEMS.map(renderItem)}
          </div>

          <div className="border-t border-zo-border pt-3 space-y-1">
            <div className="px-3 py-1 zo-label text-zo-textMuted">Community &amp; Info</div>
            {SECONDARY_ITEMS.map(renderItem)}
          </div>
        </div>

        {/* Sticky Footer Auth Action */}
        <div className="shrink-0 border-t border-zo-border p-3 zo-safe-bottom bg-zo-surface">
          {user ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="w-full min-h-[44px] px-3.5 rounded-zo-std flex items-center justify-center gap-2 bg-zo-errorSoft text-zo-error text-[14px] font-semibold hover:brightness-95 zo-focus-ring"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          ) : (
            <Link
              to="/login"
              onClick={onClose}
              className="w-full min-h-[44px] px-3.5 rounded-zo-std flex items-center justify-center gap-2 bg-zo-primary text-white text-[14px] font-semibold hover:bg-zo-primaryHover zo-focus-ring"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </aside>
    </div>
  );
}
