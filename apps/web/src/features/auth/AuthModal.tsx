import * as Radix from '@radix-ui/react-dialog';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, registerSchema, type AuthResponse } from '@ebs/shared';
import { useMutation } from '@tanstack/react-query';
import { CalendarX2, Eye, EyeOff, QrCode, Ticket, Zap, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { Logo } from '../../components/brand/Logo';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { FormError } from '../../components/ui/States';
import { api } from '../../lib/api/client';
import { AUTH_PHOTO, sized } from '../../lib/photos';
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
  { icon: QrCode, label: 'QR entry pass' },
  { icon: CalendarX2, label: 'Easy cancellation' },
];

/** The sign-in and sign-up window, shown over whatever page the visitor is on. */
export function AuthModal() {
  const { user } = useAuth();
  const { mode, next, close } = useAuthModal();
  const navigate = useNavigate();

  // Once signed in, continue to the page that was asked for, if it is inside this site.
  useEffect(() => {
    if (!user || !mode) return;
    if (next && next.startsWith('/') && !next.startsWith('//')) navigate(next, { replace: true });
    else close();
  }, [user, mode, next, navigate, close]);

  if (user || !mode) return null;

  return (
    <Radix.Root open onOpenChange={(open) => !open && close()}>
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-40 bg-black/65 backdrop-blur-md" />
        <Radix.Content className="animate-rise border-line bg-surface fixed top-1/2 left-1/2 z-50 grid max-h-[94dvh] w-[min(62rem,94vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border shadow-2xl md:grid-cols-[1.05fr_1fr]">
          <aside className="relative hidden min-h-[38rem] overflow-hidden bg-black md:block">
            <img
              src={sized(AUTH_PHOTO, 1000)}
              alt=""
              className="absolute inset-0 size-full object-cover contrast-125 grayscale"
            />
            <div className="halftone absolute inset-0 mix-blend-overlay" aria-hidden />
            <div
              className="animate-drift absolute -top-1/4 -left-1/3 h-[150%] w-2/3 rotate-12 bg-linear-to-r from-transparent via-white/12 to-transparent blur-2xl"
              aria-hidden
            />
            <div className="absolute inset-0 bg-linear-to-t from-black via-black/35 to-black/10" />
            <div className="absolute inset-x-0 bottom-0 p-8 text-white">
              <p className="font-display text-4xl leading-tight">
                The house lights dim.
                <br />
                Your seat is waiting.
              </p>
              <p className="mt-3 text-sm text-white/70">
                Theatre, concerts, conferences, sport and comedy.
              </p>
            </div>
          </aside>
          <AuthForm key={mode} mode={mode} />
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
  const { linkTo } = useAuthModal();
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
    <section className="px-6 py-10 sm:px-10">
      <Logo className="text-lg" />
      <Radix.Title className="font-display mt-6 text-3xl tracking-tight">{text.title}</Radix.Title>
      <Radix.Description className="text-ink-muted mt-2 text-sm">{text.lead}</Radix.Description>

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
            onClick={() => {
              form.setValue('email', DEMO.email);
              form.setValue('password', DEMO.password);
            }}
          >
            Use demo account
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
