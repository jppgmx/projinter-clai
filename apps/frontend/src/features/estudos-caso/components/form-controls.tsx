import { Button as SharedButton } from '@/shared/components/ui/button';
<<<<<<< HEAD
=======
import { Input as SharedInput } from '@/shared/components/ui/input';
>>>>>>> feature/task-94-tokens-e-componentes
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
<<<<<<< HEAD
      variant={variant === 'secondary' ? 'clai-outline' : 'clai'}
=======
      variant={variant === 'secondary' ? 'outline' : 'default'}
      size="form"
>>>>>>> feature/task-94-tokens-e-componentes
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

<<<<<<< HEAD
export function Input({ id, label, error, className = '', 'aria-describedby': describedBy, ...props }: InputProps) {
  const errorId = error && id ? `${id}-error` : undefined;
  return (
    <div className="min-w-0 w-full">
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-clai-ink">
=======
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
>>>>>>> feature/task-94-tokens-e-componentes
        {label}
      </label>
      <SharedInput
        id={id}
<<<<<<< HEAD
        aria-invalid={Boolean(error)}
        aria-describedby={[describedBy, errorId].filter(Boolean).join(' ') || undefined}
        className={`clai-field ${className}`}
=======
        className={`min-h-10 ${className}`}
>>>>>>> feature/task-94-tokens-e-componentes
        {...props}
        aria-describedby={description}
        aria-invalid={error ? true : props['aria-invalid']}
      />
<<<<<<< HEAD
      {error ? <small id={errorId} className="mt-1 block text-xs text-red-600">{error}</small> : null}
=======
      {error ? <small id={errorId} className="mt-1 block text-xs text-error-text">{error}</small> : null}
>>>>>>> feature/task-94-tokens-e-componentes
    </div>
  );
}
