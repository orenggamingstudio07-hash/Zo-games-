import { Link } from 'react-router-dom';
import { Award, Gamepad2, Gift, Trophy } from 'lucide-react';

const ACTIONS = [
  { to: '/games', label: 'All Games', icon: Gamepad2 },
  { to: '/tournaments', label: 'Events', icon: Trophy },
  { to: '/rewards', label: 'Rewards', icon: Gift },
  { to: '/leaderboard', label: 'Ranks', icon: Award },
];

export function QuickAccess() {
  return (
    <nav
      aria-label="Quick access"
      className="rounded-zo-std bg-zo-surface border border-zo-border p-1 grid grid-cols-4 gap-1"
    >
      {ACTIONS.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            className="min-h-[56px] rounded-zo-md px-1 py-2 flex flex-col items-center justify-center gap-1 text-center hover:bg-zo-surfaceMuted transition-colors duration-zo-fast zo-focus-ring"
          >
            <Icon className="h-4 w-4 text-zo-primary shrink-0" aria-hidden="true" />
            <span className="text-[11px] sm:text-[12px] font-semibold text-zo-text leading-tight whitespace-nowrap">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
