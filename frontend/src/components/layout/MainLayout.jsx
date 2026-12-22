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

      <footer className="hidden lg:block border-t border-zo-border bg-zo-surface py-6 text-[12px] text-zo-textMuted">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-2">
            <span className="font-sans text-[15px] font-extrabold text-zo-navy">ZO Games</span>
            <span className="text-zo-border">•</span>
            <span>PLAYVERSE</span>
          </div>
          <div className="flex flex-wrap gap-5">
            <Link to="/support" className="hover:text-zo-text">About Us</Link>
            <Link to="/support" className="hover:text-zo-text">Help Center</Link>
            <Link to="/support" className="hover:text-zo-text">Community Guidelines</Link>
            <Link to="/support" className="hover:text-zo-text">Privacy Policy</Link>
            <Link to="/support" className="hover:text-zo-text">Terms &amp; Conditions</Link>
          </div>
          <div>© {new Date().getFullYear()} ZO Games. Virtual diamonds have no cash value.</div>
        </div>
      </footer>

      <BottomNavigation />
    </div>
  );
}
