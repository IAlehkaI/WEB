import { beforeEach, describe, expect, it } from 'vitest';
import { emptyDraft } from './images';
import { useUiStore } from './store';

beforeEach(() => useUiStore.setState({ editor: null, notice: '', revision: 0 }));

describe('Zustand UI store', () => {
  it('открывает новый редактор и закрывает его', () => {
    useUiStore.getState().openEditor();
    expect(useUiStore.getState().editor).toEqual({ image: null });
    useUiStore.getState().closeEditor();
    expect(useUiStore.getState().editor).toBeNull();
  });

  it('передаёт запись в редактор и сообщает об успешной мутации', () => {
    const image = { ...emptyDraft, title: 'Тест', id: 'one' };
    useUiStore.getState().openEditor(image);
    expect(useUiStore.getState().editor?.image).toEqual(image);
    useUiStore.getState().complete('Сохранено');
    expect(useUiStore.getState()).toMatchObject({ editor: null, notice: 'Сохранено', revision: 1 });
  });
});
