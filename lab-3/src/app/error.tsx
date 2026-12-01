'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="empty-state"><h1>Не удалось загрузить страницу</h1><p>Проверьте доступ к DummyJSON и повторите попытку. Существующие данные не перезаписываются при ошибке.</p><button className="button primary" onClick={reset}>Попробовать снова</button></section>;
}
