import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getImage } from '../../../lib/repository';
import { getApiUrl } from '../../../lib/images';
import { ImageActions } from '../../../components/ImageActions';
import { RemoteImage } from '../../../components/RemoteImage';

export const dynamic = 'force-dynamic';

export default async function ImagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const image = await getImage(id);
  if (!image) notFound();
  return <>
    <section className="page-heading"><div><Link className="back-link" href="/">← К коллекции</Link><h1>{image.title}</h1><p className="page-description">Параметры изображения и управление записью</p></div></section>
    <article className="collection detail-layout"><RemoteImage key={getApiUrl(image)} image={image} large /><div className="detail-info"><h2>Параметры</h2><dl><dt>Текст</dt><dd>{image.text || 'Без текста'}</dd><dt>Размер</dt><dd>{image.width} × {image.height} px</dd><dt>Шрифт</dt><dd>{image.fontSize} px</dd><dt>Цвет фона</dt><dd>{image.background}</dd><dt>Цвет текста</dt><dd>{image.color}</dd></dl><ImageActions image={image} detail /><a className="button secondary external-link" href={getApiUrl(image)} target="_blank" rel="noreferrer">Открыть оригинал в DummyJSON ↗</a></div></article>
  </>;
}
