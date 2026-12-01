import { useState } from 'react';
import { ImageCard } from './components/ImageCard';
import { ImageForm } from './components/ImageForm';
import type { DynamicImage, ImageDraft } from './images';
import { useImages } from './useImages';

export function App() {
  const { images, storageError, saveImage, deleteImage } = useImages();
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState<{ image: DynamicImage | null } | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const filteredImages = images.filter(image => `${image.title} ${image.text}`.toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru')));

  function handleSave(draft: ImageDraft, id?: string) {
    saveImage(draft, id);
    setEditor(null);
    setAnnouncement(id ? 'Изменения сохранены.' : 'Изображение добавлено.');
  }

  function handleDelete(image: DynamicImage) {
    if (window.confirm(`Удалить изображение «${image.title}»? Это действие нельзя отменить.`)) {
      deleteImage(image.id);
      setAnnouncement(`Изображение «${image.title}» удалено.`);
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="./"><span className="brand-mark" aria-hidden="true">▧</span>Image Manager</a>
        <span className="lab-badge">Лабораторная 1 · Вариант 1</span>
      </header>
      <main>
        <section className="page-heading">
          <div>
            <p className="eyebrow">РАБОЧЕЕ ПРОСТРАНСТВО</p>
            <h1>Динамические изображения</h1>
            <p className="page-description">Создавайте изображения, меняйте параметры и скачивайте результат.</p>
          </div>
          <button className="button primary" onClick={() => setEditor({ image: null })}><span aria-hidden="true">＋</span> Новое изображение</button>
        </section>
        <section className="collection" aria-labelledby="collection-title">
          <div className="collection-toolbar"><div className="collection-title"><h2 id="collection-title">Моя коллекция</h2><span className="count">{images.length}</span></div><label className="search"><span aria-hidden="true">⌕</span><input type="search" aria-label="Поиск по названию или тексту" placeholder="Найти изображение…" value={query} onChange={e => setQuery(e.target.value)} /></label></div>
          {storageError && <p className="error" role="alert">{storageError}</p>}
          <p className="status" role="status">{announcement}</p>
          {filteredImages.length ? <div className="image-grid">{filteredImages.map(image => <ImageCard key={image.id} image={image} onEdit={image => setEditor({ image })} onDelete={handleDelete} />)}</div> : <div className="empty-state"><span aria-hidden="true">▧</span><h3>{images.length ? 'Ничего не нашлось' : 'Здесь начинается ваша коллекция'}</h3><p>{images.length ? 'Попробуйте другое название или текст изображения.' : 'Создайте первое изображение — выберите цвета и добавьте текст.'}</p><button className="button secondary" onClick={() => images.length ? setQuery('') : setEditor({ image: null })}>{images.length ? 'Сбросить поиск' : 'Создать изображение'}</button></div>}
        </section>
      </main>
      <footer><span>Image Manager · React + TypeScript</span><span>Данные сохраняются локально в этом браузере</span></footer>
      {editor && <ImageForm image={editor.image} onSave={handleSave} onClose={() => setEditor(null)} />}
    </div>
  );
}
