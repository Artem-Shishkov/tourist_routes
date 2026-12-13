import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import CatalogView from '@/views/CatalogView.vue';
import RouteDetailView from '@/views/RouteDetailView.vue';
import LoginView from '@/views/LoginView.vue';
import RegisterView from '@/views/RegisterView.vue';
import MyRoutesView from '@/views/MyRoutesView.vue';
import RouteEditView from '@/views/RouteEditView.vue';
import FavoritesView from '@/views/FavoritesView.vue';

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, _from, saved) {
    if (saved) return saved;
    if (to.hash) return { el: to.hash, top: 96 };
    return { top: 0 };
  },
  routes: [
    { path: '/', name: 'catalog', component: CatalogView },
    { path: '/routes/:id', name: 'route', component: RouteDetailView, props: true },
    { path: '/favorites', name: 'favorites', component: FavoritesView, meta: { auth: true } },
    { path: '/login', name: 'login', component: LoginView, meta: { guest: true } },
    { path: '/register', name: 'register', component: RegisterView, meta: { guest: true } },
    { path: '/my', name: 'my', component: MyRoutesView, meta: { author: true } },
    { path: '/my/new', name: 'new', component: RouteEditView, meta: { author: true } },
    { path: '/my/:id/edit', name: 'edit', component: RouteEditView, props: true, meta: { author: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if ((to.meta.author || to.meta.auth) && !auth.isAuthed) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  if (to.meta.author && !auth.isAuthor) {
    return { name: 'catalog' };
  }
  if (to.meta.guest && auth.isAuthed) return { name: 'catalog' };
  return true;
});