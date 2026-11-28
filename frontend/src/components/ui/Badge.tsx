import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeVariant = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: ReactNode;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-[var(--surface-elevated)] text-[var(--text-muted)] border-[var(--border)]',
  accent: 'bg-[var(--accent)] text-[var(--accent-contrast)] border-transparent',
  success: 'bg-[var(--success-bg)] text-[var(--success)] border-transparent',
  warning: 'bg-[var(--warning-bg)] text-[var(--warning)] border-transparent',
  danger: 'bg-[var(--danger-bg)] text-[var(--danger)] border-transparent',
};

export function Badge({ variant = 'neutral', className = '', children, ...props }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight',
        BADGE_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </span>
  );
}
