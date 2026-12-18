import { Link } from 'react-router-dom';
import { Clock, Play } from 'lucide-react';
import { SectionHeading } from '../ui';
import { GameArtwork } from '../game/GameArtwork';
import { requestAppFullscreen } from '../unity/GameFullscreen';

export function ContinuePlaying({ sessions = [] }) {
  if (!sessions.length) return null;

  return (
    <section aria-label="Continue playing" className="zo-section">
      <SectionHeading title="Recently Played" viewAllTo="/games" />
      <div className="zo-scroll-row pb-1">
        {sessions.map((s) => (
          <Link
            key={s.sessionId}
            to={`/play/${s.gameCode}`}
            onClick={() => requestAppFullscreen()}
            className="shrink-0 w-[240px] sm:w-[270px] min-h-[72px] rounded-zo-std bg-zo-surface border border-zo-border p-2.5 flex items-center gap-3 hover:border-zo-primary/50 hover:shadow-zo-surface transition-all duration-zo-fast zo-focus-ring"
          >
            <div className="h-12 w-12 rounded-zo-md overflow-hidden shrink-0 border border-zo-border bg-zo-surfaceMuted">
              <GameArtwork gameCode={s.gameCode} name={s.gameCode} preset="thumb" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-zo-text truncate">
                {s.gameCode.replace(/_/g, ' ')}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-zo-textMuted mt-0.5 zo-numeric">
                <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {s.validatedScore > 0 ? `Score ${s.validatedScore}` : s.status}
                </span>
              </div>
            </div>
            <span className="h-9 w-9 rounded-zo-md bg-zo-selected text-zo-primary flex items-center justify-center shrink-0">
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
