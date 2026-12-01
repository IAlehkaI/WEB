import { Gallery } from '../components/Gallery';
import { CreateButton } from '../components/ImageActions';

export default function HomePage() {
  return <>
    <section className="page-heading"><div><p className="eyebrow">РАБОЧЕЕ ПРОСТРАНСТВО</p><h1>Динамические изображения</h1><p className="page-description">Изображения из API. Создавайте, редактируйте и сохраняйте свои варианты.</p></div><CreateButton /></section>
    <Gallery />
  </>;
}
