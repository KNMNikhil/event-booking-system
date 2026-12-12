import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cx } from '../../lib/cx';

const control =
  'w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted/60 aria-invalid:border-danger';

interface Common {
  label: string;
  error?: string;
  adornment?: ReactNode;
}

function Shell({ id, label, error, children }: Common & { id: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-ink-muted block text-xs font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-danger text-xs">
          {error}
        </p>
      )}
    </div>
  );
}

const describe = (id: string, error?: string) => ({
  id,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${id}-error` : undefined,
});

export function Field({
  label,
  error,
  adornment,
  className,
  ...props
}: Common & InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }) {
  const id = useId();
  return (
    <Shell id={id} label={label} error={error}>
      <div className="relative">
        <input {...describe(id, error)} className={cx(control, 'h-11', className)} {...props} />
        {adornment && (
          <div className="absolute inset-y-0 right-2 flex items-center">{adornment}</div>
        )}
      </div>
    </Shell>
  );
}

export function SelectField({
  label,
  error,
  children,
  ...props
}: Common & SelectHTMLAttributes<HTMLSelectElement> & { ref?: Ref<HTMLSelectElement> }) {
  const id = useId();
  return (
    <Shell id={id} label={label} error={error}>
      <select {...describe(id, error)} className={cx(control, 'h-11')} {...props}>
        {children}
      </select>
    </Shell>
  );
}

export function TextareaField({
  label,
  error,
  ...props
}: Common & TextareaHTMLAttributes<HTMLTextAreaElement> & { ref?: Ref<HTMLTextAreaElement> }) {
  const id = useId();
  return (
    <Shell id={id} label={label} error={error}>
      <textarea {...describe(id, error)} className={cx(control, 'min-h-20 py-2.5')} {...props} />
    </Shell>
  );
}
