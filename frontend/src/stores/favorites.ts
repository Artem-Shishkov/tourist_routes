import { defineStore } from 'pinia';
import { ref } from 'vue';
import { FavoritesApi } from '@/api';
import { useAuthStore } from '@/stores/auth';

export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref<number[]>([]);
  const loaded = ref(false);
  const authed = ref(false);
  const auth = useAuthStore();

  async function ensure() {
    const isAuthed = auth.isAuthed;
    if (isAuthed !== authed.value) {
      authed.value = isAuthed;
      loaded.value = false;
      ids.value = [];
    }
    if (!isAuthed) {
      loaded.value = true;
      return;
    }
    if (loaded.value) return;
    try {
      ids.value = await FavoritesApi.ids();
    } catch {
      ids.value = [];
    }
    loaded.value = true;
  }

  function has(id: number): boolean {
    return ids.value.includes(id);
  }

  async function toggle(id: number): Promise<boolean> {
    const was = has(id);
    ids.value = was ? ids.value.filter((x) => x !== id) : [...ids.value, id];
    try {
      if (was) await FavoritesApi.remove(id);
      else await FavoritesApi.add(id);
      return !was;
    } catch (e) {
      ids.value = was ? [...ids.value, id] : ids.value.filter((x) => x !== id);
      throw e;
    }
  }

  return { ids, loaded, ensure, has, toggle };
});