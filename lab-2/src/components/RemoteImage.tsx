'use client';

import { useEffect, useState } from 'react';
import { getApiUrl, getPreviewUrl, type ImageDraft } from '../lib/images';

export function RemoteImage({ image, large = false }: { image: ImageDraft; large?: boolean }) {
  const url = getApiUrl(image);
  return <ImageLoader key={url} image={image} url={url} large={large} />;
}

function ImageLoader({ image, url, large }: { image: ImageDraft; url: string; large: boolean }) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (status !== 'loading') return;
    const timeout = window.setTimeout(() => setStatus('failed'), 10_000);
    return () => window.clearTimeout(timeout);
  }, [status, attempt]);

  return <div className={`remote-image ${large ? 'large' : ''}`} style={{ backgroundColor: image.background }}>
    {status !== 'loaded' && <img src={getPreviewUrl(image)} alt={image.text || image.title} style={{ gridArea: '1 / 1' }} />}
    {status !== 'failed' && <img
      key={attempt}
      src={attempt ? `${url}&retry=${attempt}` : url}
      alt={status === 'loaded' ? image.text || image.title : ''}
      aria-hidden={status !== 'loaded'}
      onLoad={() => setStatus('loaded')}
      onError={() => setStatus('failed')}
      style={{ gridArea: '1 / 1', opacity: status === 'loaded' ? 1 : 0 }}
    />}
    {status !== 'loaded' && <div className="image-failure" role="status" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 8, background: 'rgba(255, 255, 255, .95)' }}>
      <span>{status === 'loading' ? 'Локальный предпросмотр · загрузка из DummyJSON…' : 'Локальный предпросмотр · не удалось загрузить из DummyJSON'}</span>
      {status === 'failed' && <button className="button secondary" onClick={() => { setStatus('loading'); setAttempt(value => value + 1); }}>Повторить загрузку</button>}
    </div>}
  </div>;
}
