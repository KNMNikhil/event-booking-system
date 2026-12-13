import type { EventDto } from '@ebs/shared';
import { lazy, Suspense, useState } from 'react';
import { loadBookDialog } from '../../app/pages';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../auth/AuthProvider';
import { useAuthModal } from '../auth/useAuthModal';
import { unavailableReason } from './availability';

const BookDialog = lazy(loadBookDialog);

interface Props {
  event: EventDto;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function BookButton({ event, label = 'Book', size = 'md', className }: Props) {
  const [open, setOpen] = useState(false);
  // Each opening is a fresh form; the old one stays mounted long enough to animate away.
  const [visit, setVisit] = useState(0);
  const { user } = useAuth();
  const reason = user?.role === 'admin' ? 'Customers only' : unavailableReason(event);
  const auth = useAuthModal();

  return (
    <>
      <Button
        size={size}
        className={className}
        disabled={!!reason}
        onClick={() => {
          if (!user) return auth.open('login');
          setVisit((count) => count + 1);
          setOpen(true);
        }}
      >
        {reason ?? label}
      </Button>
      {visit > 0 && (
        <Suspense fallback={null}>
          <BookDialog key={visit} open={open} event={event} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
