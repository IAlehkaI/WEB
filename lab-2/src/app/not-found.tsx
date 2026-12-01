import Link from 'next/link';

export default function NotFound() {
  return <section className="empty-state"><h1>Изображение не найдено</h1><p>Возможно, запись уже удалена.</p><Link className="button secondary" href="/">Вернуться к коллекции</Link></section>;
}
