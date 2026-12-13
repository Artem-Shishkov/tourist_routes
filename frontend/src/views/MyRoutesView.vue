<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RoutesApi, errorMessage, type Point, type RouteItem } from '@/api';
import ConfirmModal from '@/components/ConfirmModal.vue';
import { useUiStore } from '@/stores/ui';
import { DIFFICULTY_LABEL, STATUS_LABEL, formatDate, formatDuration } from '@/utils';

const ui = useUiStore();
const items = ref<RouteItem[]>([]);
const loading = ref(true);
const toDelete = ref<RouteItem | null>(null);
const busyId = ref<number | null>(null);

async function load() {
  loading.value = true;
  try {
    items.value = await RoutesApi.my();
  } catch (e) {
    ui.push('error', errorMessage(e));
  } finally {
    loading.value = false;
  }
}

async function togglePublish(r: RouteItem) {
  const prev = r.status;
  busyId.value = r.id;
  r.status = prev === 'published' ? 'draft' : 'published';
  try {
    const updated = prev === 'published' ? await RoutesApi.unpublish(r.id) : await RoutesApi.publish(r.id);
    Object.assign(r, updated);
    ui.push('success', updated.status === 'published' ? 'Опубликовано' : 'Снято с публикации');
  } catch (e) {
    r.status = prev;
    ui.push('error', errorMessage(e));
  } finally {
    busyId.value = null;
  }
}

async function remove() {
  const r = toDelete.value;
  if (!r) return;
  toDelete.value = null;
  let points: Point[] = [];
  try {
    points = (await RoutesApi.myOne(r.id)).points ?? [];
  } catch { /* точки не критичны для отмены */ }
  const snapshot = { ...r, points };
  try {
    await RoutesApi.remove(r.id);
    items.value = items.value.filter((x) => x.id !== r.id);
    ui.push('success', `Маршрут «${r.title}» удалён`, {
      label: 'Отменить',
      run: () => void restore(snapshot),
    });
  } catch (e) {
    ui.push('error', errorMessage(e));
  }
}

async function restore(snapshot: RouteItem & { points: Point[] }) {
  try {
    const created = await RoutesApi.create({
      title: snapshot.title,
      description: snapshot.description,
      difficulty: snapshot.difficulty,
      durationHours: snapshot.durationHours,
      distanceKm: snapshot.distanceKm ?? undefined,
      regionId: snapshot.region.id,
      coverImage: snapshot.coverImage ?? undefined,
    });
    for (const p of snapshot.points) {
      await RoutesApi.addPoint(created.id, { orderIndex: p.orderIndex, title: p.title, description: p.description, lat: p.lat ?? undefined, lng: p.lng ?? undefined });
    }
    if (snapshot.status === 'published') await RoutesApi.publish(created.id);
    ui.push('success', 'Маршрут восстановлен');
    await load();
  } catch (e) {
    ui.push('error', errorMessage(e));
  }
}

onMounted(load);
</script>

<template>
  <div class="wrap my">
    <header class="my__head">
      <div>
        <h1 class="h1">Мои маршруты</h1>
        <p class="muted">Черновики видны только вам. Публикация возможна после добавления хотя бы одной точки.</p>
      </div>
      <router-link to="/my/new" class="btn btn--amber">+ Новый маршрут</router-link>
    </header>

    <div v-if="loading" class="skeletons"><div v-for="i in 3" :key="i" class="skeleton skeleton--row"></div></div>
    <div v-else-if="!items.length" class="empty">
      <h3>Пока пусто</h3>
      <p>Создайте первый маршрут: описание, точки, длительность — и опубликуйте его.</p>
      <router-link to="/my/new" class="btn btn--amber">Создать маршрут</router-link>
    </div>
    <ul v-else class="my__list">
      <li v-for="r in items" :key="r.id" class="my__row">
        <div class="my__main">
          <router-link :to="`/my/${r.id}/edit`" class="my__title">{{ r.title }}</router-link>
          <div class="my__meta">
            <span class="badge" :class="`badge--${r.difficulty}`">{{ DIFFICULTY_LABEL[r.difficulty] }}</span>
            <span class="badge" :class="r.status === 'published' ? 'badge--pub' : 'badge--draft'">{{ STATUS_LABEL[r.status] }}</span>
            <span class="chip">{{ formatDuration(r.durationHours) }}</span>
            <span class="chip">{{ r.region?.name }}</span>
            <span class="chip">{{ formatDate(r.createdAt) }}</span>
          </div>
        </div>
        <div class="my__actions">
          <router-link :to="`/routes/${r.id}`" class="btn btn--ghost" :class="{ disabled: r.status !== 'published' }">Просмотр</router-link>
          <router-link :to="`/my/${r.id}/edit`" class="btn btn--ghost">Изменить</router-link>
          <button class="btn btn--ghost" :disabled="busyId === r.id" @click="togglePublish(r)">
            {{ r.status === 'published' ? 'Снять' : 'Опубликовать' }}
          </button>
          <button class="btn btn--danger" @click="toDelete = r">Удалить</button>
        </div>
      </li>
    </ul>

    <ConfirmModal
      v-if="toDelete"
      :title="`Удалить «${toDelete.title}»?`"
      text="Маршрут и его точки будут удалены. Сразу после удаления можно отменить действие."
      @confirm="remove"
      @cancel="toDelete = null"
    />
  </div>
</template>