import { Link } from 'react-router-dom';
import { Calendar, Trophy } from 'lucide-react';
import { EmptyState, SectionHeading, TournamentInfoCard } from '../ui';

function formatEventDate(iso) {
  if (!iso) return 'Schedule TBA';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return 'Upcoming';
  }
}

export function TournamentSection({ tournaments = [] }) {
  return (
    <section aria-label="Available tournaments" className="zo-section">
      <SectionHeading
        title="Competitive Events"
        subtitle="Open virtual-diamond tournaments"
        viewAllTo="/tournaments"
      />

      {!tournaments.length ? (
        <EmptyState
          icon={<Trophy className="h-6 w-6" />}
          title="No Active Tournaments"
          description="Check back soon for upcoming community events."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {tournaments.slice(0, 3).map((t) => (
            <TournamentInfoCard
              key={t.id}
              title={t.name}
              gameCode={t.gameCode}
              status={t.status ? t.status.replace(/_/g, ' ') : 'OPEN'}
              rewardPoolDiamonds={t.rewardPoolDiamonds}
              registeredPlayers={t.registeredPlayers}
              maxPlayers={t.maxPlayers}
              action={
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[12px] text-zo-textMuted truncate">
                    <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{formatEventDate(t.startDate)}</span>
                  </span>
                  <Link
                    to="/tournaments"
                    className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-zo-md bg-zo-navy text-white text-[13px] font-semibold hover:bg-zo-navySoft transition-colors duration-zo-fast zo-focus-ring shrink-0"
                  >
                    View
                  </Link>
                </div>
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
