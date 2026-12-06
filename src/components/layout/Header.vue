<template>
  <header class="header">
    <div class="container header-inner">
      <router-link to="/" class="logo">
        <span class="logo-mark">Sv</span>
        <span class="logo-text">SeliveR</span>
      </router-link>

      <nav class="nav desktop-nav" aria-label="Основное меню">
        <router-link to="/catalog" class="nav-link">Каталог</router-link>
        <router-link to="/about" class="nav-link">О магазине</router-link>
        <router-link to="/delivery" class="nav-link">Доставка</router-link>
        <router-link v-if="compare.ids.length" to="/compare" class="nav-link">
          Сравнение ({{ compare.ids.length }})
        </router-link>
      </nav>

      <div class="search-wrap desktop-search">
        <form class="search" @submit.prevent="doSearch">
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Поиск…"
            aria-label="Поиск товаров"
            autocomplete="off"
            @focus="showSug = true"
            @input="showSug = true"
          />
        </form>
        <ul v-if="showSug && suggestions.length" class="sug" role="listbox">
          <li v-for="p in suggestions" :key="p.id">
            <router-link :to="`/product/${p.id}`" @click="showSug = false">
              {{ p.name }}
              <span>{{ cart.discountedPrice(p).toLocaleString('ru-RU') }} ₽</span>
            </router-link>
          </li>
          <li class="all">
            <button type="button" @click="doSearch">Все результаты →</button>
          </li>
        </ul>
        <p v-else-if="showSug && searchQuery.trim().length >= 2 && !suggestions.length" class="sug empty">
          Ничего не найдено
        </p>
      </div>

      <div class="actions">
        <button 
          type="button" 
          class="icon-btn theme-toggle" 
          :title="isDark ? 'Светлая тема' : 'Темная тема'"
          @click="toggleTheme"
        >
          {{ isDark ? '☀' : '☾' }}
        </button>

        <template v-if="!userStore.isLoggedIn">
          <router-link to="/login" class="action-text">Вход</router-link>
          <router-link to="/register" class="btn btn-primary btn-small">Регистрация</router-link>
        </template>
        <template v-else>
          <router-link to="/favorites" class="icon-btn" title="Избранное" aria-label="Избранное">
            ♡<span v-if="favStore.count" class="badge">{{ favStore.count }}</span>
          </router-link>
          <div class="cart-wrap" @mouseenter="cartPreview = true" @mouseleave="cartPreview = false">
            <router-link to="/cart" class="icon-btn" title="Корзина" aria-label="Корзина">
              🛒<span v-if="cartStore.count" class="badge">{{ cartStore.count }}</span>
            </router-link>
            
            <div v-if="cartPreview && cartStore.count" class="mini-cart">
              <div v-for="item in cartStore.items.slice(0, 4)" :key="item.id" class="mini-row">
                <span class="mini-name">{{ item.name }}</span>
                <span class="mini-qty">×{{ item.quantity }}</span>
                <span class="mini-price">
                  {{ ((item.finalPrice || item.price) * item.quantity).toLocaleString('ru-RU') }} ₽
                </span>
              </div>
              <p v-if="cartStore.items.length > 4" class="mini-more">и ещё {{ cartStore.items.length - 4 }}…</p>
              <div class="mini-total">
                <strong>{{ cartStore.subtotal.toLocaleString('ru-RU') }} ₽</strong>
                <router-link to="/cart" class="btn btn-primary btn-small" @click="cartPreview = false">
                  Корзина
                </router-link>
              </div>
            </div>
          </div>
          <router-link to="/profile" class="icon-btn" title="Профиль" aria-label="Профиль">👤</router-link>
          <router-link v-if="userStore.isAdmin" to="/admin" class="icon-btn" title="Админ" aria-label="Админка">⚙</router-link>
        </template>
        
        <button type="button" class="burger" @click="menuOpen = !menuOpen" aria-label="Меню" :aria-expanded="menuOpen">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>

    <div class="mobile-panel" :class="{ open: menuOpen }">
      <form class="search" @submit.prevent="doSearch">
        <input v-model="searchQuery" type="search" placeholder="Поиск…" aria-label="Поиск" />
      </form>
      <router-link to="/catalog" class="mobile-link" @click="menuOpen = false">Каталог</router-link>
      <router-link to="/about" class="mobile-link" @click="menuOpen = false">О магазине</router-link>
      <router-link to="/delivery" class="mobile-link" @click="menuOpen = false">Доставка</router-link>
      <router-link v-if="compare.ids.length" to="/compare" class="mobile-link" @click="menuOpen = false">
        Сравнение ({{ compare.ids.length }})
      </router-link>
      <template v-if="!userStore.isLoggedIn">
        <router-link to="/login" class="mobile-link" @click="menuOpen = false">Вход</router-link>
        <router-link to="/register" class="mobile-link" @click="menuOpen = false">Регистрация</router-link>
      </template>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  useUserStore, useCartStore, useFavoritesStore,
  useProductsStore, useCompareStore
} from '../../stores'

const userStore = useUserStore()
const cartStore = useCartStore()
const favStore = useFavoritesStore()
const products = useProductsStore()
const compare = useCompareStore()
const cart = cartStore
const router = useRouter()

const menuOpen = ref(false)
const searchQuery = ref('')
const showSug = ref(false)
const cartPreview = ref(false)
const isDark = ref(false)

function applyTheme(dark) {
  isDark.value = dark
  if (dark) {
    document.documentElement.classList.add('dark')
    localStorage.setItem('theme', 'dark')
  } else {
    document.documentElement.classList.remove('dark')
    localStorage.setItem('theme', 'light')
  }
}

function toggleTheme() {
  applyTheme(!isDark.value)
}

const suggestions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (q.length < 2) return []
  return products.products
    .filter((p) => p.name.toLowerCase().includes(q) || p.sku?.includes(q))
    .slice(0, 6)
})

function doSearch() {
  const q = searchQuery.value.trim()
  showSug.value = false
  menuOpen.value = false
  router.push(q ? { path: '/catalog', query: { q } } : '/catalog')
}

function onDocClick(e) {
  if (!e.target.closest('.search-wrap')) showSug.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  const saved = localStorage.getItem('theme')
  applyTheme(saved === 'dark')
})
onUnmounted(() => document.removeEventListener('click', onDocClick))
</script>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--bg-elevated);
  border-bottom: 1px solid var(--border);
  color: var(--text);
  box-shadow: var(--shadow);
  transition: background-color var(--transition), border-color var(--transition);
}
.header-inner {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 60px;
  padding: 10px 0;
}
.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  color: var(--text);
}
.logo:hover { color: var(--accent); }
.logo-mark {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
  background: var(--accent);
  color: #fff;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-strong);
}
.logo-text {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 1.15rem;
  letter-spacing: -0.04em;
  color: var(--text);
}
.desktop-nav { display: flex; gap: 4px; }
.nav-link {
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-size: 0.88rem;
  color: var(--text-muted);
}
.nav-link:hover,
.nav-link.router-link-active {
  color: var(--accent);
  background: var(--accent-soft);
}
.search-wrap {
  flex: 1;
  max-width: 260px;
  margin-left: auto;
  position: relative;
}
.search input {
  border-radius: var(--radius-sm);
  padding: 9px 12px;
  background: var(--bg-muted);
  border: 1px solid var(--border);
  color: var(--text);
}
.search input:focus {
  border-color: var(--accent);
  background: var(--bg-elevated);
}
.search input::placeholder { color: var(--text-dim); }
.sug {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  list-style: none;
  background: var(--bg-card);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-lg);
  z-index: 50;
  overflow: hidden;
  padding: 4px;
}
.sug li a,
.sug li button {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  font-size: 0.88rem;
  text-align: left;
  color: var(--text);
}
.sug li a:hover,
.sug li button:hover { background: var(--bg-muted); color: var(--accent); }
.sug li a span { color: var(--text-dim); font-size: 0.82rem; }
.sug.empty {
  margin: 0;
  padding: 12px;
  font-size: 0.88rem;
  color: var(--text-muted);
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow);
}
.actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.action-text {
  font-size: 0.88rem;
  font-weight: 700;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  color: var(--text-muted);
}
.action-text:hover { color: var(--accent); }
.icon-btn {
  position: relative;
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text);
  font-size: 1.05rem;
  border: 1px solid var(--border);
  background: var(--bg-card);
}
.icon-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}
.badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-size: 0.62rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.burger {
  display: none;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-card);
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 5px;
  padding: 0;
}
.burger span {
  display: block;
  width: 20px;
  height: 2px;
  background: var(--text);
  border-radius: 1px;
}

.mobile-panel {
  display: none;
  flex-direction: column;
  gap: 4px;
  padding: 8px 0 16px;
  border-top: 1px solid var(--border);
}
.mobile-panel.open { display: flex; }
.mobile-panel .search { margin-bottom: 8px; }
.mobile-panel .search input {
  background: var(--bg-muted);
  border-color: var(--border);
  color: var(--text);
}
.mobile-link {
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  font-weight: 700;
  color: var(--text);
}
.mobile-link:hover { background: var(--bg-muted); color: var(--accent); }

.cart-wrap { position: relative; }
.mini-cart {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 300px;
  background: var(--bg-card);
  color: var(--text);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
  padding: 12px;
  z-index: 120;
}
.mini-row {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 8px;
  font-size: 0.82rem;
  padding: 6px 0;
  border-bottom: 1px solid var(--border);
}
.mini-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.mini-more { font-size: 0.78rem; color: var(--text-dim); margin: 6px 0; }
.mini-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  gap: 8px;
}

@media (max-width: 900px) {
  .mini-cart { display: none; }
  .desktop-nav,
  .desktop-search { display: none; }
  .burger { display: flex; }
  .action-text { display: none; }
}
@media (min-width: 901px) {
  .mobile-panel,
  .mobile-panel.open { display: none !important; }
}
@media (max-width: 380px) {
  .logo-text { display: none; }
}
</style>