import { useEffect, useState } from 'react';
import { initialImages, isImageDraft, type DynamicImage, type ImageDraft } from './images';

const STORAGE_KEY = 'forma-images-v1';

function readImages(): DynamicImage[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return initialImages;
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return initialImages;
    const ids = new Set<string>();
    if (!parsed.every(item => {
      if (!isImageDraft(item) || !('id' in item) || typeof item.id !== 'string' || !item.id || ids.has(item.id)) return false;
      ids.add(item.id);
      return true;
    })) return initialImages;
    return parsed as DynamicImage[];
  } catch {
    return initialImages;
  }
}

export function useImages() {
  const [images, setImages] = useState<DynamicImage[]>(readImages);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
      setStorageError('');
    } catch {
      setStorageError('Не удалось сохранить данные в браузере. Изменения доступны до перезагрузки страницы.');
    }
  }, [images]);

  function saveImage(draft: ImageDraft, id?: string) {
    if (!isImageDraft(draft)) return;
    setImages(current => id
      ? current.map(image => image.id === id ? { ...draft, id } : image)
      : [...current, { ...draft, id: crypto.randomUUID() }]);
  }

  function deleteImage(id: string) {
    setImages(current => current.filter(image => image.id !== id));
  }

  return { images, storageError, saveImage, deleteImage };
}
