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
  const reason = unavailableReason(event);
  const { user } = useAuth();
  const auth = useAuthModal();

  return (
    <>
      <Button
        size={size}
        className={className}
        disabled={!!reason}
        onClick={() => (user ? setOpen(true) : auth.open('login'))}
      >
        {reason ?? label}
      </Button>
      {open && <BookDialog event={event} onClose={() => setOpen(false)} />}
    </>
  );
}
