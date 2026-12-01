'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { ImageListResult } from '../lib/repository';
import { getApiUrl } from '../lib/images';
import { useUiStore } from '../lib/store';
import { ImageActions } from './ImageActions';
import { RemoteImage } from './RemoteImage';

export function Gallery() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ImageListResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const revision = useUiStore(state => state.revision);
  const notice = useUiStore(state => state.notice);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: query.trim(), page: String(page), limit: '8' });
        const response = await fetch(`/api/images?${params}`, { signal: controller.signal, cache: 'no-store' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Не удалось загрузить коллекцию.');
        if (controller.signal.aborted) return;
        if (page > 1 && !result.images.length && result.total > 0) {
          setPage(Math.ceil(result.total / 8));
          return;
        }
        setData(result);
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Ошибка запроса.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, page, revision, retry]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  return <section className="collection" aria-labelledby="collection-title">
    <div className="collection-toolbar"><div className="collection-title"><h2 id="collection-title">Моя коллекция</h2><span className="count">{data?.total ?? '…'}</span></div><label className="search"><span aria-hidden="true">⌕</span><input type="search" maxLength={100} placeholder="Поиск по названию или тексту…" aria-label="Поиск изображений" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} /></label></div>
    <p className="status" role="status">{notice}</p>
    {loading && <p className="request-status" role="status">{data ? 'Обновляем список — предыдущие данные пока доступны…' : 'Получаем коллекцию из API…'}</p>}
    {error && <div className="error" role="alert">{error} <button className="text-button" onClick={() => setRetry(value => value + 1)}>Повторить</button></div>}
    {!data && loading && <div className="image-grid" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <div className="skeleton" key={i} />)}</div>}
    {data && <div aria-busy={loading} className={loading ? 'stale-content' : undefined}>
      {data.images.length ? <div className="image-grid">{data.images.map(image => <article className="image-card" key={image.id}>
        <div className="card-preview"><RemoteImage key={getApiUrl(image)} image={image} /><a className="download" href={getApiUrl(image)} target="_blank" rel="noreferrer" aria-label={`Открыть изображение «${image.title}»`}>↗</a></div>
        <div className="card-body"><div className="card-heading"><h3><Link href={`/images/${image.id}`}>{image.title}</Link></h3><span className="color-dot" style={{ backgroundColor: image.background }} /></div><p className="image-meta">{image.width} × {image.height} · {image.fontSize} px</p><ImageActions image={image} /><Link className="api-link" href={`/images/${image.id}`}>Подробнее →</Link></div>
      </article>)}</div> : <div className="empty-state"><h3>{query ? 'Ничего не найдено' : 'Коллекция пуста'}</h3><p>{query ? 'Измените поисковый запрос.' : 'Добавьте первое изображение с помощью кнопки выше.'}</p>{query && <button className="button secondary" onClick={() => { setQuery(''); setPage(1); }}>Сбросить поиск</button>}</div>}
      <nav className="pagination" aria-label="Страницы коллекции"><button className="button secondary" disabled={loading || page <= 1} onClick={() => setPage(value => value - 1)}>← Назад</button><span>Страница {data.page} из {pages} · Всего {data.total}</span><button className="button secondary" disabled={loading || page >= pages} onClick={() => setPage(value => value + 1)}>Далее →</button></nav>
    </div>}
  </section>;
}
