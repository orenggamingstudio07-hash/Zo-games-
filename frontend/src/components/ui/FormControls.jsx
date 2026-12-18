import { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';

export function FieldLabel({ htmlFor, required, children, className = '' }) {
  return (
    <label htmlFor={htmlFor} className={`block text-[13px] font-semibold text-zo-text mb-1.5 ${className}`}>
      {children}
      {required && <span className="text-zo-error ml-0.5" aria-hidden="true">*</span>}
    </label>
  );
}

export function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-[12px] font-medium text-zo-error">
      {message}
    </p>
  );
}

const baseInputCls = (hasError) =>
  `w-full min-h-[44px] rounded-zo-std bg-zo-surface px-3.5 py-2.5 text-[14px] text-zo-text placeholder:text-zo-textMuted border transition-colors duration-zo-fast focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-zo-error focus:ring-zo-error/25'
      : 'border-zo-border focus:border-zo-primary focus:ring-zo-primary/20'
  } disabled:bg-zo-disabledBg disabled:text-zo-disabledText disabled:cursor-not-allowed`;

export const Input = forwardRef(function Input(
  { label, error, helperText, id, required, className = '', ...props },
  ref
) {
  const autoId = useId();
  const inputId = id || autoId;
  const errId = error ? `${inputId}-err` : undefined;

  return (
    <div className="w-full">
      {label && <FieldLabel htmlFor={inputId} required={required}>{label}</FieldLabel>}
      <input
        ref={ref}
        id={inputId}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={errId}
        className={`${baseInputCls(Boolean(error))} ${className}`}
        {...props}
      />
      {helperText && !error && <p className="mt-1.5 zo-caption text-zo-textMuted">{helperText}</p>}
      <FieldError id={errId} message={error} />
    </div>
  );
});

export function SearchInput({ value, onChange, onClear, placeholder = 'Search games...', className = '', ...props }) {
  const id = useId();
  return (
    <div className={`relative w-full ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zo-textMuted" aria-hidden="true" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`${baseInputCls(false)} pl-10 ${value && onClear ? 'pr-11' : 'pr-3.5'}`}
        {...props}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-0 top-1/2 -translate-y-1/2 h-[44px] w-[44px] flex items-center justify-center text-zo-textMuted hover:text-zo-text zo-focus-ring rounded-zo-std"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export const PasswordInput = forwardRef(function PasswordInput(
  { label, error, id, required, className = '', ...props },
  ref
) {
  const [visible, setVisible] = useState(false);
  const autoId = useId();
  const inputId = id || autoId;
  const errId = error ? `${inputId}-err` : undefined;

  return (
    <div className="w-full">
      {label && <FieldLabel htmlFor={inputId} required={required}>{label}</FieldLabel>}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={visible ? 'text' : 'password'}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={errId}
          className={`${baseInputCls(Boolean(error))} pr-12 ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-0 top-1/2 -translate-y-1/2 h-[44px] w-[44px] flex items-center justify-center text-zo-textMuted hover:text-zo-text zo-focus-ring rounded-zo-std"
        >
          {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      <FieldError id={errId} message={error} />
    </div>
  );
});

export const Select = forwardRef(function Select(
  { label, error, id, required, children, className = '', ...props },
  ref
) {
  const autoId = useId();
  const selectId = id || autoId;
  const errId = error ? `${selectId}-err` : undefined;

  return (
    <div className="w-full">
      {label && <FieldLabel htmlFor={selectId} required={required}>{label}</FieldLabel>}
      <select
        ref={ref}
        id={selectId}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={errId}
        className={`${baseInputCls(Boolean(error))} ${className}`}
        {...props}
      >
        {children}
      </select>
      <FieldError id={errId} message={error} />
    </div>
  );
});

export function Checkbox({ label, id, className = '', ...props }) {
  const autoId = useId();
  const checkId = id || autoId;
  return (
    <label htmlFor={checkId} className={`inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer select-none ${className}`}>
      <input
        id={checkId}
        type="checkbox"
        className="h-5 w-5 rounded border-zo-border text-zo-primary focus:ring-zo-primary accent-[#2454D6]"
        {...props}
      />
      <span className="zo-body text-zo-text">{label}</span>
    </label>
  );
}

export function Radio({ label, id, className = '', ...props }) {
  const autoId = useId();
  const radioId = id || autoId;
  return (
    <label htmlFor={radioId} className={`inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer select-none ${className}`}>
      <input
        id={radioId}
        type="radio"
        className="h-5 w-5 border-zo-border text-zo-primary focus:ring-zo-primary accent-[#2454D6]"
        {...props}
      />
      <span className="zo-body text-zo-text">{label}</span>
    </label>
  );
}
