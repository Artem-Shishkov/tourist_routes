<script setup lang="ts">
import { useUiStore } from '@/stores/ui';
const ui = useUiStore();
</script>

<template>
  <div class="toasts" role="status" aria-live="polite">
    <transition-group name="toast">
      <div v-for="t in ui.toasts" :key="t.id" class="toast" :class="`toast--${t.type}`">
        <span class="toast__dot"></span>
        <span class="toast__text">{{ t.text }}</span>
        <button v-if="t.action" class="toast__action" @click="t.action.run(); ui.dismiss(t.id)">{{ t.action.label }}</button>
        <button class="toast__x" aria-label="Закрыть" @click="ui.dismiss(t.id)">×</button>
      </div>
    </transition-group>
  </div>
</template>