'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { submitImage } from '../app/actions';
import type { DynamicImage } from '../lib/images';
import { useUiStore } from '../lib/store';

export function CreateButton() {
  const openEditor = useUiStore(state => state.openEditor);
  return <button className="button primary" onClick={() => openEditor()}><span aria-hidden="true">＋</span> Новое изображение</button>;
}

export function ImageActions({ image, detail = false }: { image: DynamicImage; detail?: boolean }) {
  const router = useRouter();
  const openEditor = useUiStore(state => state.openEditor);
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
    <div className="card-actions" aria-busy={pending}><button className="text-button" disabled={pending} onClick={() => openEditor(image)}>Редактировать</button><button className="text-button danger" disabled={pending} onClick={remove}>{pending ? 'Удаление…' : 'Удалить'}</button></div>
    {error && <p className="error" role="alert">{error}</p>}
  </>;
}
