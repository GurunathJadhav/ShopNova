import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  interactive?: boolean;
  children: ReactNode;
}

export function Card({
  elevated = false,
  interactive = false,
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={[
        'rounded-[var(--radius-md)] border border-[var(--border)] text-[var(--text)] transition-all duration-150',
        elevated ? 'bg-[var(--surface-elevated)] shadow-[var(--shadow-md)]' : 'bg-[var(--surface)] shadow-[var(--shadow-sm)]',
        interactive ? 'hover:border-[var(--accent)] hover:shadow-[var(--shadow-md)]' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={['border-b border-[var(--border)] px-5 py-4', className].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardBody({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={['px-5 py-4', className].filter(Boolean).join(' ')} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={['border-t border-[var(--border)] px-5 py-3.5', className].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}
