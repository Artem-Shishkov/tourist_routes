<script setup lang="ts">
import type { CatalogQuery, Region } from '@/api';

const props = defineProps<{ modelValue: CatalogQuery; regions: Region[]; total: number }>();
const emit = defineEmits<{
  (e: 'update:modelValue', v: CatalogQuery): void;
  (e: 'reset'): void;
  (e: 'random'): void;
}>();

function patch(partial: Partial<CatalogQuery>) {
  emit('update:modelValue', { ...props.modelValue, ...partial, page: 1 });
}

function onSearch(raw: string) {
  patch({ search: raw.trim() === '' ? undefined : raw });
}

function onRegion(raw: string) {
  patch({ regionId: raw === '' ? undefined : Number(raw) });
}

function setDuration(key: 'durationFrom' | 'durationTo', raw: number) {
  const n = Math.max(1, Math.min(96, Math.round(raw || 1)));
  const next: Partial<CatalogQuery> = { [key]: n };
  const from = key === 'durationFrom' ? n : (props.modelValue.durationFrom ?? 1);
  const to = key === 'durationTo' ? n : (props.modelValue.durationTo ?? 96);
  if (from > to) {
    if (key === 'durationFrom') next.durationTo = n;
    else next.durationFrom = n;
  }
  patch(next);
}

const from = () => props.modelValue.durationFrom ?? 1;
const to = () => props.modelValue.durationTo ?? 96;
</script>

<template>
  <aside id="match" class="panel">
    <div class="panel__head">
      <h2 class="panel__title">Подбор маршрута</h2>
      <span class="panel__count">{{ total }} найдено</span>
    </div>

    <label class="field">
      <span class="field__label">Поиск</span>
      <span class="search">
        <input
          class="input search__input"
          type="search"
          placeholder="Название или описание…"
          :value="modelValue.search ?? ''"
          @input="onSearch(($event.target as HTMLInputElement).value)"
        />
        <button
          v-if="modelValue.search"
          class="search__clear"
          aria-label="Очистить поиск"
          @click="patch({ search: undefined })"
        >×</button>
      </span>
    </label>

    <label class="field">
      <span class="field__label">Регион</span>
      <select class="input" :value="modelValue.regionId ?? ''" @change="onRegion(($event.target as HTMLSelectElement).value)">
        <option value="">Любой регион</option>
        <option v-for="r in regions" :key="r.id" :value="r.id">{{ r.name }}</option>
      </select>
    </label>

    <div class="field">
      <span class="field__label">Сложность</span>
      <div class="seg">
        <button class="seg__btn" :class="{ on: !modelValue.difficulty }" @click="patch({ difficulty: undefined })">Любая</button>
        <button class="seg__btn seg__btn--easy" :class="{ on: modelValue.difficulty === 'easy' }" @click="patch({ difficulty: 'easy' })">Лёгкий</button>
        <button class="seg__btn seg__btn--medium" :class="{ on: modelValue.difficulty === 'medium' }" @click="patch({ difficulty: 'medium' })">Средний</button>
        <button class="seg__btn seg__btn--hard" :class="{ on: modelValue.difficulty === 'hard' }" @click="patch({ difficulty: 'hard' })">Сложный</button>
      </div>
    </div>

    <div class="field">
      <span class="field__label">Длительность: {{ from() }} – {{ to() }} ч</span>
      <div class="range">
        <input
          type="range" min="1" max="96"
          :value="from()"
          aria-label="Минимальная длительность"
          @input="setDuration('durationFrom', Number(($event.target as HTMLInputElement).value))"
        />
        <input
          type="range" min="1" max="96"
          :value="to()"
          aria-label="Максимальная длительность"
          @input="setDuration('durationTo', Number(($event.target as HTMLInputElement).value))"
        />
      </div>
      <div class="range__scale"><span>1 ч</span><span>48 ч</span><span>96 ч</span></div>
      <div class="steppers">
        <label class="stepper">
          <span>от, ч</span>
          <input
            class="input" type="number" min="1" max="96"
            :value="from()"
            @input="setDuration('durationFrom', Number(($event.target as HTMLInputElement).value))"
          />
        </label>
        <label class="stepper">
          <span>до, ч</span>
          <input
            class="input" type="number" min="1" max="96"
            :value="to()"
            @input="setDuration('durationTo', Number(($event.target as HTMLInputElement).value))"
          />
        </label>
      </div>
    </div>

    <div class="field field--row">
      <label class="field field--half">
        <span class="field__label">Сортировка</span>
        <select
          class="input"
          :value="modelValue.sortBy ?? 'createdAt'"
          @change="patch({ sortBy: ($event.target as HTMLSelectElement).value as CatalogQuery['sortBy'] })"
        >
          <option value="createdAt">По дате</option>
          <option value="durationHours">По длительности</option>
          <option value="title">По названию</option>
        </select>
      </label>
      <label class="field field--half">
        <span class="field__label">Порядок</span>
        <select
          class="input"
          :value="modelValue.sortOrder ?? 'DESC'"
          @change="patch({ sortOrder: ($event.target as HTMLSelectElement).value as CatalogQuery['sortOrder'] })"
        >
          <option value="DESC">Убывание</option>
          <option value="ASC">Возрастание</option>
        </select>
      </label>
    </div>

    <label class="field">
      <span class="field__label">На странице</span>
      <select class="input" :value="modelValue.limit ?? 9" @change="patch({ limit: Number(($event.target as HTMLSelectElement).value) })">
        <option :value="6">6</option>
        <option :value="9">9</option>
        <option :value="12">12</option>
      </select>
    </label>

    <div class="panel__actions">
      <button class="btn btn--ghost" @click="emit('reset')">Сбросить</button>
      <button class="btn btn--amber" @click="emit('random')">Случайный маршрут</button>
    </div>
    <p class="panel__hint">Фильтры применяются сразу и сохраняются между визитами.</p>
  </aside>
</template>

<style scoped>
.search {
  position: relative;
  display: block;
}
.search__input {
  padding-right: 38px;
}
.search__clear {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 8px;
  background: rgba(244, 239, 230, 0.1);
  color: var(--cream-100);
  font-size: 16px;
  cursor: pointer;
}
.search__clear:hover {
  background: var(--amber-500);
  color: var(--ink-900);
}
.steppers {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 8px;
}
.stepper {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.stepper span {
  font-size: 11px;
  font-weight: 700;
  color: var(--slate-500);
  letter-spacing: 0.06em;
}
.stepper .input {
  padding: 7px 10px;
}
.range input[type='range'] {
  cursor: pointer;
}
.range input[type='range']:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 4px rgba(245, 165, 36, 0.35);
}
</style>