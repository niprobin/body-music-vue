import { createRouter, createWebHistory } from 'vue-router'
import Home from '../pages/Home.vue'
import Schedule from '../pages/Schedule.vue'
import LastSongs from '../pages/LastSongs.vue'
import Albums from '../pages/Albums.vue'

export const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/schedule', name: 'Schedule', component: Schedule },
  { path: '/last-songs', name: 'LastSongs', component: LastSongs },
  { path: '/albums', name: 'Albums', component: Albums },
  // Album review pages were removed; send old shared links to the list
  { path: '/albums/:slug', redirect: '/albums' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
