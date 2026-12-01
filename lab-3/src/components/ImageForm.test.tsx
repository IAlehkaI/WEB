import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ImageForm } from './ImageForm';
import { emptyDraft } from '../lib/images';

const image = { ...emptyDraft, id: 'image-1', title: 'Тестовая обложка', text: 'Привет, React!' };

describe('ImageForm — пользовательские сценарии', () => {
  it('показывает переданные данные записи', () => {
    render(<ImageForm inline image={image} onSave={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByLabelText('Название')).toHaveValue(image.title);
    expect(screen.getByLabelText('Текст на изображении')).toHaveValue(image.text);
    expect(screen.getByLabelText('Ширина, px')).toHaveValue(800);
  });

  it('показывает Zod-ошибку рядом с пустым названием', async () => {
    const user = userEvent.setup();
    const save = vi.fn();
    render(<ImageForm inline image={null} onSave={save} onClose={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: 'Добавить изображение' }));
    expect(await screen.findByText('Введите название')).toBeVisible();
    expect(save).not.toHaveBeenCalled();
  });

  it('проверяет предметное правило цвета текста', async () => {
    const user = userEvent.setup();
    const save = vi.fn();
    render(<ImageForm inline image={{ ...image, color: image.background }} onSave={save} onClose={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: 'Сохранить изменения' }));
    expect(await screen.findByText('Цвет текста должен отличаться от фона')).toBeVisible();
    expect(save).not.toHaveBeenCalled();
  });

  it('передаёт корректные данные обработчику', async () => {
    const user = userEvent.setup();
    const save = vi.fn().mockResolvedValue(undefined);
    render(<ImageForm inline image={null} onSave={save} onClose={vi.fn()} />);
    await user.type(screen.getByLabelText('Название'), 'Новая картинка');
    await user.click(screen.getByRole('button', { name: 'Добавить изображение' }));
    await waitFor(() => expect(save).toHaveBeenCalledWith({ ...emptyDraft, title: 'Новая картинка' }, undefined));
  });

  it('показывает ошибку сервера и разрешает повторить сохранение', async () => {
    const user = userEvent.setup();
    render(<ImageForm inline image={image} onSave={vi.fn().mockRejectedValue(new Error('Недостаточно прав доступа.'))} onClose={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: 'Сохранить изменения' }));
    expect(await screen.findByText('Недостаточно прав доступа.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Сохранить изменения' })).toBeEnabled();
  });
});
