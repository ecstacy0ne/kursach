<template>
  <main class="page" v-if="product">
    <div class="container">
      <nav class="crumbs" aria-label="Хлебные крошки">
        <router-link to="/">Главная</router-link>
        <span>/</span>
        <router-link to="/catalog">Каталог</router-link>
        <span>/</span>
        <span>{{ product.name }}</span>
      </nav>

      <div class="grid" ref="mainGridEl">
        <div class="gallery-wrap" :class="{ oos: !product.inStock }">
          <div v-if="gallery.length > 1" class="thumbs-col" role="tablist" aria-label="Фотографии">
            <button
              v-for="(img, i) in gallery"
              :key="img"
              type="button"
              class="thumb"
              :class="{ on: i === activeIdx }"
              role="tab"
              :aria-selected="i === activeIdx"
              @click="activeIdx = i"
            >
              <img :src="'/images/' + img" :alt="'Фото ' + (i + 1)" />
            </button>
          </div>
          <div class="gallery product-media-bg">
            <img
              v-if="activeSrc"
              :src="activeSrc"
              :alt="product.name"
              class="photo"
              @error="onImgErr"
              @click="zoomOpen = true"
            />
            <div v-else class="image-placeholder big">
              <span class="emoji">{{ emoji }}</span>
            </div>
            <div v-if="!product.inStock" class="soon-banner">Скоро будет в наличии</div>
            <button
              v-if="gallery.length > 1"
              type="button"
              class="nav-btn prev"
              aria-label="Предыдущее фото"
              @click.stop="prevImg"
            >‹</button>
            <button
              v-if="gallery.length > 1"
              type="button"
              class="nav-btn next"
              aria-label="Следующее фото"
              @click.stop="nextImg"
            >›</button>
            <button
              v-if="activeSrc"
              type="button"
              class="zoom-btn"
              aria-label="Увеличить"
              @click.stop="zoomOpen = true"
            >⌕</button>
          </div>

          <div v-if="zoomOpen && activeSrc" class="zoom-overlay" @click="zoomOpen = false">
            <img :src="activeSrc" :alt="product.name" @click.stop />
            <button type="button" class="zoom-close" @click="zoomOpen = false">×</button>
          </div>
        </div>

        <div class="info">
          <div class="meta">
            <span class="sku">SKU {{ product.sku }}</span>
            <span class="rating">★ {{ product.rating }}</span>
          </div>
          <h1>{{ product.name }}</h1>
          <div class="price-block">
            <span class="price">{{ finalPrice.toLocaleString('ru-RU') }} ₽</span>
            <span v-if="product.discount" class="old">{{ product.price.toLocaleString('ru-RU') }} ₽</span>
            <span v-if="product.discount" class="disc">−{{ product.discount }}%</span>
          </div>
          <p class="desc">{{ product.description }}</p>
          <p class="details">{{ product.details }}</p>
          <p class="stock" :class="{ out: !product.inStock }">
            {{ product.inStock ? '✓ В наличии' : '⏳ Скоро будет — следите за обновлениями' }}
          </p>
          <div class="qty-row" v-if="product.inStock">
            <button type="button" @click="qty > 1 && qty--" aria-label="Меньше">−</button>
            <input 
              type="number" 
              v-model.number="qty" 
              min="1" 
              aria-label="Количество" 
              @change="validateQty"
            />
            <button type="button" @click="qty++" aria-label="Больше">+</button>
          </div>
          <div class="actions">
            <button
              type="button"
              class="btn"
              :class="product.inStock ? 'btn-primary' : 'btn-secondary'"
              :disabled="!product.inStock"
              @click="addCart"
            >
              {{ product.inStock ? 'В корзину' : 'Скоро в наличии' }}
            </button>
            <button type="button" class="btn btn-secondary" @click="toggleFav">
              {{ favorited ? '♥ В избранном' : '♡ В избранное' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Характеристики -->
      <section v-if="product.specs?.length" class="specs-section">
        <div class="specs-head">
          <h2>Характеристики</h2>
          <button type="button" class="specs-toggle" @click="specsOpen = !specsOpen">
            {{ specsOpen ? 'Свернуть' : 'Развернуть' }}
          </button>
        </div>
        <div v-show="specsOpen" class="specs-body">
          <div v-for="(block, bi) in product.specs" :key="bi" class="specs-group">
            <h3>{{ block.group }}</h3>
            <dl>
              <div v-for="(row, ri) in block.items" :key="ri" class="specs-row">
                <dt>{{ row[0] }}</dt>
                <dd>{{ row[1] }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <!-- Отзывы с гистограммой -->
      <section class="reviews">
        <div class="reviews-header">
          <h2>Отзывы</h2>
          <div class="rating-summary">
            <div class="big-score">
              <span class="num">{{ product.rating }}</span>
              <span class="stars">★★★★★</span>
              <span class="count">{{ (product.reviews || []).length }} отзывов</span>
            </div>
            
            <!-- Гистограмма распределения -->
            <div class="rating-bars">
              <div v-for="star in [5, 4, 3, 2, 1]" :key="star" class="r-bar-row">
                <span class="r-star">{{ star }} ★</span>
                <div class="r-track">
                  <div class="r-fill" :style="{ width: getRatingPercent(star) + '%' }"></div>
                </div>
                <span class="r-pct">{{ getRatingPercent(star) }}%</span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="user.isLoggedIn" class="review-form">
          <div class="stars" @mouseleave="hoverRating = 0">
            <button
              v-for="n in 5"
              :key="n"
              type="button"
              class="star"
              :class="{ on: n <= (hoverRating || reviewRating) }"
              @mouseenter="hoverRating = n"
              @click="reviewRating = n"
            >★</button>
          </div>
          <textarea v-model="reviewText" rows="3" placeholder="Напишите честный отзыв о товаре..."></textarea>
          <button type="button" class="btn btn-primary btn-small" @click="submitReview">Отправить отзыв</button>
        </div>
        <p v-else class="auth-hint">
          <router-link to="/login">Войдите</router-link>, чтобы оставить отзыв.
        </p>

        <div v-if="product.reviews?.length" class="list">
          <div v-for="r in product.reviews" :key="r.id" class="review">
            <div class="rh">
              <strong>{{ r.author }}</strong>
              <span class="rr">★ {{ r.rating }}</span>
            </div>
            <p>{{ r.text }}</p>
            <button v-if="user.isAdmin" type="button" class="del-rev" @click="removeReview(r.id)">Удалить</button>
          </div>
        </div>
        <p v-else class="text-muted">Пока нет отзывов</p>
      </section>

      <!-- Плавающая плашка покупки при скролле вниз -->
      <Transition name="slide-up">
        <div v-if="showStickyBar" class="sticky-buy-bar">
          <div class="container sbb-inner">
            <div class="sbb-info">
              <img v-if="activeSrc" :src="activeSrc" :alt="product.name" class="sbb-img" />
              <div>
                <strong>{{ product.name }}</strong>
                <span class="sbb-price">{{ finalPrice.toLocaleString('ru-RU') }} ₽</span>
              </div>
            </div>
            <button 
              type="button" 
              class="btn btn-primary btn-small" 
              :disabled="!product.inStock"
              @click="addCart"
            >
              {{ product.inStock ? 'В корзину' : 'Скоро' }}
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </main>
  <main v-else class="page">
    <div class="container empty-state">
      <p>Товар не найден</p>
      <router-link to="/catalog" class="btn btn-primary" style="margin-top:16px">В каталог</router-link>
    </div>
  </main>
</template>

<script setup>
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useProductsStore, useCartStore, useFavoritesStore, useUserStore, useToastStore } from '../stores'

const route = useRoute()
const products = useProductsStore()
const cart = useCartStore()
const fav = useFavoritesStore()
const user = useUserStore()
const toast = useToastStore()

const qty = ref(1)
const reviewRating = ref(5)
const hoverRating = ref(0)
const reviewText = ref('')
const activeIdx = ref(0)
const imgErr = ref(false)
const specsOpen = ref(true)
const zoomOpen = ref(false)
const showStickyBar = ref(false)
const mainGridEl = ref(null)

const product = computed(() => products.getById(route.params.id))
const gallery = computed(() => {
  if (!product.value) return []
  if (product.value.images?.length) return product.value.images
  return product.value.image ? [product.value.image] : []
})
const activeSrc = computed(() => {
  if (imgErr.value || !gallery.value.length) return null
  return '/images/' + gallery.value[activeIdx.value]
})
const finalPrice = computed(() => (product.value ? cart.discountedPrice(product.value) : 0))
const favorited = computed(() => product.value && fav.isFavorite(product.value.id))
const emoji = computed(() => {
  const map = { mice: '🖱️', keyboards: '⌨️', headsets: '🎧', mousepads: '🟩' }
  return map[product.value?.category] || '🎮'
})

function getRatingPercent(star) {
  const revs = product.value?.reviews || []
  if (!revs.length) {
    return star === Math.round(product.value?.rating || 5) ? 100 : 0
  }
  const count = revs.filter(r => Math.round(r.rating) === star).length
  return Math.round((count / revs.length) * 100)
}

function handleScroll() {
  if (!mainGridEl.value) return
  const rect = mainGridEl.value.getBoundingClientRect()
  showStickyBar.value = rect.bottom < 0
}

watch(() => route.params.id, () => {
  qty.value = 1
  activeIdx.value = 0
  imgErr.value = false
})
watch(gallery, () => { activeIdx.value = 0; imgErr.value = false })

watch(zoomOpen, (v) => {
  document.body.style.overflow = v ? 'hidden' : ''
})

function validateQty() {
  const val = parseInt(qty.value, 10)
  if (isNaN(val) || val < 1) {
    qty.value = 1
  } else {
    qty.value = val
  }
}

function onImgErr() { imgErr.value = true }

function nextImg() {
  if (!gallery.value.length) return
  activeIdx.value = (activeIdx.value + 1) % gallery.value.length
  imgErr.value = false
}
function prevImg() {
  if (!gallery.value.length) return
  activeIdx.value = (activeIdx.value - 1 + gallery.value.length) % gallery.value.length
  imgErr.value = false
}
function onKey(e) {
  if (!product.value) return
  if (e.key === 'Escape') zoomOpen.value = false
  if (zoomOpen.value) return
  if (e.key === 'ArrowRight') nextImg()
  if (e.key === 'ArrowLeft') prevImg()
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('scroll', handleScroll, { passive: true })
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('scroll', handleScroll)
  document.body.style.overflow = ''
})

watch(() => product.value?.name, (n) => {
  document.title = n ? n + ' — SeliveR' : 'SeliveR'
}, { immediate: true })

function addCart() {
  if (!product.value?.inStock) return
  validateQty()
  cart.add(product.value, qty.value)
  toast.show('Добавлено в корзину')
}
function toggleFav() {
  if (!product.value) return
  const added = fav.toggle(product.value)
  toast.show(added ? 'В избранном' : 'Убрано')
}
function submitReview() {
  if (!user.isLoggedIn) { toast.show('Нужна авторизация', 'error'); return }
  if (!reviewText.value.trim()) { toast.show('Напишите текст', 'error'); return }
  products.addReview(product.value.id, {
    author: user.user.login,
    rating: reviewRating.value,
    text: reviewText.value.trim()
  })
  reviewText.value = ''
  reviewRating.value = 5
  toast.show('Отзыв добавлен')
}
function removeReview(reviewId) {
  if (!confirm('Удалить отзыв?')) return
  products.deleteReview(product.value.id, reviewId)
  toast.show('Отзыв удалён')
}
</script>

<style scoped>
.crumbs {
  display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
  font-size: 0.85rem; color: var(--text-dim); margin-bottom: 20px;
}
.crumbs a { color: var(--text-muted); }
.crumbs a:hover { color: var(--accent); }

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  margin-bottom: 48px;
}
.gallery-wrap {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 12px;
  align-items: start;
}
.gallery-wrap.oos .gallery { border-style: dashed; }
.gallery-wrap.oos .photo { filter: grayscale(0.3); }

.thumbs-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 420px;
  overflow-y: auto;
  padding: 2px;
  scrollbar-width: thin;
}
.thumb {
  flex: 0 0 auto;
  width: 64px;
  height: 48px;
  border-radius: var(--radius-sm);
  border: 2px solid var(--border-strong);
  overflow: hidden;
  padding: 0;
  background: #fff;
}
.thumb.on { border-color: var(--accent); }
.thumb:hover { border-color: var(--border-strong); }
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.gallery {
  position: relative;
  border-radius: var(--radius);
  overflow: hidden;
  border: 2px solid var(--border-strong);
  background: #fff !important;
  box-shadow: var(--shadow);
}
.gallery .photo {
  aspect-ratio: 3 / 2;
  width: 100%;
  object-fit: contain;
  display: block;
  background: #fff;
  min-height: 220px;
}
.gallery .big {
  aspect-ratio: 3 / 2;
  min-height: 220px;
  background: #fff;
}
.nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  border: 2px solid var(--border-strong);
  background: var(--bg-card);
  font-size: 1.4rem;
  font-weight: 700;
  box-shadow: 2px 2px 0 var(--border-strong);
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text);
}
.nav-btn.prev { left: 10px; }
.nav-btn.next { right: 10px; }
.nav-btn:hover { background: var(--mark); color: #0c0c0c; }
.zoom-btn {
  position: absolute;
  bottom: 12px;
  right: 12px;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  border: 2px solid var(--border-strong);
  background: var(--bg-card);
  color: var(--text);
  font-size: 1rem;
  z-index: 3;
  box-shadow: 2px 2px 0 var(--border-strong);
}
.zoom-btn:hover { background: var(--mark); color: #0c0c0c; }
.gallery .photo { cursor: zoom-in; }
.zoom-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(12, 12, 12, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.zoom-overlay img {
  max-width: min(960px, 100%);
  max-height: 90vh;
  object-fit: contain;
  border: 2px solid var(--border-strong);
  background: #fff;
}
.zoom-close {
  position: absolute;
  top: 16px;
  right: 20px;
  width: 44px;
  height: 44px;
  font-size: 1.6rem;
  color: #fff;
  border: 2px solid #fff;
  border-radius: var(--radius-sm);
  background: transparent;
}
.soon-banner {
  position: absolute; bottom: 0; left: 0; right: 0;
  background: var(--warning); color: #1c1917;
  text-align: center; font-weight: 700; font-size: 0.9rem; padding: 10px;
}

@media (max-width: 768px) {
  .gallery-wrap { grid-template-columns: 1fr; }
  .thumbs-col {
    flex-direction: row;
    max-height: none;
    overflow-x: auto;
    order: 2;
  }
  .gallery { order: 1; }
  .thumb { width: 64px; height: 48px; flex-shrink: 0; }
}

.meta {
  display: flex; flex-wrap: wrap; gap: 10px;
  margin-bottom: 12px; font-size: 0.85rem; color: var(--text-muted);
}
.rating { color: var(--warning); font-weight: 600; }
.info {
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  padding: 24px;
  box-shadow: var(--shadow);
}
.info h1 { margin-bottom: 16px; }
.price-block {
  display: flex; align-items: baseline; gap: 12px; margin-bottom: 16px;
}
.price { font-size: 2rem; font-weight: 800; color: var(--text); }
.old { text-decoration: line-through; color: var(--text-dim); }
.disc {
  background: var(--danger); color: white;
  font-size: 0.8rem; font-weight: 700; padding: 4px 8px; border-radius: var(--radius-sm);
}
.desc { margin-bottom: 8px; }
.details { color: var(--text-muted); font-size: 0.95rem; margin-bottom: 16px; }
.stock { font-weight: 600; color: var(--accent); margin-bottom: 20px; }
.stock.out { color: var(--warning); }
.qty-row {
  display: flex; align-items: center; gap: 6px;
  margin-bottom: 20px; max-width: 140px;
}
.qty-row button {
  width: 36px; height: 36px; border-radius: var(--radius-sm);
  background: var(--bg-card); border: 1.5px solid var(--border-strong); font-size: 1.1rem;
  color: var(--text);
}
.qty-row input { text-align: center; padding: 8px; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; }

.specs-section {
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  padding: 24px;
  margin-bottom: 40px;
  box-shadow: var(--shadow);
}
.specs-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}
.specs-head h2 { margin: 0; }
.specs-toggle {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--accent);
  padding: 6px 12px;
  border-radius: var(--radius-sm);
}
.specs-toggle:hover { background: var(--accent-soft); }
.specs-group { margin-bottom: 20px; }
.specs-group h3 { font-size: 0.95rem; margin-bottom: 8px; color: var(--text); }
.specs-row {
  display: grid;
  grid-template-columns: minmax(140px, 42%) 1fr;
  gap: 12px 20px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
  font-size: 0.9rem;
}
.specs-row:last-child { border-bottom: none; }
.specs-row dt { color: var(--text-muted); font-weight: 400; }
.specs-row dd { color: var(--text); font-weight: 500; margin: 0; }

.reviews {
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  padding: 24px;
  box-shadow: var(--shadow);
}
.reviews-header { margin-bottom: 24px; }
.rating-summary {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 24px;
  align-items: center;
  margin-top: 14px;
  padding: 16px;
  background: var(--bg-muted);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-sm);
}
.big-score { display: flex; flex-direction: column; align-items: center; text-align: center; }
.big-score .num { font-size: 2.2rem; font-weight: 800; font-family: var(--font-display); line-height: 1; }
.big-score .stars { color: var(--warning); font-size: 1.1rem; margin: 4px 0; }
.big-score .count { font-size: 0.78rem; color: var(--text-dim); }
.rating-bars { display: flex; flex-direction: column; gap: 4px; }
.r-bar-row { display: flex; align-items: center; gap: 8px; font-size: 0.78rem; font-weight: 700; }
.r-star { width: 30px; }
.r-track { flex: 1; height: 8px; background: var(--bg-card); border: 1px solid var(--border); border-radius: 2px; overflow: hidden; }
.r-fill { height: 100%; background: var(--warning); }
.r-pct { width: 35px; text-align: right; color: var(--text-dim); }

.auth-hint {
  color: var(--text-muted); margin-bottom: 20px;
  padding: 14px 16px; background: var(--bg-muted);
  border-radius: var(--radius-sm); border: 1.5px solid var(--border);
}
.auth-hint a { color: var(--accent); font-weight: 600; }
.review-form {
  background: var(--bg-card); border: 1.5px solid var(--border);
  border-radius: var(--radius); padding: 20px; margin-bottom: 24px;
}
.stars { margin-bottom: 12px; }
.star { font-size: 1.6rem; color: var(--text-dim); padding: 0 2px; }
.star.on { color: var(--warning); }
.review-form textarea { margin-bottom: 12px; resize: vertical; }
.list { display: flex; flex-direction: column; gap: 12px; }
.review {
  background: var(--bg-card); border: 1.5px solid var(--border);
  border-radius: var(--radius-sm); padding: 16px; position: relative;
}
.rh { display: flex; justify-content: space-between; margin-bottom: 6px; }
.rr { color: var(--warning); }
.del-rev {
  margin-top: 10px; font-size: 0.8rem; color: var(--danger); font-weight: 600;
}
.del-rev:hover { text-decoration: underline; }

/* Sticky Buy Bar */
.sticky-buy-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 900;
  background: var(--bg-card);
  border-top: 3px solid var(--border-strong);
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.15);
  padding: 10px 0;
}
.sbb-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.sbb-info { display: flex; align-items: center; gap: 12px; }
.sbb-img { width: 44px; height: 32px; object-fit: contain; background: #fff; border: 1px solid var(--border); border-radius: 2px; }
.sbb-price { display: block; font-weight: 800; font-size: 1.05rem; color: var(--accent); }

.slide-up-enter-active, .slide-up-leave-active { transition: transform 0.25s ease; }
.slide-up-enter-from, .slide-up-leave-to { transform: translateY(100%); }

@media (max-width: 768px) {
  .grid { grid-template-columns: 1fr; gap: 24px; }
  .info { padding: 18px; }
  .price { font-size: 1.6rem; }
  .actions { flex-direction: column; }
  .actions .btn { width: 100%; }
  .rating-summary { grid-template-columns: 1fr; }
}
</style>