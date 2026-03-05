import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue'),
    meta: { title: '发票上传', icon: 'Upload' }
  },
  {
    path: '/query',
    name: 'Query',
    component: () => import('../views/QueryView.vue'),
    meta: { title: '发票查询', icon: 'Search' }
  },
  {
    path: '/statistics',
    name: 'Statistics',
    component: () => import('../views/StatisticsView.vue'),
    meta: { title: '发票统计', icon: 'DataAnalysis' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
