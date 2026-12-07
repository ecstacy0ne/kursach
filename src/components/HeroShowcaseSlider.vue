<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useProductsStore } from '../stores'

const productsStore = useProductsStore()

const slideDefs = [
  {
    id: 'beast-x',
    match: /wlmouse|beast/i,
    fallbackCategory: 'mice',
    tag: 'Магниевый корпус · 39 г',
    title: 'WLmouse Beast X',
    note: 'Перфорированный корпус без скрипа и резкий старт без инерции.',
    specs: ['PAW3950', '8000 Гц', '39 г'],
    views: [
      { key: 'main', label: 'Мышь', src: '/images/wlmouse-beast-1.webp' },
      { key: 'kit', label: 'Комплект', src: '/images/wlmouse-beast-kit.webp' },
      { key: 'box', label: 'Коробка', src: '/images/wlmouse-beast-box.webp' }
    ]
  },
  {
    id: 'superlight-2',
    match: /superlight|pro-x-sl2/i,
    fallbackCategory: 'mice',
    tag: 'Турнирный стандарт',
    title: 'Logitech G PRO X SUPERLIGHT 2',
    note: 'Предсказуемая форма для тех, кто не хочет привыкать заново.',
    specs: ['HERO 2', 'До 44 000 DPI', '60 г'],
    views: [
      { key: 'main', label: 'Ракурс', src: '/images/logitech-pro-x-sl2-3.webp' },
      { key: 'kit', label: 'Комплект', src: '/images/logitech-pro-x-sl2-kit.webp' },
      { key: 'box', label: 'Коробка', src: '/images/logitech-pro-x-sl2-box.webp' }
    ]
  },
  {
    id: 'deathadder-v3',
    match: /deathadder|dav3/i,
    fallbackCategory: 'mice',
    tag: 'Асимметрия под ладонь',
    title: 'Razer DeathAdder V3',
    note: 'Высокая спинка разгружает кисть на длинных сессиях.',
    specs: ['Focus Pro 30K', 'Оптика Gen-3', 'Эрго'],
    views: [
      { key: 'main', label: 'Мышь', src: '/images/razer-dav3-1.webp' },
      { key: 'kit', label: 'Комплект', src: '/images/razer-dav3-kit.webp' },
      { key: 'box', label: 'Коробка', src: '/images/razer-dav3-box.webp' }
    ]
  }
]

const slides = computed(() =>
  slideDefs.map((def) => {
    const product = productsStore.products.find(
      (p) => def.match.test(String(p.name || '')) || def.match.test(String(p.image || ''))
    )
    const basePrice = Number(product?.price) || 0
    const discount = Number(product?.discount) || 0
    const finalPrice = basePrice ? Math.round(basePrice * (1 - discount / 100)) : 0

    return {
      ...def,
      title: product?.name || def.title,
      route: product ? `/product/${product.id}` : `/catalog?category=${def.fallbackCategory}`,
      ctaLabel: product ? 'Открыть модель' : 'Открыть каталог',
      inStock: product ? product.inStock !== false : true,
      basePrice,
      discount,
      finalPrice
    }
  })
)

const index = ref(0)
const viewKey = ref('main')
const paused = ref(false)
const direction = ref('next')
let startX = null
let timerId = null

const current = computed(() => slides.value[index.value])
const activeView = computed(
  () => current.value.views.find((v) => v.key === viewKey.value) || current.value.views[0]
)

watch(index, () => {
  viewKey.value = 'main'
})

function formatRub(value) {
  return `${new Intl.NumberFormat('ru-RU').format(value)} ₽`
}

function go(nextIndex) {
  const total = slides.value.length
  const normalized = ((nextIndex % total) + total) % total
  direction.value = nextIndex >= index.value ? 'next' : 'prev'
  index.value = normalized
}

function onPointerDown(e) {
  if (e.target.closest('button, a')) {
    startX = null
    return
  }
  startX = e.clientX
}

function onPointerUp(e) {
  if (startX === null) return
  const delta = e.clientX - startX
  startX = null
  if (Math.abs(delta) < 42) return
  go(delta < 0 ? index.value + 1 : index.value - 1)
}

function onPointerCancel() {
  startX = null
}

function onKeydown(e) {
  if (e.key === 'ArrowRight') go(index.value + 1)
  if (e.key === 'ArrowLeft') go(index.value - 1)
}

onMounted(() => {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduced) return
  timerId = setInterval(() => {
    if (!paused.value && !document.hidden) go(index.value + 1)
  }, 5500)
})

onBeforeUnmount(() => {
  clearInterval(timerId)
})
</script>

<template>
  <section
    class="showcase card"
    tabindex="0"
    aria-label="Витрина моделей"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @keydown="onKeydown"
    @pointerdown="onPointerDown"
    @pointerup="onPointerUp"
    @pointercancel="onPointerCancel"
  >
    <div class="showcase-copy">
      <div class="showcase-badges">
        <span class="showcase-tag">{{ current.tag }}</span>
        <span v-if="!current.inStock" class="showcase-soon">Скоро будет</span>
      </div>

      <Transition :name="`slide-${direction}`" mode="out-in">
        <div :key="current.id" class="showcase-text">
          <h1>{{ current.title }}</h1>
          <p class="text-muted">{{ current.note }}</p>

          <div v-if="current.finalPrice" class="showcase-price">
            <strong>{{ formatRub(current.finalPrice) }}</strong>
            <span v-if="current.discount > 0" class="showcase-old-price text-dim">
              {{ formatRub(current.basePrice) }}
            </span>
          </div>

          <ul class="showcase-specs">
            <li v-for="spec in current.specs" :key="spec">{{ spec }}</li>
          </ul>
        </div>
      </Transition>

      <div class="showcase-actions">
        <RouterLink :to="current.route" class="btn btn-primary">
          {{ current.ctaLabel }}
        </RouterLink>
        <RouterLink to="/compare" class="btn btn-secondary">
          Сравнить модели
        </RouterLink>
      </div>
    </div>

    <div class="showcase-stage product-media-bg">
      <Transition name="fade-scale" mode="out-in">
        <img
          :key="activeView.src"
          :src="activeView.src"
          :alt="`${current.title} — ${activeView.label}`"
          class="showcase-img"
          draggable="false"
        />
      </Transition>

      <div class="showcase-angles" role="tablist" aria-label="Ракурс товара">
        <button
          v-for="v in current.views"
          :key="v.key"
          type="button"
          role="tab"
          :aria-selected="activeView.key === v.key"
          class="angle-pill"
          :class="{ active: activeView.key === v.key }"
          @click="viewKey = v.key"
        >
          {{ v.label }}
        </button>
      </div>
    </div>

    <footer class="showcase-bar">
      <div class="showcase-dots">
        <button
          v-for="(item, i) in slides"
          :key="item.id"
          type="button"
          class="dot-btn"
          :class="{ active: i === index }"
          :aria-label="`Слайд ${i + 1}: ${item.title}`"
          @click="go(i)"
        />
      </div>

      <div class="showcase-nav">
        <span class="text-dim">0{{ index + 1 }} / 0{{ slides.length }}</span>
        <button type="button" class="btn btn-outline btn-small" aria-label="Предыдущий слайд" @click="go(index - 1)">
          ←
        </button>
        <button type="button" class="btn btn-outline btn-small" aria-label="Следующий слайд" @click="go(index + 1)">
          →
        </button>
      </div>
    </footer>
  </section>
</template>

<style scoped>
.showcase {
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  gap: 28px;
  padding: 28px;
  overflow: hidden;
  user-select: none;
}
.showcase:hover {
  transform: none;
}
.showcase-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
}
.showcase-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.showcase-tag,
.showcase-soon {
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
}
.showcase-tag {
  background: var(--accent-soft);
  color: var(--accent);
}
.showcase-soon {
  background: var(--bg-muted);
  color: var(--text-muted);
  border: 1px solid var(--border);
}
.showcase-price {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-top: 14px;
  font-family: var(--font-display);
  font-size: 1.35rem;
}
.showcase-old-price {
  font-size: 0.95rem;
  text-decoration: line-through;
}
.showcase-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
  margin-top: 14px;
}
.showcase-specs li {
  padding: 5px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
  color: var(--text-muted);
}
.showcase-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.showcase-stage {
  position: relative;
  border-radius: var(--radius);
  min-height: 320px;
  display: grid;
  place-items: center;
  padding: 24px 24px 62px;
}
.showcase-img {
  max-width: 100%;
  max-height: 250px;
  object-fit: contain;
  filter: drop-shadow(0 18px 26px rgba(28, 26, 23, 0.16));
}
.showcase-angles {
  position: absolute;
  bottom: 14px;
  display: flex;
  gap: 6px;
  padding: 4px;
  border-radius: 999px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
}
.angle-pill {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
}
.angle-pill.active {
  background: var(--accent);
  color: var(--accent-text);
}
.showcase-bar {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}
.showcase-dots,
.showcase-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dot-btn {
  width: 20px;
  height: 6px;
  border-radius: 999px;
  background: var(--border-strong);
}
.dot-btn.active {
  width: 38px;
  background: var(--accent);
}
@media (max-width: 820px) {
  .showcase {
    grid-template-columns: 1fr;
    padding: 18px;
  }
  .showcase-stage {
    min-height: 250px;
  }
}
</style>