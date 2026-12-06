<template>
  <main class="page">
    <div class="container narrow">
      <h1 class="page-title">Оформление заказа</h1>

      <div v-if="!cart.items.length && !receipt" class="empty-state">
        <p>Корзина пуста</p>
        <router-link to="/catalog" class="btn btn-primary" style="margin-top:16px">В каталог</router-link>
      </div>

      <template v-if="!receipt && cart.items.length">
        <div class="step-bar" aria-label="Шаги оформления">
          <span class="step on">1 · Контакты</span>
          <span class="sep">→</span>
          <span class="step on">2 · Оплата</span>
          <span class="sep">→</span>
          <span class="step muted">3 · Готово</span>
        </div>
        <form @submit.prevent="submit" class="checkout">
          <section class="block">
            <h2>Контакты</h2>
            <div class="row2">
              <div class="field"><label>Имя</label><input v-model="order.firstName" required /></div>
              <div class="field"><label>Фамилия</label><input v-model="order.lastName" required /></div>
            </div>
            <div class="row2">
              <div class="field"><label>Email</label><input v-model="order.email" type="email" required /></div>
              <div class="field"><label>Телефон</label><input v-model="order.phone" type="tel" required @input="formatPhone" placeholder="+7 (___) ___-__-__" /></div>
            </div>
          </section>

          <section class="block">
            <h2>Доставка</h2>
            <div class="row2">
              <div class="field">
                <label>Страна</label>
                <select v-model="order.country" required @change="order.city = ''">
                  <option value="">Выберите</option>
                  <option v-for="(cities, c) in countries" :key="c" :value="c">{{ c }}</option>
                </select>
              </div>
              <div class="field">
                <label>Город</label>
                <select v-model="order.city" required :disabled="!order.country">
                  <option value="">Выберите</option>
                  <option v-for="c in cityList" :key="c" :value="c">{{ c }}</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label>Адрес</label>
              <input v-model="order.address" required placeholder="Улица, дом, квартира" />
            </div>
          </section>

          <section class="block">
            <div class="block-head-with-badge">
              <h2>Оплата картой</h2>
              <span v-if="cardBrand" class="card-brand-badge" :class="cardBrand.type">
                {{ cardBrand.label }}
              </span>
            </div>
            <div class="field">
              <label>Номер карты</label>
              <input v-model="order.cardNumber" required maxlength="19" placeholder="XXXX XXXX XXXX XXXX" @input="formatCard" />
            </div>
            <div class="row2">
              <div class="field">
                <label>Срок ММ/ГГ</label>
                <input v-model="order.expiry" required maxlength="5" placeholder="MM/YY" @input="formatExpiry" />
              </div>
              <div class="field">
                <label>CVV</label>
                <input v-model="order.cvv" required maxlength="3" type="password" @input="formatCvv" />
              </div>
            </div>
          </section>

          <section class="block summary">
            <h2>Итого</h2>
            <div class="line"><span>Товары ({{ cart.count }})</span><span>{{ cart.subtotal.toLocaleString('ru-RU') }} ₽</span></div>
            <div class="line"><span>Доставка</span><span>{{ cart.deliveryPrice === 0 ? 'Бесплатно' : cart.deliveryPrice + ' ₽' }}</span></div>
            <div class="line total"><span>К оплате</span><span>{{ cart.total.toLocaleString('ru-RU') }} ₽</span></div>
            <p v-if="error" class="err">{{ error }}</p>
            <button type="submit" class="btn btn-primary btn-block">Оплатить {{ cart.total.toLocaleString('ru-RU') }} ₽</button>
          </section>
        </form>
      </template>

      <!-- Чек после успешного заказа с кнопкой копирования -->
      <div v-if="receipt" class="receipt" id="receipt">
        <div class="step-bar done">
          <span class="step muted">1 · Контакты</span>
          <span class="sep">→</span>
          <span class="step muted">2 · Оплата</span>
          <span class="sep">→</span>
          <span class="step on">3 · Готово</span>
        </div>
        
        <div class="order-id-row">
          <h2>Заказ #{{ receipt.id }} оформлен</h2>
          <button type="button" class="copy-btn" @click="copyOrderId(receipt.id)">
            {{ copied ? '✓ Скопировано' : 'Копировать #' }}
          </button>
        </div>

        <p class="muted">{{ formatDate(receipt.date) }}</p>
        <ul>
          <li v-for="item in receipt.items" :key="item.id">
            {{ item.name }} × {{ item.quantity }} — {{ ((item.finalPrice || item.price) * item.quantity).toLocaleString('ru-RU') }} ₽
          </li>
        </ul>
        <p class="total">Итого: {{ receipt.total.toLocaleString('ru-RU') }} ₽</p>
        <p>{{ receipt.firstName }} {{ receipt.lastName }}, {{ receipt.country }}, г. {{ receipt.city }}, {{ receipt.address }}</p>
        <div class="receipt-actions">
          <button type="button" class="btn btn-secondary" @click="printReceipt">Печать чека</button>
          <router-link to="/" class="btn btn-primary">На главную</router-link>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore, useUserStore, useOrdersStore, useToastStore } from '../stores'

const cart = useCartStore()
const user = useUserStore()
const orders = useOrdersStore()
const toast = useToastStore()
const router = useRouter()

const error = ref('')
const receipt = ref(null)
const copied = ref(false)

const countries = {
  Россия: ['Москва', 'Санкт-Петербург', 'Казань', 'Новосибирск', 'Екатеринбург'],
  Беларусь: ['Минск', 'Гомель', 'Брест'],
  Казахстан: ['Астана', 'Алматы', 'Шымкент']
}

const order = reactive({
  firstName: '', lastName: '', email: '', phone: '',
  country: '', city: '', address: '',
  cardNumber: '', expiry: '', cvv: ''
})

const cityList = computed(() => countries[order.country] || [])

// Определение бренда карты
const cardBrand = computed(() => {
  const num = order.cardNumber.replace(/\s/g, '')
  if (num.startsWith('2')) return { type: 'mir', label: 'МИР' }
  if (num.startsWith('4')) return { type: 'visa', label: 'VISA' }
  if (num.startsWith('5')) return { type: 'mc', label: 'Mastercard' }
  return null
})

onMounted(() => {
  if (!user.isLoggedIn) {
    router.replace('/login')
    return
  }
  const u = user.user
  order.firstName = u.firstName || ''
  order.lastName = u.lastName || ''
  order.email = u.email || ''
  order.phone = u.phone || ''
})

function formatPhone() {
  let d = order.phone.replace(/\D/g, '')
  if (!d.length) {
    order.phone = ''
    return
  }
  if (d.length > 11) d = d.slice(0, 11)
  if (d.startsWith('8')) d = '7' + d.slice(1)
  if (!d.startsWith('7')) d = '7' + d

  let f = '+7'
  if (d.length > 1) f += ' (' + d.slice(1, 4)
  if (d.length > 4) f += ') ' + d.slice(4, 7)
  if (d.length > 7) f += '-' + d.slice(7, 9)
  if (d.length > 9) f += '-' + d.slice(9, 11)
  order.phone = f
}

function formatCard() {
  let d = order.cardNumber.replace(/\D/g, '').slice(0, 16)
  order.cardNumber = d.replace(/(\d{4})(?=\d)/g, '$1 ').trim()
}

function formatCvv(e) {
  order.cvv = e.target.value.replace(/\D/g, '').slice(0, 3)
}

function formatExpiry() {
  let d = order.expiry.replace(/\D/g, '').slice(0, 4)
  if (d.length >= 3) d = d.slice(0, 2) + '/' + d.slice(2)
  order.expiry = d
}

function validateCard() {
  const digits = order.cardNumber.replace(/\s/g, '')
  if (digits.length !== 16) return 'Номер карты — 16 цифр'
  if (!/^\d{2}\/\d{2}$/.test(order.expiry)) return 'Формат срока ММ/ГГ'
  const [mm, yy] = order.expiry.split('/').map(Number)
  if (mm < 1 || mm > 12) return 'Неверный месяц'
  const now = new Date()
  const cy = now.getFullYear() % 100
  const cm = now.getMonth() + 1
  if (yy < cy || (yy === cy && mm < cm)) return 'Карта просрочена'
  if (order.cvv.length !== 3) return 'CVV — 3 цифры'
  return null
}

function copyOrderId(id) {
  navigator.clipboard.writeText(String(id))
  copied.value = true
  toast.show('Номер заказа скопирован')
  setTimeout(() => { copied.value = false }, 2000)
}

function submit() {
  error.value = ''
  const err = validateCard()
  if (err) { error.value = err; return }

  const newOrder = {
    id: Date.now(),
    userId: user.user.id,
    status: 'new',
    firstName: order.firstName,
    lastName: order.lastName,
    email: order.email,
    phone: order.phone,
    country: order.country,
    city: order.city,
    address: order.address,
    items: JSON.parse(JSON.stringify(cart.items)),
    subtotal: cart.subtotal,
    delivery: cart.deliveryPrice,
    total: cart.total,
    date: new Date().toISOString()
  }
  orders.add(newOrder)
  cart.clear()
  receipt.value = newOrder
  toast.show('Заказ оформлен')
}

function formatDate(iso) {
  try { return new Date(iso).toLocaleString('ru-RU') } catch { return iso }
}

function printReceipt() {
  window.print()
}
</script>

<style scoped>
.narrow { max-width: 640px; }
.step-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 0.85rem;
}
.step.on { color: #0c0c0c; background: var(--mark); border: 2px solid var(--border-strong); padding: 4px 10px; border-radius: var(--radius-sm); }
.step.muted { color: var(--text-dim); }
.sep { color: var(--text-dim); }
.checkout { display: flex; flex-direction: column; gap: 16px; }
.block {
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow);
}
.block h2 { font-size: 1.05rem; }
.block-head-with-badge {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.card-brand-badge {
  font-size: 0.75rem;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 2px;
  border: 1.5px solid var(--border-strong);
}
.card-brand-badge.mir { background: #0079c2; color: #fff; }
.card-brand-badge.visa { background: #1a1f71; color: #fff; }
.card-brand-badge.mc { background: #eb001b; color: #fff; }

.row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; }
.field { margin-bottom: 10px; }
.field label {
  display: block; font-size: 0.78rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.04em;
  color: var(--text-dim); margin-bottom: 4px;
}
.line { display: flex; justify-content: space-between; margin-bottom: 8px; color: var(--text-muted); }
.line.total { font-weight: 800; font-size: 1.15rem; color: var(--text); border-top: 2px solid var(--border-strong); padding-top: 10px; margin-top: 8px; }
.err { color: var(--danger); margin: 8px 0; font-size: 0.9rem; font-weight: 600; }

.receipt {
  margin-top: 8px;
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  padding: 28px;
  box-shadow: 6px 6px 0 var(--accent);
}
.order-id-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.copy-btn {
  font-size: 0.8rem;
  font-weight: 700;
  padding: 4px 8px;
  background: var(--bg-muted);
  border: 1.5px solid var(--border);
  border-radius: 3px;
  color: var(--text);
}
.copy-btn:hover {
  background: var(--mark);
  color: #0c0c0c;
}
.receipt .muted { color: var(--text-muted); margin-bottom: 16px; }
.receipt ul { list-style: none; margin-bottom: 12px; }
.receipt li { padding: 6px 0; border-bottom: 1px solid var(--bg-muted); font-size: 0.95rem; }
.receipt .total { font-weight: 800; margin: 12px 0; font-size: 1.2rem; }
.receipt-actions { display: flex; gap: 10px; margin-top: 20px; flex-wrap: wrap; }

@media print {
  .header, .footer, .toast-container, .page-title, .checkout, .receipt-actions, nav, .step-bar, .copy-btn { display: none !important; }
  .receipt { border: none; box-shadow: none; }
}

@media (max-width: 560px) {
  .row2 { grid-template-columns: 1fr; }
}
</style>