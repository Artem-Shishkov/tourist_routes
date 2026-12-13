<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { errorMessage } from '@/api';
import { useAuthStore } from '@/stores/auth';
import { useFavoritesStore } from '@/stores/favorites';
import { useUiStore } from '@/stores/ui';

const props = withDefaults(defineProps<{ routeId: number; size?: 'sm' | 'md' }>(), { size: 'md' });
const auth = useAuthStore();
const favorites = useFavoritesStore();
const ui = useUiStore();
const router = useRouter();

onMounted(() => void favorites.ensure());

async function onClick() {
  if (!auth.isAuthed) {
    ui.push('info', 'Войдите, чтобы сохранять маршруты в избранное');
    void router.push('/login');
    return;
  }
  try {
    const added = await favorites.toggle(props.routeId);
    ui.push('success', added ? 'Добавлено в избранное' : 'Убрано из избранного');
  } catch (e) {
    ui.push('error', errorMessage(e));
  }
}
</script>

<template>
  <button
    type="button"
    class="fav"
    :class="[`fav--${size}`, { on: favorites.has(routeId) }]"
    :aria-label="favorites.has(routeId) ? 'Убрать из избранного' : 'В избранное'"
    :title="favorites.has(routeId) ? 'Убрать из избранного' : 'В избранное'"
    @click.prevent.stop="onClick"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s-7.5-4.7-10-9.3C.4 8.6 2.3 5 5.8 5c2 0 3.4 1.1 4.2 2.4h4c.8-1.3 2.2-2.4 4.2-2.4 3.5 0 5.4 3.6 3.8 6.7C19.5 16.3 12 21 12 21z" />
    </svg>
  </button>
</template>

<style scoped>
.fav {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(244, 239, 230, 0.25);
  background: rgba(8, 28, 21, 0.65);
  backdrop-filter: blur(6px);
  color: var(--cream-100);
  cursor: pointer;
  transition: transform 0.15s, background 0.2s, color 0.2s, border-color 0.2s;
}
.fav svg {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  transition: fill 0.2s;
}
.fav--sm {
  width: 32px;
  height: 32px;
}
.fav--sm svg {
  width: 16px;
  height: 16px;
}
.fav:hover {
  transform: scale(1.1);
  border-color: var(--sunset-500);
  color: var(--sunset-500);
}
.fav.on {
  background: rgba(226, 87, 43, 0.2);
  border-color: var(--sunset-500);
  color: var(--sunset-500);
}
.fav.on svg {
  fill: var(--sunset-500);
  animation: fav-pop 0.3s;
}
@keyframes fav-pop {
  40% {
    transform: scale(1.3);
  }
}
</style>