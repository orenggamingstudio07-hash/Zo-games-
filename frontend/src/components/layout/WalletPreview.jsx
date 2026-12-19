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
      <div className={`h-[46px] rounded-2xl bg-white/[0.04] px-4 flex items-center justify-between gap-3 ${className}`}>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className={`h-[46px] rounded-2xl bg-zo-errorSoft px-4 flex items-center justify-between gap-3 ${className}`}
      >
        <span className="zo-secondary text-zo-error truncate">{error}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] text-[12px] font-semibold text-white hover:bg-white/[0.14] zo-focus-ring shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        )}
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div
        className={`min-h-[46px] rounded-2xl px-4 py-2 flex items-center justify-between gap-3 ${className}`}
        style={{ background: 'linear-gradient(90deg, rgba(79,70,229,0.16) 0%, rgba(255,255,255,0.04) 100%)' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Gem className="h-[18px] w-[18px] text-sky-400 shrink-0" strokeWidth={1.85} aria-hidden="true" />
          <span className="text-[13px] font-semibold text-slate-200 truncate">Virtual Diamonds</span>
        </div>
        <Link
          to="/login"
          className="min-h-[36px] px-2 inline-flex items-center gap-1 text-zo-gold hover:text-white text-[13px] font-semibold zo-focus-ring shrink-0 whitespace-nowrap transition-colors"
        >
          <span>Sign In</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div
      className={`min-h-[46px] rounded-2xl px-4 py-2 flex items-center justify-between gap-3 ${className}`}
      style={{ background: 'linear-gradient(90deg, rgba(79,70,229,0.20) 0%, rgba(255,255,255,0.04) 100%)' }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <Gem className="h-[18px] w-[18px] text-sky-400 shrink-0" strokeWidth={1.85} aria-hidden="true" />
        <span className="text-[18px] font-bold leading-none zo-numeric text-white shrink-0">
          {Number(diamondBalance || 0).toLocaleString()}
        </span>
        <span className="hidden min-[360px]:inline text-[12px] text-slate-400 truncate">Diamonds</span>
      </div>

      <Link
        to="/wallet"
        className="min-h-[36px] px-2 inline-flex items-center gap-1 text-zo-gold hover:text-white text-[13px] font-semibold transition-colors duration-zo-fast zo-focus-ring shrink-0 whitespace-nowrap"
      >
        <span>Wallet</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
