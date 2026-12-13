import { EVENT_CATEGORIES, type EventCategory, type EventDto } from '@ebs/shared';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Field, SelectField, TextareaField } from '../../components/ui/Field';
import { FormError } from '../../components/ui/States';
import { capitalise } from '../../lib/format';
import { initialValues, toRequest, type EventFormValues } from './eventForm';
import { useSaveEvent } from './queries';

interface Props {
  event?: EventDto;
  /** The section a new event starts in. */
  category?: EventCategory;
  onClose: () => void;
}

/** One form for both adding and editing an event. */
export function EventFormDialog({ event, category, onClose }: Props) {
  const form = useForm<EventFormValues>({ defaultValues: initialValues(event, category) });
  const save = useSaveEvent(event?.id);
  const { errors } = form.formState;

  const submit = form.handleSubmit((values) => {
    const request = toRequest(values, event);
    form.clearErrors();
    request.errors.forEach(([field, message]) => form.setError(field, { message }));
    if (request.errors.length > 0) return;
    save.mutate(request.body, {
      onSuccess: () => {
        toast.success(event ? 'Event updated' : 'Event added');
        onClose();
      },
    });
  });

  const input = (name: keyof EventFormValues) => ({
    ...form.register(name),
    error: errors[name]?.message,
  });

  return (
    <Dialog
      open
      onClose={onClose}
      title={event ? 'Edit event' : 'Add event'}
      className="sm:w-[36rem]"
    >
      <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Event code" autoCapitalize="characters" {...input('code')} />
        <SelectField label="Category" {...input('category')}>
          {EVENT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {capitalise(category)}
            </option>
          ))}
        </SelectField>
        <div className="sm:col-span-2">
          <Field label="Name" {...input('name')} />
        </div>
        <div className="sm:col-span-2">
          <Field label="Venue" {...input('venue')} />
        </div>
        <Field label="Date and time" type="datetime-local" {...input('startsAt')} />
        <Field
          label="Ticket price (₹)"
          type="number"
          min="0"
          step="0.01"
          {...input('ticketPrice')}
        />
        {!event && (
          <Field label="Seats available" type="number" min="0" {...input('seatsAvailable')} />
        )}
        <div className="sm:col-span-2">
          <TextareaField label="Description (optional)" {...input('description')} />
        </div>
        <div className="sm:col-span-2">
          <Field
            label="Image link (optional)"
            type="url"
            placeholder="https://"
            {...input('imageUrl')}
          />
        </div>
        <div className="space-y-3 sm:col-span-2">
          <FormError message={save.error?.message} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending}>
              Save event
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
