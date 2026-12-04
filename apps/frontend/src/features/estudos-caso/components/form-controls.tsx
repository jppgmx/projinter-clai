import { Button as SharedButton } from '@/shared/components/ui/button';
import type { ButtonHTMLAttributes, InputHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <SharedButton
      variant={variant === 'secondary' ? 'clai-outline' : 'clai'}
      className={className}
      {...props}
    >
      {children}
    </SharedButton>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Input({ id, label, error, className = '', 'aria-describedby': describedBy, ...props }: InputProps) {
  const errorId = error && id ? `${id}-error` : undefined;
  return (
    <div className="min-w-0 w-full">
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-clai-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={[describedBy, errorId].filter(Boolean).join(' ') || undefined}
        className={`clai-field ${className}`}
        {...props}
      />
      {error ? <small id={errorId} className="mt-1 block text-xs text-red-600">{error}</small> : null}
    </div>
  );
}
