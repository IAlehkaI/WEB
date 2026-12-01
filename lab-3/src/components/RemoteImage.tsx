'use client';

import { useState } from 'react';
import { getApiUrl, type ImageDraft } from '../lib/images';

export function RemoteImage({ image, large = false }: { image: ImageDraft; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const url = getApiUrl(image);
  return <div className={`remote-image ${large ? 'large' : ''}`} style={{ backgroundColor: image.background }}>
    {!loaded && !failed && <span className="image-loading" role="status">Загрузка изображения…</span>}
    {failed ? <div className="image-failure"><span>Сервис изображений недоступен</span><button className="button secondary" onClick={() => { setFailed(false); setAttempt(value => value + 1); }}>Повторить</button></div>
      : <img key={`${url}-${attempt}`} src={`${url}&retry=${attempt}`} alt={image.text || image.title} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} style={{ opacity: loaded ? 1 : 0 }} />}
  </div>;
}
