import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('../app/actions', () => ({ submitImage: vi.fn() }));
import { submitImage } from '../app/actions';
import { ImageActions, CreateButton } from './ImageActions';
import { AuthProvider } from './AuthProvider';
import { emptyDraft } from '../lib/images';
import type { Role } from '../lib/permissions';

const image = { ...emptyDraft, title: 'Обложка', id: 'image-1' };
function renderActions(role: Role | null) {
  return render(<AuthProvider user={role ? { id: role, email: `${role}@example.test`, name: 'Тест', role } : null}><ImageActions image={image} /></AuthProvider>);
}

beforeEach(() => vi.clearAllMocks());

describe('ImageActions — права доступа в интерфейсе', () => {
  it('пользователь может редактировать, но не видит удаление', () => {
    renderActions('user');
    expect(screen.getByRole('link', { name: 'Редактировать' })).toHaveAttribute('href', '/images/image-1/edit');
    expect(screen.queryByRole('button', { name: 'Удалить' })).not.toBeInTheDocument();
  });

  it('администратор видит удаление и вызывает его после подтверждения', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(submitImage).mockResolvedValue({ ok: true, image: null });
    renderActions('admin');
    await user.click(screen.getByRole('button', { name: 'Удалить' }));
    await waitFor(() => expect(submitImage).toHaveBeenCalledWith({ type: 'delete', id: image.id }));
  });

  it('анонимный посетитель не видит изменения и удаления', () => {
    renderActions(null);
    expect(screen.queryByRole('link', { name: 'Редактировать' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Удалить' })).not.toBeInTheDocument();
  });

  it('отмена подтверждения не удаляет запись', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderActions('admin');
    await user.click(screen.getByRole('button', { name: 'Удалить' }));
    expect(submitImage).not.toHaveBeenCalled();
  });

  it('показывает серверный отказ в доступе', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(submitImage).mockResolvedValue({ ok: false, error: 'Недостаточно прав доступа.', status: 403 });
    renderActions('admin');
    await user.click(screen.getByRole('button', { name: 'Удалить' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Недостаточно прав доступа.');
  });

  it('предлагает анонимному пользователю вход вместо создания', () => {
    render(<AuthProvider user={null}><CreateButton /></AuthProvider>);
    expect(screen.getByRole('link', { name: 'Войдите, чтобы создать изображение' })).toHaveAttribute('href', '/login');
  });
});
