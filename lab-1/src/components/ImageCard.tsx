import { getApiUrl, getPreviewUrl, type DynamicImage } from '../images';

interface ImageCardProps {
  image: DynamicImage;
  onEdit: (image: DynamicImage) => void;
  onDelete: (image: DynamicImage) => void;
}

export function ImageCard({ image, onEdit, onDelete }: ImageCardProps) {
  return (
    <article className="image-card">
      <div className="card-preview" style={{ backgroundColor: image.background }}>
        <img src={getPreviewUrl(image)} alt={image.text || image.title} />
        <a className="download" href={getPreviewUrl(image)} download={`${image.title}.svg`} aria-label={`Скачать «${image.title}» в SVG`} title="Скачать SVG">↓</a>
      </div>
      <div className="card-body">
        <div className="card-heading"><h3>{image.title}</h3><span className="color-dot" style={{ backgroundColor: image.background }} /></div>
        <p className="image-meta">{image.width} × {image.height} <span>·</span> {image.fontSize} px</p>
        <div className="card-actions">
          <button className="text-button" onClick={() => onEdit(image)}>Редактировать <span aria-hidden="true">↗</span></button>
          <button className="text-button danger" onClick={() => onDelete(image)}>Удалить</button>
        </div>
        <a className="api-link" href={getApiUrl(image)} target="_blank" rel="noreferrer">Открыть в DummyJSON ↗</a>
      </div>
    </article>
  );
}
