<template>
  <article class="card" :class="{ oos: !product.inStock }">
    <div class="media product-media-bg">
      <router-link :to="`/product/${product.id}`" class="media-link">
        <img
          v-if="imgSrc"
          :src="imgSrc"
          :alt="product.name"
          class="photo"
          loading="lazy"
          @error="imgError = true"
        />
        <div v-else class="image-placeholder">
          <span class="emoji">{{ emoji }}</span>
        </div>
      </router-link>
      <span v-if="product.discount > 0 && product.inStock" class="tag">−{{ product.discount }}%</span>
      <span v-if="!product.inStock" class="tag soon">Скоро будет</span>
      <button 
        type="button" 
        class="fav" 
        :class="{ on: favorited }" 
        @click.stop="toggleFav" 
        :aria-label="favorited ? 'Убрать из избранного' : 'В избранное'"
      >
        {{ favorited ? '♥' : '♡' }}
      </button>
    </div>
    <div class="body">
      <div class="meta">
        <span class="rating">★ {{ product.rating }}</span>
        <span v-if="!product.inStock" class="soon-text">ожидается</span>
        <span v-if="specBadge" class="spec-badge">{{ specBadge }}</span>
      </div>
      <router-link :to="`/product/${product.id}`" class="title">{{ product.name }}</router-link>
      <div class="price-row">
        <span class="price">{{ finalPrice.toLocaleString('ru-RU') }} ₽</span>
        <span v-if="product.discount > 0" class="old">{{ product.price.toLocaleString('ru-RU') }} ₽</span>
      </div>
      <div class="actions">
        <button
          type="button"
          class="btn btn-small add"
          :class="[
            justAdded ? 'btn-added' : (product.inStock ? 'btn-primary' : 'btn-secondary')
          ]"
          :disabled="!product.inStock"
          @click="addCart"
        >
          {{ justAdded ? '✓ В корзине' : (product.inStock ? 'В корзину' : 'Скоро') }}
        </button>
        <button 
          type="button" 
          class="cmp" 
          :class="{ on: inCompare }" 
          @click="toggleCompare" 
          title="Сравнить" 
          aria-label="Сравнить"
        >
          ⇄
        </button>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useCartStore, useFavoritesStore, useToastStore, useCompareStore } from '../stores'

const props = defineProps({ product: { type: Object, required: true } })
const cartStore = useCartStore()
const favStore = useFavoritesStore()
const toast = useToastStore()
const compare = useCompareStore()

const imgError = ref(false)
const justAdded = ref(false)
let timer = null

const finalPrice = computed(() => cartStore.discountedPrice(props.product))
const favorited = computed(() => favStore.isFavorite(props.product.id))
const inCompare = computed(() => compare.has(props.product.id))
const imgSrc = computed(() => {
  if (imgError.value || !props.product.image) return null
  return `/images/${props.product.image}`
})
const emoji = computed(() => {
  const map = { mice: '🖱️', keyboards: '⌨️', headsets: '🎧', mousepads: '🟩' }
  return map[props.product.category] || '🎮'
})

const specBadge = computed(() => {
  const p = props.product
  if (p.category === 'mice' && p.dpi) return `${Number(p.dpi).toLocaleString('ru-RU')} DPI`
  if (p.category === 'keyboards' && p.switchType) return p.switchType === 'optical' ? 'Optical' : 'Mechanical'
  if (p.category === 'mousepads' && p.padSize) return p.padSize
  return null
})

function addCart() {
  if (!props.product.inStock) return
  cartStore.add(props.product)
  toast.show('Товар добавлен в корзину')
  
  // Микро-отклик кнопки
  justAdded.value = true
  clearTimeout(timer)
  timer = setTimeout(() => {
    justAdded.value = false
  }, 1200)
}

function toggleFav() {
  const added = favStore.toggle(props.product)
  toast.show(added ? 'В избранном' : 'Убрано')
}

function toggleCompare() {
  const added = compare.toggle(props.product.id)
  toast.show(added ? 'В сравнении (до 3 шт.)' : 'Убрано из сравнения')
}
</script>

<style scoped>
.card {
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.card:hover {
  transform: translate(-2px, -2px);
  box-shadow: var(--shadow-lg);
}
.card.oos {
  opacity: 0.75;
  box-shadow: 3px 3px 0 var(--border);
  border-color: var(--border);
}

.media {
  position: relative;
  aspect-ratio: 3 / 2;
  background: #fff;
  border-bottom: 2px solid var(--border-strong);
  overflow: hidden;
}
.media-link { display: block; height: 100%; }
.photo {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #fff;
  transition: transform 0.2s ease;
}
.card:hover .photo {
  transform: scale(1.05);
}
.oos .media { filter: grayscale(0.4); }

.tag {
  position: absolute;
  top: 10px;
  left: 10px;
  background: var(--accent);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 800;
  padding: 4px 8px;
  border: 2px solid var(--border-strong);
  border-radius: 3px;
  z-index: 2;
  box-shadow: 2px 2px 0 var(--border-strong);
}
.tag.soon {
  background: var(--mark);
  color: #0c0c0c;
}

.fav {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 34px;
  height: 34px;
  border-radius: 3px;
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
  color: var(--text-muted);
  z-index: 2;
  box-shadow: 2px 2px 0 var(--border-strong);
}
.fav:hover, .fav.on { color: var(--accent); background: var(--bg-card); }

.body {
  padding: 12px 12px 14px;
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 4px;
}
.meta {
  display: flex;
  gap: 8px;
  font-size: 0.75rem;
  align-items: center;
}
.rating {
  font-weight: 800;
  background: var(--mark);
  color: #0c0c0c;
  border: 1.5px solid var(--border-strong);
  padding: 1px 7px;
  border-radius: 2px;
}
.soon-text {
  color: var(--text-muted);
  font-weight: 700;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.spec-badge {
  margin-left: auto;
  font-size: 0.68rem;
  font-weight: 700;
  background: var(--bg-muted);
  color: var(--text-dim);
  padding: 1px 6px;
  border-radius: 2px;
  border: 1px solid var(--border);
}
.title {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.95rem;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.5em;
  color: var(--text);
  letter-spacing: -0.02em;
}
.title:hover { color: var(--accent); }
.price-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 4px 0 10px;
}
.price {
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--text);
}
.old {
  font-size: 0.8rem;
  color: var(--text-dim);
  text-decoration: line-through;
}
.actions {
  display: flex;
  gap: 8px;
  margin-top: auto;
}
.add { flex: 1; }

.btn-added {
  background: var(--mark) !important;
  color: #0c0c0c !important;
  border-color: var(--border-strong) !important;
  box-shadow: 2px 2px 0 var(--border-strong) !important;
  transform: translate(2px, 2px);
}

.cmp {
  width: 38px;
  height: 38px;
  border-radius: 3px;
  border: 2px solid var(--border-strong);
  background: var(--bg-card);
  color: var(--text);
  font-size: 1rem;
  flex-shrink: 0;
  box-shadow: 2px 2px 0 var(--border-strong);
  font-weight: 700;
}
.cmp:hover, .cmp.on {
  background: var(--mark);
  color: #0c0c0c;
}
@media (max-width: 480px) {
  .body { padding: 10px; }
  .title { font-size: 0.82rem; }
  .price { font-size: 1rem; }
  .actions { flex-direction: column; }
  .cmp { width: 100%; height: 34px; }
}
</style>