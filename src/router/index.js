import { createRouter, createWebHistory } from 'vue-router'

import Home from '../pages/Home.vue'
import Catalog from '../pages/Catalog.vue'
import ProductDetail from '../pages/ProductDetail.vue'
import Cart from '../pages/Cart.vue'
import Checkout from '../pages/Checkout.vue'
import Favorites from '../pages/Favorites.vue'
import Compare from '../pages/Compare.vue'
import Login from '../pages/Login.vue'
import Register from '../pages/Register.vue'
import Profile from '../pages/Profile.vue'
import Admin from '../pages/Admin.vue'
import NotFound from '../pages/NotFound.vue'

// Информационные страницы
import About from '../pages/info/About.vue'
import Payment from '../pages/info/Payment.vue'
import Delivery from '../pages/info/Delivery.vue'
import Offer from '../pages/info/PublicOffer.vue'
import Agreement from '../pages/info/UserAgreement.vue'
import Privacy from '../pages/info/PrivacyPolicy.vue'

const routes = [
  { 
    path: '/', 
    name: 'home', 
    component: Home, 
    meta: { title: 'Главная — SeliveR' } 
  },
  { 
    path: '/catalog', 
    name: 'catalog', 
    component: Catalog, 
    meta: { title: 'Каталог — SeliveR' } 
  },
  { 
    path: '/product/:id', 
    name: 'productDetail', 
    component: ProductDetail 
  },
  { 
    path: '/cart', 
    name: 'cart', 
    component: Cart, 
    meta: { title: 'Корзина — SeliveR' } 
  },
  { 
    path: '/checkout', 
    name: 'checkout', 
    component: Checkout, 
    meta: { title: 'Оформление заказа — SeliveR', requiresAuth: true } 
  },
  { 
    path: '/compare', 
    name: 'compare', 
    component: Compare, 
    meta: { title: 'Сравнение товаров — SeliveR' } 
  },
  { 
    path: '/favorites', 
    name: 'favorites', 
    component: Favorites, 
    meta: { title: 'Избранное — SeliveR' } 
  },
  { 
    path: '/login', 
    name: 'login', 
    component: Login, 
    meta: { title: 'Вход — SeliveR', guestOnly: true } 
  },
  { 
    path: '/register', 
    name: 'register', 
    component: Register, 
    meta: { title: 'Регистрация — SeliveR', guestOnly: true } 
  },
  { 
    path: '/profile', 
    name: 'profile', 
    component: Profile, 
    meta: { title: 'Личный кабинет — SeliveR', requiresAuth: true } 
  },
  { 
    path: '/admin', 
    name: 'admin', 
    component: Admin, 
    meta: { title: 'Админ-панель — SeliveR', requiresAuth: true, requiresAdmin: true } 
  },
  { 
    path: '/about', 
    name: 'about', 
    component: About, 
    meta: { title: 'О магазине — SeliveR' } 
  },
  { 
    path: '/payment', 
    name: 'payment', 
    component: Payment, 
    meta: { title: 'Оплата — SeliveR' } 
  },
  { 
    path: '/delivery', 
    name: 'delivery', 
    component: Delivery, 
    meta: { title: 'Доставка — SeliveR' } 
  },
  { 
    path: '/offer', 
    name: 'offer', 
    component: Offer, 
    meta: { title: 'Оферта — SeliveR' } 
  },
  { 
    path: '/agreement', 
    name: 'agreement', 
    component: Agreement, 
    meta: { title: 'Пользовательское соглашение — SeliveR' } 
  },
  { 
    path: '/privacy', 
    name: 'privacy', 
    component: Privacy, 
    meta: { title: 'Конфиденциальность — SeliveR' } 
  },
  { 
    path: '/:pathMatch(.*)*', 
    name: 'notFound', 
    component: NotFound, 
    meta: { title: '404 — Страница не найдена' } 
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to, from, next) => {
  let user = null
  try {
    const raw = localStorage.getItem('user')
    user = raw ? JSON.parse(raw) : null
  } catch {
    user = null
  }

  // Обновление title страницы
  if (to.meta.title) {
    document.title = to.meta.title
  }

  // Защита админки
  if (to.meta.requiresAdmin && (!user || !user.isAdmin)) {
    next({ path: '/' })
    return
  }

  // Защита авторизованных маршрутов
  if (to.meta.requiresAuth && !user) {
    next({ path: '/login', query: { redirect: to.fullPath } })
    return
  }

  // Редирект уже вошедших пользователей с форм логина/регистрации
  if (to.meta.guestOnly && user) {
    next({ path: '/profile' })
    return
  }

  next()
})

export default router