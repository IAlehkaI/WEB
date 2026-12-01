import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RemoteImage } from './RemoteImage';
import { emptyDraft, getApiUrl, getPreviewUrl } from '../lib/images';

const image = { ...emptyDraft, title: 'Обложка' };
function remoteImage(container: HTMLElement) {
  return container.querySelector('img[src^="http://127.0.0.1:8888/"]')!;
}

afterEach(() => vi.useRealTimers());

describe('RemoteImage', () => {
  it('показывает локальный предпросмотр до загрузки внешней картинки', () => {
    const { container } = render(<RemoteImage image={image} />);
    expect(screen.getByRole('img')).toHaveAttribute('src', getPreviewUrl(image));
    expect(remoteImage(container)).toHaveAttribute('src', getApiUrl(image));
    fireEvent.load(remoteImage(container));
    expect(screen.getByRole('img')).toHaveAttribute('src', getApiUrl(image));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('сохраняет предпросмотр при сетевой ошибке и позволяет повторить загрузку', () => {
    const { container } = render(<RemoteImage image={image} />);
    fireEvent.error(remoteImage(container));
    expect(screen.getByRole('status')).toHaveTextContent('не удалось загрузить');
    expect(screen.getByRole('img')).toHaveAttribute('src', getPreviewUrl(image));
    expect(remoteImage(container)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Повторить загрузку' }));
    expect(remoteImage(container)).toHaveAttribute('src', `${getApiUrl(image)}&retry=1`);
    fireEvent.load(remoteImage(container));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('останавливает зависшую загрузку через 10 секунд', () => {
    vi.useFakeTimers();
    const { container } = render(<RemoteImage image={image} />);
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByRole('button', { name: 'Повторить загрузку' })).toBeInTheDocument();
    expect(remoteImage(container)).toBeNull();
  });

  it('заново загружает изображение при изменении параметров', () => {
    const { container, rerender } = render(<RemoteImage image={image} />);
    fireEvent.error(remoteImage(container));
    const updated = { ...image, text: 'Другой текст' };
    rerender(<RemoteImage image={updated} />);
    expect(remoteImage(container)).toHaveAttribute('src', getApiUrl(updated));
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('очищает таймер при размонтировании', () => {
    vi.useFakeTimers();
    const { unmount } = render(<RemoteImage image={image} />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
