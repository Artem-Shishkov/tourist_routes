<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { RoutesApi, assetUrl, errorMessage, type RouteItem } from '@/api';
import ConfirmModal from '@/components/ConfirmModal.vue';
import FavoriteButton from '@/components/FavoriteButton.vue';
import ReviewsBlock from '@/components/ReviewsBlock.vue';
import StarRating from '@/components/StarRating.vue';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import { DIFFICULTY_LABEL, STATUS_LABEL, coverStyle, formatDate, formatDuration } from '@/utils';

const props = defineProps<{ id: string }>();
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const ui = useUiStore();

const item = ref<RouteItem | null>(null);
const loading = ref(true);
const notFound = ref(false);
const confirmDelete = ref(false);
const busy = ref(false);

const isOwner = computed(() => !!auth.user && !!item.value && auth.user.id === item.value.author.id);

async function load() {
  loading.value = true;
  notFound.value = false;
  try {
    item.value = await RoutesApi.get(Number(props.id));
  } catch {
    notFound.value = true;
  } finally {
    loading.value = false;
  }
}

async function togglePublish() {
  if (!item.value) return;
  const prev = item.value.status;
  busy.value = true;
  item.value.status = prev === 'published' ? 'draft' : 'published';
  try {
    item.value = prev === 'published' ? await RoutesApi.unpublish(item.value.id) : await RoutesApi.publish(item.value.id);
    ui.push('success', item.value.status === 'published' ? 'Маршрут опубликован' : 'Маршрут снят с публикации');
  } catch (e) {
    item.value.status = prev;
    ui.push('error', errorMessage(e));
  } finally {
    busy.value = false;
  }
}

async function remove() {
  if (!item.value) return;
  const id = item.value.id;
  confirmDelete.value = false;
  try {
    await RoutesApi.remove(id);
    ui.push('success', 'Маршрут удалён');
    void router.push('/my');
  } catch (e) {
    ui.push('error', errorMessage(e));
  }
}

onMounted(load);
watch(() => route.params.id, load);
</script>

<template>
  <div class="wrap detail">
    <div v-if="loading" class="skeleton skeleton--hero"></div>
    <div v-else-if="notFound || !item" class="empty">
      <h3>Маршрут не найден</h3>
      <p>Возможно, он ещё не опубликован или был удалён.</p>
      <router-link class="btn btn--amber" to="/">В каталог</router-link>
    </div>
    <template v-else>
      <router-link to="/" class="back">← Все маршруты</router-link>
      <header class="detail__hero" :style="item.coverImage ? undefined : { background: coverStyle(item.difficulty) }">
        <img v-if="item.coverImage" :src="assetUrl(item.coverImage)" :alt="item.title" />
        <div class="detail__hero-in">
          <div class="detail__badges">
            <span class="badge" :class="`badge--${item.difficulty}`">{{ DIFFICULTY_LABEL[item.difficulty] }}</span>
            <span v-if="isOwner" class="badge" :class="item.status === 'published' ? 'badge--pub' : 'badge--draft'">{{ STATUS_LABEL[item.status] }}</span>
            <span class="detail__fav"><FavoriteButton :route-id="item.id" /></span>
          </div>
          <h1 class="detail__title">{{ item.title }}</h1>
          <p class="detail__region">{{ item.region?.name }} · автор {{ item.author?.name }} · {{ formatDate(item.createdAt) }}</p>
          <div class="detail__rating">
            <StarRating :value="item.avgRating ?? null" size="md" />
            <span>{{ item.reviewsCount ?? 0 }} отзывов</span>
          </div>
        </div>
      </header>

      <div class="detail__chips">
        <span class="chip chip--big">⏱ {{ formatDuration(item.durationHours) }}</span>
        <span v-if="item.distanceKm" class="chip chip--big">↔ {{ item.distanceKm }} км</span>
        <span class="chip chip--big">◈ {{ item.points?.length ?? 0 }} точек</span>
      </div>

      <div class="detail__cols">
        <section class="detail__about">
          <h2 class="h2">О маршруте</h2>
          <p class="prose">{{ item.description }}</p>
          <div v-if="isOwner" class="detail__owner">
            <router-link :to="`/my/${item.id}/edit`" class="btn btn--amber">Редактировать</router-link>
            <button class="btn btn--ghost" :disabled="busy" @click="togglePublish">
              {{ item.status === 'published' ? 'Снять с публикации' : 'Опубликовать' }}
            </button>
            <button class="btn btn--danger" @click="confirmDelete = true">Удалить</button>
          </div>
          <ReviewsBlock :route-id="item.id" :route-author-id="item.author.id" @changed="load" />
        </section>

        <section class="detail__points">
          <h2 class="h2">Точки маршрута</h2>
          <ol v-if="item.points?.length" class="timeline">
            <li v-for="p in item.points" :key="p.id ?? p.orderIndex" class="timeline__item">
              <span class="timeline__num">{{ p.orderIndex }}</span>
              <div class="timeline__body">
                <img v-if="p.image" :src="assetUrl(p.image)" :alt="p.title" class="timeline__img" />
                <h3>{{ p.title }}</h3>
                <p>{{ p.description }}</p>
                <span v-if="p.lat != null && p.lng != null" class="chip">{{ p.lat.toFixed(3) }}, {{ p.lng.toFixed(3) }}</span>
              </div>
            </li>
          </ol>
          <p v-else class="prose muted">Автор ещё не добавил точки.</p>
        </section>
      </div>
    </template>

    <ConfirmModal
      v-if="confirmDelete"
      title="Удалить маршрут?"
      text="Маршрут и все его точки будут удалены безвозвратно."
      @confirm="remove"
      @cancel="confirmDelete = false"
    />
  </div>
</template>

<style scoped>
.detail__fav {
  margin-left: auto;
}
.detail__rating {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  color: var(--cream-200);
  font-size: 14px;
}
.detail__about {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.timeline__img {
  width: 100%;
  height: 140px;
  object-fit: cover;
  border-radius: 10px;
  margin-bottom: 10px;
  display: block;
}
</style>