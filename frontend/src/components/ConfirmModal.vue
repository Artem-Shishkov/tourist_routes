<script setup lang="ts">
defineProps<{ title: string; text: string; confirmLabel?: string }>();
const emit = defineEmits<{ (e: 'confirm'): void; (e: 'cancel'): void }>();
</script>

<template>
  <teleport to="body">
    <div class="modal-scrim" @click.self="emit('cancel')">
      <div class="modal" role="dialog" aria-modal="true">
        <h3 class="modal__title">{{ title }}</h3>
        <p class="modal__text">{{ text }}</p>
        <div class="modal__actions">
          <button class="btn btn--ghost" @click="emit('cancel')">Отмена</button>
          <button class="btn btn--danger" @click="emit('confirm')">{{ confirmLabel ?? 'Удалить' }}</button>
        </div>
      </div>
    </div>
  </teleport>
</template>