<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { RegionsApi, RoutesApi, errorMessage, type Difficulty, type Point, type Region } from '@/api';
import { useUiStore } from '@/stores/ui';

const props = defineProps<{ id?: string }>();
const router = useRouter();
const ui = useUiStore();
const regions = ref<Region[]>([]);
const isEdit = computed(() => !!props.id);
const routeId = computed(() => Number(props.id));
const status = ref<'draft' | 'published'>('draft');
const busy = ref(false);
const serverError = ref('');
const errors = reactive<Record<string, string>>({});
const dragIndex = ref<number | null>(null);

const form = reactive({
  title: '',
  description: '',
  difficulty: 'easy' as Difficulty,
  durationHours: 6,
  distanceKm: '' as string | number,
  regionId: 0,
  coverImage: '',
});
const points = ref<Point[]>([]);
const original = ref<Point[]>([]);

function validate(): boolean {
  errors.title = form.title.trim().length >= 3 ? '' : 'Название не короче 3 символов';
  errors.description = form.description.trim().length >= 10 ? '' : 'Описание не короче 10 символов';
  errors.durationHours = Number(form.durationHours) >= 1 ? '' : 'Длительность минимум 1 час';
  errors.regionId = form.regionId > 0 ? '' : 'Выберите регион';
  errors.points = points.value.length ? '' : 'Добавьте хотя бы одну точку (для публикации)';
  points.value.forEach((p, i) => {
    if (p.title.trim().length < 3) errors[`p${i}`] = 'Название точки не короче 3 символов';
    else if (p.description.trim().length < 5) errors[`p${i}`] = 'Описание точки не короче 5 символов';
    else delete errors[`p${i}`];
  });
  return !errors.title && !errors.description && !errors.durationHours && !errors.regionId && !Object.keys(errors).some((k) => k.startsWith('p'));
}

function addPoint() {
  points.value.push({ id: null, orderIndex: points.value.length + 1, title: '', description: '' });
}
function removePoint(i: number) {
  points.value.splice(i, 1);
  reindex();
}
function move(i: number, dir: -1 | 1) {
  const j = i + dir;
  if (j < 0 || j >= points.value.length) return;
  const [p] = points.value.splice(i, 1);
  points.value.splice(j, 0, p);
  reindex();
}
function reindex() {
  points.value.forEach((p, i) => (p.orderIndex = i + 1));
}
function onDrop(i: number) {
  if (dragIndex.value === null || dragIndex.value === i) return;
  const [p] = points.value.splice(dragIndex.value, 1);
  points.value.splice(i, 0, p);
  dragIndex.value = null;
  reindex();
}

async function save(publishAfter = false) {
  serverError.value = '';
  if (!validate()) return;
  busy.value = true;
  const payload = {
    title: form.title.trim(),
    description: form.description.trim(),
    difficulty: form.difficulty,
    durationHours: Number(form.durationHours),
    distanceKm: form.distanceKm === '' ? undefined : Number(form.distanceKm),
    regionId: form.regionId,
    coverImage: form.coverImage.trim() || undefined,
  };
  try {
    let id = routeId.value;
    if (isEdit.value) {
      await RoutesApi.update(id, payload);
      for (const o of original.value) {
        if (!points.value.some((p) => p.id === o.id)) await RoutesApi.removePoint(id, o.id as number);
      }
      for (const p of points.value) {
        if (p.id) {
          await RoutesApi.updatePoint(id, p.id, { orderIndex: p.orderIndex, title: p.title.trim(), description: p.description.trim() });
        } else {
          const created = await RoutesApi.addPoint(id, { orderIndex: p.orderIndex, title: p.title.trim(), description: p.description.trim() });
          p.id = created.id;
        }
      }
      original.value = points.value.map((p) => ({ ...p }));
      if (publishAfter && status.value !== 'published') {
        await RoutesApi.publish(id);
        status.value = 'published';
      }
      ui.push('success', publishAfter ? 'Сохранено и опубликовано' : 'Изменения сохранены');
    } else {
      const created = await RoutesApi.create(payload);
      id = created.id;
      for (const p of points.value) {
        await RoutesApi.addPoint(id, { orderIndex: p.orderIndex, title: p.title.trim(), description: p.description.trim() });
      }
      if (publishAfter) await RoutesApi.publish(id);
      ui.push('success', publishAfter ? 'Маршрут создан и опубликован' : 'Маршрут создан (черновик)');
      void router.push('/my');
      return;
    }
  } catch (e) {
    serverError.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}

onMounted(async () => {
  regions.value = await RegionsApi.list();
  if (!form.regionId && regions.value.length) form.regionId = regions.value[0].id;
  if (isEdit.value) {
    try {
      const r = await RoutesApi.myOne(routeId.value);
      Object.assign(form, {
        title: r.title,
        description: r.description,
        difficulty: r.difficulty,
        durationHours: r.durationHours,
        distanceKm: r.distanceKm ?? '',
        regionId: r.region.id,
        coverImage: r.coverImage ?? '',
      });
      status.value = r.status;
      points.value = (r.points ?? []).map((p) => ({ ...p }));
      original.value = points.value.map((p) => ({ ...p }));
    } catch (e) {
      ui.push('error', errorMessage(e));
      void router.push('/my');
    }
  }
});
</script>

<template>
  <div class="wrap edit">
    <header class="my__head">
      <div>
        <h1 class="h1">{{ isEdit ? 'Редактирование маршрута' : 'Новый маршрут' }}</h1>
        <p class="muted">Точки можно перетаскивать или двигать стрелками — порядок сохранится.</p>
      </div>
      <router-link to="/my" class="btn btn--ghost">← К списку</router-link>
    </header>

    <div class="edit__grid">
      <form class="edit__form" @submit.prevent="save(false)">
        <label class="field">
          <span class="field__label">Название</span>
          <input v-model="form.title" class="input" placeholder="Например: Алтай: Телецкое озеро" />
          <span v-if="errors.title" class="field__err">{{ errors.title }}</span>
        </label>
        <label class="field">
          <span class="field__label">Описание</span>
          <textarea v-model="form.description" class="input input--area" rows="4" placeholder="Что увидит турист, где ночевать, что взять с собой…"></textarea>
          <span v-if="errors.description" class="field__err">{{ errors.description }}</span>
        </label>
        <div class="field field--row">
          <label class="field field--half">
            <span class="field__label">Сложность</span>
            <select v-model="form.difficulty" class="input">
              <option value="easy">Лёгкий</option>
              <option value="medium">Средний</option>
              <option value="hard">Сложный</option>
            </select>
          </label>
          <label class="field field--half">
            <span class="field__label">Регион</span>
            <select v-model.number="form.regionId" class="input">
              <option v-for="r in regions" :key="r.id" :value="r.id">{{ r.name }}</option>
            </select>
            <span v-if="errors.regionId" class="field__err">{{ errors.regionId }}</span>
          </label>
        </div>
        <div class="field field--row">
          <label class="field field--half">
            <span class="field__label">Длительность, ч</span>
            <input v-model.number="form.durationHours" class="input" type="number" min="1" max="2000" />
            <span v-if="errors.durationHours" class="field__err">{{ errors.durationHours }}</span>
          </label>
          <label class="field field--half">
            <span class="field__label">Дистанция, км</span>
            <input v-model="form.distanceKm" class="input" type="number" min="0" step="0.5" placeholder="необязательно" />
          </label>
        </div>
        <label class="field">
          <span class="field__label">Обложка (URL изображения)</span>
          <input v-model="form.coverImage" class="input" placeholder="/uploads/… или https://…" />
        </label>
        <p v-if="serverError" class="form-error">{{ serverError }}</p>
        <div class="edit__save">
          <button class="btn btn--ghost" :disabled="busy">Сохранить черновик</button>
          <button class="btn btn--amber" :disabled="busy" @click.prevent="save(true)">
            {{ isEdit && status === 'published' ? 'Сохранить' : 'Сохранить и опубликовать' }}
          </button>
        </div>
      </form>

      <section class="edit__points">
        <div class="panel__head">
          <h2 class="panel__title">Точки маршрута</h2>
          <button class="btn btn--ghost" @click="addPoint">+ Точка</button>
        </div>
        <span v-if="errors.points" class="field__err">{{ errors.points }}</span>
        <ul class="points">
          <li
            v-for="(p, i) in points"
            :key="p.id ?? `new-${i}`"
            class="point"
            draggable="true"
            @dragstart="dragIndex = i"
            @dragover.prevent
            @drop="onDrop(i)"
          >
            <div class="point__head">
              <span class="point__num">{{ p.orderIndex }}</span>
              <div class="point__tools">
                <button class="icon-btn" aria-label="Выше" @click="move(i, -1)">↑</button>
                <button class="icon-btn" aria-label="Ниже" @click="move(i, 1)">↓</button>
                <button class="icon-btn icon-btn--danger" aria-label="Удалить точку" @click="removePoint(i)">×</button>
              </div>
            </div>
            <input v-model="p.title" class="input" placeholder="Название точки" />
            <textarea v-model="p.description" class="input input--area" rows="2" placeholder="Описание точки"></textarea>
            <span v-if="errors[`p${i}`]" class="field__err">{{ errors[`p${i}`] }}</span>
          </li>
        </ul>
        <p v-if="!points.length" class="muted">Точек пока нет. Добавьте первую — без точек маршрут нельзя опубликовать.</p>
      </section>
    </div>
  </div>
</template>