<template>
  <main class="page catalog">
    <div class="container">
      <div class="top">
        <div>
          <h1 class="page-title">{{ pageTitle }}</h1>
          <p class="sub">{{ filtered.length }} {{ plural(filtered.length) }}</p>
        </div>
        <div class="top-actions">
          <button type="button" class="btn btn-secondary btn-small filters-btn" @click="filtersOpen = true">
            Фильтры <span v-if="activeFiltersCount" class="badge-count">{{ activeFiltersCount }}</span>
          </button>

          <!-- Кастомный дропдаун сортировки -->
          <div class="custom-sort" ref="sortRef">
            <button type="button" class="sort-trigger" @click="sortOpen = !sortOpen">
              {{ currentSortLabel }}
            </button>
            <Transition name="fade">
              <ul v-if="sortOpen" class="sort-menu">
                <li
                  v-for="opt in sortOptions"
                  :key="opt.value"
                  :class="{ active: sortBy === opt.value }"
                  @click="selectSort(opt.value)"
                >
                  {{ opt.label }}
                </li>
              </ul>
            </Transition>
          </div>
        </div>
      </div>

      <!-- Плашки активных фильтров -->
      <div v-if="activeFilterChips.length" class="active-chips">
        <button
          v-for="chip in activeFilterChips"
          :key="chip.key + '-' + chip.value"
          type="button"
          class="active-chip"
          @click="chip.remove"
        >
          {{ chip.label }} <span class="close-icon">✕</span>
        </button>
        <button type="button" class="clear-all-link" @click="reset">Сбросить все</button>
      </div>

      <div
        v-if="filtersOpen"
        class="drawer-overlay"
        @click="filtersOpen = false"
        aria-hidden="true"
      ></div>

      <div class="layout">
        <aside class="sidebar" :class="{ 'mobile-open': filtersOpen }" role="dialog" aria-label="Фильтры">
          <div class="sidebar-mobile-head">
            <h2>Фильтры</h2>
            <button type="button" class="btn btn-outline btn-small" @click="filtersOpen = false">Закрыть</button>
          </div>
          <div class="fg">
            <h3>Категория</h3>
            <label
              v-for="c in categories"
              :key="c.id"
              class="chip"
              :class="{ on: selectedCategory === c.id }"
            >
              <input
                type="radio"
                name="cat"
                :value="c.id"
                v-model="selectedCategory"
                hidden
              />
              {{ c.name }}
            </label>
            <label class="chip" :class="{ on: !selectedCategory }">
              <input type="radio" name="cat" value="" v-model="selectedCategory" hidden />
              Все
            </label>
          </div>

          <!-- Фильтры категорий -->
          <div class="fg" v-if="selectedCategory === 'mice'">
            <h3>Подключение</h3>
            <label v-for="v in mouseConnections" :key="v" class="chip" :class="{ on: filterConnection.includes(v) }">
              <input type="checkbox" :value="v" v-model="filterConnection" hidden />
              {{ connectionLabel(v) }}
            </label>
            <h3 class="mt">DPI</h3>
            <label v-for="v in mouseDpi" :key="v" class="chip" :class="{ on: filterDpi.includes(v) }">
              <input type="checkbox" :value="v" v-model="filterDpi" hidden />
              {{ v }}
            </label>
          </div>

          <div class="fg" v-if="selectedCategory === 'keyboards'">
            <h3>Формат</h3>
            <label v-for="v in kbLayouts" :key="v" class="chip" :class="{ on: filterLayout.includes(v) }">
              <input type="checkbox" :value="v" v-model="filterLayout" hidden />
              {{ layoutLabel(v) }}
            </label>
            <h3 class="mt">Переключатели</h3>
            <label v-for="v in kbSwitches" :key="v" class="chip" :class="{ on: filterSwitch.includes(v) }">
              <input type="checkbox" :value="v" v-model="filterSwitch" hidden />
              {{ switchLabel(v) }}
            </label>
          </div>

          <div class="fg" v-if="selectedCategory === 'headsets'">
            <h3>Подключение</h3>
            <label v-for="v in hsConnections" :key="v" class="chip" :class="{ on: filterConnection.includes(v) }">
              <input type="checkbox" :value="v" v-model="filterConnection" hidden />
              {{ connectionLabel(v) }}
            </label>
            <h3 class="mt">Микрофон</h3>
            <label v-for="v in hsMics" :key="v" class="chip" :class="{ on: filterMic.includes(v) }">
              <input type="checkbox" :value="v" v-model="filterMic" hidden />
              {{ micLabel(v) }}
            </label>
          </div>

          <div class="fg" v-if="selectedCategory === 'mousepads'">
            <h3>Размер коврика</h3>
            <label v-for="v in padSizes" :key="v" class="chip" :class="{ on: filterPadSize.includes(v) }">
              <input type="checkbox" :value="v" v-model="filterPadSize" hidden />
              {{ v }}
            </label>
            <h3 class="mt">Поверхность</h3>
            <label v-for="v in padSurfaces" :key="v" class="chip" :class="{ on: filterSurface.includes(v) }">
              <input type="checkbox" :value="v" v-model="filterSurface" hidden />
              {{ surfaceLabel(v) }}
            </label>
          </div>

          <div class="fg">
            <h3>Цена</h3>
            <div class="prices">
              <input type="number" v-model.number="priceMin" min="0" placeholder="от" />
              <span>—</span>
              <input type="number" v-model.number="priceMax" min="0" placeholder="до" />
            </div>
            <div class="price-presets">
              <button type="button" class="preset-btn" @click="setPrice(0, 5000)">до 5к</button>
              <button type="button" class="preset-btn" @click="setPrice(5000, 15000)">5к–15к</button>
              <button type="button" class="preset-btn" @click="setPrice(15000, 100000)">от 15к</button>
            </div>
          </div>

          <div class="fg checks">
            <label class="check"><input type="checkbox" v-model="onlyInStock" /> Только в наличии</label>
            <label class="check"><input type="checkbox" v-model="onlySale" /> Со скидкой</label>
          </div>

          <button type="button" class="btn btn-outline btn-block btn-small" @click="reset">Сбросить всё</button>
          <button type="button" class="btn btn-primary btn-block btn-small apply-mobile" @click="filtersOpen = false">
            Показать ({{ filtered.length }})
          </button>
        </aside>

        <div>
          <div v-if="paginated.length" class="products-grid">
            <ProductCard v-for="p in paginated" :key="p.id" :product="p" />
          </div>
          <div v-else class="empty-state">
            <div class="emoji">⌕</div>
            <p>Ничего не нашлось по выбранным параметрам</p>
            <button type="button" class="btn btn-secondary btn-small" style="margin-top:14px" @click="reset">
              Сбросить фильтры
            </button>
          </div>
          <div class="pag" v-if="totalPages > 1">
            <button type="button" class="pb" :disabled="currentPage <= 1" @click="currentPage--">←</button>
            <span>{{ currentPage }} / {{ totalPages }}</span>
            <button type="button" class="pb" :disabled="currentPage >= totalPages" @click="currentPage++">→</button>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductCard from '../components/ProductCard.vue'
import categories from '../data/categories.json'
import { useProductsStore, useCartStore } from '../stores'

const route = useRoute()
const router = useRouter()
const productsStore = useProductsStore()
const cartStore = useCartStore()

const selectedCategory = ref('')
const filterConnection = ref([])
const filterDpi = ref([])
const filterLayout = ref([])
const filterSwitch = ref([])
const filterMic = ref([])
const filterPadSize = ref([])
const filterSurface = ref([])
const priceMin = ref(0)
const priceMax = ref(100000)
const onlySale = ref(false)
const onlyInStock = ref(false)
const currentPage = ref(1)
const itemsPerPage = 8
const searchQ = ref('')
const filtersOpen = ref(false)

const sortBy = ref('default')
const sortOpen = ref(false)
const sortRef = ref(null)

const sortOptions = [
  { value: 'default', label: 'По умолчанию' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
  { value: 'name', label: 'По названию' },
  { value: 'rating', label: 'По рейтингу' }
]

const currentSortLabel = computed(() => {
  return sortOptions.find((o) => o.value === sortBy.value)?.label || 'По умолчанию'
})

function selectSort(val) {
  sortBy.value = val
  sortOpen.value = false
}

function closeSortDropdown(e) {
  if (sortRef.value && !sortRef.value.contains(e.target)) {
    sortOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', closeSortDropdown)
})
onUnmounted(() => {
  document.removeEventListener('click', closeSortDropdown)
  document.body.style.overflow = ''
})

const catProducts = computed(() => {
  if (!selectedCategory.value) return productsStore.products
  return productsStore.products.filter((p) => p.category === selectedCategory.value)
})

const mouseConnections = computed(() => uniq(catProducts.value, 'connection'))
const mouseDpi = computed(() => uniq(catProducts.value, 'dpi'))
const kbLayouts = computed(() => uniq(catProducts.value, 'layout'))
const kbSwitches = computed(() => uniq(catProducts.value, 'switchType'))
const hsConnections = computed(() => uniq(catProducts.value, 'connection'))
const hsMics = computed(() => uniq(catProducts.value, 'mic'))
const padSizes = computed(() => uniq(catProducts.value, 'padSize'))
const padSurfaces = computed(() => uniq(catProducts.value, 'surface'))

function uniq(list, key) {
  return [...new Set(list.map((p) => p[key]).filter(Boolean))]
}

const labels = {
  wireless: 'Беспроводная',
  wired: 'Проводная',
  hybrid: 'Гибрид',
  'full-size': 'Full-size',
  TKL: 'TKL',
  optical: 'Оптические',
  mechanical: 'Механика',
  magnetic: 'Магнитные',
  detachable: 'Съёмный',
  fixed: 'Фиксированный',
  cloth: 'Ткань',
  hard: 'Жёсткая'
}
function connectionLabel(v) { return labels[v] || v }
function layoutLabel(v) { return labels[v] || v }
function switchLabel(v) { return labels[v] || v }
function micLabel(v) { return labels[v] || v }
function surfaceLabel(v) { return labels[v] || v }

function setPrice(min, max) {
  priceMin.value = min
  priceMax.value = max
}

function clearSearchQuery() {
  searchQ.value = ''
  if (!route.query.q) return
  const nextQuery = { ...route.query }
  delete nextQuery.q
  router.replace({ path: '/catalog', query: nextQuery })
}

const activeFiltersCount = computed(() => {
  let count = 0
  if (searchQ.value.trim()) count++
  if (selectedCategory.value) count++
  count += filterConnection.value.length
  count += filterDpi.value.length
  count += filterLayout.value.length
  count += filterSwitch.value.length
  count += filterMic.value.length
  count += filterPadSize.value.length
  count += filterSurface.value.length
  if ((Number(priceMin.value) || 0) > 0 || (priceMax.value !== '' && Number(priceMax.value) < 100000)) count++
  if (onlyInStock.value) count++
  if (onlySale.value) count++
  return count
})

const activeFilterChips = computed(() => {
  const chips = []
  if (searchQ.value.trim()) {
    chips.push({
      key: 'q',
      value: searchQ.value.trim(),
      label: `«${searchQ.value.trim()}»`,
      remove: clearSearchQuery
    })
  }
  if (selectedCategory.value) {
    const c = categories.find((x) => x.id === selectedCategory.value)
    chips.push({
      key: 'cat',
      value: selectedCategory.value,
      label: c ? c.name : selectedCategory.value,
      remove: () => { selectedCategory.value = '' }
    })
  }
  filterConnection.value.forEach((v) => {
    chips.push({
      key: 'conn',
      value: v,
      label: connectionLabel(v),
      remove: () => { filterConnection.value = filterConnection.value.filter((x) => x !== v) }
    })
  })
  filterDpi.value.forEach((v) => {
    chips.push({
      key: 'dpi',
      value: v,
      label: `${v} DPI`,
      remove: () => { filterDpi.value = filterDpi.value.filter((x) => x !== v) }
    })
  })
  filterLayout.value.forEach((v) => {
    chips.push({
      key: 'layout',
      value: v,
      label: layoutLabel(v),
      remove: () => { filterLayout.value = filterLayout.value.filter((x) => x !== v) }
    })
  })
  filterSwitch.value.forEach((v) => {
    chips.push({
      key: 'sw',
      value: v,
      label: switchLabel(v),
      remove: () => { filterSwitch.value = filterSwitch.value.filter((x) => x !== v) }
    })
  })
  filterMic.value.forEach((v) => {
    chips.push({
      key: 'mic',
      value: v,
      label: micLabel(v),
      remove: () => { filterMic.value = filterMic.value.filter((x) => x !== v) }
    })
  })
  filterPadSize.value.forEach((v) => {
    chips.push({
      key: 'pad',
      value: v,
      label: v,
      remove: () => { filterPadSize.value = filterPadSize.value.filter((x) => x !== v) }
    })
  })
  filterSurface.value.forEach((v) => {
    chips.push({
      key: 'surf',
      value: v,
      label: surfaceLabel(v),
      remove: () => { filterSurface.value = filterSurface.value.filter((x) => x !== v) }
    })
  })
  if ((Number(priceMin.value) || 0) > 0 || (priceMax.value !== '' && Number(priceMax.value) < 100000)) {
    chips.push({
      key: 'price',
      value: `${priceMin.value}-${priceMax.value}`,
      label: `${Number(priceMin.value) || 0}–${priceMax.value === '' ? 100000 : priceMax.value} ₽`,
      remove: () => { priceMin.value = 0; priceMax.value = 100000 }
    })
  }
  if (onlyInStock.value) {
    chips.push({
      key: 'stock',
      value: '1',
      label: 'В наличии',
      remove: () => { onlyInStock.value = false }
    })
  }
  if (onlySale.value) {
    chips.push({
      key: 'sale',
      value: '1',
      label: 'Со скидкой',
      remove: () => { onlySale.value = false }
    })
  }
  return chips
})

const pageTitle = computed(() => {
  if (searchQ.value.trim()) return `«${searchQ.value.trim()}»`
  if (selectedCategory.value) {
    const c = categories.find((x) => x.id === selectedCategory.value)
    return c ? c.name : 'Каталог'
  }
  return 'Каталог'
})

function finalPrice(p) {
  return cartStore.discountedPrice(p)
}

function plural(n) {
  const m = n % 100
  if (m >= 11 && m <= 14) return 'товаров'
  const d = n % 10
  if (d === 1) return 'товар'
  if (d >= 2 && d <= 4) return 'товара'
  return 'товаров'
}

watch(selectedCategory, () => {
  filterConnection.value = []
  filterDpi.value = []
  filterLayout.value = []
  filterSwitch.value = []
  filterMic.value = []
  filterPadSize.value = []
  filterSurface.value = []
})

const filtered = computed(() => {
  let list = [...productsStore.products]

  if (searchQ.value.trim()) {
    const q = searchQ.value.trim().toLowerCase()
    list = list.filter(
      (p) => String(p.name || '').toLowerCase().includes(q) || String(p.sku || '').toLowerCase().includes(q)
    )
  }

  if (selectedCategory.value) {
    list = list.filter((p) => p.category === selectedCategory.value)
  }

  if (filterConnection.value.length) {
    list = list.filter((p) => filterConnection.value.includes(p.connection))
  }
  if (filterDpi.value.length) {
    list = list.filter((p) => filterDpi.value.includes(p.dpi))
  }
  if (filterLayout.value.length) {
    list = list.filter((p) => filterLayout.value.includes(p.layout))
  }
  if (filterSwitch.value.length) {
    list = list.filter((p) => filterSwitch.value.includes(p.switchType))
  }
  if (filterMic.value.length) {
    list = list.filter((p) => filterMic.value.includes(p.mic))
  }
  if (filterPadSize.value.length) {
    list = list.filter((p) => filterPadSize.value.includes(p.padSize))
  }
  if (filterSurface.value.length) {
    list = list.filter((p) => filterSurface.value.includes(p.surface))
  }

  const minP = Number(priceMin.value) || 0
  const maxP = priceMax.value === '' || priceMax.value == null ? 999999 : Number(priceMax.value)
  list = list.filter((p) => {
    const pr = finalPrice(p)
    return pr >= minP && pr <= maxP
  })

  if (onlySale.value) list = list.filter((p) => Number(p.discount) > 0)
  if (onlyInStock.value) list = list.filter((p) => p.inStock !== false)

  list.sort((a, b) => {
    const aIn = a.inStock !== false
    const bIn = b.inStock !== false
    if (aIn !== bIn) {
      return Number(bIn) - Number(aIn)
    }
    switch (sortBy.value) {
      case 'price-asc': return finalPrice(a) - finalPrice(b)
      case 'price-desc': return finalPrice(b) - finalPrice(a)
      case 'name': return String(a.name || '').localeCompare(String(b.name || ''), 'ru')
      case 'rating': return (Number(b.rating) || 0) - (Number(a.rating) || 0)
      default: return 0
    }
  })

  return list
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / itemsPerPage)))
const paginated = computed(() => {
  const s = (currentPage.value - 1) * itemsPerPage
  return filtered.value.slice(s, s + itemsPerPage)
})

watch(filtered, () => { currentPage.value = 1 })
watch(filtersOpen, (v) => {
  document.body.style.overflow = v ? 'hidden' : ''
})

watch(
  () => route.query,
  () => {
    searchQ.value = (route.query.q || '').toString()
    onlySale.value = route.query.sale === '1'
    selectedCategory.value = route.query.category ? String(route.query.category) : ''
  },
  { immediate: true }
)

function reset() {
  selectedCategory.value = ''
  filterConnection.value = []
  filterDpi.value = []
  filterLayout.value = []
  filterSwitch.value = []
  filterMic.value = []
  filterPadSize.value = []
  filterSurface.value = []
  priceMin.value = 0
  priceMax.value = 100000
  onlySale.value = false
  onlyInStock.value = false
  sortBy.value = 'default'
  searchQ.value = ''
  currentPage.value = 1
  if (Object.keys(route.query).length) {
    router.replace({ path: '/catalog' })
  }
}
</script>

<style scoped>
.top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.sub { color: var(--text-muted); font-size: 0.95rem; }

/* Кастомный дропдаун сортировки */
.custom-sort {
  position: relative;
  min-width: 200px;
}
.sort-trigger {
  width: 100%;
  padding: 10px 16px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text);
  font-size: 0.92rem;
  font-weight: 500;
  text-align: left;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: var(--shadow);
}
.sort-trigger::after {
  content: "▼";
  font-size: 0.6rem;
  color: var(--text-dim);
  margin-left: 10px;
}
.sort-trigger:hover {
  border-color: var(--border-strong);
}
.sort-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  width: 100%;
  background: var(--bg-elevated);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-lg);
  list-style: none;
  z-index: 50;
  overflow: hidden;
  padding: 6px;
}
.sort-menu li {
  padding: 10px 14px;
  font-size: 0.9rem;
  color: var(--text);
  cursor: pointer;
  border-radius: 4px;
  transition: background-color var(--transition);
}
.sort-menu li:hover {
  background: var(--bg-muted);
}
.sort-menu li.active {
  color: var(--accent);
  background: var(--accent-soft);
  font-weight: 600;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.15s, transform 0.15s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

.active-chips {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.active-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--text);
  box-shadow: var(--shadow);
}
.active-chip:hover {
  border-color: var(--accent);
  color: var(--accent);
}
.close-icon {
  font-size: 0.75rem;
  opacity: 0.6;
}
.active-chip:hover .close-icon {
  opacity: 1;
}
.clear-all-link {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--text-dim);
  margin-left: 6px;
  transition: color var(--transition);
}
.clear-all-link:hover {
  color: var(--accent);
}

.layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 28px;
  align-items: start;
}

.sidebar {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 24px;
  position: sticky;
  top: 80px;
  box-shadow: var(--shadow);
}

.fg { margin-bottom: 20px; }
.fg h3 {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-dim);
  margin-bottom: 10px;
  font-weight: 700;
}
.fg h3.mt { margin-top: 18px; }

.chip {
  display: inline-flex;
  padding: 6px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-elevated);
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--text-muted);
  margin: 0 6px 6px 0;
  cursor: pointer;
  transition: border-color var(--transition), color var(--transition), background-color var(--transition);
}
.chip:hover {
  border-color: var(--border-strong);
  color: var(--text);
}
.chip.on {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.prices {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.prices input {
  padding: 8px 12px;
  font-size: 0.85rem;
  box-shadow: none;
}
.prices span { color: var(--text-dim); }

.price-presets {
  display: flex;
  gap: 6px;
}
.preset-btn {
  flex: 1;
  padding: 6px 0;
  font-size: 0.75rem;
  font-weight: 600;
  background: var(--bg-muted);
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  color: var(--text-muted);
}
.preset-btn:hover {
  background: var(--bg-elevated);
  border-color: var(--border-strong);
  color: var(--text);
}

.checks { display: flex; flex-direction: column; gap: 10px; }
.check {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.9rem;
  color: var(--text);
  cursor: pointer;
}
.check input { width: auto; accent-color: var(--accent); }

.pag {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 40px;
  color: var(--text-muted);
  font-size: 0.95rem;
  font-weight: 500;
}
.pb {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-card);
  color: var(--text);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow);
}
.pb:hover:not(:disabled) {
  border-color: var(--border-strong);
  background: var(--bg-muted);
}
.pb:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; }

.top-actions { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.filters-btn { display: none; }
.badge-count {
  background: var(--accent);
  color: #fff;
  font-size: 0.7rem;
  padding: 2px 6px;
  border-radius: 99px;
  margin-left: 6px;
}
.apply-mobile { display: none; margin-top: 16px; width: 100%; }
.sidebar-mobile-head { display: none; }

.drawer-overlay {
  display: none;
  position: fixed;
  inset: 0;
  z-index: 400;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(2px);
}

@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .filters-btn { display: inline-flex; }
  .apply-mobile { display: block; }
  .sidebar-mobile-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border);
  }
  .sidebar-mobile-head h2 { font-size: 1.15rem; margin: 0; }
  .sidebar { display: none; }
  .sidebar.mobile-open {
    display: block;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    top: auto;
    z-index: 450;
    max-height: min(85vh, 680px);
    overflow-y: auto;
    border-radius: 20px 20px 0 0;
    padding: 24px 20px 32px;
    margin: 0;
    box-shadow: 0 -8px 40px rgba(0, 0, 0, 0.2);
  }
  .drawer-overlay { display: block; }
  .top { flex-direction: column; align-items: stretch; }
  .custom-sort { width: 100%; min-width: 0; }
}
</style>