<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { errorMessage } from '@/api';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';

const auth = useAuthStore();
const ui = useUiStore();
const router = useRouter();
const route = useRoute();
const form = reactive({ email: '', password: '' });
const errors = reactive<Record<string, string>>({});
const serverError = ref('');
const busy = ref(false);

function validate(): boolean {
  errors.email = /.+@.+\..+/.test(form.email) ? '' : 'Некорректный email';
  errors.password = form.password.length >= 6 ? '' : 'Пароль не короче 6 символов';
  return !errors.email && !errors.password;
}

async function submit() {
  serverError.value = '';
  if (!validate()) return;
  busy.value = true;
  try {
    await auth.login(form.email, form.password);
    ui.push('success', `С возвращением, ${auth.user?.name}!`);
    void router.push((route.query.redirect as string) ?? '/');
  } catch (e) {
    serverError.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="wrap auth">
    <form class="auth__card" @submit.prevent="submit">
      <h1 class="auth__title">Вход</h1>
      <p class="auth__sub">Продолжите подбор маршрутов и работу над своими тропами.</p>
      <label class="field">
        <span class="field__label">Email</span>
        <input v-model="form.email" class="input" type="email" autocomplete="email" placeholder="you@example.ru" />
        <span v-if="errors.email" class="field__err">{{ errors.email }}</span>
      </label>
      <label class="field">
        <span class="field__label">Пароль</span>
        <input v-model="form.password" class="input" type="password" autocomplete="current-password" placeholder="••••••" />
        <span v-if="errors.password" class="field__err">{{ errors.password }}</span>
      </label>
      <p v-if="serverError" class="form-error">{{ serverError }}</p>
      <button class="btn btn--amber btn--wide" :disabled="busy">{{ busy ? 'Входим…' : 'Войти' }}</button>
      <p class="auth__alt">Нет аккаунта? <router-link to="/register">Зарегистрироваться</router-link></p>
    </form>
  </div>
</template>