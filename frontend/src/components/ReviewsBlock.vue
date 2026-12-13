<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { ReviewsApi, errorMessage, type Review } from '@/api';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import { formatDate } from '@/utils';
import StarRating from '@/components/StarRating.vue';

const props = defineProps<{ routeId: number; routeAuthorId: number }>();
const emit = defineEmits<{ (e: 'changed'): void }>();
const auth = useAuthStore();
const ui = useUiStore();

const reviews = ref<Review[]>([]);
const loading = ref(true);
const busy = ref(false);
const editingId = ref<number | null>(null);
const form = reactive({ rating: 5, text: '' });
const editForm = reactive({ rating: 5, text: '' });
const formError = ref('');

const canReview = computed(() => auth.isAuthed && auth.user?.id !== props.routeAuthorId);
const myReview = computed(() => reviews.value.find((r) => r.user.id === auth.user?.id) ?? null);

async function load() {
  loading.value = true;
  try {
    reviews.value = await ReviewsApi.list(props.routeId);
  } catch (e) {
    ui.push('error', errorMessage(e));
  } finally {
    loading.value = false;
  }
}

async function submit() {
  formError.value = '';
  if (form.text.trim().length < 10) {
    formError.value = 'Отзыв не короче 10 символов';
    return;
  }
  busy.value = true;
  try {
    await ReviewsApi.create(props.routeId, { rating: form.rating, text: form.text.trim() });
    form.text = '';
    form.rating = 5;
    ui.push('success', 'Отзыв опубликован');
    await load();
    emit('changed');
  } catch (e) {
    ui.push('error', errorMessage(e));
  } finally {
    busy.value = false;
  }
}

function startEdit(r: Review) {
  editingId.value = r.id;
  editForm.rating = r.rating;
  editForm.text = r.text;
}

async function saveEdit(r: Review) {
  if (editForm.text.trim().length < 10) {
    ui.push('error', 'Отзыв не короче 10 символов');
    return;
  }
  busy.value = true;
  try {
    await ReviewsApi.update(props.routeId, r.id, { rating: editForm.rating, text: editForm.text.trim() });
    editingId.value = null;
    ui.push('success', 'Отзыв обновлён');
    await load();
    emit('changed');
  } catch (e) {
    ui.push('error', errorMessage(e));
  } finally {
    busy.value = false;
  }
}

async function remove(r: Review) {
  const snapshot = { rating: r.rating, text: r.text };
  reviews.value = reviews.value.filter((x) => x.id !== r.id);
  try {
    await ReviewsApi.remove(props.routeId, r.id);
    ui.push('success', 'Отзыв удалён', {
      label: 'Отменить',
      run: () => {
        void (async () => {
          try {
            await ReviewsApi.create(props.routeId, snapshot);
            await load();
            emit('changed');
          } catch (e) {
            ui.push('error', errorMessage(e));
            await load();
          }
        })();
      },
    });
    emit('changed');
  } catch (e) {
    ui.push('error', errorMessage(e));
    await load();
  }
}

function canDelete(r: Review): boolean {
  return auth.user?.id === r.user.id || auth.user?.id === props.routeAuthorId;
}

onMounted(load);
watch(() => props.routeId, load);
</script>

<template>
  <section class="reviews">
    <header class="reviews__head">
      <h2 class="h2">Отзывы <span class="reviews__count">{{ reviews.length }}</span></h2>
    </header>

    <form v-if="canReview && !myReview" class="reviews__form" @submit.prevent="submit">
      <span class="field__label">Ваша оценка</span>
      <StarRating v-model:value="form.rating" interactive size="lg" />
      <textarea
        v-model="form.text"
        class="input input--area"
        rows="3"
        placeholder="Поделитесь впечатлениями: что понравилось, что взять с собой…"
      ></textarea>
      <span v-if="formError" class="field__err">{{ formError }}</span>
      <button class="btn btn--amber" :disabled="busy">{{ busy ? 'Публикуем…' : 'Оставить отзыв' }}</button>
    </form>
    <p v-else-if="!auth.isAuthed" class="reviews__hint">
      <router-link to="/login">Войдите</router-link>, чтобы оставить отзыв.
    </p>
    <p v-else-if="myReview" class="reviews__hint">Вы уже оставили отзыв — его можно изменить ниже.</p>
    <p v-else class="reviews__hint">Авторы не оставляют отзывы на свои маршруты.</p>

    <div v-if="loading" class="skeletons"><div class="skeleton skeleton--row"></div></div>
    <p v-else-if="!reviews.length" class="reviews__hint">Отзывов пока нет — будьте первым.</p>
    <ul v-else class="reviews__list">
      <li v-for="r in reviews" :key="r.id" class="review">
        <div class="review__head">
          <span class="review__avatar">{{ r.user.name.charAt(0).toUpperCase() }}</span>
          <div class="review__who">
            <b>{{ r.user.name }}</b>
            <span>{{ formatDate(r.createdAt) }}</span>
          </div>
          <StarRating :value="r.rating" size="sm" />
          <div v-if="canDelete(r)" class="review__tools">
            <button v-if="r.user.id === auth.user?.id" class="icon-btn" title="Изменить" @click="startEdit(r)">✎</button>
            <button class="icon-btn icon-btn--danger" title="Удалить" @click="remove(r)">×</button>
          </div>
        </div>
        <template v-if="editingId === r.id">
          <StarRating v-model:value="editForm.rating" interactive size="md" />
          <textarea v-model="editForm.text" class="input input--area" rows="3"></textarea>
          <div class="review__edit-actions">
            <button class="btn btn--ghost" :disabled="busy" @click="editingId = null">Отмена</button>
            <button class="btn btn--amber" :disabled="busy" @click="saveEdit(r)">Сохранить</button>
          </div>
        </template>
        <p v-else class="review__text">{{ r.text }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.reviews {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.reviews__head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.reviews__count {
  font-size: 13px;
  font-weight: 800;
  color: var(--ink-900);
  background: var(--amber-500);
  border-radius: 999px;
  padding: 2px 10px;
  vertical-align: middle;
}
.reviews__form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: rgba(20, 56, 44, 0.7);
  border: 1px solid rgba(63, 154, 104, 0.3);
  border-radius: 16px;
  padding: 16px;
}
.reviews__form .btn {
  align-self: flex-start;
}
.reviews__hint {
  margin: 0;
  color: var(--slate-500);
  font-size: 14px;
}
.reviews__hint a {
  color: var(--amber-500);
  font-weight: 700;
}
.reviews__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.review {
  background: rgba(20, 56, 44, 0.6);
  border: 1px solid rgba(63, 154, 104, 0.25);
  border-radius: 16px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  animation: rise 0.35s both;
}
.review__head {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.review__avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--fern-500), var(--sky-500));
  color: var(--pine-950);
  display: grid;
  place-items: center;
  font-weight: 800;
}
.review__who {
  display: flex;
  flex-direction: column;
  margin-right: auto;
}
.review__who b {
  font-size: 14px;
}
.review__who span {
  font-size: 12px;
  color: var(--slate-500);
}
.review__tools {
  display: flex;
  gap: 6px;
}
.review__text {
  margin: 0;
  color: var(--cream-200);
  line-height: 1.6;
  white-space: pre-line;
}
.review__edit-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}
</style>