import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-zo-primary text-white hover:bg-zo-primaryHover active:bg-zo-primaryPressed shadow-zo-surface',
  secondary:
    'bg-zo-navy text-white hover:bg-zo-navySoft active:opacity-95 shadow-zo-surface',
  outline:
    'bg-zo-surface text-zo-text border border-zo-border hover:bg-zo-surfaceMuted hover:border-zo-borderStrong active:bg-zo-selected',
  ghost:
    'bg-transparent text-zo-text hover:bg-zo-surfaceMuted active:bg-zo-selected',
  destructive:
    'bg-zo-error text-white hover:brightness-95 active:brightness-90 shadow-zo-surface',
  emerald:
    'bg-zo-emerald text-white hover:brightness-95 active:brightness-90 shadow-zo-surface',
};

const SIZE_CLASSES = {
  sm: 'min-h-[44px] px-3.5 text-[13px] rounded-zo-md gap-1.5',
  md: 'min-h-[44px] px-4 py-2.5 text-[14px] rounded-zo-std gap-2',
  lg: 'min-h-[48px] px-6 py-3 text-[14px] rounded-zo-std gap-2',
  icon: 'h-[44px] w-[44px] min-h-[44px] min-w-[44px] p-0 rounded-zo-std',
};

/**
 * Standardized ZO Fusion button primitive with WCAG-compliant 44px minimum touch target.
 */
export const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    fullWidth = false,
    type = 'button',
    className = '',
    children,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;
  const variantCls = isDisabled
    ? 'bg-zo-disabledBg text-zo-disabledText border border-transparent cursor-not-allowed shadow-none'
    : VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center font-sans font-semibold select-none transition-colors duration-zo-fast ease-zo-ease zo-focus-ring ${sizeCls} ${variantCls} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
});
