<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';

const auth = useAuthStore();
const ui = useUiStore();
const router = useRouter();
const route = useRoute();
const scrolled = ref(false);
const open = ref(false);

function onScroll() {
  scrolled.value = window.scrollY > 24;
}
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }));
onUnmounted(() => window.removeEventListener('scroll', onScroll));

function logout() {
  auth.logout();
  open.value = false;
  ui.push('info', 'Вы вышли из аккаунта');
  void router.push('/');
}
</script>

<template>
  <header class="nav" :class="{ 'nav--scrolled': scrolled }">
    <div class="wrap nav__in">
      <router-link to="/" class="brand" @click="open = false">
        <svg viewBox="0 0 32 32" class="brand__mark" aria-hidden="true">
          <path d="M2 26 L12 8 L18 18 L22 12 L30 26 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" />
          <circle cx="24" cy="7" r="3" fill="#f5a524" />
        </svg>
        <span class="brand__word">ТРОПА</span>
      </router-link>

      <nav class="nav__links" :class="{ 'nav__links--open': open }">
        <router-link to="/" class="nav__link" :class="{ active: route.name === 'catalog' }" @click="open = false">Каталог</router-link>
        <router-link to="/#match" class="nav__link" @click="open = false">Подбор маршрута</router-link>
        <router-link v-if="auth.isAuthed" to="/favorites" class="nav__link" :class="{ active: route.name === 'favorites' }" @click="open = false">Избранное</router-link>
        <router-link v-if="auth.isAuthor" to="/my" class="nav__link" :class="{ active: route.name === 'my' || route.name === 'edit' || route.name === 'new' }" @click="open = false">Мои маршруты</router-link>
        <router-link v-if="!auth.isAuthed" to="/register" class="btn btn--amber nav__cta" @click="open = false">Стать автором</router-link>
        <template v-else>
          <span class="nav__user">
            <span class="nav__avatar">{{ auth.user?.name?.charAt(0).toUpperCase() }}</span>
            <span class="nav__uname">{{ auth.user?.name }}</span>
            <span class="chip chip--role">{{ auth.user?.role === 'author' ? 'автор' : 'турист' }}</span>
          </span>
          <button class="btn btn--ghost" @click="logout">Выйти</button>
        </template>
        <router-link v-if="!auth.isAuthed" to="/login" class="btn btn--ghost" @click="open = false">Войти</router-link>
      </nav>

      <button class="nav__burger" :aria-expanded="open" aria-label="Меню" @click="open = !open">
        <span></span><span></span><span></span>
      </button>
    </div>
  </header>
</template>