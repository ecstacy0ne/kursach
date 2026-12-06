<template>
  <main class="page">
    <div class="container">
      <h1 class="page-title">Избранное</h1>

      <div v-if="fav.items.length" class="products-grid">
        <div v-for="p in fav.items" :key="p.id" class="fav-wrap">
          <ProductCard :product="p" />
          <div class="fav-actions">
            <button
              class="btn btn-primary btn-small"
              :disabled="!p.inStock"
              type="button"
              @click="moveToCart(p)"
            >
              В корзину
            </button>
            <button class="btn btn-outline btn-small" type="button" @click="remove(p.id)">
              Удалить
            </button>
          </div>
        </div>
      </div>

      <div v-else class="empty-state ink-empty">
        <div class="emoji">❤️</div>
        <p>Список избранного пуст</p>
        <router-link to="/catalog" class="btn btn-primary" style="margin-top: 14px;">В каталог</router-link>
      </div>

      <section v-if="recs.length" style="margin-top:40px">
        <h2 style="margin-bottom:16px">Рекомендуем</h2>
        <div class="products-grid">
          <ProductCard v-for="p in recs" :key="'r'+p.id" :product="p" />
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import ProductCard from '../components/ProductCard.vue'
import { useFavoritesStore, useCartStore, useToastStore, useProductsStore } from '../stores'

const fav = useFavoritesStore()
const cart = useCartStore()
const toast = useToastStore()
const products = useProductsStore()

const recs = computed(() =>
  products.products
    .filter(p => p.inStock && !fav.items.some(f => Number(f.id) === Number(p.id)))
    .sort((a,b) => b.rating - a.rating)
    .slice(0, 4)
)

function moveToCart(p) {
  if (!p.inStock) return
  cart.add(p)
  toast.show('Товар добавлен в корзину')
}

function remove(id) {
  fav.remove(id)
  toast.show('Удалено из избранного')
}
</script>

<style scoped>
.fav-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.fav-actions {
  display: flex;
  gap: 8px;
}
</style>