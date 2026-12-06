<template>
  <main class="page admin">
    <div class="container">
      <!-- PIN gate (показывается только если НЕ админ и НЕ вводили пин) -->
      <div v-if="!isAccessGranted" class="pin-gate">
        <h1>Вход в админку</h1>
        <p class="sub">PIN для демо: <code>1234</code></p>
        <form @submit.prevent="tryPin" class="pin-form">
          <input v-model="pin" type="password" maxlength="8" placeholder="PIN" aria-label="PIN" />
          <button type="submit" class="btn btn-primary">Войти</button>
        </form>
        <p v-if="pinError" class="err">{{ pinError }}</p>
      </div>

      <template v-else>
        <div class="head">
          <div>
            <h1 class="page-title">Админка</h1>
            <p class="sub">Товары · отзывы · заказы</p>
          </div>
          <div class="head-actions">
            <button type="button" class="btn btn-outline btn-small" @click="doReset">Сброс демо</button>
            <div class="tabs">
              <button type="button" :class="{ on: tab === 'products' }" @click="tab = 'products'">Товары</button>
              <button type="button" :class="{ on: tab === 'orders' }" @click="tab = 'orders'">Заказы</button>
              <button type="button" :class="{ on: tab === 'reviews' }" @click="tab = 'reviews'">Отзывы</button>
              <button type="button" :class="{ on: tab === 'stats' }" @click="tab = 'stats'">Статистика</button>
            </div>
          </div>
        </div>

        <!-- Stats -->
        <section v-if="tab === 'stats'" class="stats">
          <div class="stat"><span class="label">Товаров</span><span class="val">{{ products.products.length }}</span></div>
          <div class="stat"><span class="label">Заказов</span><span class="val">{{ ordersStore.orders.length }}</span></div>
          <div class="stat"><span class="label">Отзывов</span><span class="val">{{ reviewsList.length }}</span></div>
          <div class="stat"><span class="label">Выручка</span><span class="val">{{ ordersStore.totalSales.toLocaleString('ru-RU') }} ₽</span></div>
        </section>

        <!-- Orders -->
        <section v-if="tab === 'orders'">
          <p v-if="!ordersStore.orders.length" class="hint">Заказов пока нет</p>
          <div v-else class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Клиент</th>
                  <th>Сумма</th>
                  <th>Дата</th>
                  <th>Статус</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="o in [...ordersStore.orders].reverse()" :key="o.id">
                  <td class="mono">{{ o.id }}</td>
                  <td>{{ o.firstName }} {{ o.lastName }}<br /><span class="dim">{{ o.email }}</span></td>
                  <td>{{ o.total?.toLocaleString('ru-RU') }} ₽</td>
                  <td>{{ formatDate(o.date) }}</td>
                  <td>
                    <select :value="o.status || 'new'" @change="ordersStore.updateStatus(o.id, $event.target.value)" class="status">
                      <option value="new">Новый</option>
                      <option value="packing">Собран</option>
                      <option value="shipped">Отправлен</option>
                      <option value="done">Завершён</option>
                    </select>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Reviews -->
        <section v-if="tab === 'reviews'">
          <p v-if="!reviewsList.length" class="hint">Отзывов нет</p>
          <div v-else class="review-list">
            <div v-for="r in reviewsList" :key="r.id + '-' + r.productId" class="review-card">
              <div class="rc-top">
                <div><strong>{{ r.author }}</strong> <span class="stars">★ {{ r.rating }}</span></div>
                <button type="button" class="btn btn-danger btn-small" @click="delReview(r)">Удалить</button>
              </div>
              <p>{{ r.text }}</p>
              <p class="dim">
                <router-link :to="`/product/${r.productId}`">{{ r.productName }}</router-link>
              </p>
            </div>
          </div>
        </section>

        <!-- Products -->
        <section v-if="tab === 'products'">
          <div class="toolbar">
            <button type="button" class="btn btn-primary btn-small" @click="openForm()">+ Товар</button>
            <button type="button" class="btn btn-secondary btn-small" :disabled="!selected.length" @click="bulkSoon">
              Выбранные → «Скоро»
            </button>
            <button type="button" class="btn btn-secondary btn-small" :disabled="!selected.length" @click="bulkStock">
              Выбранные → в наличии
            </button>
          </div>

          <div v-if="showForm" class="form-box">
            <h2>{{ editingId ? 'Редактирование' : 'Новый товар' }}</h2>
            <form @submit.prevent="save" class="form">
              <div class="row2">
                <div class="field"><label>Название *</label><input v-model="form.name" required /></div>
                <div class="field">
                  <label>Категория</label>
                  <select v-model="form.category">
                    <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                  </select>
                </div>
              </div>
              <div class="row2">
                <div class="field"><label>Цена *</label><input v-model.number="form.price" type="number" min="1" required /></div>
                <div class="field"><label>Скидка %</label><input v-model.number="form.discount" type="number" min="0" max="99" /></div>
              </div>
              <div class="row2">
                <div class="field"><label>Рейтинг</label><input v-model.number="form.rating" type="number" min="0" max="5" step="0.1" /></div>
                <div class="field">
                  <label>Наличие</label>
                  <select v-model="form.inStock">
                    <option :value="true">В наличии</option>
                    <option :value="false">Скоро будет</option>
                  </select>
                </div>
              </div>
              <div class="row2">
                <div class="field"><label>Картинка</label><input v-model="form.image" placeholder="file.svg" /></div>
                <div class="field"><label>Описание</label><input v-model="form.description" /></div>
              </div>

              <!-- Category fields -->
              <template v-if="form.category === 'mice'">
                <div class="row2">
                  <div class="field">
                    <label>Подключение</label>
                    <select v-model="form.connection">
                      <option value="wireless">Беспроводная</option>
                      <option value="wired">Проводная</option>
                      <option value="hybrid">Гибрид</option>
                    </select>
                  </div>
                  <div class="field"><label>DPI</label><input v-model="form.dpi" placeholder="16000" /></div>
                </div>
              </template>
              <template v-else-if="form.category === 'keyboards'">
                <div class="row2">
                  <div class="field">
                    <label>Формат</label>
                    <select v-model="form.layout">
                      <option value="full-size">Full-size</option>
                      <option value="TKL">TKL</option>
                    </select>
                  </div>
                  <div class="field">
                    <label>Переключатели</label>
                    <select v-model="form.switchType">
                      <option value="mechanical">Механика</option>
                      <option value="optical">Оптические</option>
                      <option value="magnetic">Магнитные</option>
                    </select>
                  </div>
                </div>
              </template>
              <template v-else-if="form.category === 'headsets'">
                <div class="row2">
                  <div class="field">
                    <label>Подключение</label>
                    <select v-model="form.connection">
                      <option value="wireless">Беспроводная</option>
                      <option value="wired">Проводная</option>
                    </select>
                  </div>
                  <div class="field">
                    <label>Микрофон</label>
                    <select v-model="form.mic">
                      <option value="detachable">Съёмный</option>
                      <option value="fixed">Фиксированный</option>
                    </select>
                  </div>
                </div>
              </template>
              <template v-else-if="form.category === 'mousepads'">
                <div class="row2">
                  <div class="field"><label>Размер</label><input v-model="form.padSize" placeholder="XL" /></div>
                  <div class="field">
                    <label>Поверхность</label>
                    <select v-model="form.surface">
                      <option value="cloth">Ткань</option>
                      <option value="hard">Жёсткая</option>
                    </select>
                  </div>
                </div>
              </template>

              <div class="field"><label>Характеристики</label><textarea v-model="form.details" rows="2"></textarea></div>
              <p v-if="formError" class="err">{{ formError }}</p>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">Сохранить</button>
                <button type="button" class="btn btn-secondary" @click="showForm = false">Отмена</button>
              </div>
            </form>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th><input type="checkbox" :checked="allSelected" @change="toggleAll" aria-label="Выбрать все" /></th>
                  <th>SKU</th>
                  <th>Название</th>
                  <th>Цена</th>
                  <th>Сток</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in products.products" :key="p.id" :class="{ oos: !p.inStock }">
                  <td><input type="checkbox" :value="p.id" v-model="selected" :aria-label="'Выбрать ' + p.name" /></td>
                  <td class="mono">{{ p.sku }}</td>
                  <td>{{ p.name }}</td>
                  <td>{{ p.price.toLocaleString('ru-RU') }} ₽</td>
                  <td><span class="badge" :class="{ ok: p.inStock }">{{ p.inStock ? 'в наличии' : 'скоро' }}</span></td>
                  <td class="acts">
                    <button type="button" class="btn btn-outline btn-small" @click="openForm(p)">Изм.</button>
                    <button type="button" class="btn btn-danger btn-small" @click="remove(p.id)">Удал.</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>
    </div>
  </main>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import categories from '../data/categories.json'
import {
  useProductsStore, useUserStore, useToastStore, useOrdersStore, resetDemoData
} from '../stores'

const products = useProductsStore()
const userStore = useUserStore()
const toast = useToastStore()
const ordersStore = useOrdersStore()

const ADMIN_PIN = '1234'
const unlocked = ref(sessionStorage.getItem('admin_unlocked') === '1')
const pin = ref('')
const pinError = ref('')

// Итоговая переменная доступа: если админ в userStore ИЛИ ввели правильный PIN
const isAccessGranted = computed(() => userStore.isAdmin || unlocked.value)

const tab = ref('products')
const showForm = ref(false)
const editingId = ref(null)
const formError = ref('')
const selected = ref([])

const form = reactive({
  name: '', category: 'mice', price: 1000, discount: 0, rating: 5,
  image: '', description: '', details: '', inStock: true,
  connection: 'wireless', dpi: '16000', layout: 'full-size',
  switchType: 'mechanical', mic: 'fixed', padSize: 'XL', surface: 'cloth'
})

const reviewsList = computed(() => products.allReviews())
const allSelected = computed(() =>
  products.products.length > 0 && selected.value.length === products.products.length
)

function tryPin() {
  pinError.value = ''
  if (pin.value === ADMIN_PIN) {
    unlocked.value = true
    sessionStorage.setItem('admin_unlocked', '1')
  } else {
    pinError.value = 'Неверный PIN'
  }
}

function toggleAll(e) {
  selected.value = e.target.checked ? products.products.map((p) => p.id) : []
}

function bulkSoon() {
  selected.value.forEach((id) => products.updateProduct(id, { inStock: false }))
  toast.show('Отмечено «скоро»')
  selected.value = []
}
function bulkStock() {
  selected.value.forEach((id) => products.updateProduct(id, { inStock: true }))
  toast.show('В наличии')
  selected.value = []
}

function openForm(product = null) {
  formError.value = ''
  if (product) {
    editingId.value = product.id
    Object.assign(form, {
      name: product.name, category: product.category, price: product.price,
      discount: product.discount || 0, rating: product.rating || 5,
      image: product.image || '', description: product.description || '',
      details: product.details || '', inStock: !!product.inStock,
      connection: product.connection || 'wireless', dpi: product.dpi || '',
      layout: product.layout || 'full-size', switchType: product.switchType || 'mechanical',
      mic: product.mic || 'fixed', padSize: product.padSize || 'XL', surface: product.surface || 'cloth'
    })
  } else {
    editingId.value = null
    Object.assign(form, {
      name: '', category: 'mice', price: 1000, discount: 0, rating: 5,
      image: '', description: '', details: '', inStock: true,
      connection: 'wireless', dpi: '16000', layout: 'full-size',
      switchType: 'mechanical', mic: 'fixed', padSize: 'XL', surface: 'cloth'
    })
  }
  showForm.value = true
}

function save() {
  formError.value = ''
  if (!form.name.trim()) { formError.value = 'Название обязательно'; return }
  if (!form.price || form.price <= 0) { formError.value = 'Цена > 0'; return }
  if (form.rating < 0 || form.rating > 5) { formError.value = 'Рейтинг 0–5'; return }

  const data = {
    name: form.name.trim(),
    category: form.category,
    price: Number(form.price),
    discount: Number(form.discount) || 0,
    rating: Number(form.rating),
    image: form.image || 'placeholder.svg',
    description: form.description,
    details: form.details,
    inStock: form.inStock === true || form.inStock === 'true'
  }
  if (form.category === 'mice') {
    data.connection = form.connection
    data.dpi = form.dpi
  } else if (form.category === 'keyboards') {
    data.layout = form.layout
    data.switchType = form.switchType
  } else if (form.category === 'headsets') {
    data.connection = form.connection
    data.mic = form.mic
  } else if (form.category === 'mousepads') {
    data.padSize = form.padSize
    data.surface = form.surface
  }

  if (editingId.value) {
    products.updateProduct(editingId.value, data)
    toast.show('Обновлено')
  } else {
    products.addProduct(data)
    toast.show('Добавлено')
  }
  showForm.value = false
}

function remove(id) {
  if (confirm('Удалить товар?')) {
    products.deleteProduct(id)
    selected.value = selected.value.filter((x) => x !== id)
    toast.show('Удалено')
  }
}

function delReview(r) {
  if (!confirm(`Удалить отзыв от ${r.author}?`)) return
  products.deleteReview(r.productId, r.id)
  toast.show('Отзыв удалён')
}

function formatDate(iso) {
  try { return new Date(iso).toLocaleString('ru-RU') } catch { return iso }
}

function doReset() {
  if (confirm('Сбросить все демо-данные (товары, заказы, корзину, пользователей)?')) {
    resetDemoData()
  }
}
</script>

<style scoped>
.pin-gate {
  max-width: 360px; margin: 60px auto; text-align: center;
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 32px; box-shadow: var(--shadow);
}
.pin-form { display: flex; gap: 8px; margin-top: 16px; }
.pin-form input { flex: 1; }
.sub { color: var(--text-muted); font-size: 0.9rem; }
.sub code { background: var(--bg-muted); padding: 2px 6px; border-radius: 4px; }

.head {
  display: flex; align-items: flex-end; justify-content: space-between;
  gap: 16px; margin-bottom: 24px; flex-wrap: wrap;
}
.head-actions { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
.tabs {
  display: flex; gap: 4px; background: var(--bg-muted); padding: 4px;
  border-radius: var(--radius-sm); flex-wrap: wrap;
}
.tabs button {
  padding: 8px 14px; border-radius: var(--radius-sm); font-weight: 600;
  font-size: 0.85rem; color: var(--text-muted); border: 1px solid transparent;
}
.tabs button.on {
  background: var(--bg-card); color: var(--text);
  border-color: var(--border-strong); box-shadow: var(--shadow);
}

.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.stat {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 16px; box-shadow: var(--shadow);
}
.stat .label { display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px; font-weight: 500; }
.stat .val { font-family: var(--font-display); font-size: 1.4rem; font-weight: 700; color: var(--text); }

.hint { color: var(--text-muted); }
.dim { color: var(--text-dim); font-size: 0.85rem; }
.toolbar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }

.form-box {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 22px; margin-bottom: 18px; box-shadow: var(--shadow);
}
.form-box h2 { font-size: 1.05rem; margin-bottom: 14px; }
.form { display: flex; flex-direction: column; gap: 10px; }
.row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.field label {
  display: block; font-size: 0.75rem; font-weight: 600;
  color: var(--text-muted); margin-bottom: 4px;
}
.form-actions { display: flex; gap: 8px; }
.err { color: var(--danger); font-size: 0.875rem; }

.table-wrap {
  overflow-x: auto; background: var(--bg-card);
  border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow);
}
table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
th, td { padding: 11px 12px; text-align: left; border-bottom: 1px solid var(--border); }
th {
  background: var(--bg-muted); font-size: 0.72rem; text-transform: uppercase;
  letter-spacing: 0.04em; color: var(--text-muted); font-weight: 600;
}
tr.oos { opacity: 0.75; }
.mono { font-family: ui-monospace, monospace; font-size: 0.85rem; color: var(--text-muted); }
.badge {
  font-size: 0.72rem; font-weight: 600; padding: 3px 8px; border-radius: 4px;
  background: var(--bg-muted); color: var(--warning);
}
.badge.ok { background: var(--accent-soft); color: var(--accent); }
.acts { display: flex; gap: 6px; justify-content: flex-end; }
.status { width: auto; min-width: 120px; padding: 6px 10px; font-size: 0.85rem; }

.review-list { display: flex; flex-direction: column; gap: 10px; }
.review-card {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 16px; box-shadow: var(--shadow);
}
.rc-top { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 6px; }
.stars { color: var(--warning); margin-left: 8px; }

@media (max-width: 800px) {
  .stats { grid-template-columns: 1fr 1fr; }
  .row2 { grid-template-columns: 1fr; }
  .head-actions { align-items: stretch; width: 100%; }
}
@media (max-width: 480px) {
  .stats { grid-template-columns: 1fr; }
  table { font-size: 0.8rem; }
  th, td { padding: 8px 6px; }
}
</style>