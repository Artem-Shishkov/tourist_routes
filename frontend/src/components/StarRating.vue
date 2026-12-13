<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{ value: number | null; interactive?: boolean; size?: 'sm' | 'md' | 'lg' }>(),
  { interactive: false, size: 'md' },
);
const emit = defineEmits<{ (e: 'update:value', v: number): void }>();
const hover = ref(0);

function shown(i: number): boolean {
  const v = props.interactive ? hover.value || props.value || 0 : Math.round(props.value ?? 0);
  return i <= v;
}
function pick(i: number) {
  if (props.interactive) emit('update:value', i);
}
function starLabel(i: number): string {
  return 'Оценка ' + i;
}
</script>

<template>
  <span class="stars" :class="'stars--' + size" :role="interactive ? 'radiogroup' : undefined">
    <button
      v-for="i in 5"
      :key="i"
      type="button"
      class="star"
      :class="{ on: shown(i), clickable: interactive }"
      :disabled="!interactive"
      :aria-label="starLabel(i)"
      @mouseenter="hover = i"
      @mouseleave="hover = 0"
      @click="pick(i)"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z" />
      </svg>
    </button>
    <span v-if="!interactive && value != null" class="stars__num">{{ value.toFixed(1) }}</span>
  </span>
</template>

<style scoped>
.stars {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
.star {
  background: none;
  border: 0;
  padding: 0;
  line-height: 0;
  color: rgba(107, 127, 118, 0.45);
  cursor: default;
  transition: transform 0.12s, color 0.12s;
}
.star svg {
  width: 15px;
  height: 15px;
  fill: currentColor;
}
.stars--md .star svg {
  width: 18px;
  height: 18px;
}
.stars--lg .star svg {
  width: 26px;
  height: 26px;
}
.star.on {
  color: var(--amber-500);
  filter: drop-shadow(0 0 6px rgba(245, 165, 36, 0.45));
}
.star.clickable {
  cursor: pointer;
}
.star.clickable:hover {
  transform: scale(1.2);
}
.stars__num {
  margin-left: 6px;
  font-weight: 800;
  font-size: 13px;
  color: var(--amber-500);
}
</style>