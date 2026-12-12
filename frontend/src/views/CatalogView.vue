<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  RegionsApi,
  RoutesApi,
  errorMessage,
  type CatalogMeta,
  type CatalogQuery,
  type Region,
  type RouteItem,
} from '@/api';
import FilterPanel from '@/components/FilterPanel.vue';
import RouteCard from '@/components/RouteCard.vue';
import { useUiStore } from '@/stores/ui';
import { DIFFICULTY_LABEL, formatDuration } from '@/utils';

const router = useRouter();
const ui = useUiStore();
const regions = ref<Region[]>([]);
const items = ref<RouteItem[]>([]);
const meta = ref<CatalogMeta>({ total: 0, page: 1, limit: 9, pageCount: 0 });
const loading = ref(true);
const failed = ref(false);

const saved = localStorage.getItem('tr_filters');
const filters = reactive<CatalogQuery>(
  saved
    ? { page: 1, limit: 9, sortBy: 'createdAt', sortOrder: 'DESC', ...JSON.parse(saved) }
    : { page: 1, limit: 9, sortBy: 'createdAt', sortOrder: 'DESC' },
);

function apply(next: CatalogQuery) {
  Object.assign(filters, next);
}

let timer: number | undefined;
async function load() {
  loading.value = true;
  failed.value = false;
  try {
    const res = await RoutesApi.catalog({ ...filters });
    items.value = res.data;
    meta.value = res.meta;
  } catch (e) {
    failed.value = true;
    ui.push('error', errorMessage(e));
  } finally {
    loading.value = false;
  }
}

watch(
  filters,
  () => {
    localStorage.setItem('tr_filters', JSON.stringify(filters));
    window.clearTimeout(timer);
    timer = window.setTimeout(() => void load(), 260);
  },
  { deep: true },
);

function reset() {
  Object.assign(filters, {
    search: undefined,
    regionId: undefined,
    difficulty: undefined,
    durationFrom: undefined,
    durationTo: undefined,
    page: 1,
    sortBy: 'createdAt',
    sortOrder: 'DESC',
  });
}

function random() {
  if (!items.value.length) {
    ui.push('info', 'Под текущие фильтры ничего не найдено');
    return;
  }
  const pick = items.value[Math.floor(Math.random() * items.value.length)];
  void router.push(`/routes/${pick.id}`);
}

function go(page: number) {
  filters.page = page;
}

const regionName = computed(
  () => regions.value.find((r) => r.id === filters.regionId)?.name ?? '',
);

const activeChips = computed(() => {
  const chips: { key: string; label: string; clear: () => void }[] = [];
  if (filters.search) {
    chips.push({ key: 'search', label: `Поиск: «${filters.search}»`, clear: () => { filters.search = undefined; } });
  }
  if (filters.regionId) {
    chips.push({ key: 'region', label: regionName.value || `Регион #${filters.regionId}`, clear: () => { filters.regionId = undefined; } });
  }
  if (filters.difficulty) {
    chips.push({ key: 'difficulty', label: DIFFICULTY_LABEL[filters.difficulty], clear: () => { filters.difficulty = undefined; } });
  }
  if (filters.durationFrom !== undefined || filters.durationTo !== undefined) {
    chips.push({
      key: 'duration',
      label: `${formatDuration(filters.durationFrom ?? 1)} – ${formatDuration(filters.durationTo ?? 96)}`,
      clear: () => { filters.durationFrom = undefined; filters.durationTo = undefined; },
    });
  }
  return chips;
});

onMounted(async () => {
  regions.value = await RegionsApi.list();
  await load();
});
</script>

<template>
  <div class="wrap catalog">
    <section class="hero">
      <p class="hero__kicker">каталог · подбор · маршруты авторов</p>
      <h1 class="hero__title">Найди свою<br /><em>тропу</em> на эти выходные</h1>
      <p class="hero__lead">
        Маршруты с точками, длительностью и сложностью от проверенных авторов.
        Подбери вариант по региону, времени и уровню подготовки — результаты обновляются на лету.
      </p>
      <div class="hero__stats">
        <div class="stat"><b>{{ meta.total }}</b><span>маршрутов в подборе</span></div>
        <div class="stat"><b>{{ regions.length }}</b><span>регионов</span></div>
        <div class="stat"><b>3</b><span>уровня сложности</span></div>
      </div>
    </section>

    <div class="catalog__grid">
      <FilterPanel
        :model-value="filters"
        :regions="regions"
        :total="meta.total"
        @update:model-value="apply"
        @reset="reset"
        @random="random"
      />

      <section class="catalog__results">
        <header class="results__head">
          <span class="results__count">
            <span class="results__pulse" :class="{ on: loading }"></span>
            Найдено <b>{{ meta.total }}</b>
            <template v-if="meta.pageCount > 1"> · страница {{ meta.page }} из {{ meta.pageCount }}</template>
          </span>
          <div v-if="activeChips.length" class="chips">
            <button v-for="c in activeChips" :key="c.key" class="chip chip--active" @click="c.clear()">
              {{ c.label }} <span class="chip__x">×</span>
            </button>
            <button class="chip chip--clear" @click="reset">Сбросить всё</button>
          </div>
        </header>

        <div v-if="loading && !items.length" class="skeletons">
          <div v-for="i in 6" :key="i" class="skeleton"></div>
        </div>
        <div v-else-if="failed" class="empty">
          <h3>Сервер не отвечает</h3>
          <p>Запустите бэкенд (npm run start:dev) и повторите.</p>
          <button class="btn btn--amber" @click="load">Повторить</button>
        </div>
        <div v-else-if="!items.length" class="empty">
          <h3>Ничего не найдено</h3>
          <p>Смягчите фильтры: расширьте диапазон длительности или выберите другой регион.</p>
          <button class="btn btn--ghost" @click="reset">Сбросить фильтры</button>
        </div>
        <template v-else>
          <div class="cards" :class="{ 'cards--busy': loading }">
            <RouteCard v-for="r in items" :key="r.id" :route="r" />
          </div>
          <nav v-if="meta.pageCount > 1" class="pager" aria-label="Страницы">
            <button class="pager__btn" :disabled="meta.page <= 1" @click="go(meta.page - 1)">←</button>
            <button
              v-for="p in meta.pageCount"
              :key="p"
              class="pager__btn"
              :class="{ on: p === meta.page }"
              @click="go(p)"
            >{{ p }}</button>
            <button class="pager__btn" :disabled="meta.page >= meta.pageCount" @click="go(meta.page + 1)">→</button>
          </nav>
        </template>
      </section>
    </div>
  </div>
</template>

<style scoped>
.results__head {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}
.results__count {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--cream-200);
}
.results__count b {
  color: var(--amber-500);
  font-family: var(--font-display);
}
.results__pulse {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--fern-400);
  opacity: 0.4;
  transition: opacity 0.2s;
}
.results__pulse.on {
  opacity: 1;
  animation: pulse-dot 0.9s ease-in-out infinite;
}
@keyframes pulse-dot {
  50% {
    transform: scale(1.5);
    box-shadow: 0 0 0 6px rgba(63, 154, 104, 0.18);
  }
}
.chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.chip--active {
  cursor: pointer;
  background: rgba(245, 165, 36, 0.14);
  color: var(--amber-500);
  border-color: rgba(245, 165, 36, 0.45);
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: background 0.2s, transform 0.15s;
}
.chip--active:hover {
  background: rgba(245, 165, 36, 0.26);
  transform: translateY(-1px);
}
.chip__x {
  font-size: 14px;
  line-height: 1;
}
.chip--clear {
  cursor: pointer;
  background: none;
  border-style: dashed;
  color: var(--slate-500);
  font: inherit;
  font-size: 12px;
  font-weight: 700;
}
.chip--clear:hover {
  color: var(--cream-100);
  border-color: var(--cream-100);
}
.cards--busy {
  opacity: 0.55;
  pointer-events: none;
  transition: opacity 0.2s;
}
</style>