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
    <section aria-label="Quick access" className="grid grid-cols-4 gap-2 sm:gap-3">
      {ACTIONS.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            className="min-h-[68px] rounded-zo-std bg-zo-surface border border-zo-border px-1 min-[360px]:px-2 py-2.5 flex flex-col items-center justify-center gap-1.5 text-center hover:border-zo-primary/40 hover:bg-zo-selected transition-colors duration-zo-fast zo-focus-ring"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-zo-md bg-zo-selected text-zo-primary shrink-0">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[10.5px] min-[360px]:text-[12px] font-semibold text-zo-text leading-tight whitespace-nowrap">
              {item.label}
            </span>
          </Link>
        );
      })}
    </section>
  );
}
