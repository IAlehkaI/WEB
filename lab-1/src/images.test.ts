import { describe, expect, it } from 'vitest';
import { emptyDraft, getApiUrl, getPreviewUrl, initialImages, isImageDraft } from './images';

describe('модель динамического изображения', () => {
  const valid = { ...emptyDraft, title: 'Пример' };

  it('принимает корректные записи и демонстрационные данные', () => {
    expect(isImageDraft(valid)).toBe(true);
    expect(initialImages.every(isImageDraft)).toBe(true);
  });

  it.each([
    { title: '' }, { title: '   ' }, { title: 'a'.repeat(81) },
    { text: 'a'.repeat(101) }, { width: 99 }, { height: 2001 },
    { width: 500.5 }, { fontSize: 11 }, { fontSize: 121 },
    { background: 'red' }, { color: '#fff' },
  ])('отклоняет некорректные параметры %o', change => {
    expect(isImageDraft({ ...valid, ...change })).toBe(false);
  });

  it('отклоняет значения, не являющиеся объектами', () => {
    expect(isImageDraft(null)).toBe(false);
    expect(isImageDraft('image')).toBe(false);
  });

  it('строит совместимый с DummyJSON URL и кодирует текст', () => {
    const url = new URL(getApiUrl({ ...valid, text: 'Привет & React?' }));
    expect(url.origin).toBe('https://dummyjson.com');
    expect(url.pathname).toBe('/image/800x600/dce8df/244b3e');
    expect(url.searchParams.get('text')).toBe('Привет & React?');
    expect(url.searchParams.get('fontSize')).toBe('48');
  });

  it('создаёт локальный SVG и экранирует пользовательский текст', () => {
    const url = getPreviewUrl({ ...valid, text: '<hello> & "world"' });
    expect(url.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
    const svg = decodeURIComponent(url.split(',')[1]);
    expect(svg).toContain('&lt;hello&gt; &amp; &quot;world&quot;');
    expect(svg).toContain('width="800" height="600"');
    expect(svg).not.toContain('<hello>');
  });
});
