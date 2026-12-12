import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface Toast {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
  action?: { label: string; run: () => void };
}

let seq = 1;

export const useUiStore = defineStore('ui', () => {
  const toasts = ref<Toast[]>([]);

  function dismiss(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  function push(type: Toast['type'], text: string, action?: Toast['action']) {
    const id = seq++;
    toasts.value.push({ id, type, text, action });
    window.setTimeout(() => dismiss(id), action ? 8000 : 4200);
  }

  return { toasts, push, dismiss };
});