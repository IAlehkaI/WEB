'use client';

import { useRouter } from 'next/navigation';
import { ImageForm } from './ImageForm';
import { submitImage } from '../app/actions';
import { useUiStore } from '../lib/store';
import type { ImageDraft } from '../lib/images';

export function EditorHost() {
  const editor = useUiStore(state => state.editor);
  const close = useUiStore(state => state.closeEditor);
  const complete = useUiStore(state => state.complete);
  const router = useRouter();
  async function save(draft: ImageDraft, id?: string) {
    const result = await submitImage(id ? { type: 'update', id, draft } : { type: 'create', draft });
    if (!result.ok) throw new Error(result.error);
    if (!result.image) throw new Error('Запись не найдена. Обновите страницу.');
    complete(id ? 'Изменения сохранены.' : 'Изображение добавлено.');
    router.refresh();
  }
  return editor ? <ImageForm image={editor.image} onSave={save} onClose={close} /> : null;
}
