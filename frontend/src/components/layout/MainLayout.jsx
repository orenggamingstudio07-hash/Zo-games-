import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, setDiamondBalance, toggleSound } from '../../redux/store';
import { api } from '../../services/api';
import { MobileHeader } from './MobileHeader';
import { DesktopHeader } from './DesktopHeader';
import { BottomNavigation } from './BottomNavigation';
import { NavigationDrawer } from './NavigationDrawer';

export function MainLayout({ children }) {
  const { token, user, diamondBalance, soundEnabled } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const menuBtnRef = useRef(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    if (!token) return;
    let active = true;
    api.get('/wallet')
      .then((res) => {
        if (active && res.data?.data?.diamondBalance != null) {
          dispatch(setDiamondBalance(res.data.data.diamondBalance));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token, dispatch]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = Math.max(0, window.scrollY || 0);
        const delta = y - lastScrollY.current;
        if (y <= 48) {
          setHeaderHidden(false);
        } else if (delta > 6 && y > 72) {
          setHeaderHidden(true);
        } else if (delta < -6) {
          setHeaderHidden(false);
        }
        lastScrollY.current = y;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="min-h-screen w-full min-w-0 bg-zo-bg text-zo-text flex flex-col">
      <MobileHeader
        user={user}
        onOpenMenu={() => setDrawerOpen(true)}
        menuButtonRef={menuBtnRef}
        hidden={headerHidden && !drawerOpen}
      />

      <DesktopHeader
        user={user}
        diamondBalance={diamondBalance}
        soundEnabled={soundEnabled}
        onToggleSound={() => dispatch(toggleSound())}
        onLogout={handleLogout}
        onOpenMenu={() => setDrawerOpen(true)}
        hidden={headerHidden && !drawerOpen}
      />

      <NavigationDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        user={user}
        onLogout={handleLogout}
        returnFocusRef={menuBtnRef}
      />

      <main className="mx-auto w-full min-w-0 max-w-[1280px] flex-1 px-3 min-[360px]:px-4 lg:px-6 py-4 lg:py-6 pb-24 lg:pb-10">
        {children}
      </main>

      <footer className="border-t border-zo-border bg-[#0F131D] pt-8 pb-24 lg:pb-8 text-[13px] text-zo-textMuted">
        <div className="mx-auto w-full max-w-[1280px] px-4 lg:px-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-amber-400 text-xs font-black text-slate-950">
                  PV
                </span>
                <span className="font-display text-[16px] font-extrabold tracking-tight text-white">
                  PlayVerse
                </span>
              </div>
              <p className="text-[12px] leading-relaxed text-zo-textMuted max-w-xs">
                Instant arcade, puzzle, and 3D browser games. Play anytime, unlock levels, and earn virtual Diamonds.
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">Explore</div>
              <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 text-[12px]">
                <Link to="/" className="hover:text-white transition">Home</Link>
                <Link to="/games" className="hover:text-white transition">All Games</Link>
                <Link to="/leaderboard" className="hover:text-white transition">Leaderboards</Link>
                <Link to="/wallet" className="hover:text-white transition">Diamonds</Link>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">Support &amp; Legal</div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[12px]">
                <Link to="/support" className="hover:text-white transition">About Us</Link>
                <Link to="/support" className="hover:text-white transition">Help Center</Link>
                <Link to="/support" className="hover:text-white transition">Community Guidelines</Link>
                <Link to="/support" className="hover:text-white transition">Privacy Policy</Link>
                <Link to="/support" className="hover:text-white transition">Terms &amp; Conditions</Link>
              </div>
            </div>
          </div>

          <div className="border-t border-white/[0.06] pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>© {new Date().getFullYear()} PlayVerse • ZO Games. All rights reserved.</span>
            <span>Virtual diamonds have no cash value.</span>
          </div>
        </div>
      </footer>

      <BottomNavigation />
    </div>
  );
}
