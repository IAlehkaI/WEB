import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('../lib/repository', () => ({ mutateImage: vi.fn() }));
vi.mock('../lib/auth', () => {
  class AccessError extends Error { constructor(public status: 401 | 403) { super(status === 401 ? 'Необходимо войти в систему.' : 'Недостаточно прав доступа.'); } }
  return { AccessError, requireUser: vi.fn(), requireAdmin: vi.fn() };
});
import { mutateImage } from '../lib/repository';
import { requireUser, requireAdmin, AccessError } from '../lib/auth';
import { emptyDraft } from '../lib/images';
import { submitImage } from './actions';

beforeEach(() => { vi.clearAllMocks(); vi.mocked(requireUser).mockResolvedValue({ id: 'user', name: 'Тест', email: 'u@example.test', role: 'user' }); vi.mocked(requireAdmin).mockResolvedValue({ id: 'admin', name: 'Админ', email: 'a@example.test', role: 'admin' }); });

describe('Server Function — серверная защита', () => {
  it('анонимный вызов отклоняется до мутации', async () => {
    vi.mocked(requireUser).mockRejectedValue(new AccessError(401));
    expect(await submitImage({ type: 'create', draft: { ...emptyDraft, title: 'Тест' } })).toMatchObject({ ok: false, status: 401 });
    expect(mutateImage).not.toHaveBeenCalled();
  });
  it('обычный пользователь не может вызвать удаление напрямую', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new AccessError(403));
    expect(await submitImage({ type: 'delete', id: 'one' })).toMatchObject({ ok: false, status: 403 });
    expect(mutateImage).not.toHaveBeenCalled();
  });
  it('Zod отклоняет неверные данные до записи', async () => {
    expect(await submitImage({ type: 'create', draft: { ...emptyDraft, title: '' } })).toMatchObject({ ok: false, status: 400 });
    expect(mutateImage).not.toHaveBeenCalled();
  });
  it('пользователь создаёт запись с нормализованными данными', async () => {
    const draft = { ...emptyDraft, title: 'Тест' };
    vi.mocked(mutateImage).mockResolvedValue({ ...draft, id: 'one' });
    expect(await submitImage({ type: 'create', draft })).toEqual({ ok: true, image: { ...draft, id: 'one' } });
    expect(requireAdmin).not.toHaveBeenCalled();
  });
  it('администратор может удалить запись', async () => {
    vi.mocked(mutateImage).mockResolvedValue(null);
    expect(await submitImage({ type: 'delete', id: 'one' })).toEqual({ ok: true, image: null });
    expect(requireAdmin).toHaveBeenCalled();
  });
});
