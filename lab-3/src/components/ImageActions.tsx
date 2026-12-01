'use client';

import Link from 'next/link';
import { useAuth } from './AuthProvider';
import { canDelete, canEdit } from '../lib/permissions';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { submitImage } from '../app/actions';
import type { DynamicImage } from '../lib/images';
import { useUiStore } from '../lib/store';

export function CreateButton() {
  const { user } = useAuth();
  return user ? <Link className="button primary" href="/images/new"><span aria-hidden="true">＋</span> Новое изображение</Link> : <Link className="button secondary" href="/login">Войдите, чтобы создать изображение</Link>;
}

export function ImageActions({ image, detail = false }: { image: DynamicImage; detail?: boolean }) {
  const router = useRouter();
  const { user } = useAuth();
  const complete = useUiStore(state => state.complete);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function remove() {
    if (!window.confirm(`Удалить изображение «${image.title}»?`)) return;
    setPending(true);
    setError('');
    try {
      const result = await submitImage({ type: 'delete', id: image.id });
      if (!result.ok) throw new Error(result.error);
      complete('Изображение удалено.');
      if (detail) router.push('/');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Ошибка удаления.');
    } finally { setPending(false); }
  }
  return <>
    {canEdit(user?.role) && <div className="card-actions" aria-busy={pending}><Link className="text-button" href={`/images/${image.id}/edit`}>Редактировать</Link>{canDelete(user?.role) && <button className="text-button danger" disabled={pending} onClick={remove}>{pending ? 'Удаление…' : 'Удалить'}</button>}</div>}
    {error && <p className="error" role="alert">{error}</p>}
  </>;
}
