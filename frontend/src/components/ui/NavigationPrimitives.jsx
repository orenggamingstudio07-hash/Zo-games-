import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function IconContainer({ active = false, children, className = '' }) {
  return (
    <span
      className={`inline-flex h-9 w-9 items-center justify-center rounded-zo-md transition-colors duration-zo-fast ${
        active ? 'bg-zo-selected text-zo-primary' : 'bg-zo-surfaceMuted text-zo-textMuted'
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function NavItem({ icon, label, active = false, onClick, to, className = '' }) {
  const cls = `inline-flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 rounded-zo-std text-[14px] font-semibold transition-colors duration-zo-fast zo-focus-ring ${
    active
      ? 'bg-zo-selected text-zo-primary'
      : 'text-zo-textMuted hover:text-zo-text hover:bg-zo-surfaceMuted'
  } ${className}`;

  if (to) {
    return (
      <Link to={to} className={cls} aria-current={active ? 'page' : undefined}>
        {icon}
        <span>{label}</span>
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls} aria-current={active ? 'page' : undefined}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

export function CategoryChip({ label, active = false, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 min-h-[38px] px-4 py-1.5 rounded-full text-[13px] font-medium transition-all duration-zo-fast active:scale-95 zo-focus-ring ${
        active
          ? 'bg-white text-[#0B0E14] font-semibold'
          : 'bg-white/[0.06] text-slate-300 hover:text-white hover:bg-white/[0.11]'
      } ${className}`}
    >
      {label}
    </button>
  );
}

export function TabItem({ label, active = false, onClick, className = '' }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`relative min-h-[44px] px-4 py-2 text-[14px] font-semibold transition-colors duration-zo-fast zo-focus-ring ${
        active ? 'text-zo-primary' : 'text-zo-textMuted hover:text-zo-text'
      } ${className}`}
    >
      <span>{label}</span>
      {active && <span className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-full bg-zo-primary" aria-hidden="true" />}
    </button>
  );
}

export function SectionHeading({ title, icon, subtitle, viewAllTo, viewAllLabel = 'View All', onViewAll, className = '' }) {
  return (
    <div className={`flex items-center justify-between gap-3 ${className}`}>
      <div className="min-w-0 flex items-center gap-1.5">
        {icon && <span className="shrink-0">{icon}</span>}
        <div className="min-w-0">
          <h2 className="zo-section-title text-zo-text truncate">{title}</h2>
          {subtitle && <p className="zo-secondary text-zo-textMuted truncate mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {viewAllTo && (
        <Link
          to={viewAllTo}
          className="shrink-0 min-h-[38px] inline-flex items-center gap-1 text-[12.5px] font-medium text-slate-400 hover:text-white transition-colors zo-focus-ring rounded-lg px-1"
        >
          <span>{viewAllLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
      {!viewAllTo && onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className="shrink-0 min-h-[38px] inline-flex items-center gap-1 text-[12.5px] font-medium text-slate-400 hover:text-white transition-colors zo-focus-ring rounded-lg px-1"
        >
          <span>{viewAllLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
