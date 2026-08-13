import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/telegram/:slug',
      redirect: (to) => ({ name: 'mini-home', params: { storeSlug: to.params.slug } })
    },
    {
      path: '/:storeSlug',
      redirect: (to) => ({ name: 'mini-home', params: { storeSlug: to.params.storeSlug } })
    },
    {
      path: '/:storeSlug/home',
      name: 'mini-home',
      component: () => import('../views/HomeView.vue'),
    },
    {
      path: '/:storeSlug/catalog',
      name: 'mini-store',
      component: () => import('../views/TelegramStoreView.vue'),
      props: (route) => ({
        slug: route.params.storeSlug,
        productId: null
      })
    },
    {
      path: '/:storeSlug/product/:productId',
      name: 'mini-product',
      component: () => import('../views/TelegramStoreView.vue'),
      props: (route) => ({
        slug: route.params.storeSlug,
        productId: route.params.productId
      })
    },
    {
      path: '/:storeSlug/cart',
      name: 'mini-cart',
      component: () => import('../views/TelegramStoreView.vue'),
      props: (route) => ({
        slug: route.params.storeSlug,
        productId: null
      })
    },
    {
      path: '/:storeSlug/checkout',
      name: 'mini-checkout',
      component: () => import('../views/TelegramStoreView.vue'),
      props: (route) => ({
        slug: route.params.storeSlug,
        productId: null
      })
    },
    {
      path: '/:storeSlug/profile',
      name: 'mini-profile',
      component: () => import('../views/ProfileView.vue'),
    },
    {
      path: '/:storeSlug/orders',
      name: 'mini-orders',
      component: () => import('../views/OrdersView.vue'),
    },
    {
      path: '/:storeSlug/orders/:orderId',
      name: 'mini-order',
      component: () => import('../views/OrderDetailView.vue'),
    },
  ],
})

export default router
