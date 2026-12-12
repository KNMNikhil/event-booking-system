import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../../lib/cx';

const variants = {
  primary: 'bg-ink text-on-ink hover:bg-ink/85',
  secondary: 'border border-line bg-surface text-ink hover:bg-accent-soft',
  ghost: 'text-ink-muted hover:bg-accent-soft hover:text-ink',
  danger: 'bg-danger text-on-ink hover:bg-danger/90',
};

const sizes = { sm: 'h-9 px-4 text-sm', md: 'h-11 px-6 text-sm' };

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function Button({ variant = 'primary', size = 'md', className, ...props }: Props) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-45',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
