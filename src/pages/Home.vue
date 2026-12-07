<template>
  <main class="page home">
    <!-- Первый экран -->
    <section class="hero">
      <div class="container">
        <div class="hero-grid">
          <div class="hero-copy">
            <h1>Игровая периферия без лишнего шума</h1>
            <p class="lead">
              Лёгкие мыши, механика и магнитные клавиатуры, гарнитуры и ковры.
              Только отобранные модели в наличии.
            </p>

            <div class="hero-actions">
              <router-link to="/catalog" class="btn btn-primary btn-large">
                Смотреть каталог
              </router-link>
              <router-link
                v-if="saleCount > 0"
                to="/catalog?sale=1"
                class="btn btn-outline btn-large sale-btn"
              >
                Скидки <span class="sale-pill">{{ saleCount }}</span>
              </router-link>
            </div>

            <div class="hero-meta">
              <span class="meta-item">
                <span class="status-dot" aria-hidden="true"></span>
                {{ totalInStock }} {{ pluralModels(totalInStock) }} в наличии
              </span>
              <span class="meta-sep" aria-hidden="true">·</span>
              <span class="meta-item">Возврат 14 дней, если не легла форма</span>
              <span v-if="avgRating" class="meta-sep" aria-hidden="true">·</span>
              <span v-if="avgRating" class="meta-item">★ {{ avgRating }} рейтинг</span>
            </div>
          </div>

          <router-link
            v-if="featured"
            :to="`/product/${featured.id}`"
            class="hero-showcase"
          >
            <div class="showcase-media">
              <img :src="`/images/${featured.image}`" :alt="featured.name" />
            </div>
            <div class="showcase-info">
              <div class="showcase-top">
                <span class="showcase-tag">Флагман в наличии</span>
                <span class="showcase-price">
                  {{ featuredPrice.toLocaleString('ru-RU') }} ₽
                </span>
              </div>
              <strong class="showcase-title">{{ featured.name }}</strong>
              <div v-if="featuredSpecs.length" class="showcase-specs">
                <span v-for="spec in featuredSpecs" :key="spec">{{ spec }}</span>
              </div>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Лента брендов -->
    <BrandMarquee />

    <!-- Bento-категории и быстрые сценарии -->
    <section class="section">
      <div class="container">
        <div class="section-head">
          <h2>Категории</h2>
          <router-link to="/catalog" class="head-link">Весь каталог →</router-link>
        </div>

        <div class="bento-grid">
          <router-link
            v-for="cat in categoryList"
            :key="cat.id"
            :to="`/catalog?category=${cat.id}`"
            class="cat-tile"
            :class="{ 'cat-wide': cat.id === 'mice' || cat.id === 'keyboards' }"
          >
            <div class="cat-top">
              <span class="cat-ico" aria-hidden="true">
                <svg v-if="cat.id === 'mice'" viewBox="0 0 24 24">
                  <rect x="6" y="3" width="12" height="18" rx="6" />
                  <path d="M12 7v4" />
                </svg>
                <svg v-else-if="cat.id === 'keyboards'" viewBox="0 0 24 24">
                  <rect x="2" y="6" width="20" height="12" rx="2" />
                  <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" />
                </svg>
                <svg v-else-if="cat.id === 'headsets'" viewBox="0 0 24 24">
                  <path d="M4 13a8 8 0 0 1 16 0" />
                  <rect x="3" y="13" width="4" height="7" rx="1.5" />
                  <rect x="17" y="13" width="4" height="7" rx="1.5" />
                </svg>
                <svg v-else viewBox="0 0 24 24">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M7 15l3-3 3 3 4-4" />
                </svg>
              </span>
              <span class="cat-count">
                {{ cat.count }} {{ pluralModels(cat.count) }}
              </span>
            </div>

            <div class="cat-body">
              <span class="cat-name">{{ cat.name }}</span>
              <span class="cat-desc">{{ cat.desc }}</span>
            </div>
          </router-link>
        </div>

        <div class="quick-tags" aria-label="Быстрые подборки">
          <router-link
            v-for="tag in quickTags"
            :key="tag.label"
            :to="tag.to"
            class="quick-chip"
          >
            {{ tag.label }}
          </router-link>
        </div>
      </div>
    </section>

    <!-- Витрина товаров с табами -->
    <section class="section">
      <div class="container">
        <div class="section-head section-head-tabs">
          <div>
            <h2>Подборка в наличии</h2>
            <p class="section-sub">Отсортировано по рейтингу покупателей</p>
          </div>

          <div class="tabs" role="tablist" aria-label="Фильтр подборки">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              type="button"
              role="tab"
              class="tab-btn"
              :class="{ active: activeTab === tab.id }"
              :aria-selected="activeTab === tab.id"
              @click="activeTab = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>
        </div>

        <div v-if="tabProducts.length" class="products-grid">
          <ProductCard v-for="p in tabProducts" :key="p.id" :product="p" />
        </div>
        <div v-else class="empty-state">
          <p>В этой вкладке пока нет товаров в наличии</p>
          <router-link to="/catalog" class="btn btn-secondary btn-small" style="margin-top: 12px;">
            Открыть весь каталог
          </router-link>
        </div>
      </div>
    </section>

    <!-- Условия и помощь с выбором -->
    <section class="section">
      <div class="container">
        <div class="facts">
          <div class="fact">
            <div class="fact-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z" />
                <circle cx="7.5" cy="17.5" r="1.5" />
                <circle cx="17.5" cy="17.5" r="1.5" />
              </svg>
            </div>
            <div class="fact-body">
              <strong>Доставка 1–3 дня по РФ</strong>
              <p>Бесплатно при заказе от 3 000 ₽, надёжная упаковка</p>
            </div>
          </div>

          <div class="fact">
            <div class="fact-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <div class="fact-body">
              <strong>Оригинальный хардвер</strong>
              <p>Официальная гарантия 12–24 месяца без серых партий</p>
            </div>
          </div>

          <div class="fact">
            <div class="fact-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </div>
            <div class="fact-body">
              <strong>Тест-драйв 14 дней</strong>
              <p>Не подошёл вес, форма или клик — обменяем или вернём деньги</p>
            </div>
          </div>
        </div>

        <div class="help-bar">
          <div>
            <strong>Не уверены в форме мыши или типе свитчей?</strong>
            <p>Сравните характеристики до 3 моделей рядом или посмотрите условия подбора.</p>
          </div>
          <div class="help-actions">
            <router-link to="/compare" class="btn btn-secondary btn-small">
              Сравнить модели
            </router-link>
            <router-link to="/about" class="btn btn-outline btn-small">
              О студии
            </router-link>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, computed } from 'vue'
import BrandMarquee from '../components/BrandMarquee.vue'
import ProductCard from '../components/ProductCard.vue'
import categories from '../data/categories.json'
import { useProductsStore, useCartStore } from '../stores'

const productsStore = useProductsStore()
const cartStore = useCartStore()

const activeTab = ref('all')

const categoryDescriptions = {
  mice: 'Симметричные и эргономичные, провод и 8K',
  keyboards: 'Механика, оптика и магнитные свитчи',
  headsets: 'Игровой и студийный звук',
  mousepads: 'Тканевые и жёсткие поверхности'
}

const quickTags = [
  { label: 'Беспроводные мыши', to: { path: '/catalog', query: { category: 'mice' } } },
  { label: 'Магнитные (HE)', to: { path: '/catalog', query: { q: 'Magnetic' } } },
  { label: '8000 Гц / 8K', to: { path: '/catalog', query: { q: 'BEAST' } } },
  { label: 'Со скидкой', to: { path: '/catalog', query: { sale: '1' } } },
  { label: 'Гарнитуры', to: { path: '/catalog', query: { category: 'headsets' } } }
]

const tabs = [
  { id: 'all', label: 'Все' },
  { id: 'mice', label: 'Мыши' },
  { id: 'keyboards', label: 'Клавиатуры' },
  { id: 'headsets', label: 'Гарнитуры' },
  { id: 'mousepads', label: 'Коврики' },
  { id: 'sale', label: 'Скидки' }
]

const inStockProducts = computed(() =>
  productsStore.products.filter((p) => p.inStock !== false)
)

const totalInStock = computed(() => inStockProducts.value.length)

const saleCount = computed(() =>
  inStockProducts.value.filter((p) => Number(p.discount) > 0).length
)

const avgRating = computed(() => {
  const rated = productsStore.products
    .map((p) => Number(p.rating))
    .filter((r) => Number.isFinite(r) && r > 0)
  if (!rated.length) return null
  const sum = rated.reduce((acc, r) => acc + r, 0)
  return (sum / rated.length).toFixed(1)
})

const featured = computed(() => {
  return (
    inStockProducts.value.find((p) => /\.webp$/i.test(String(p.image || ''))) ||
    inStockProducts.value[0] ||
    null
  )
})

const featuredPrice = computed(() =>
  featured.value ? cartStore.discountedPrice(featured.value) : 0
)

const featuredSpecs = computed(() => {
  const p = featured.value
  if (!p) return []
  const list = []
  if (p.dpi) list.push(`${Number(p.dpi).toLocaleString('ru-RU')} DPI`)
  if (p.connection === 'wireless') list.push('Беспроводная')
  if (p.switchType) list.push(p.switchType)
  if (p.rating) list.push(`★ ${p.rating}`)
  return list.slice(0, 3)
})

const categoryList = computed(() =>
  categories.map((c) => ({
    ...c,
    desc: categoryDescriptions[c.id] || '',
    count: inStockProducts.value.filter((p) => p.category === c.id).length
  }))
)

const tabProducts = computed(() => {
  let list = [...inStockProducts.value]
  if (activeTab.value === 'sale') {
    list = list.filter((p) => Number(p.discount) > 0)
  } else if (activeTab.value !== 'all') {
    list = list.filter((p) => p.category === activeTab.value)
  }
  return list
    .sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))
    .slice(0, 4)
})

function pluralModels(n) {
  const m = n % 100
  if (m >= 11 && m <= 14) return 'моделей'
  const d = n % 10
  if (d === 1) return 'модель'
  if (d >= 2 && d <= 4) return 'модели'
  return 'моделей'
}
</script>

<style scoped>
.home {
  padding-top: 20px;
}

/* Первый экран */
.hero {
  padding: 28px 0 36px;
  background-image: radial-gradient(var(--border) 1px, transparent 1px);
  background-size: 24px 24px;
}
.hero-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 32px;
  align-items: center;
}
.hero-copy h1 {
  font-size: clamp(2.15rem, 4.4vw, 3.35rem);
  line-height: 1.07;
  letter-spacing: -0.04em;
  margin-bottom: 16px;
}
.lead {
  color: var(--text-muted);
  font-size: 1.04rem;
  line-height: 1.6;
  max-width: 48ch;
  margin-bottom: 26px;
}
.hero-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.btn-large {
  padding: 13px 24px;
  font-size: 0.95rem;
}
.sale-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.sale-pill {
  font-size: 0.76rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
}

.hero-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  margin-top: 26px;
  font-size: 0.84rem;
  color: var(--text-dim);
}
.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #3b8a67;
  flex-shrink: 0;
}

/* Флагман справа */
.hero-showcase {
  display: flex;
  flex-direction: column;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow);
  transition: border-color var(--transition), transform var(--transition), box-shadow var(--transition);
}
.hero-showcase:hover {
  border-color: var(--border-strong);
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}
.showcase-media {
  aspect-ratio: 16 / 10;
  display: grid;
  place-items: center;
  padding: 22px;
  background: radial-gradient(circle at 50% 50%, var(--bg-elevated) 0%, var(--bg-muted) 100%);
  border-bottom: 1px solid var(--border);
}
.showcase-media img {
  width: 100%;
  height: 100%;
  max-height: 210px;
  object-fit: contain;
  transition: transform 0.25s ease;
}
.hero-showcase:hover .showcase-media img {
  transform: scale(1.04);
}
.showcase-info {
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.showcase-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.showcase-tag {
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--accent);
}
.showcase-price {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.05rem;
  color: var(--text);
}
.showcase-title {
  font-family: var(--font-display);
  font-size: 1.05rem;
  color: var(--text);
}
.showcase-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.showcase-specs span {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-muted);
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  background: var(--bg-muted);
}

/* Секции */
.section {
  margin-top: 56px;
}
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}
.section-head-tabs {
  align-items: flex-end;
}
.section-sub {
  margin-top: 4px;
  font-size: 0.86rem;
  color: var(--text-muted);
}
.head-link {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-muted);
  white-space: nowrap;
}
.head-link:hover {
  color: var(--accent);
}

/* Bento-категории */
.bento-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 14px;
}
.cat-tile {
  grid-column: span 3;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 18px;
  padding: 20px 22px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  transition: border-color var(--transition), transform var(--transition);
}
.cat-tile.cat-wide {
  min-height: 152px;
}
.cat-tile:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
}
.cat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.cat-ico {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  background: var(--bg-muted);
  color: var(--text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--transition), color var(--transition);
}
.cat-ico svg {
  display: block;
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.cat-tile:hover .cat-ico {
  background: var(--accent-soft);
  color: var(--accent);
}
.cat-count {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-dim);
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--bg-muted);
}
.cat-name {
  display: block;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.05rem;
  color: var(--text);
  margin-bottom: 3px;
}
.cat-tile:hover .cat-name {
  color: var(--accent);
}
.cat-desc {
  display: block;
  font-size: 0.85rem;
  color: var(--text-muted);
}

/* Быстрые чипсы */
.quick-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}
.quick-chip {
  padding: 7px 13px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-muted);
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 999px;
  transition: border-color var(--transition), color var(--transition), background-color var(--transition);
}
.quick-chip:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

/* Табы */
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.tab-btn {
  padding: 7px 13px;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-muted);
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}
.tab-btn:hover {
  border-color: var(--border-strong);
  color: var(--text);
}
.tab-btn.active {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
}

/* Условия */
.facts {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
.fact {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 18px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}
.fact-ico {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: var(--radius-sm);
  background: var(--bg-muted);
  color: var(--text);
  display: flex;
  align-items: center;
  justify-content: center;
}
.fact-ico svg {
  display: block;
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fact-body strong {
  display: block;
  font-family: var(--font-display);
  font-size: 0.94rem;
  color: var(--text);
  margin-bottom: 3px;
}
.fact-body p {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.45;
  color: var(--text-muted);
}

/* Точка помощи */
.help-bar {
  margin-top: 16px;
  padding: 20px 22px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.help-bar strong {
  display: block;
  font-family: var(--font-display);
  font-size: 0.98rem;
  color: var(--text);
  margin-bottom: 3px;
}
.help-bar p {
  font-size: 0.86rem;
  color: var(--text-muted);
}
.help-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

@media (max-width: 900px) {
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .facts {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 640px) {
  .bento-grid {
    grid-template-columns: 1fr;
  }
  .cat-tile {
    grid-column: span 1;
    min-height: auto;
  }
  .meta-sep {
    display: none;
  }
}
</style>