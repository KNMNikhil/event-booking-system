import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, registerSchema, type AuthResponse } from '@ebs/shared';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { FormError } from '../../components/ui/States';
import { api } from '../../lib/api/client';
import { useAuth } from './AuthProvider';

const DEMO = {
  email: import.meta.env.VITE_DEMO_EMAIL ?? 'demo@example.com',
  password: import.meta.env.VITE_DEMO_PASSWORD ?? 'Demo-user-2026',
};

const copy = {
  login: {
    title: 'Welcome back',
    lead: 'Sign in to browse and book events.',
    submit: 'Sign in',
    switchText: 'New here?',
    switchLink: 'Create an account',
    switchTo: '/register',
  },
  register: {
    title: 'Create your account',
    lead: 'It takes less than a minute.',
    submit: 'Create account',
    switchText: 'Already have an account?',
    switchLink: 'Sign in',
    switchTo: '/login',
  },
};

interface Values {
  name?: string;
  email: string;
  password: string;
}

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const text = copy[mode];
  const { signIn } = useAuth();
  const { search } = useLocation();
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
    <main className="grid min-h-dvh lg:grid-cols-2">
      <aside className="from-ink via-accent to-ink relative hidden overflow-hidden bg-linear-to-br p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <p className="font-display text-2xl">Marquee</p>
        <div>
          <p className="font-display max-w-md text-4xl leading-tight">
            The house lights dim. Your seat is already waiting.
          </p>
          <p className="mt-4 text-sm text-white/70">Theatre, concerts, conferences and sport.</p>
        </div>
        <div className="border-champagne/60 border-t" />
      </aside>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="animate-rise w-full max-w-sm">
          <p className="font-display mb-8 text-xl lg:hidden">Marquee</p>
          <h1 className="text-3xl">{text.title}</h1>
          <p className="text-ink-muted mt-2 text-sm">{text.lead}</p>

          <form
            noValidate
            className="mt-8 space-y-4"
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
              className="text-accent font-medium underline-offset-4 hover:underline"
              to={text.switchTo + search}
            >
              {text.switchLink}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
