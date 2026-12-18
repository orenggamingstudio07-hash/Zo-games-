import { Link } from 'react-router-dom';
import { ArrowRight, Gem, RefreshCw } from 'lucide-react';
import { Skeleton } from '../ui';

export function WalletPreview({
  authenticated,
  diamondBalance = 0,
  loading = false,
  error = '',
  onRetry,
  className = '',
}) {
  if (loading) {
    return (
      <div className={`h-[64px] rounded-zo-std bg-zo-surface border border-zo-border px-4 flex items-center justify-between gap-3 ${className}`}>
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-9 w-24 rounded-zo-md" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className={`rounded-zo-std bg-zo-surface border border-zo-error/30 px-3.5 py-2.5 flex items-center justify-between gap-3 ${className}`}
      >
        <span className="zo-secondary text-zo-error truncate">{error}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-zo-md border border-zo-border text-[13px] font-semibold text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring shrink-0"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        )}
      </div>
    );
  }

  // Guest: subtle compact surface bar without duplicating a primary Sign In button
  if (!authenticated) {
    return (
      <div
        className={`rounded-zo-std bg-zo-surface border border-zo-border px-3.5 py-2 flex items-center justify-between gap-3 ${className}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-zo-md bg-zo-goldSoft shrink-0">
            <Gem className="h-4 w-4 text-zo-gold" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="text-[12px] font-semibold text-zo-text truncate">
              Virtual Diamond Wallet
            </div>
            <div className="text-[11px] text-zo-textMuted truncate">
              Track rewards &amp; match history
            </div>
          </div>
        </div>
        <Link
          to="/login"
          className="min-h-[44px] px-2.5 inline-flex items-center gap-1 text-[12px] font-semibold text-zo-primary hover:text-zo-primaryHover zo-focus-ring rounded-zo-md shrink-0 whitespace-nowrap"
        >
          <span>Account</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div
      className={`rounded-zo-std bg-zo-navy text-white px-4 py-2.5 flex items-center justify-between gap-3 shadow-zo-surface ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="flex h-9 w-9 items-center justify-center rounded-zo-md bg-white/10 shrink-0">
          <Gem className="h-4 w-4 text-zo-gold" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-white/65">
            Virtual Diamonds
          </div>
          <div className="text-[20px] font-extrabold leading-tight zo-numeric text-white truncate">
            {Number(diamondBalance || 0).toLocaleString()}
          </div>
        </div>
      </div>

      <Link
        to="/wallet"
        className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 rounded-zo-md bg-white/10 hover:bg-white/15 text-white text-[12px] font-semibold transition-colors duration-zo-fast zo-focus-ring shrink-0 whitespace-nowrap"
      >
        <span>View Wallet</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
