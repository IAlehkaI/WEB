import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../lib/repository', () => ({ listImages: vi.fn() }));
import { listImages } from '../../../lib/repository';
import { GET } from './route';

const mockedList = vi.mocked(listImages);

beforeEach(() => vi.clearAllMocks());

describe('GET /api/images', () => {
  it('передаёт поиск и пагинацию в repository', async () => {
    const result = { images: [], total: 0, page: 2, limit: 8 };
    mockedList.mockResolvedValue(result);
    const response = await GET(new Request('http://localhost/api/images?q=hello&page=2&limit=8'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(result);
    expect(mockedList).toHaveBeenCalledWith({ query: 'hello', page: 2, limit: 8 });
  });

  it.each(['page=0', 'page=1.5', 'page=abc', 'limit=25', 'limit=-1', 'page=10001', `q=${'a'.repeat(101)}`])('отклоняет неверный запрос %s', async query => {
    const response = await GET(new Request(`http://localhost/api/images?${query}`));
    expect(response.status).toBe(400);
    expect(mockedList).not.toHaveBeenCalled();
  });

  it('различает пустой результат и ошибку', async () => {
    mockedList.mockRejectedValue(new Error('Нет доступа к API'));
    const response = await GET(new Request('http://localhost/api/images'));
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: 'Не удалось загрузить каталог. Проверьте соединение и повторите запрос.' });
  });
});
