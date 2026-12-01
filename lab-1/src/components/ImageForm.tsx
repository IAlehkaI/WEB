import { useEffect, useRef, useState, type FormEvent } from 'react';
import { emptyDraft, getPreviewUrl, isImageDraft, type DynamicImage, type ImageDraft } from '../images';

interface ImageFormProps {
  image: DynamicImage | null;
  onSave: (draft: ImageDraft, id?: string) => void;
  onClose: () => void;
}

export function ImageForm({ image, onSave, onClose }: ImageFormProps) {
  const [draft, setDraft] = useState<ImageDraft>(() => image ? { ...image } : { ...emptyDraft });
  const [error, setError] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;
    dialog?.showModal();
    titleRef.current?.focus();
    return () => {
      dialog?.close();
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);

  function update<K extends keyof ImageDraft>(key: K, value: ImageDraft[K]) {
    setDraft(current => ({ ...current, [key]: value }));
    setError('');
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = { ...draft, title: draft.title.trim() };
    if (!isImageDraft(normalized)) {
      setError('Проверьте название, целые размеры от 100 до 2000 и размер шрифта от 12 до 120.');
      return;
    }
    onSave(normalized, image?.id);
  }

  return (
    <dialog ref={dialogRef} className="editor-dialog" onCancel={onClose} onClick={event => {
      if (event.target === event.currentTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }
    }} aria-labelledby="editor-title">
      <div className="editor-heading">
        <div><p className="eyebrow">ПАРАМЕТРЫ ИЗОБРАЖЕНИЯ</p><h2 id="editor-title">{image ? 'Редактировать изображение' : 'Новое изображение'}</h2></div>
        <button className="icon-button" onClick={onClose} aria-label="Закрыть">×</button>
      </div>
      <div className="editor-layout">
        <form onSubmit={submit} className="image-form">
          <label>Название<input ref={titleRef} value={draft.title} onChange={e => update('title', e.target.value)} maxLength={80} required placeholder="Например, обложка проекта" /></label>
          <label>Текст на изображении<input value={draft.text} onChange={e => update('text', e.target.value)} maxLength={100} placeholder="Ваше сообщение" /></label>
          <div className="field-row">
            <label>Ширина, px<input type="number" min={100} max={2000} step={1} required value={draft.width || ''} onChange={e => update('width', Number(e.target.value))} /></label>
            <label>Высота, px<input type="number" min={100} max={2000} step={1} required value={draft.height || ''} onChange={e => update('height', Number(e.target.value))} /></label>
          </div>
          <div className="field-row">
            <label>Цвет фона<div className="color-field"><input type="color" value={draft.background} onChange={e => update('background', e.target.value)} /><span>{draft.background}</span></div></label>
            <label>Цвет текста<div className="color-field"><input type="color" value={draft.color} onChange={e => update('color', e.target.value)} /><span>{draft.color}</span></div></label>
          </div>
          <label>Размер шрифта, px<input type="number" min={12} max={120} step={1} required value={draft.fontSize || ''} onChange={e => update('fontSize', Number(e.target.value))} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="form-actions"><button type="button" className="button secondary" onClick={onClose}>Отмена</button><button className="button primary" type="submit">{image ? 'Сохранить изменения' : 'Добавить изображение'}</button></div>
        </form>
        <aside className="live-preview"><span className="eyebrow">ПРЕДПРОСМОТР</span><div className="preview-stage"><img src={getPreviewUrl({ ...draft, width: draft.width || 100, height: draft.height || 100 })} alt="Предпросмотр изображения" /></div><p>Изменения видны сразу.<br />Изображение генерируется локально в SVG.</p></aside>
      </div>
    </dialog>
  );
}
