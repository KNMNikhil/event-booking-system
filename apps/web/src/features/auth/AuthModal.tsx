import * as Radix from '@radix-ui/react-dialog';
import { zodResolver } from '@hookform/resolvers/zod';
import { DEMO_ADMIN, loginSchema, registerSchema, type AuthResponse } from '@ebs/shared';
import { useMutation } from '@tanstack/react-query';
import { CalendarX2, Eye, EyeOff, Printer, Ticket, Zap, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { Logo } from '../../components/brand/Logo';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { FormError } from '../../components/ui/States';
import { api } from '../../lib/api/client';
import { AuthArt } from './AuthArt';
import { useAuth } from './AuthProvider';
import { useAuthModal, type AuthMode } from './useAuthModal';

const DEMO = {
  email: import.meta.env.VITE_DEMO_EMAIL ?? 'demo@example.com',
  password: import.meta.env.VITE_DEMO_PASSWORD ?? 'Demo-user-2026',
};

const copy = {
  login: {
    title: 'Welcome back',
    lead: 'Sign in to book seats and manage your tickets.',
    submit: 'Sign in',
    switchText: 'New here?',
    switchLink: 'Create an account',
    switchTo: 'register',
  },
  register: {
    title: 'Create your account',
    lead: 'Your next great night out is a minute away.',
    submit: 'Create account',
    switchText: 'Already have an account?',
    switchLink: 'Sign in',
    switchTo: 'login',
  },
} as const;

const PERKS = [
  { icon: Zap, label: 'Instant booking' },
  { icon: Ticket, label: 'Digital tickets' },
  { icon: Printer, label: 'Printable pass' },
  { icon: CalendarX2, label: 'Easy cancellation' },
];

/** The sign-in and sign-up window, shown over whatever page the visitor is on. */
export function AuthModal() {
  const { user } = useAuth();
  const { mode, next, close } = useAuthModal();
  const navigate = useNavigate();

  // Once signed in, continue to the page that was asked for, if it is inside this site.
  // Without one, an admin goes to their panel and everyone else stays where they were.
  useEffect(() => {
    if (!user || !mode) return;
    if (next && next.startsWith('/') && !next.startsWith('//')) navigate(next, { replace: true });
    else if (user.role === 'admin') navigate('/admin/events', { replace: true });
    else close();
  }, [user, mode, next, navigate, close]);

  // Remembered so the window can animate away still showing what it showed.
  const [shown, setShown] = useState<AuthMode>('login');
  if (mode && mode !== shown) setShown(mode);

  return (
    <Radix.Root open={!!mode && !user} onOpenChange={(open) => !open && close()}>
      <Radix.Portal>
        <Radix.Overlay className="animate-overlay fixed inset-0 z-40 bg-black/65 backdrop-blur-md" />
        {/* A fixed height, so logging in and signing up sit in exactly the same place. */}
        <Radix.Content className="animate-modal border-line bg-surface fixed top-1/2 left-1/2 z-50 grid h-[min(45rem,94dvh)] w-[min(62rem,94vw)] -translate-x-1/2 -translate-y-1/2 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-3xl border shadow-2xl md:grid-cols-[1.05fr_1fr]">
          <AuthArt mode={shown} />
          <div className="overflow-y-auto">
            <AuthForm key={shown} mode={shown} />
          </div>
          <Radix.Close
            aria-label="Close"
            className="text-ink-muted hover:bg-accent-soft hover:text-ink absolute top-4 right-4 rounded-full p-2"
          >
            <X className="size-5" aria-hidden />
          </Radix.Close>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}

interface Values {
  name?: string;
  email: string;
  password: string;
}

function AuthForm({ mode }: { mode: AuthMode }) {
  const text = copy[mode];
  const { signIn } = useAuth();
  const { linkTo, next } = useAuthModal();
  // Asked for on the way to the admin panel, so it offers the admin's way in.
  const forAdmin = mode === 'login' && !!next?.startsWith('/admin');
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(mode === 'login' ? loginSchema : registerSchema) as never,
    defaultValues:
      mode === 'login' ? { email: '', password: '' } : { name: '', email: '', password: '' },
  });
  const submit = useMutation({
    mutationFn: (values: Values) =>
      api<AuthResponse>(`/auth/${mode}`, { method: 'POST', body: values }),
    onSuccess: signIn,
  });
  const { errors } = form.formState;

  return (
    <section className="animate-swap flex min-h-full flex-col justify-center px-6 py-8 sm:px-10">
      <Logo className="text-lg" />
      <Radix.Title className="font-display mt-6 text-3xl tracking-tight">{text.title}</Radix.Title>
      <Radix.Description className="text-ink-muted mt-2 text-sm">{text.lead}</Radix.Description>

      {/* Newcomers get the three steps beside the form instead. */}
      {mode === 'login' && (
        <ul className="mt-5 grid grid-cols-2 gap-2">
          {PERKS.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="bg-accent-soft text-ink-muted flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium"
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {label}
            </li>
          ))}
        </ul>
      )}

      <form
        noValidate
        className="mt-6 space-y-4"
        onSubmit={form.handleSubmit((values) => submit.mutate(values))}
      >
        {mode === 'register' && (
          <Field
            label="Name"
            autoComplete="name"
            error={errors.name?.message}
            {...form.register('name')}
          />
        )}
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <Field
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          error={errors.password?.message}
          adornment={
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((shown) => !shown)}
              className="text-ink-muted rounded-full p-2"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden />
              ) : (
                <Eye className="size-4" aria-hidden />
              )}
            </button>
          }
          {...form.register('password')}
        />
        <FormError message={submit.error?.message} />
        <Button type="submit" className="w-full" disabled={submit.isPending}>
          {text.submit}
        </Button>
        {mode === 'login' && (
          <Button
            variant="secondary"
            className="w-full"
            disabled={submit.isPending}
            onClick={() => {
              const account = forAdmin ? DEMO_ADMIN : DEMO;
              form.setValue('email', account.email);
              form.setValue('password', account.password);
              // The admin panel was asked for, so one press goes all the way in.
              if (forAdmin) submit.mutate(account);
            }}
          >
            {forAdmin ? 'Use admin account' : 'Use demo account'}
          </Button>
        )}
      </form>

      <p className="text-ink-muted mt-6 text-center text-sm">
        {text.switchText}{' '}
        <Link
          className="text-ink font-semibold underline-offset-4 hover:underline"
          to={linkTo(text.switchTo)}
          replace
        >
          {text.switchLink}
        </Link>
      </p>
    </section>
  );
}
