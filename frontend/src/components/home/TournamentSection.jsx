import { Link } from 'react-router-dom';
import { ChevronRight, Trophy } from 'lucide-react';
import { EmptyState, SectionHeading } from '../ui';

const GAME_LABELS = {
  LUDO: 'Ludo',
  SNAKES_AND_LADDERS: 'Snakes & Ladders',
  BUBBLE_SHOOTER: 'Bubble Shooter',
  TIC_TAC_TOE: 'Tic Tac Toe',
  MEMORY_MATCH: 'Memory Match',
};

export function TournamentSection({ tournaments = [] }) {
  return (
    <section aria-label="Available tournaments" className="zo-section">
      <SectionHeading title="Events" viewAllTo="/tournaments" />

      {!tournaments.length ? (
        <EmptyState icon={<Trophy className="h-6 w-6" />} title="No Active Events" />
      ) : (
        <div className="divide-y divide-white/[0.06]">
          {tournaments.slice(0, 3).map((t) => (
            <Link
              key={t.id}
              to="/tournaments"
              className="min-h-[60px] px-1 py-3 flex items-center justify-between gap-3 hover:opacity-85 transition-opacity duration-zo-fast zo-focus-ring"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05] shrink-0">
                  <Trophy className="h-4 w-4 text-zo-gold" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-zo-text truncate">
                    {(t.name || '').replace(/^PlayVerse\s+/i, 'ZO ')}
                  </div>
                  <div className="text-[12px] text-zo-textMuted truncate">
                    {GAME_LABELS[t.gameCode] || t.gameCode} ·{' '}
                    <span className="text-zo-gold font-medium zo-numeric">
                      {Number(t.rewardPoolDiamonds || 0).toLocaleString()} Diamonds
                    </span>
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-zo-textMuted shrink-0" aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
