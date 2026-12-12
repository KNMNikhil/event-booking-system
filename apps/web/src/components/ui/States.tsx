import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { Button } from './Button';

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cx('bg-line/60 animate-pulse rounded-2xl', className)} aria-hidden />
);

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="border-line bg-surface mx-auto max-w-md rounded-2xl border border-dashed p-10 text-center">
      <h2 className="text-lg">{title}</h2>
      <p className="text-ink-muted mt-2 text-sm">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert">
      <EmptyState
        title="We couldn't load this"
        body={message}
        action={
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        }
      />
    </div>
  );
}

export const FormError = ({ message }: { message?: string }) =>
  message ? (
    <p role="alert" className="bg-danger/8 text-danger rounded-xl px-3.5 py-2.5 text-sm">
      {message}
    </p>
  ) : null;
