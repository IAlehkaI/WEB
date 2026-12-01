export default function Loading() {
  return <div className="collection" aria-busy="true" role="status"><p>Загрузка страницы…</p><div className="image-grid">{Array.from({ length: 8 }, (_, i) => <div className="skeleton" key={i} />)}</div></div>;
}
