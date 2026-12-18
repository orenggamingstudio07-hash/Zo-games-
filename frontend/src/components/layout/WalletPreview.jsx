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
      <div className={`rounded-zo-lg bg-zo-navy p-4 flex items-center justify-between gap-3 ${className}`}>
        <div className="space-y-2 flex-1">
          <Skeleton className="h-3 w-28 bg-white/15" />
          <Skeleton className="h-6 w-24 bg-white/20" />
        </div>
        <Skeleton className="h-[44px] w-28 rounded-zo-std bg-white/15" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className={`rounded-zo-lg bg-zo-surface border border-zo-error/30 px-4 py-3 flex items-center justify-between gap-3 ${className}`}
      >
        <span className="zo-secondary text-zo-error truncate">{error}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-zo-std border border-zo-border text-[13px] font-semibold text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring shrink-0"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        )}
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div
        className={`rounded-zo-lg bg-zo-navy text-white px-4 py-3.5 flex items-center justify-between gap-3 shadow-zo-surface ${className}`}
      >
        <div className="min-w-0">
          <div className="text-[12px] font-semibold uppercase tracking-wide text-white/70">
            Virtual Diamond Wallet
          </div>
          <div className="text-[13px] min-[360px]:text-[14px] font-medium text-white/90 truncate mt-0.5">
            Sign in for virtual diamonds
          </div>
        </div>
        <Link
          to="/login"
          className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-zo-std bg-zo-primary text-white text-[13px] font-semibold hover:bg-zo-primaryHover zo-focus-ring shrink-0 whitespace-nowrap"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div
      className={`rounded-zo-lg bg-zo-navy text-white px-4 py-3.5 flex items-center justify-between gap-3 shadow-zo-surface ${className}`}
    >
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
          Virtual Diamond Balance
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <Gem className="h-4 w-4 text-zo-gold shrink-0" aria-hidden="true" />
          <span className="text-[22px] font-extrabold leading-tight zo-numeric text-white truncate">
            {Number(diamondBalance || 0).toLocaleString()}
          </span>
        </div>
      </div>

      <Link
        to="/wallet"
        className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 rounded-zo-std bg-white/10 hover:bg-white/15 text-white text-[13px] font-semibold transition-colors duration-zo-fast zo-focus-ring shrink-0 whitespace-nowrap"
      >
        <span>View Wallet</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
