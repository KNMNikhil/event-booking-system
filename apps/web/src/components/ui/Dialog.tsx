import * as Radix from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

/** A centred dialog on desktop and a bottom sheet on phones, with focus trapping from Radix. */
export function Dialog({ open, onClose, title, description, children, className }: Props) {
  return (
    <Radix.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Radix.Portal>
        <Radix.Overlay className="animate-overlay fixed inset-0 z-40 bg-black/65 backdrop-blur-md" />
        <Radix.Content
          {...(description ? {} : { 'aria-describedby': undefined })}
          className={cx(
            'bg-surface shadow-soft animate-modal fixed inset-x-0 bottom-0 z-50 max-h-[92dvh]',
            'overflow-y-auto rounded-t-3xl p-6',
            'sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:w-[min(28rem,92vw)]',
            'sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl',
            className,
          )}
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <Radix.Title className="font-display text-xl">{title}</Radix.Title>
              {description && (
                <Radix.Description className="text-ink-muted mt-1 text-sm">
                  {description}
                </Radix.Description>
              )}
            </div>
            <Radix.Close
              aria-label="Close"
              className="text-ink-muted hover:bg-accent-soft -mr-2 rounded-full p-2"
            >
              <X className="size-4" aria-hidden />
            </Radix.Close>
          </div>
          {children}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
