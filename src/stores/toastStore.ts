import { create } from 'zustand';
import type { IconName } from '../types/icon';

export interface Toast {
  id: number;
  kind: 'achievement' | 'info' | 'success' | 'warning';
  title: string;
  body?: string;
  icon?: IconName;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
}

interface ToastState {
  toasts: Toast[];
  push: (t: Omit<Toast, 'id'>) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToasts = create<ToastState>()((set, get) => ({
  toasts: [],
  push: (t) => {
    const id = nextId++;
    set({ toasts: [...get().toasts.slice(-2), { ...t, id }] });
    window.setTimeout(() => get().dismiss(id), t.kind === 'achievement' ? 5200 : 3800);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((x) => x.id !== id) }),
}));
