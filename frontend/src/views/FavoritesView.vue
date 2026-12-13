<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { FavoritesApi, errorMessage, type RouteItem } from '@/api';
import RouteCard from '@/components/RouteCard.vue';
import { useUiStore } from '@/stores/ui';

const ui = useUiStore();
const items = ref<RouteItem[]>([]);
const loading = ref(true);

async function load() {
  loading.value = true;
  try {
    items.value = await FavoritesApi.list();
  } catch (e) {
    ui.push('error', errorMessage(e));
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<template>
  <div class="wrap my">
    <header class="my__head">
      <div>
        <h1 class="h1">Избранное</h1>
        <p class="muted">Маршруты, которые вы сохранили сердечком. Список обновляется сразу после действий.</p>
      </div>
      <router-link to="/" class="btn btn--ghost">← В каталог</router-link>
    </header>

    <div v-if="loading" class="skeletons"><div v-for="i in 3" :key="i" class="skeleton"></div></div>
    <div v-else-if="!items.length" class="empty">
      <h3>Пока пусто</h3>
      <p>Нажмите сердечко на карточке маршрута, чтобы сохранить его здесь.</p>
      <router-link to="/" class="btn btn--amber">Подобрать маршрут</router-link>
    </div>
    <div v-else class="cards">
      <RouteCard v-for="r in items" :key="r.id" :route="r" />
    </div>
  </div>
</template>