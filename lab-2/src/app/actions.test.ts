import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../lib/repository', () => ({ mutateImage: vi.fn() }));
import { mutateImage } from '../lib/repository';
import { emptyDraft } from '../lib/images';
import { submitImage } from './actions';

const mutate = vi.mocked(mutateImage);
beforeEach(() => vi.clearAllMocks());

describe('Server Function submitImage', () => {
  it('возвращает созданную запись', async () => {
    const draft = { ...emptyDraft, title: 'Новое изображение' };
    const image = { ...draft, id: 'new-id' };
    mutate.mockResolvedValue(image);
    expect(await submitImage({ type: 'create', draft })).toEqual({ ok: true, image });
    expect(mutate).toHaveBeenCalledWith({ type: 'create', draft });
  });

  it('делегирует редактирование общему слою', async () => {
    const draft = { ...emptyDraft, title: 'Изменено' };
    mutate.mockResolvedValue({ ...draft, id: 'existing-id' });
    expect((await submitImage({ type: 'update', id: 'existing-id', draft })).ok).toBe(true);
    expect(mutate).toHaveBeenCalledWith({ type: 'update', id: 'existing-id', draft });
  });

  it('делегирует удаление общему слою', async () => {
    mutate.mockResolvedValue(null);
    expect(await submitImage({ type: 'delete', id: 'existing-id' })).toEqual({ ok: true, image: null });
    expect(mutate).toHaveBeenCalledWith({ type: 'delete', id: 'existing-id' });
  });

  it('возвращает сериализуемую ошибку мутации', async () => {
    mutate.mockRejectedValue(new Error('Не удалось записать данные'));
    expect(await submitImage({ type: 'delete', id: 'id' })).toEqual({ ok: false, error: 'Не удалось записать данные' });
  });
});
