export interface DynamicImage {
  id: string;
  title: string;
  text: string;
  width: number;
  height: number;
  background: string;
  color: string;
  fontSize: number;
}

export type ImageDraft = Omit<DynamicImage, 'id'>;

export const emptyDraft: ImageDraft = {
  title: '', text: 'Hello, world!', width: 800, height: 600,
  background: '#dce8df', color: '#244b3e', fontSize: 48,
};

export const initialImages: DynamicImage[] = [
  { ...emptyDraft, id: 'seed-1', title: 'Тихое утро', text: 'Slow mornings', background: '#dce8df', color: '#244b3e' },
  { ...emptyDraft, id: 'seed-2', title: 'Тёплый акцент', text: 'Stay curious.', background: '#f1d3ba', color: '#854321', width: 1200, height: 800, fontSize: 64 },
  { ...emptyDraft, id: 'seed-3', title: 'После полуночи', text: 'Less, but better.', background: '#293d4a', color: '#e3ecdf', width: 900, height: 900 },
  { ...emptyDraft, id: 'seed-4', title: 'Сиреневый момент', text: 'Make space.', background: '#e6dff0', color: '#635078', width: 1000, height: 700 },
];

export function isImageDraft(value: unknown): value is ImageDraft {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.title === 'string' && item.title.trim().length > 0 && item.title.length <= 80
    && typeof item.text === 'string' && item.text.length <= 100
    && ['width', 'height'].every(key => typeof item[key] === 'number'
      && Number.isInteger(item[key]) && item[key] >= 100 && item[key] <= 2000)
    && typeof item.fontSize === 'number' && Number.isInteger(item.fontSize)
    && item.fontSize >= 12 && item.fontSize <= 120
    && ['background', 'color'].every(key => typeof item[key] === 'string' && /^#[0-9a-f]{6}$/i.test(item[key]));
}

// Параметры соответствуют DummyJSON Image, но превью не требует сети.
export function getApiUrl(image: ImageDraft): string {
  const query = new URLSearchParams({ text: image.text, fontSize: String(image.fontSize) });
  return `https://dummyjson.com/image/${image.width}x${image.height}/${image.background.slice(1)}/${image.color.slice(1)}?${query}`;
}

export function getPreviewUrl(image: ImageDraft): string {
  const escape = (value: string) => value.replace(/[<>&"']/g, char => (
    { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[char]!
  ));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${image.width}" height="${image.height}" viewBox="0 0 ${image.width} ${image.height}"><rect width="100%" height="100%" fill="${image.background}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${image.color}" font-family="Arial, sans-serif" font-size="${image.fontSize}">${escape(image.text)}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
