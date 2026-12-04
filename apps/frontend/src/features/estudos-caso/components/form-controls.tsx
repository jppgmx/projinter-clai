import { Button as SharedButton } from '@/shared/components/ui/button';
import { Input as SharedInput } from '@/shared/components/ui/input';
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
      variant={variant === 'secondary' ? 'outline' : 'default'}
      size="form"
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

export function Input({
  id,
  label,
  error,
  className = '',
  'aria-describedby': describedBy,
  ...props
}: InputProps) {
  const errorId = error && id ? `${id}-erro` : undefined;
  const description = [describedBy, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="w-full">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
      </label>
      <SharedInput
        id={id}
        className={`min-h-10 ${className}`}
        {...props}
        aria-describedby={description}
        aria-invalid={error ? true : props['aria-invalid']}
      />
      {error ? <small id={errorId} className="mt-1 block text-xs text-error-text">{error}</small> : null}
    </div>
  );
}
