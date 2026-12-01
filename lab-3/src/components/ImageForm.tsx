'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { imageCreateSchema, imageFieldErrors, type FieldErrors } from '../lib/schemas';
import { emptyDraft, getPreviewUrl, type DynamicImage, type ImageDraft } from '../lib/images';

interface ImageFormProps {
  image: DynamicImage | null;
  onSave: (draft: ImageDraft, id?: string) => Promise<void>;
  onClose: () => void;
  inline?: boolean;
}

export function ImageForm({ image, onSave, onClose, inline = false }: ImageFormProps) {
  const [draft, setDraft] = useState<ImageDraft>(() => image ? { ...image } : { ...emptyDraft });
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;
    if (!inline) dialog?.showModal();
    titleRef.current?.focus();
    return () => {
      dialog?.close();
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [inline]);

  function update<K extends keyof ImageDraft>(key: K, value: ImageDraft[K]) {
    setDraft(current => ({ ...current, [key]: value }));
    setFieldErrors(current => ({ ...current, [key]: undefined }));
    setError('');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = imageCreateSchema.safeParse(draft);
    if (!result.success) {
      setFieldErrors(imageFieldErrors(result.error));
      return;
    }
    setFieldErrors({});
    const normalized = result.data;
    setPending(true);
    setError('');
    try {
      await onSave(normalized, image?.id);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось сохранить изображение.');
      setPending(false);
    }
  }

  function fieldError(field: keyof ImageDraft) {
    return fieldErrors[field] ? <span className="field-error" role="alert">{fieldErrors[field]}</span> : null;
  }
  const Container = inline ? 'section' : 'dialog';
  return (
    <Container ref={inline ? undefined : dialogRef} className={inline ? 'editor-dialog inline-editor' : 'editor-dialog'} onCancel={event => { if (pending) event.preventDefault(); else onClose(); }} onClick={event => {
      if (event.target === event.currentTarget && !pending) {
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }
    }} aria-labelledby="editor-title">
      <div className="editor-heading">
        <div><p className="eyebrow">ПАРАМЕТРЫ ИЗОБРАЖЕНИЯ</p><h2 id="editor-title">{image ? 'Редактировать изображение' : 'Новое изображение'}</h2></div>
        <button className="icon-button" disabled={pending} onClick={onClose} aria-label="Закрыть">×</button>
      </div>
      <div className="editor-layout">
        <form onSubmit={submit} className="image-form" aria-busy={pending} noValidate>
          <fieldset disabled={pending} className="form-fields">
          <label>Название<input ref={titleRef} value={draft.title} onChange={e => update('title', e.target.value)} maxLength={80} required placeholder="Например, обложка проекта" />{fieldError('title')}</label>
          <label>Текст на изображении<input value={draft.text} onChange={e => update('text', e.target.value)} maxLength={100} placeholder="Ваше сообщение" />{fieldError('text')}</label>
          <div className="field-row">
            <label>Ширина, px<input type="number" min={100} max={2000} step={1} required value={draft.width || ''} onChange={e => update('width', Number(e.target.value))} />{fieldError('width')}</label>
            <label>Высота, px<input type="number" min={100} max={2000} step={1} required value={draft.height || ''} onChange={e => update('height', Number(e.target.value))} />{fieldError('height')}</label>
          </div>
          <div className="field-row">
            <label>Цвет фона<div className="color-field"><input type="color" value={draft.background} onChange={e => update('background', e.target.value)} /><span>{draft.background}</span></div></label>
            <label>Цвет текста<div className="color-field"><input type="color" value={draft.color} onChange={e => update('color', e.target.value)} /><span>{draft.color}</span></div>{fieldError('color')}</label>
          </div>
          <label>Размер шрифта, px<input type="number" min={12} max={120} step={1} required value={draft.fontSize || ''} onChange={e => update('fontSize', Number(e.target.value))} />{fieldError('fontSize')}</label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="form-actions"><button type="button" className="button secondary" onClick={onClose}>Отмена</button><button className="button primary" type="submit">{pending ? 'Сохранение…' : image ? 'Сохранить изменения' : 'Добавить изображение'}</button></div>
          </fieldset>
        </form>
        <aside className="live-preview"><span className="eyebrow">ПРЕДПРОСМОТР</span><div className="preview-stage"><img src={getPreviewUrl({ ...draft, width: draft.width || 100, height: draft.height || 100 })} alt="Предпросмотр изображения" /></div><p>Изменения видны сразу.<br />Изображение генерируется локально в SVG.</p></aside>
      </div>
    </Container>
  );
}
