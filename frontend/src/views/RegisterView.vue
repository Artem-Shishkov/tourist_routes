<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { errorMessage, type Role } from '@/api';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';

const auth = useAuthStore();
const ui = useUiStore();
const router = useRouter();
const form = reactive({ name: '', email: '', password: '', role: 'tourist' as Role });
const errors = reactive<Record<string, string>>({});
const serverError = ref('');
const busy = ref(false);

function validate(): boolean {
  errors.name = form.name.trim().length >= 2 ? '' : 'Имя не короче 2 символов';
  errors.email = /.+@.+\..+/.test(form.email) ? '' : 'Некорректный email';
  errors.password = form.password.length >= 6 ? '' : 'Пароль не короче 6 символов';
  return !errors.name && !errors.email && !errors.password;
}

async function submit() {
  serverError.value = '';
  if (!validate()) return;
  busy.value = true;
  try {
    await auth.register({ ...form, name: form.name.trim() });
    ui.push('success', 'Аккаунт создан. Добро пожаловать на Тропу!');
    void router.push(form.role === 'author' ? '/my' : '/');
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
      <h1 class="auth__title">Регистрация</h1>
      <p class="auth__sub">Выберите роль — права проверяются на сервере.</p>
      <div class="roles">
        <button type="button" class="role" :class="{ on: form.role === 'tourist' }" @click="form.role = 'tourist'">
          <b>Турист</b>
          <span>Подбор маршрутов, просмотр точек и отзывов</span>
        </button>
        <button type="button" class="role" :class="{ on: form.role === 'author' }" @click="form.role = 'author'">
          <b>Автор маршрута</b>
          <span>Публикация маршрутов, точки, фото, статусы</span>
        </button>
      </div>
      <label class="field">
        <span class="field__label">Имя</span>
        <input v-model="form.name" class="input" placeholder="Как вас зовут" />
        <span v-if="errors.name" class="field__err">{{ errors.name }}</span>
      </label>
      <label class="field">
        <span class="field__label">Email</span>
        <input v-model="form.email" class="input" type="email" autocomplete="email" placeholder="you@example.ru" />
        <span v-if="errors.email" class="field__err">{{ errors.email }}</span>
      </label>
      <label class="field">
        <span class="field__label">Пароль</span>
        <input v-model="form.password" class="input" type="password" autocomplete="new-password" placeholder="Минимум 6 символов" />
        <span v-if="errors.password" class="field__err">{{ errors.password }}</span>
      </label>
      <p v-if="serverError" class="form-error">{{ serverError }}</p>
      <button class="btn btn--amber btn--wide" :disabled="busy">{{ busy ? 'Создаём…' : 'Создать аккаунт' }}</button>
      <p class="auth__alt">Уже есть аккаунт? <router-link to="/login">Войти</router-link></p>
    </form>
  </div>
</template>