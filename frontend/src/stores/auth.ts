import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { AuthApi, type AuthResponse, type Role, type User } from '@/api';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>(localStorage.getItem('tr_token') ?? '');
  const user = ref<User | null>(null);
  const ready = ref(false);

  const isAuthed = computed(() => !!token.value && !!user.value);
  const isAuthor = computed(() => user.value?.role === 'author');

  function setSession(r: AuthResponse) {
    token.value = r.accessToken;
    user.value = r.user;
    localStorage.setItem('tr_token', r.accessToken);
  }

  function logout() {
    token.value = '';
    user.value = null;
    localStorage.removeItem('tr_token');
  }

  async function bootstrap() {
    if (token.value) {
      try {
        user.value = await AuthApi.me();
      } catch {
        logout();
      }
    }
    ready.value = true;
  }

  async function login(email: string, password: string) {
    setSession(await AuthApi.login(email, password));
  }

  async function register(payload: { email: string; password: string; name: string; role: Role }) {
    setSession(await AuthApi.register(payload));
  }

  return { token, user, ready, isAuthed, isAuthor, bootstrap, login, register, logout };
});