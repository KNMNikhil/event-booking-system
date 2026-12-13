import type { EventDto } from '@ebs/shared';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../auth/AuthProvider';
import { useAuthModal } from '../auth/useAuthModal';
import { unavailableReason } from './availability';
import { BookDialog } from './BookDialog';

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
  const reason = unavailableReason(event);
  const { user } = useAuth();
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
        <BookDialog key={visit} open={open} event={event} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
