'use client';

import Link from 'next/link';
import { useFormStatus } from 'react-dom';
import { logoutAction } from '../app/auth-actions';
import { useAuth } from './AuthProvider';

function LogoutButton() {
  const { pending } = useFormStatus();
  return <button className="button secondary" type="submit" disabled={pending}>{pending ? 'Выход…' : 'Выйти'}</button>;
}

export function AuthPanel() {
  const { user } = useAuth();
  if (!user) return <Link className="button secondary" href="/login">Войти</Link>;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <span>{user.name} ({user.email}) · {user.role === 'admin' ? 'Администратор' : 'Пользователь'} ({user.role})</span>
      <form action={logoutAction}><LogoutButton /></form>
    </div>
  );
}
