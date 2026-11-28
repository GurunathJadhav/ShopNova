import type { ReactNode } from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  testId?: string;
}

/**
 * Reusable empty state with an icon, helpful message, and optional CTA.
 */
export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  testId,
}: EmptyStateProps) {
  return (
    <div className="catalog-empty" data-testid={testId}>
      <div className="state-feedback-icon" aria-hidden="true">
        {icon ?? <Inbox size={24} />}
      </div>
      <p className="catalog-empty-title">{title}</p>
      <p className="catalog-empty-hint">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn-secondary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  secondaryLabel?: string;
  onSecondary?: () => void;
  testId?: string;
}

/**
 * Reusable error state with alert semantics, user-friendly message, and Retry button.
 */
export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Retry',
  secondaryLabel,
  onSecondary,
  testId,
}: ErrorStateProps) {
  return (
    <div className="catalog-empty" role="alert" data-testid={testId}>
      <div className="state-feedback-icon is-danger" aria-hidden="true">
        <AlertCircle size={24} />
      </div>
      <p className="catalog-empty-title">{title}</p>
      <p className="catalog-empty-hint">{message}</p>
      {(onRetry || (secondaryLabel && onSecondary)) && (
        <div className="state-feedback-actions">
          {secondaryLabel && onSecondary && (
            <button type="button" className="btn-secondary" onClick={onSecondary}>
              {secondaryLabel}
            </button>
          )}
          {onRetry && (
            <button type="button" className="btn-primary" onClick={onRetry}>
              <RefreshCw size={15} />
              {retryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Skeleton grid for product catalog loading states.
 */
export function CatalogSkeletonGrid({ count = 3 }: { count?: number }) {
  return (
    <div
      className="grid-3"
      aria-busy="true"
      aria-label="Loading products"
      data-testid="catalog-skeleton"
    >
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="product-card-skeleton">
          <div className="skeleton-box product-card-skeleton-img" />
          <div className="product-card-skeleton-body">
            <div className="skeleton-box skeleton-pill" />
            <div className="skeleton-box skeleton-title" />
            <div className="skeleton-box skeleton-price" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton card for order confirmation loading states.
 */
export function ConfirmationSkeleton() {
  return (
    <div
      className="confirmation-card"
      aria-busy="true"
      aria-label="Loading order confirmation"
      data-testid="confirmation-skeleton"
    >
      <div className="confirmation-header">
        <div className="skeleton-box confirmation-skeleton-icon" />
        <div className="skeleton-col" style={{ flex: 1 }}>
          <div className="skeleton-box skeleton-pill" />
          <div className="skeleton-box skeleton-line-lg" />
          <div className="skeleton-box skeleton-line-md" />
        </div>
      </div>
      <div className="confirmation-meta-grid">
        <div className="skeleton-box confirmation-skeleton-meta" />
        <div className="skeleton-box confirmation-skeleton-meta" />
        <div className="skeleton-box confirmation-skeleton-meta" />
      </div>
      <div className="skeleton-col">
        <div className="skeleton-box confirmation-skeleton-row" />
        <div className="skeleton-box confirmation-skeleton-row" />
      </div>
    </div>
  );
}
