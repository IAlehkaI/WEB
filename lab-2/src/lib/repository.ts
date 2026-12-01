import 'server-only';

import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { revalidateTag, unstable_cache } from 'next/cache';
import { isImageDraft, type DynamicImage, type ImageDraft } from './images';

// DummyJSON renders images but has no image-list/CRUD API. This application
// owns its catalog in .data/images.json; quotes only seed it on the first request.
// This store requires persistent writable storage and a single Node.js process.
const storePath = path.join(process.cwd(), '.data', 'images.json');
const cacheTag = 'images';
let pending: Promise<unknown> = Promise.resolve();

export type ImageMutation =
  | { type: 'create'; draft: ImageDraft }
  | { type: 'update'; id: string; draft: ImageDraft }
  | { type: 'delete'; id: string };

export interface ImageListOptions {
  query?: string;
  page?: number;
  limit?: number;
}

export interface ImageListResult {
  images: DynamicImage[];
  total: number;
  page: number;
  limit: number;
}

function serialize<T>(operation: () => Promise<T>): Promise<T> {
  const result = pending.then(operation);
  pending = result.catch(() => undefined);
  return result;
}

function hasCode(error: unknown, code: string): boolean {
  return error instanceof Error && 'code' in error && error.code === code;
}

function validId(id: unknown): id is string {
  return typeof id === 'string' && id.trim().length > 0 && id.length <= 128;
}

function copyDraft(draft: ImageDraft): ImageDraft {
  return {
    title: draft.title.trim(), text: draft.text,
    width: draft.width, height: draft.height,
    background: draft.background, color: draft.color, fontSize: draft.fontSize,
  };
}

async function fetchInitialCatalog(): Promise<DynamicImage[]> {
  let payload: unknown;
  try {
    const response = await fetch('http://127.0.0.1:8888/quotes?limit=40', {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10_000),
      redirect: 'error',
    });
    if (!response.ok) {
      throw new Error(`Quotes service returned HTTP ${response.status}.`);
    }
    payload = await response.json();
  } catch (cause) {
    throw new Error('Could not initialize the image catalog from the quotes service (10-second timeout).', { cause });
  }

  if (!payload || typeof payload !== 'object' || !('quotes' in payload)
    || !Array.isArray(payload.quotes) || payload.quotes.length === 0 || payload.quotes.length > 40) {
    throw new Error('Quotes service returned an invalid catalog: expected 1–40 quotes.');
  }

  const ids = new Set<number>();
  return payload.quotes.map((value: unknown, index: number) => {
    if (!value || typeof value !== 'object') {
      throw new Error(`Quotes service returned an invalid quote at index ${index}.`);
    }
    const quote = value as Record<string, unknown>;
    if (typeof quote.id !== 'number' || !Number.isSafeInteger(quote.id) || quote.id < 1
      || ids.has(quote.id) || typeof quote.author !== 'string'
      || typeof quote.quote !== 'string' || !quote.quote.trim()) {
      throw new Error(`Quotes service returned invalid or duplicate quote data at index ${index}.`);
    }
    ids.add(quote.id);
    const hue = (index * 137) % 360;
    const channel = (offset: number) => Math.round(215 + 25 * Math.cos((hue + offset) * Math.PI / 180))
      .toString(16).padStart(2, '0');
    const draft: ImageDraft = {
      title: (quote.author.trim() || `Изображение ${index + 1}`).slice(0, 80),
      text: quote.quote.slice(0, 100),
      width: 800 + (index % 3) * 200,
      height: 600 + (index % 2) * 200,
      background: `#${channel(0)}${channel(120)}${channel(240)}`,
      color: '#303a32',
      fontSize: 36 + (index % 4) * 8,
    };
    if (!isImageDraft(draft)) throw new Error(`Quote ${quote.id} could not be converted to an image.`);
    return { id: `quote-${quote.id}`, ...draft };
  });
}

async function writeCatalog(images: DynamicImage[]): Promise<void> {
  const temporaryPath = `${storePath}.${randomUUID()}.tmp`;
  try {
    await mkdir(path.dirname(storePath), { recursive: true });
    await writeFile(temporaryPath, `${JSON.stringify(images, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' });
    await rename(temporaryPath, storePath);
  } catch (cause) {
    throw new Error('Could not persist the image catalog. Check that .data is writable.', { cause });
  } finally {
    await unlink(temporaryPath).catch(() => undefined);
  }
}

// Only call while holding serialize(): initialization and mutations share a lock.
async function loadCatalog(): Promise<DynamicImage[]> {
  let contents: string;
  try {
    contents = await readFile(storePath, 'utf8');
  } catch (cause) {
    if (!hasCode(cause, 'ENOENT')) {
      throw new Error('Could not read the image catalog from .data/images.json.', { cause });
    }
    const images = await fetchInitialCatalog();
    await writeCatalog(images);
    return images;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(contents);
  } catch (cause) {
    throw new Error('The image catalog contains invalid JSON; existing data was not overwritten.', { cause });
  }
  const ids = new Set<string>();
  if (!Array.isArray(parsed) || !parsed.every((image: unknown) => {
    if (!isImageDraft(image) || !('id' in image) || !validId(image.id) || ids.has(image.id)) return false;
    ids.add(image.id);
    return true;
  })) {
    throw new Error('The image catalog contains invalid or duplicate images; existing data was not overwritten.');
  }
  return parsed as DynamicImage[];
}

const readCatalog: () => Promise<DynamicImage[]> = unstable_cache(
  () => serialize(loadCatalog),
  ['image-catalog-local-v2'],
  { revalidate: 60, tags: [cacheTag] },
);

export async function listImages({ query = '', page = 1, limit = 12 }: ImageListOptions = {}): Promise<ImageListResult> {
  if (typeof query !== 'string' || query.length > 100
    || !Number.isInteger(page) || page < 1 || page > 10_000
    || !Number.isInteger(limit) || limit < 1 || limit > 24) {
    throw new Error('Invalid catalog query: q must be at most 100 characters, page 1–10000, and limit 1–24.');
  }
  const needle = query.trim().toLocaleLowerCase();
  const catalog = await readCatalog();
  const matches = catalog.filter(image => !needle
    || `${image.title}\n${image.text}`.toLocaleLowerCase().includes(needle));
  return {
    images: matches.slice((page - 1) * limit, page * limit),
    total: matches.length, page, limit,
  };
}

export async function getImage(id: string): Promise<DynamicImage | null> {
  if (!validId(id)) throw new Error('Image id must be a non-empty string of at most 128 characters.');
  return (await readCatalog()).find(image => image.id === id) ?? null;
}

export async function mutateImage(input: ImageMutation): Promise<DynamicImage | null> {
  if (!input || typeof input !== 'object'
    || !['create', 'update', 'delete'].includes(input.type)) {
    throw new Error('Invalid image mutation type.');
  }
  if (input.type !== 'create' && !validId(input.id)) {
    throw new Error('Image id must be a non-empty string of at most 128 characters.');
  }
  if (input.type !== 'delete' && !isImageDraft(input.draft)) {
    throw new Error('Invalid image draft: check title, text, dimensions, colors, and font size.');
  }

  return serialize(async () => {
    const images = await loadCatalog();
    let image: DynamicImage | null = null;
    if (input.type === 'create') {
      image = { id: randomUUID(), ...copyDraft(input.draft) };
      images.unshift(image);
    } else {
      const index = images.findIndex(item => item.id === input.id);
      if (index === -1) return null;
      if (input.type === 'delete') {
        images.splice(index, 1);
      } else {
        image = { id: input.id, ...copyDraft(input.draft) };
        images[index] = image;
      }
    }
    await writeCatalog(images);
    revalidateTag(cacheTag, { expire: 0 });
    return image;
  });
}
