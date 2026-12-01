'use client';

import { create } from 'zustand';
import type { DynamicImage } from './images';

type Editor = { image: DynamicImage | null } | null;
interface UiState {
  editor: Editor;
  notice: string;
  revision: number;
  openEditor: (image?: DynamicImage) => void;
  closeEditor: () => void;
  complete: (notice: string) => void;
}

// Store содержит только состояние интерфейса. Серверные записи не дублируются.
export const useUiStore = create<UiState>(set => ({
  editor: null, notice: '', revision: 0,
  openEditor: (image = undefined) => set({ editor: { image: image ?? null } }),
  closeEditor: () => set({ editor: null }),
  complete: notice => set(state => ({ editor: null, notice, revision: state.revision + 1 })),
}));
