import type { EventDto } from '@ebs/shared';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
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

  return (
    <>
      <Button size={size} className={className} disabled={!!reason} onClick={() => setOpen(true)}>
        {reason ?? label}
      </Button>
      {open && <BookDialog event={event} onClose={() => setOpen(false)} />}
    </>
  );
}
