import { Link } from 'react-router-dom';
import { ChevronRight, Gem, Trophy } from 'lucide-react';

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
    <div
      className={`group h-full flex flex-col rounded-2xl bg-zo-surface border border-white/[0.08] overflow-hidden hover:border-white/[0.18] transition-all duration-zo-std ease-zo-ease ${className}`}
    >
      <div className="relative w-full aspect-[4/3] bg-zo-surfaceMuted overflow-hidden shrink-0">
        {artwork}
        {badge && (
          <span className="absolute top-2 left-2 rounded-md bg-[#101426]/80 backdrop-blur-sm px-2 py-0.5 text-[10px] font-medium text-zo-textMuted">
            {badge}
          </span>
        )}
      </div>

      <div className="px-3 py-2.5 flex items-center justify-between gap-2 flex-1">
        <div className="min-w-0 flex-1">
          {titleLinkTo ? (
            <Link to={titleLinkTo} className="block zo-card-title text-zo-text hover:text-zo-gold truncate transition-colors duration-zo-fast">
              {title}
            </Link>
          ) : (
            <h3 className="zo-card-title text-zo-text truncate">{title}</h3>
          )}
          {category && <p className="text-[11px] font-medium text-zo-textMuted truncate mt-0.5">{category}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
        {!action && onClick && (
          <button
            type="button"
            onClick={onClick}
            className="shrink-0 min-h-[44px] px-3 rounded-zo-md bg-zo-gold text-[#101426] text-[12px] font-bold hover:brightness-105 active:scale-95 transition-all duration-zo-fast zo-focus-ring"
          >
            Play
          </button>
        )}
      </div>
    </div>
  );
}

export function WalletSummaryCard({
  diamondBalance = 0,
  label = 'Virtual Diamond Balance',
  sublabel = 'Virtual diamonds have no cash value',
  action,
  className = '',
}) {
  return (
    <div
      className={`min-w-0 rounded-zo-lg text-white p-4 sm:p-5 border border-zo-primary/30 shadow-zo-surface flex items-center justify-between gap-4 ${className}`}
      style={{ background: 'linear-gradient(135deg, #1E1B52 0%, #30216B 65%, #412C8E 100%)' }}
    >
      <div className="min-w-0 space-y-1">
        <div className="zo-label text-white/70">{label}</div>
        <div className="flex items-center gap-2">
          <Gem className="h-5 w-5 text-zo-gold shrink-0" aria-hidden="true" />
          <span className="zo-display zo-numeric text-white truncate">
            {Number(diamondBalance || 0).toLocaleString()}
          </span>
        </div>
        <p className="zo-caption text-white/70 truncate">{sublabel}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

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
        <div className="min-w-0 flex items-start gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-zo-md bg-zo-goldSoft border border-zo-gold/25 shrink-0 mt-0.5">
            <Trophy className="h-4 w-4 text-zo-gold" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="zo-caption text-zo-primary font-semibold truncate">{gameCode}</div>
            <h3 className="zo-card-title text-zo-text line-clamp-2 mt-0.5">{title}</h3>
          </div>
        </div>
        {status && (
          <span className="shrink-0 rounded-full bg-zo-emeraldSoft text-zo-emerald px-2.5 py-1 text-[11px] font-semibold">
            {status}
          </span>
        )}
      </div>
      <div className="flex items-center justify-between text-[13px] text-zo-textMuted border-t border-zo-border pt-2.5">
        <span className="inline-flex items-center gap-1.5 font-semibold text-zo-gold zo-numeric">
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
