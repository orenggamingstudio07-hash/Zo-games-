import { Link } from 'react-router-dom';
import { Award, Gamepad2, Gift, Trophy } from 'lucide-react';

const ACTIONS = [
  { to: '/games', label: 'All Games', Icon: Gamepad2, iconColor: 'text-sky-400' },
  { to: '/tournaments', label: 'Events', Icon: Trophy, iconColor: 'text-amber-400' },
  { to: '/rewards', label: 'Rewards', Icon: Gift, iconColor: 'text-rose-400' },
  { to: '/leaderboard', label: 'Ranks', Icon: Award, iconColor: 'text-emerald-400' },
];

export function QuickAccess() {
  return (
    <nav aria-label="Quick access" className="grid grid-cols-4 gap-1.5 sm:flex sm:items-center sm:gap-2.5">
      {ACTIONS.map(({ to, label, Icon, iconColor }) => (
        <Link
          key={to}
          to={to}
          className="min-h-[38px] px-1.5 sm:px-3.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] inline-flex items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-[12px] font-medium text-slate-200 hover:text-white active:scale-[0.97] transition-all duration-zo-fast zo-focus-ring whitespace-nowrap"
        >
          <Icon className={`h-3.5 w-3.5 shrink-0 ${iconColor}`} strokeWidth={2} aria-hidden="true" />
          <span className="truncate">{label}</span>
        </Link>
      ))}
    </nav>
  );
}
