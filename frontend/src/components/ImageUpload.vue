<script setup lang="ts">
import { ref } from 'vue';
import { FilesApi, assetUrl, errorMessage } from '@/api';
import { useUiStore } from '@/stores/ui';

const props = withDefaults(
  defineProps<{ modelValue?: string | null; label?: string; compact?: boolean }>(),
  { label: 'Изображение', compact: false },
);
const emit = defineEmits<{ (e: 'update:modelValue', v: string | undefined): void }>();
const ui = useUiStore();
const input = ref<HTMLInputElement | null>(null);
const busy = ref(false);
const percent = ref(0);

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX = 5 * 1024 * 1024;

function open() {
  input.value?.click();
}

async function onFile(e: Event) {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  target.value = '';
  if (!file) return;
  if (!ALLOWED.includes(file.type)) {
    ui.push('error', 'Допустимы только изображения JPEG, PNG или WebP');
    return;
  }
  if (file.size > MAX) {
    ui.push('error', 'Файл слишком большой: максимум 5 МБ');
    return;
  }
  busy.value = true;
  percent.value = 0;
  try {
    const res = await FilesApi.upload(file, (p) => (percent.value = p));
    emit('update:modelValue', res.url);
    ui.push('success', 'Изображение загружено');
  } catch (err) {
    ui.push('error', errorMessage(err));
  } finally {
    busy.value = false;
  }
}

function clear() {
  emit('update:modelValue', undefined);
}
</script>

<template>
  <div class="upload" :class="{ 'upload--compact': compact }">
    <input ref="input" type="file" accept="image/jpeg,image/png,image/webp" hidden @change="onFile" />
    <div v-if="modelValue" class="upload__preview">
      <img :src="assetUrl(modelValue)" alt="Загруженное изображение" />
      <div class="upload__overlay">
        <button type="button" class="btn btn--ghost" :disabled="busy" @click="open">Заменить</button>
        <button type="button" class="btn btn--danger" :disabled="busy" @click="clear">Убрать</button>
      </div>
    </div>
    <button v-else type="button" class="upload__drop" :disabled="busy" @click="open">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span>{{ busy ? `Загрузка… ${percent}%` : label }}</span>
      <small>JPEG, PNG или WebP · до 5 МБ</small>
    </button>
    <div v-if="busy" class="upload__bar"><span :style="{ width: `${percent}%` }"></span></div>
  </div>
</template>

<style scoped>
.upload {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.upload__drop {
  font: inherit;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 22px 14px;
  border: 1.5px dashed rgba(63, 154, 104, 0.5);
  border-radius: 14px;
  background: rgba(8, 28, 21, 0.4);
  color: var(--cream-200);
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, transform 0.15s;
}
.upload__drop:hover:not(:disabled) {
  border-color: var(--amber-500);
  background: rgba(245, 165, 36, 0.08);
  transform: translateY(-1px);
}
.upload__drop svg {
  width: 26px;
  height: 26px;
  color: var(--fern-400);
}
.upload__drop span {
  font-weight: 700;
}
.upload__drop small {
  color: var(--slate-500);
  font-size: 11.5px;
}
.upload--compact .upload__drop {
  padding: 12px 10px;
}
.upload--compact .upload__drop svg {
  width: 20px;
  height: 20px;
}
.upload__preview {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(63, 154, 104, 0.35);
}
.upload__preview img {
  display: block;
  width: 100%;
  height: 150px;
  object-fit: cover;
}
.upload--compact .upload__preview img {
  height: 90px;
}
.upload__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(8, 28, 21, 0.6);
  opacity: 0;
  transition: opacity 0.2s;
}
.upload__preview:hover .upload__overlay {
  opacity: 1;
}
.upload__overlay .btn {
  padding: 7px 12px;
  font-size: 12.5px;
}
.upload__bar {
  height: 5px;
  border-radius: 4px;
  background: rgba(63, 154, 104, 0.25);
  overflow: hidden;
}
.upload__bar span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--fern-400), var(--amber-500));
  transition: width 0.15s;
}
</style>