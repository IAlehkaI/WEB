import { imageCreateSchema } from './schemas';
import type { DynamicImage, ImageDraft } from './schemas';
export type { DynamicImage, ImageDraft } from './schemas';

export const emptyDraft: ImageDraft = {
  title: '', text: 'Hello, world!', width: 800, height: 600,
  background: '#dce8df', color: '#244b3e', fontSize: 48,
};



export function isImageDraft(value: unknown): value is ImageDraft {
  return imageCreateSchema.safeParse(value).success;
}

// Параметры соответствуют DummyJSON Image; локальный SVG также служит резервным просмотром.
export function getApiUrl(image: ImageDraft): string {
  const query = new URLSearchParams({ text: image.text, fontSize: String(image.fontSize) });
  return `http://127.0.0.1:8888/image/${image.width}x${image.height}/${image.background.slice(1)}/${image.color.slice(1)}?${query}`;
}

export function getPreviewUrl(image: ImageDraft): string {
  const escape = (value: string) => value.replace(/[<>&"']/g, char => (
    { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[char]!
  ));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${image.width}" height="${image.height}" viewBox="0 0 ${image.width} ${image.height}"><rect width="100%" height="100%" fill="${image.background}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${image.color}" font-family="Arial, sans-serif" font-size="${image.fontSize}">${escape(image.text)}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
