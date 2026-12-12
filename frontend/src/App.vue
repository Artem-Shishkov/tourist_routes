<script setup lang="ts">
import NavBar from '@/components/NavBar.vue';
import Toasts from '@/components/Toasts.vue';
import TopoBackground from '@/components/TopoBackground.vue';
</script>

<template>
  <div class="bg-layers" aria-hidden="true">
    <TopoBackground />
    <div class="bg-glow bg-glow--amber"></div>
    <div class="bg-glow bg-glow--sky"></div>
    <div class="bg-grain"></div>
  </div>
  <NavBar />
  <main class="page">
    <router-view v-slot="{ Component }">
      <transition name="rise" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </main>
  <footer class="footer">
    <div class="wrap footer__in">
      <span class="footer__brand">ТРОПА</span>
      <span>Курсовой проект · Шишков А. · Лехнер А. · NestJS + Vue + PostgreSQL</span>
    </div>
  </footer>
  <Toasts />
</template>