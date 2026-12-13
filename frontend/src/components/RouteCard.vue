<script setup lang="ts">
import type { RouteItem } from '@/api';
import { assetUrl } from '@/api';
import { DIFFICULTY_LABEL, coverStyle, formatDuration } from '@/utils';
import FavoriteButton from '@/components/FavoriteButton.vue';
import StarRating from '@/components/StarRating.vue';

defineProps<{ route: RouteItem }>();
</script>

<template>
  <router-link :to="`/routes/${route.id}`" class="card">
    <div class="card__cover" :style="route.coverImage ? undefined : { background: coverStyle(route.difficulty) }">
      <img v-if="route.coverImage" :src="assetUrl(route.coverImage)" :alt="route.title" loading="lazy" />
      <svg v-else class="card__contour" viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 90 C40 60 70 100 110 70 S170 40 200 60" fill="none" stroke="rgba(244,239,230,.35)" stroke-width="1.5" />
        <path d="M0 105 C50 80 80 115 120 88 S180 60 200 78" fill="none" stroke="rgba(244,239,230,.22)" stroke-width="1.5" />
        <path d="M0 75 C35 50 65 85 105 55 S165 25 200 45" fill="none" stroke="rgba(244,239,230,.28)" stroke-width="1.5" />
      </svg>
      <span class="badge" :class="`badge--${route.difficulty}`">{{ DIFFICULTY_LABEL[route.difficulty] }}</span>
      <span class="card__fav"><FavoriteButton :route-id="route.id" size="sm" /></span>
    </div>
    <div class="card__body">
      <span class="card__region">{{ route.region?.name }}</span>
      <h3 class="card__title">{{ route.title }}</h3>
      <p class="card__desc">{{ route.description }}</p>
      <div class="card__rating">
        <StarRating :value="route.avgRating ?? null" size="sm" />
        <span class="card__reviews">{{ route.reviewsCount ?? 0 }} отзывов</span>
      </div>
      <div class="card__meta">
        <span class="chip">⏱ {{ formatDuration(route.durationHours) }}</span>
        <span v-if="route.distanceKm" class="chip">↔ {{ route.distanceKm }} км</span>
        <span class="chip">◈ {{ route.pointsCount ?? route.points?.length ?? 0 }} точек</span>
      </div>
    </div>
  </router-link>
</template>

<style scoped>
.card__fav {
  position: absolute;
  top: 10px;
  right: 10px;
}
.card__rating {
  display: flex;
  align-items: center;
  gap: 8px;
}
.card__reviews {
  font-size: 12px;
  color: var(--slate-500);
  font-weight: 600;
}
</style>