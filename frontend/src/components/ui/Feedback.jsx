import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, X } from 'lucide-react';
import { Button } from './Button';

const BADGE_VARIANTS = {
  neutral: 'bg-zo-surfaceMuted text-zo-textMuted border-zo-border',
  primary: 'bg-zo-selected text-zo-primary border-zo-primary/20',
  emerald: 'bg-zo-emeraldSoft text-zo-emerald border-zo-emerald/20',
  gold: 'bg-zo-goldSoft text-[#8A6518] border-zo-gold/30',
  error: 'bg-zo-errorSoft text-zo-error border-zo-error/20',
  navy: 'bg-zo-navy text-white border-zo-navy',
};

export function Badge({ variant = 'neutral', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-4 ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function Spinner({ size = 'md', label = 'Loading...', className = '' }) {
  const sz = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';
  return (
    <span role="status" aria-live="polite" className={`inline-flex items-center gap-2 text-zo-textMuted ${className}`}>
      <Loader2 className={`${sz} animate-spin text-zo-primary`} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function Skeleton({ className = 'h-4 w-full rounded-zo-md' }) {
  return <div aria-hidden="true" className={`animate-pulse bg-zo-skeleton ${className}`} />;
}

export function EmptyState({ icon, title, description, action, className = '' }) {
  return (
    <div
      className={`rounded-zo-lg bg-zo-surface border border-zo-border p-6 text-center flex flex-col items-center justify-center gap-3 ${className}`}
    >
      {icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zo-surfaceMuted text-zo-textMuted">
          {icon}
        </div>
      )}
      <div className="space-y-1 max-w-sm">
        <h3 className="zo-card-title text-zo-text">{title}</h3>
        {description && <p className="zo-secondary text-zo-textMuted">{description}</p>}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = 'Unable to load content', message, onRetry, className = '' }) {
  return (
    <div
      role="alert"
      className={`rounded-zo-lg bg-zo-surface border border-zo-error/30 p-6 text-center flex flex-col items-center justify-center gap-3 ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zo-errorSoft text-zo-error">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <div className="space-y-1 max-w-sm">
        <h3 className="zo-card-title text-zo-text">{title}</h3>
        {message && <p className="zo-secondary text-zo-textMuted">{message}</p>}
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}

export function StatusBanner({ tone = 'info', title, message, className = '' }) {
  const styles = {
    success: 'bg-zo-emeraldSoft border-zo-emerald/30 text-zo-emerald',
    error: 'bg-zo-errorSoft border-zo-error/30 text-zo-error',
    warning: 'bg-zo-warningSoft border-zo-warning/30 text-zo-warning',
    info: 'bg-zo-infoSoft border-zo-primary/25 text-zo-primary',
  };
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'error' ? AlertCircle : Info;

  return (
    <div role="status" className={`flex items-start gap-3 rounded-zo-std border p-3.5 ${styles[tone] || styles.info} ${className}`}>
      <Icon className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="min-w-0 text-left">
        {title && <div className="text-[13px] font-semibold">{title}</div>}
        {message && <div className="text-[13px] opacity-90">{message}</div>}
      </div>
    </div>
  );
}

export function Dialog({ open, onClose, title, description, children, footer }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zo-overlay p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="zo-dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-zo-lg bg-zo-surface border border-zo-border shadow-zo-modal p-5 space-y-4 text-zo-text"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="zo-dialog-title" className="zo-section-title text-zo-text">
              {title}
            </h2>
            {description && <p className="zo-secondary text-zo-textMuted mt-1">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="h-[44px] w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-zo-std text-zo-textMuted hover:text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children && <div className="zo-body text-zo-text">{children}</div>}
        {footer && <div className="flex items-center justify-end gap-2.5 pt-2">{footer}</div>}
      </div>
    </div>
  );
}
