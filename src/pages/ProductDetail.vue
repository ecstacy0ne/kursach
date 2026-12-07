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
        <div class="gallery-wrap" :class="{ oos: !inStock }">
          <div v-if="gallery.length > 1" class="thumbs-col" role="tablist" aria-label="Фотографии">
            <button
              v-for="(img, i) in gallery"
              :key="img + '-' + i"
              type="button"
              class="thumb"
              :class="{ on: i === activeIdx }"
              role="tab"
              :aria-selected="i === activeIdx"
              @click="selectThumb(i)"
            >
              <img
                v-if="!thumbErrors[i]"
                :src="resolveImg(img)"
                :alt="'Фото ' + (i + 1)"
                @error="thumbErrors[i] = true"
              />
              <span v-else class="thumb-fallback">{{ emoji }}</span>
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
            <div v-if="!inStock" class="soon-banner">Скоро будет в наличии</div>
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
            <button type="button" class="zoom-close" aria-label="Закрыть" @click="zoomOpen = false">×</button>
          </div>
        </div>

        <div class="info">
          <div class="meta">
            <span class="sku">SKU {{ product.sku }}</span>
            <span class="rating">★ {{ Number(product.rating) > 0 ? product.rating : '—' }}</span>
          </div>
          <h1>{{ product.name }}</h1>
          <div class="price-block">
            <span class="price">{{ finalPrice.toLocaleString('ru-RU') }} ₽</span>
            <span v-if="product.discount" class="old">{{ product.price.toLocaleString('ru-RU') }} ₽</span>
            <span v-if="product.discount" class="disc">−{{ product.discount }}%</span>
          </div>
          <p class="desc">{{ product.description }}</p>
          <p class="details">{{ product.details }}</p>
          <p class="stock" :class="{ out: !inStock }">
            {{ inStock ? '✓ В наличии' : 'Скоро будет — следите за обновлениями' }}
          </p>

          <p v-if="qtyInCart > 0" class="in-cart-note">
            Уже в корзине: <strong>{{ qtyInCart }} шт.</strong> ·
            <router-link to="/cart">Перейти в корзину →</router-link>
          </p>

          <div class="qty-row" v-if="inStock">
            <button type="button" :disabled="qty <= 1" @click="qty > 1 && qty--" aria-label="Меньше">−</button>
            <input
              type="number"
              inputmode="numeric"
              v-model.number="qty"
              min="1"
              max="99"
              aria-label="Количество"
              @change="validateQty"
            />
            <button type="button" :disabled="qty >= 99" @click="qty < 99 && qty++" aria-label="Больше">+</button>
          </div>

          <div class="actions">
            <button
              type="button"
              class="btn"
              :class="inStock ? 'btn-primary' : 'btn-secondary'"
              :disabled="!inStock"
              @click="addCart"
            >
              {{ inStock ? (qtyInCart > 0 ? 'Добавить ещё' : 'В корзину') : 'Скоро в наличии' }}
            </button>
            <button type="button" class="btn btn-secondary btn-icon" @click="toggleFav">
              <svg class="ico" :class="{ filled: favorited }" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {{ favorited ? 'В избранном' : 'В избранное' }}
            </button>
            <button type="button" class="btn btn-secondary btn-icon" :class="{ active: inCompare }" @click="toggleCompare">
              <svg class="ico" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16" />
              </svg>
              {{ inCompare ? 'В сравнении' : 'Сравнить' }}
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

      <!-- Отзывы -->
      <section class="reviews">
        <div class="reviews-header">
          <h2>Отзывы</h2>
          <div class="rating-summary">
            <div class="big-score">
              <span class="num">{{ Number(product.rating) > 0 ? product.rating : '—' }}</span>
              <span class="stars" :aria-label="`Рейтинг ${product.rating || 0} из 5`">
                <span v-for="n in 5" :key="n" :class="{ off: n > roundedRating }">★</span>
              </span>
              <span class="count">{{ (product.reviews || []).length }} отзывов</span>
            </div>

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

        <form v-if="user.isLoggedIn" class="review-form" @submit.prevent="submitReview" novalidate>
          <div class="stars" role="group" aria-label="Ваша оценка" @mouseleave="hoverRating = 0">
            <button
              v-for="n in 5"
              :key="n"
              type="button"
              class="star"
              :class="{ on: n <= (hoverRating || reviewRating) }"
              :aria-label="`Оценка ${n} из 5`"
              :aria-pressed="n === reviewRating"
              @mouseenter="hoverRating = n"
              @click="reviewRating = n"
            >★</button>
          </div>
          <label for="rev-text" class="sr-only">Текст отзыва</label>
          <textarea
            id="rev-text"
            v-model="reviewText"
            rows="3"
            maxlength="1000"
            placeholder="Напишите честный отзыв о товаре..."
            @input="reviewError = ''"
          ></textarea>
          <div class="review-form-foot">
            <button type="submit" class="btn btn-primary btn-small">Отправить отзыв</button>
            <span class="char-count">{{ reviewText.length }} / 1000</span>
          </div>
          <p v-if="reviewError" class="rev-err" role="alert">{{ reviewError }}</p>
        </form>
        <p v-else class="auth-hint">
          <router-link :to="{ path: '/login', query: { redirect: route.fullPath } }">Войдите</router-link>, чтобы оставить отзыв.
        </p>

        <div v-if="product.reviews?.length" class="list">
          <div v-for="r in product.reviews" :key="r.id" class="review">
            <div class="rh">
              <strong>{{ r.author }}</strong>
              <span class="rr">★ {{ r.rating }}</span>
            </div>
            <p>{{ r.text }}</p>
            <div v-if="user.isAdmin" class="rev-admin">
              <template v-if="confirmDeleteId === r.id">
                <span class="confirm-text">Удалить отзыв?</span>
                <button type="button" class="del-rev" @click="removeReview(r.id)">Да</button>
                <button type="button" class="cancel-rev" @click="confirmDeleteId = null">Отмена</button>
              </template>
              <button v-else type="button" class="del-rev" @click="confirmDeleteId = r.id">Удалить</button>
            </div>
          </div>
        </div>
        <p v-else class="text-muted">Пока нет отзывов</p>
      </section>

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
              :disabled="!inStock"
              @click="addCart"
            >
              {{ inStock ? (qtyInCart > 0 ? `В корзине (${qtyInCart}) +` : 'В корзину') : 'Скоро' }}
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
import { computed, ref, reactive, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import {
  useProductsStore,
  useCartStore,
  useFavoritesStore,
  useUserStore,
  useToastStore,
  useCompareStore
} from '../stores'

const route = useRoute()
const products = useProductsStore()
const cart = useCartStore()
const fav = useFavoritesStore()
const compare = useCompareStore()
const user = useUserStore()
const toast = useToastStore()

const qty = ref(1)
const reviewRating = ref(5)
const hoverRating = ref(0)
const reviewText = ref('')
const reviewError = ref('')
const activeIdx = ref(0)
const imgErr = ref(false)
const thumbErrors = reactive({})
const specsOpen = ref(true)
const zoomOpen = ref(false)
const showStickyBar = ref(false)
const mainGridEl = ref(null)
const confirmDeleteId = ref(null)

const product = computed(() => products.getById(route.params.id))
const inStock = computed(() => product.value?.inStock !== false)

const gallery = computed(() => {
  if (!product.value) return []
  if (product.value.images?.length) return product.value.images
  return product.value.image ? [product.value.image] : []
})

function resolveImg(raw) {
  if (!raw) return null
  const src = String(raw).trim()
  if (!src) return null
  if (/^(https?:\/\/|data:|blob:|\/)/i.test(src)) return src
  return `/images/${src}`
}

const activeSrc = computed(() => {
  if (imgErr.value || !gallery.value.length) return null
  return resolveImg(gallery.value[activeIdx.value])
})

const finalPrice = computed(() => (product.value ? cart.discountedPrice(product.value) : 0))
const qtyInCart = computed(() => (product.value ? cart.getQuantity(product.value.id) : 0))
const favorited = computed(() => (product.value ? fav.isFavorite(product.value.id) : false))
const inCompare = computed(() => (product.value ? compare.has(product.value.id) : false))
const roundedRating = computed(() => Math.round(Number(product.value?.rating) || 0))

const emoji = computed(() => {
  const map = { mice: '🖱️', keyboards: '⌨️', headsets: '🎧', mousepads: '🟩' }
  return map[product.value?.category] || '🎮'
})

function getRatingPercent(star) {
  const revs = product.value?.reviews || []
  if (!revs.length) return 0
  const count = revs.filter((r) => Math.round(Number(r.rating) || 0) === star).length
  return Math.round((count / revs.length) * 100)
}

function handleScroll() {
  if (!mainGridEl.value) {
    showStickyBar.value = false
    return
  }
  const rect = mainGridEl.value.getBoundingClientRect()
  showStickyBar.value = rect.bottom < 0
}

function clearThumbErrors() {
  Object.keys(thumbErrors).forEach((k) => { delete thumbErrors[k] })
}

watch(() => route.params.id, () => {
  qty.value = 1
  activeIdx.value = 0
  imgErr.value = false
  zoomOpen.value = false
  showStickyBar.value = false
  confirmDeleteId.value = null
  reviewError.value = ''
  clearThumbErrors()
})

watch(gallery, () => {
  activeIdx.value = 0
  imgErr.value = false
  clearThumbErrors()
})

watch(zoomOpen, (v) => {
  document.body.style.overflow = v ? 'hidden' : ''
})

function validateQty() {
  const val = parseInt(qty.value, 10)
  if (isNaN(val) || val < 1) qty.value = 1
  else if (val > 99) qty.value = 99
  else qty.value = val
}

function selectThumb(i) {
  activeIdx.value = i
  imgErr.value = false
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
  if (e.key === 'Escape') {
    zoomOpen.value = false
    return
  }
  const target = e.target
  if (
    target instanceof HTMLElement &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  ) {
    return
  }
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
  if (!inStock.value) return
  validateQty()
  if (cart.add(product.value, qty.value)) {
    toast.show('Добавлено в корзину', 'success', 3200, { label: 'Открыть →', to: '/cart' })
  }
}

function toggleFav() {
  if (!product.value) return
  const added = fav.toggle(product.value)
  toast.show(
    added ? 'В избранном' : 'Убрано из избранного',
    'success',
    2600,
    added ? { label: 'Перейти →', to: '/favorites' } : null
  )
}

function toggleCompare() {
  if (!product.value) return
  const { added, replacedName } = compare.toggleWithInfo(product.value.id)
  if (!added) {
    toast.show('Убрано из сравнения')
    return
  }
  const msg = replacedName
    ? `Добавлено к сравнению (заменён «${replacedName}»)`
    : `В сравнении (${compare.ids.length}/3)`
  toast.show(msg, 'success', 3500, { label: 'Сравнить →', to: '/compare' })
}

function submitReview() {
  reviewError.value = ''
  if (!user.isLoggedIn) {
    reviewError.value = 'Нужна авторизация'
    toast.show(reviewError.value, 'error')
    return
  }
  const text = reviewText.value.trim()
  if (text.length < 3) {
    reviewError.value = 'Напишите хотя бы 3 символа'
    return
  }
  if (text.length > 1000) {
    reviewError.value = 'Максимум 1000 символов'
    return
  }

  products.addReview(product.value.id, {
    author: user.user.login,
    rating: reviewRating.value,
    text
  })
  reviewText.value = ''
  reviewRating.value = 5
  toast.show('Отзыв добавлен')
}

function removeReview(reviewId) {
  products.deleteReview(product.value.id, reviewId)
  confirmDeleteId.value = null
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
  display: flex;
  align-items: center;
  justify-content: center;
}
.thumb.on { border-color: var(--accent); }
.thumb img { width: 100%; height: 100%; object-fit: contain; display: block; }
.thumb-fallback { font-size: 1.1rem; }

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
  cursor: zoom-in;
}
.gallery .big { aspect-ratio: 3 / 2; min-height: 220px; background: #fff; }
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
  .thumbs-col { flex-direction: row; max-height: none; overflow-x: auto; order: 2; }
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
.price-block { display: flex; align-items: baseline; gap: 12px; margin-bottom: 16px; }
.price { font-size: 2rem; font-weight: 800; color: var(--text); }
.old { text-decoration: line-through; color: var(--text-dim); }
.disc {
  background: var(--danger); color: white;
  font-size: 0.8rem; font-weight: 700; padding: 4px 8px; border-radius: var(--radius-sm);
}
.desc { margin-bottom: 8px; }
.details { color: var(--text-muted); font-size: 0.95rem; margin-bottom: 16px; }
.stock { font-weight: 600; color: var(--accent); margin-bottom: 12px; }
.stock.out { color: var(--warning); }
.in-cart-note {
  margin-bottom: 16px;
  padding: 8px 12px;
  background: var(--accent-soft);
  border: 1.5px solid var(--accent);
  border-radius: var(--radius-sm);
  font-size: 0.88rem;
}
.in-cart-note a { color: var(--accent); font-weight: 700; }
.qty-row {
  display: flex; align-items: center; gap: 6px;
  margin-bottom: 18px; max-width: 140px;
}
.qty-row button {
  width: 36px; height: 36px; border-radius: var(--radius-sm);
  background: var(--bg-card); border: 1.5px solid var(--border-strong); font-size: 1.1rem;
  color: var(--text);
}
.qty-row input { text-align: center; padding: 8px; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; }
.btn-icon { display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
.btn-icon.active { background: var(--mark); color: #0c0c0c; border-color: var(--border-strong); }
.ico {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.ico.filled { fill: var(--accent); stroke: var(--accent); }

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
.big-score .stars .off { opacity: 0.25; }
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
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.stars { margin-bottom: 12px; }
.star { font-size: 1.6rem; color: var(--text-dim); padding: 0 2px; }
.star.on { color: var(--warning); }
.review-form textarea { margin-bottom: 12px; resize: vertical; }
.review-form-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.char-count { font-size: 0.78rem; color: var(--text-dim); }
.rev-err { margin-top: 8px; color: var(--danger); font-size: 0.85rem; font-weight: 600; }
.list { display: flex; flex-direction: column; gap: 12px; }
.review {
  background: var(--bg-card); border: 1.5px solid var(--border);
  border-radius: var(--radius-sm); padding: 16px; position: relative;
}
.rh { display: flex; justify-content: space-between; margin-bottom: 6px; }
.rr { color: var(--warning); }
.rev-admin { display: flex; align-items: center; gap: 10px; margin-top: 10px; }
.confirm-text { font-size: 0.8rem; color: var(--text-muted); font-weight: 600; }
.del-rev { font-size: 0.8rem; color: var(--danger); font-weight: 700; }
.del-rev:hover { text-decoration: underline; }
.cancel-rev { font-size: 0.8rem; color: var(--text-muted); font-weight: 600; }
.cancel-rev:hover { color: var(--text); }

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
.sbb-inner { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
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