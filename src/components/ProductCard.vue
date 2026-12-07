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
        <svg class="ico" :class="{ filled: favorited }" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>
    </div>
    <div class="body">
      <div class="meta">
        <span class="rating">★ {{ Number(product.rating) > 0 ? product.rating : '—' }}</span>
        <span v-if="!product.inStock" class="soon-text">ожидается</span>
        <span v-if="specBadge" class="spec-badge">{{ specBadge }}</span>
      </div>
      <router-link :to="`/product/${product.id}`" class="title">{{ product.name }}</router-link>
      <div class="price-row">
        <span class="price">{{ finalPrice.toLocaleString('ru-RU') }} ₽</span>
        <span v-if="product.discount > 0" class="old">{{ product.price.toLocaleString('ru-RU') }} ₽</span>
      </div>
      <div class="actions">
        <div v-if="qtyInCart > 0 && product.inStock" class="qty-inline">
          <button
            type="button"
            class="qty-step"
            aria-label="Уменьшить количество"
            @click="cartStore.updateQuantity(product.id, qtyInCart - 1)"
          >−</button>
          <router-link to="/cart" class="qty-val" title="Открыть корзину">
            {{ qtyInCart }} в корз.
          </router-link>
          <button
            type="button"
            class="qty-step"
            aria-label="Увеличить количество"
            @click="cartStore.updateQuantity(product.id, qtyInCart + 1)"
          >+</button>
        </div>
        <button
          v-else
          type="button"
          class="btn btn-small add"
          :class="product.inStock ? 'btn-primary' : 'btn-secondary'"
          :disabled="!product.inStock"
          @click="addCart"
        >
          {{ product.inStock ? 'В корзину' : 'Скоро' }}
        </button>
        <button
          type="button"
          class="cmp"
          :class="{ on: inCompare }"
          @click="toggleCompare"
          title="Сравнить"
          aria-label="Сравнить"
        >
          <svg class="ico" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16" />
          </svg>
        </button>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useCartStore, useFavoritesStore, useToastStore, useCompareStore } from '../stores'

const props = defineProps({ product: { type: Object, required: true } })
const cartStore = useCartStore()
const favStore = useFavoritesStore()
const toast = useToastStore()
const compare = useCompareStore()

const imgError = ref(false)

watch(() => props.product.image, () => {
  imgError.value = false
})

const finalPrice = computed(() => cartStore.discountedPrice(props.product))
const qtyInCart = computed(() => cartStore.getQuantity(props.product.id))
const favorited = computed(() => favStore.isFavorite(props.product.id))
const inCompare = computed(() => compare.has(props.product.id))

const imgSrc = computed(() => {
  if (imgError.value || !props.product.image) return null
  const img = String(props.product.image).trim()
  if (!img) return null
  if (/^(https?:\/\/|data:|blob:|\/)/i.test(img)) return img
  return `/images/${img}`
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
  if (cartStore.add(props.product)) {
    toast.show('Добавлено в корзину', 'success', 3200, { label: 'Открыть →', to: '/cart' })
  }
}

function toggleFav() {
  const added = favStore.toggle(props.product)
  toast.show(
    added ? 'В избранном' : 'Убрано из избранного',
    'success',
    2600,
    added ? { label: 'Перейти →', to: '/favorites' } : null
  )
}

function toggleCompare() {
  const { added, replacedName } = compare.toggleWithInfo(props.product.id)
  if (!added) {
    toast.show('Убрано из сравнения')
    return
  }
  const msg = replacedName
    ? `Добавлено к сравнению (заменён «${replacedName}»)`
    : `В сравнении (${compare.ids.length}/3)`
  toast.show(msg, 'success', 3500, { label: 'Сравнить →', to: '/compare' })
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
  color: var(--text-muted);
  z-index: 2;
  box-shadow: 2px 2px 0 var(--border-strong);
}
.fav:hover, .fav.on { color: var(--accent); background: var(--bg-card); }

.ico {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  display: block;
}
.ico.filled {
  fill: currentColor;
}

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
  align-items: stretch;
}
.add { flex: 1; }

.qty-inline {
  flex: 1;
  display: flex;
  align-items: center;
  height: 38px;
  background: var(--mark);
  color: #0c0c0c;
  border: 2px solid var(--border-strong);
  border-radius: 3px;
  box-shadow: 2px 2px 0 var(--border-strong);
  overflow: hidden;
}
.qty-step {
  width: 32px;
  height: 100%;
  font-size: 1.05rem;
  font-weight: 800;
  color: #0c0c0c;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.qty-step:hover {
  background: rgba(0, 0, 0, 0.1);
}
.qty-val {
  flex: 1;
  text-align: center;
  font-size: 0.78rem;
  font-weight: 800;
  color: #0c0c0c;
  white-space: nowrap;
  padding: 0 4px;
}

.cmp {
  width: 38px;
  height: 38px;
  border-radius: 3px;
  border: 2px solid var(--border-strong);
  background: var(--bg-card);
  color: var(--text);
  flex-shrink: 0;
  box-shadow: 2px 2px 0 var(--border-strong);
  display: flex;
  align-items: center;
  justify-content: center;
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