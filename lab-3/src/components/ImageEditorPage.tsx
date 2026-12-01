'use client';

import { useRouter } from 'next/navigation';
import { ImageForm } from './ImageForm';
import { submitImage } from '../app/actions';
import { useUiStore } from '../lib/store';
import type { DynamicImage, ImageDraft } from '../lib/images';

export function ImageEditorPage({ image = null }: { image?: DynamicImage | null }) {
  const router = useRouter();
  const complete = useUiStore(state => state.complete);
  async function save(draft: ImageDraft, id?: string) {
    const result = await submitImage(id ? { type: 'update', id, draft } : { type: 'create', draft });
    if (!result.ok) throw new Error(result.error);
    if (!result.image) throw new Error('Запись не найдена.');
    complete(id ? 'Изменения сохранены.' : 'Изображение добавлено.');
    router.push(`/images/${result.image.id}`);
    router.refresh();
  }
  return <ImageForm inline image={image} onSave={save} onClose={() => router.push(image ? `/images/${image.id}` : '/')} />;
}
