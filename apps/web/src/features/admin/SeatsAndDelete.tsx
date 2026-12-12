import { addSeatsSchema, type EventDto } from '@ebs/shared';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Field } from '../../components/ui/Field';
import { FormError } from '../../components/ui/States';
import { useAddSeats, useDeleteEvent } from './queries';

export function AddSeatsDialog({ event, onClose }: { event: EventDto; onClose: () => void }) {
  const [value, setValue] = useState('');
  const [invalid, setInvalid] = useState<string>();
  const add = useAddSeats(event.id);

  return (
    <Dialog
      open
      onClose={onClose}
      title="Add seats"
      description={`${event.name} has ${event.seatsAvailable} seats available.`}
    >
      <form
        noValidate
        className="space-y-4"
        onSubmit={(submitted) => {
          submitted.preventDefault();
          const result = addSeatsSchema.safeParse({
            seats: value === '' ? undefined : Number(value),
          });
          setInvalid(result.error?.issues[0]?.message);
          if (!result.success) return;
          add.mutate(result.data.seats, {
            onSuccess: () => {
              toast.success('Seats added');
              onClose();
            },
          });
        }}
      >
        <Field
          label="Seats to add"
          type="number"
          min="1"
          value={value}
          error={invalid}
          onChange={(change) => setValue(change.target.value)}
        />
        <FormError message={add.error?.message} />
        <Button type="submit" className="w-full" disabled={add.isPending}>
          Add seats
        </Button>
      </form>
    </Dialog>
  );
}

export function DeleteEventDialog({ event, onClose }: { event: EventDto; onClose: () => void }) {
  const remove = useDeleteEvent();

  return (
    <Dialog
      open
      onClose={onClose}
      title="Delete this event?"
      description={`${event.name} (${event.code}) will be removed permanently.`}
    >
      <div className="space-y-3">
        <FormError message={remove.error?.message} />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Keep it
          </Button>
          <Button
            variant="danger"
            disabled={remove.isPending}
            onClick={() =>
              remove.mutate(event.id, {
                onSuccess: () => {
                  toast.success('Event deleted');
                  onClose();
                },
              })
            }
          >
            Delete event
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
