import { NavLink } from 'react-router-dom';
import { Gamepad2, Home, Trophy, User, Wallet } from 'lucide-react';

const TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/games', label: 'Games', icon: Gamepad2 },
  { to: '/tournaments', label: 'Events', icon: Trophy },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/profile', label: 'Profile', icon: User },
];

export function BottomNavigation() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-[#0B0E14]/[0.96] backdrop-blur-xl border-t border-white/[0.08] zo-safe-bottom"
    >
      <div className="grid grid-cols-5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `relative min-h-[56px] flex flex-col items-center justify-center gap-1 px-1 pt-2 pb-1.5 text-[10.5px] font-medium transition-colors duration-zo-fast zo-focus-ring ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-7 rounded-full bg-zo-gold"
                    />
                  )}
                  <Icon
                    className={`h-[19px] w-[19px] shrink-0 ${isActive ? 'text-zo-gold' : ''}`}
                    strokeWidth={isActive ? 2.1 : 1.65}
                    aria-hidden="true"
                  />
                  <span className="truncate max-w-full">{tab.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
