<template>
  <main class="page cart">
    <div class="container">
      <h1 class="page-title">Корзина</h1>

      <div v-if="cart.items.length" class="layout">
        <div class="items">
          <div v-for="item in cart.items" :key="item.id" class="item">
            <div class="thumb">
              <img 
                v-if="item.image" 
                :src="'/images/' + item.image" 
                :alt="item.name" 
                class="photo"
              />
              <div v-else class="image-placeholder">
                <span class="emoji">🎮</span>
              </div>
            </div>
            <div class="info">
              <router-link :to="`/product/${item.id}`" class="name">{{ item.name }}</router-link>
              <p class="sku">SKU {{ item.sku }}</p>
              <p class="unit">{{ cart.discountedPrice(item).toLocaleString('ru-RU') }} ₽</p>
            </div>
            <div class="qty">
              <button type="button" @click="cart.updateQuantity(item.id, item.quantity - 1)">−</button>
              <input type="number" :value="item.quantity" min="1" @change="onQty(item.id, $event)" />
              <button type="button" @click="cart.updateQuantity(item.id, item.quantity + 1)">+</button>
            </div>
            <div class="sum">{{ (cart.discountedPrice(item) * item.quantity).toLocaleString('ru-RU') }} ₽</div>
            <button type="button" class="rm" @click="cart.remove(item.id)" aria-label="Удалить">×</button>
          </div>
        </div>

        <aside class="summary">
          <h2>Итого</h2>
          
          <!-- Шкала бесплатной доставки -->
          <div class="delivery-bar-wrap">
            <div class="delivery-bar-track">
              <div 
                class="delivery-bar-fill"
                :class="{ done: cart.subtotal >= 3000 }"
                :style="{ width: Math.min(100, (cart.subtotal / 3000) * 100) + '%' }"
              ></div>
            </div>
            <span class="delivery-bar-text" :class="{ ok: cart.subtotal >= 3000 }">
              {{ cart.subtotal >= 3000 ? '🎉 Бесплатная доставка!' : `До бесплатной ещё ${(3000 - cart.subtotal).toLocaleString('ru-RU')} ₽` }}
            </span>
          </div>

          <div class="row"><span>Товары ({{ cart.count }})</span><span>{{ cart.subtotal.toLocaleString('ru-RU') }} ₽</span></div>
          <div class="row">
            <span>Доставка</span>
            <span>{{ cart.deliveryPrice === 0 ? 'Бесплатно' : cart.deliveryPrice + ' ₽' }}</span>
          </div>
          
          <div class="row total"><span>К оплате</span><span>{{ cart.total.toLocaleString('ru-RU') }} ₽</span></div>
          
          <router-link v-if="user.isLoggedIn" to="/checkout" class="btn btn-primary btn-block">Оформить заказ</router-link>
          <router-link v-else to="/login" class="btn btn-primary btn-block">Войти для оформления</router-link>
          <router-link to="/catalog" class="btn btn-secondary btn-block" style="margin-top:10px">Продолжить покупки</router-link>
        </aside>
      </div>

      <div v-else class="empty-state ink-empty">
        <div class="emoji">🛒</div>
        <p>Корзина пуста</p>
        <router-link to="/catalog" class="btn btn-primary" style="margin-top:16px">В каталог</router-link>
      </div>

      <section v-if="recs.length" class="recs">
        <h2>Вам может подойти</h2>
        <div class="products-grid">
          <ProductCard v-for="p in recs" :key="p.id" :product="p" />
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import ProductCard from '../components/ProductCard.vue'
import { useCartStore, useUserStore, useProductsStore } from '../stores'

const cart = useCartStore()
const user = useUserStore()
const products = useProductsStore()

const recs = computed(() =>
  products.products.filter(p => p.inStock).sort((a,b) => b.rating - a.rating).slice(0, 4)
)

function onQty(id, e) {
  const val = parseInt(e.target.value, 10)
  cart.updateQuantity(id, isNaN(val) ? 1 : val)
}
</script>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 24px;
  align-items: start;
}
.items { display: flex; flex-direction: column; gap: 12px; }
.item {
  display: grid;
  grid-template-columns: 72px 1fr auto auto auto;
  gap: 16px;
  align-items: center;
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 14px;
}
.thumb {
  width: 72px;
  height: 72px;
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: #fff;
  border: 1.5px solid var(--border);
}
.thumb .photo {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.name { font-weight: 700; display: block; margin-bottom: 2px; }
.sku, .unit { font-size: 0.8rem; color: var(--text-muted); }
.qty { display: flex; align-items: center; gap: 4px; }
.qty button {
  width: 32px; height: 32px; border-radius: var(--radius-sm);
  background: var(--bg-elevated); border: 1.5px solid var(--border-strong);
  font-size: 1rem;
}
.qty button:hover { border-color: var(--accent); color: var(--accent); }
.qty input { width: 48px; text-align: center; padding: 6px; }
.sum { font-weight: 800; min-width: 90px; text-align: right; }
.rm { font-size: 1.4rem; color: var(--text-dim); padding: 4px 8px; }
.rm:hover { color: var(--danger); }
.summary {
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 24px;
  position: sticky;
  top: 80px;
}
.summary h2 { font-size: 1.1rem; margin-bottom: 12px; }
.row { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 0.95rem; color: var(--text-muted); }
.row.total {
  border-top: 2px solid var(--border-strong);
  padding-top: 12px;
  margin-top: 8px;
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text);
}

@media (max-width: 800px) {
  .layout { grid-template-columns: 1fr; }
  .item {
    grid-template-columns: 64px 1fr auto;
    grid-template-areas:
      "thumb name rm"
      "thumb qty sum";
    gap: 10px 12px;
  }
  .thumb { grid-area: thumb; }
  .name, .item > div:nth-child(2) { grid-area: name; }
  .qty { grid-area: qty; }
  .sum { grid-area: sum; text-align: right; }
  .rm { grid-area: rm; }
  .summary { position: static; }
}

.recs { margin-top: 48px; }
.recs h2 { margin-bottom: 16px; font-size: 1.2rem; }
</style>