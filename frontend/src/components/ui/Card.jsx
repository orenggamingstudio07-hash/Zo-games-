import { Link } from 'react-router-dom';
import { ChevronRight, Gem, Trophy } from 'lucide-react';

/**
 * Base surface card for ZO Fusion.
 */
export function Card({
  elevated = false,
  padding = 'p-4',
  className = '',
  children,
  ...props
}) {
  return (
    <div
      className={`rounded-zo-lg bg-zo-surface border border-zo-border text-zo-text ${
        elevated ? 'shadow-zo-elevated' : 'shadow-zo-surface'
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Game card foundation reserving artwork space and displaying restrained metadata.
 */
export function GameCardFoundation({
  title,
  titleLinkTo,
  category,
  badge,
  artwork,
  action,
  onClick,
  className = '',
}) {
  return (
    <Card
      padding="p-0"
      className={`h-full flex flex-col overflow-hidden transition-shadow duration-zo-std ease-zo-ease hover:shadow-zo-elevated ${className}`}
    >
      <div className="relative w-full aspect-[4/3] bg-zo-surfaceMuted overflow-hidden shrink-0">
        {artwork}
        {badge && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-zo-navy px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow-sm">
            {badge}
          </span>
        )}
      </div>
      <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
        <div className="min-w-0">
          {titleLinkTo ? (
            <Link to={titleLinkTo} className="block zo-card-title text-zo-text hover:text-zo-primary truncate transition-colors duration-zo-fast">
              {title}
            </Link>
          ) : (
            <h3 className="zo-card-title text-zo-text truncate">{title}</h3>
          )}
          {category && <p className="zo-caption text-zo-textMuted truncate mt-0.5">{category}</p>}
        </div>
        {action && <div className="mt-auto">{action}</div>}
        {!action && onClick && (
          <button
            type="button"
            onClick={onClick}
            className="mt-auto w-full min-h-[44px] rounded-zo-md bg-zo-primary text-white text-[13px] font-semibold hover:bg-zo-primaryHover transition-colors duration-zo-fast zo-focus-ring"
          >
            Play
          </button>
        )}
      </div>
    </Card>
  );
}

/**
 * Virtual diamond wallet summary card foundation (no INR or real-money claims).
 */
export function WalletSummaryCard({
  diamondBalance = 0,
  label = 'Virtual Diamond Balance',
  sublabel = 'Virtual diamonds have no cash value',
  action,
  className = '',
}) {
  return (
    <div
      className={`min-w-0 rounded-zo-lg bg-zo-navy text-white p-4 sm:p-5 shadow-zo-elevated flex items-center justify-between gap-4 ${className}`}
    >
      <div className="min-w-0 space-y-1">
        <div className="zo-label text-white/70">{label}</div>
        <div className="flex items-center gap-2">
          <Gem className="h-5 w-5 text-zo-gold shrink-0" aria-hidden="true" />
          <span className="zo-display zo-numeric text-white truncate">
            {Number(diamondBalance || 0).toLocaleString()}
          </span>
        </div>
        <p className="zo-caption text-white/65 truncate">{sublabel}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/**
 * Tournament information card foundation.
 */
export function TournamentInfoCard({
  title,
  gameCode,
  status,
  rewardPoolDiamonds,
  registeredPlayers,
  maxPlayers,
  action,
  className = '',
}) {
  return (
    <Card className={`space-y-3 ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="zo-caption text-zo-primary font-semibold truncate">{gameCode}</div>
          <h3 className="zo-card-title text-zo-text line-clamp-2 mt-0.5">{title}</h3>
        </div>
        {status && (
          <span className="shrink-0 rounded-full bg-zo-emeraldSoft text-zo-emerald px-2.5 py-1 text-[11px] font-semibold">
            {status}
          </span>
        )}
      </div>
      <div className="flex items-center justify-between text-[13px] text-zo-textMuted border-t border-zo-border pt-2.5">
        <span className="inline-flex items-center gap-1.5 font-medium text-zo-text zo-numeric">
          <Trophy className="h-4 w-4 text-zo-gold shrink-0" aria-hidden="true" />
          {Number(rewardPoolDiamonds || 0).toLocaleString()} Diamonds
        </span>
        {typeof registeredPlayers === 'number' && typeof maxPlayers === 'number' && (
          <span className="zo-caption zo-numeric">
            {registeredPlayers}/{maxPlayers} Players
          </span>
        )}
      </div>
      {action && <div>{action}</div>}
    </Card>
  );
}

/**
 * Standardized list row with 44px minimum height.
 */
export function ListItem({ title, subtitle, leading, trailing, onClick, className = '' }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full min-h-[44px] flex items-center justify-between gap-3 rounded-zo-std bg-zo-surface border border-zo-border px-3.5 py-2.5 text-left transition-colors duration-zo-fast ${
        onClick ? 'hover:bg-zo-surfaceMuted zo-focus-ring' : ''
      } ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {leading && <div className="shrink-0">{leading}</div>}
        <div className="min-w-0">
          <div className="zo-body font-semibold text-zo-text truncate">{title}</div>
          {subtitle && <div className="zo-caption text-zo-textMuted truncate">{subtitle}</div>}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {trailing}
        {onClick && <ChevronRight className="h-4 w-4 text-zo-textMuted" aria-hidden="true" />}
      </div>
    </Tag>
  );
}

/**
 * Compact numeric statistics card.
 */
export function StatCard({ label, value, tone = 'default', className = '' }) {
  const toneCls =
    tone === 'emerald'
      ? 'text-zo-emerald'
      : tone === 'gold'
        ? 'text-zo-gold'
        : tone === 'primary'
          ? 'text-zo-primary'
          : 'text-zo-text';

  return (
    <Card padding="p-3.5" className={`space-y-1 ${className}`}>
      <div className="zo-caption text-zo-textMuted truncate">{label}</div>
      <div className={`zo-section-title zo-numeric truncate ${toneCls}`}>{value}</div>
    </Card>
  );
}
