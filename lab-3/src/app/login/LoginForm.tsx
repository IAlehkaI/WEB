'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { loginAction, type LoginState } from '../auth-actions';

const initialState: LoginState = { error: '' };

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const emailError = state.fieldErrors?.email?.join(' ');
  const passwordError = state.fieldErrors?.password?.join(' ');

  return (
    <form action={action} className="image-form" noValidate aria-busy={pending}>
      <label htmlFor="login-email">Email
        <input id="login-email" name="email" type="email" autoComplete="username" required maxLength={254}
          aria-invalid={Boolean(emailError)} aria-describedby={emailError ? 'login-email-error' : undefined} />
      </label>
      {emailError && <p id="login-email-error" className="error" role="alert">{emailError}</p>}
      <label htmlFor="login-password">Пароль
        <input id="login-password" name="password" type="password" autoComplete="current-password" required maxLength={256}
          aria-invalid={Boolean(passwordError)} aria-describedby={passwordError ? 'login-password-error' : undefined} />
      </label>
      {passwordError && <p id="login-password-error" className="error" role="alert">{passwordError}</p>}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <div className="form-actions">
        <Link className="button secondary" href="/">На главную</Link>
        <button className="button primary" type="submit" disabled={pending}>{pending ? 'Вход…' : 'Войти'}</button>
      </div>
    </form>
  );
}
