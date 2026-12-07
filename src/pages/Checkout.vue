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

        <div v-if="hasOutOfStock" class="block oos-alert">
          <p>В корзине есть товары, которых нет в наличии. Удалите их перед оформлением заказа.</p>
          <router-link to="/cart" class="btn btn-secondary btn-small" style="margin-top: 10px;">
            Вернуться в корзину
          </router-link>
        </div>

        <form @submit.prevent="submit" class="checkout" novalidate>
          <section class="block">
            <h2>Контакты</h2>
            <div class="row2">
              <div class="field">
                <label for="co-first">Имя *</label>
                <input
                  id="co-first"
                  v-model="order.firstName"
                  type="text"
                  maxlength="50"
                  autocomplete="given-name"
                  required
                  @input="error = ''"
                />
              </div>
              <div class="field">
                <label for="co-last">Фамилия *</label>
                <input
                  id="co-last"
                  v-model="order.lastName"
                  type="text"
                  maxlength="50"
                  autocomplete="family-name"
                  required
                  @input="error = ''"
                />
              </div>
            </div>
            <div class="row2">
              <div class="field">
                <label for="co-email">Email *</label>
                <input
                  id="co-email"
                  v-model="order.email"
                  type="email"
                  autocomplete="email"
                  required
                  @input="error = ''"
                />
              </div>
              <div class="field">
                <label for="co-phone">Телефон *</label>
                <input
                  id="co-phone"
                  v-model="order.phone"
                  type="tel"
                  inputmode="tel"
                  autocomplete="tel"
                  maxlength="18"
                  required
                  placeholder="+7 (___) ___-__-__"
                  @input="formatPhone"
                />
              </div>
            </div>
          </section>

          <section class="block">
            <h2>Доставка</h2>
            <div class="row2">
              <div class="field">
                <label for="co-country">Страна *</label>
                <select id="co-country" v-model="order.country" autocomplete="country-name" required @change="error = ''">
                  <option v-for="(cities, c) in countries" :key="c" :value="c">{{ c }}</option>
                  <option value="Другая">Другая</option>
                </select>
              </div>
              <div class="field">
                <label for="co-city">Город *</label>
                <input
                  id="co-city"
                  v-model="order.city"
                  list="city-suggestions"
                  maxlength="80"
                  autocomplete="address-level2"
                  required
                  placeholder="Выберите или введите любой город"
                  @input="error = ''"
                />
                <datalist id="city-suggestions">
                  <option v-for="c in cityList" :key="c" :value="c" />
                </datalist>
              </div>
            </div>
            <div class="field">
              <label for="co-address">Адрес *</label>
              <input
                id="co-address"
                v-model="order.address"
                maxlength="160"
                autocomplete="street-address"
                required
                placeholder="Улица, дом, квартира"
                @input="error = ''"
              />
            </div>
          </section>

          <section class="block">
            <div class="block-head-with-badge">
              <h2>Способ оплаты</h2>
              <span v-if="order.paymentMethod === 'card' && cardBrand" class="card-brand-badge" :class="cardBrand.type">
                {{ cardBrand.label }}
              </span>
            </div>

            <div class="pay-methods" role="radiogroup" aria-label="Способ оплаты">
              <label class="pay-opt" :class="{ on: order.paymentMethod === 'card' }">
                <input type="radio" value="card" v-model="order.paymentMethod" hidden @change="error = ''" />
                <strong>Картой онлайн</strong>
                <span>МИР, Visa, Mastercard</span>
              </label>
              <label class="pay-opt" :class="{ on: order.paymentMethod === 'sbp' }">
                <input type="radio" value="sbp" v-model="order.paymentMethod" hidden @change="error = ''" />
                <strong>СБП</strong>
                <span>По QR-коду без комиссии</span>
              </label>
              <label class="pay-opt" :class="{ on: order.paymentMethod === 'cash' }">
                <input type="radio" value="cash" v-model="order.paymentMethod" hidden @change="error = ''" />
                <strong>При получении</strong>
                <span>Курьеру или в ПВЗ</span>
              </label>
            </div>

            <template v-if="order.paymentMethod === 'card'">
              <div class="field">
                <label for="co-card">Номер карты *</label>
                <input
                  id="co-card"
                  v-model="order.cardNumber"
                  inputmode="numeric"
                  autocomplete="cc-number"
                  required
                  maxlength="19"
                  placeholder="XXXX XXXX XXXX XXXX"
                  @input="formatCard"
                />
              </div>
              <div class="row2">
                <div class="field">
                  <label for="co-exp">Срок ММ/ГГ *</label>
                  <input
                    id="co-exp"
                    v-model="order.expiry"
                    inputmode="numeric"
                    autocomplete="cc-exp"
                    required
                    maxlength="5"
                    placeholder="MM/YY"
                    @input="formatExpiry"
                  />
                </div>
                <div class="field">
                  <label for="co-cvv">CVV *</label>
                  <input
                    id="co-cvv"
                    v-model="order.cvv"
                    type="password"
                    inputmode="numeric"
                    autocomplete="cc-csc"
                    required
                    maxlength="3"
                    placeholder="•••"
                    @input="formatCvv"
                  />
                </div>
              </div>
            </template>
            <p v-else-if="order.paymentMethod === 'sbp'" class="pay-note">
              Ссылка и QR-код СБП будут сформированы сразу после подтверждения заказа.
            </p>
            <p v-else class="pay-note">
              Оплата наличными или банковской картой при получении заказа.
            </p>
          </section>

          <section class="block summary">
            <h2>Итого</h2>
            <div class="line"><span>Товары ({{ cart.count }})</span><span>{{ cart.subtotal.toLocaleString('ru-RU') }} ₽</span></div>
            <div class="line"><span>Доставка</span><span>{{ cart.deliveryPrice === 0 ? 'Бесплатно' : cart.deliveryPrice + ' ₽' }}</span></div>
            <div class="line total"><span>К оплате</span><span>{{ cart.total.toLocaleString('ru-RU') }} ₽</span></div>
            <p v-if="error" class="err" role="alert">{{ error }}</p>
            <button type="submit" class="btn btn-primary btn-block" :disabled="hasOutOfStock">
              {{ order.paymentMethod === 'cash'
                ? `Оформить заказ на ${cart.total.toLocaleString('ru-RU')} ₽`
                : `Оплатить ${cart.total.toLocaleString('ru-RU')} ₽` }}
            </button>
          </section>
        </form>
      </template>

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

        <p class="muted">{{ formatDate(receipt.date) }} · Оплата: {{ paymentLabel(receipt.paymentMethod) }}</p>
        <ul>
          <li v-for="item in receipt.items" :key="item.id">
            {{ item.name }} × {{ item.quantity }} — {{ (cart.discountedPrice(item) * item.quantity).toLocaleString('ru-RU') }} ₽
          </li>
        </ul>
        <p class="total">Итого: {{ receipt.total.toLocaleString('ru-RU') }} ₽</p>
        <p>{{ receipt.firstName }} {{ receipt.lastName }}, {{ receipt.country }}, г. {{ receipt.city }}, {{ receipt.address }}</p>
        <div class="receipt-actions">
          <button type="button" class="btn btn-secondary" @click="printReceipt">Печать чека</button>
          <router-link to="/profile" class="btn btn-outline">Мои заказы</router-link>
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
  Россия: [
    'Москва', 'Санкт-Петербург', 'Казань', 'Новосибирск', 'Екатеринбург',
    'Нижний Новгород', 'Самара', 'Краснодар', 'Ростов-на-Дону', 'Владивосток'
  ],
  Беларусь: ['Минск', 'Гомель', 'Брест', 'Гродно', 'Витебск'],
  Казахстан: ['Астана', 'Алматы', 'Шымкент', 'Караганда']
}

const order = reactive({
  firstName: '', lastName: '', email: '', phone: '',
  country: 'Россия', city: '', address: '',
  paymentMethod: 'card',
  cardNumber: '', expiry: '', cvv: ''
})

const cityList = computed(() => countries[order.country] || [])
const hasOutOfStock = computed(() => cart.items.some((i) => i.inStock === false))

const cardBrand = computed(() => {
  const num = order.cardNumber.replace(/\s/g, '')
  if (num.startsWith('2')) return { type: 'mir', label: 'МИР' }
  if (num.startsWith('4')) return { type: 'visa', label: 'VISA' }
  if (num.startsWith('5')) return { type: 'mc', label: 'Mastercard' }
  return null
})

function paymentLabel(m) {
  return ({ card: 'Картой онлайн', sbp: 'СБП', cash: 'При получении' })[m] || 'Картой онлайн'
}

onMounted(() => {
  if (!user.isLoggedIn) {
    router.replace({ path: '/login', query: { redirect: '/checkout' } })
    return
  }
  const u = user.user
  order.firstName = u.firstName || ''
  order.lastName = u.lastName || ''
  order.email = u.email || ''
  order.phone = u.phone || ''
})

function formatPhone(e) {
  error.value = ''
  let d = order.phone.replace(/\D/g, '')
  if (!d.length || (e?.inputType === 'deleteContentBackward' && d === '7')) {
    order.phone = ''
    return
  }
  if (d.startsWith('8')) d = '7' + d.slice(1)
  if (!d.startsWith('7')) d = '7' + d
  if (d.length > 11) d = d.slice(0, 11)

  let f = '+7'
  if (d.length > 1) f += ' (' + d.slice(1, 4)
  if (d.length > 4) f += ') ' + d.slice(4, 7)
  if (d.length > 7) f += '-' + d.slice(7, 9)
  if (d.length > 9) f += '-' + d.slice(9, 11)
  order.phone = f
}

function formatCard() {
  error.value = ''
  const d = order.cardNumber.replace(/\D/g, '').slice(0, 16)
  order.cardNumber = d.replace(/(\d{4})(?=\d)/g, '$1 ').trim()
}

function formatCvv(e) {
  error.value = ''
  order.cvv = e.target.value.replace(/\D/g, '').slice(0, 3)
}

function formatExpiry() {
  error.value = ''
  let d = order.expiry.replace(/\D/g, '').slice(0, 4)
  if (d.length >= 3) d = d.slice(0, 2) + '/' + d.slice(2)
  order.expiry = d
}

function validateCard() {
  const digits = order.cardNumber.replace(/\s/g, '')
  if (digits.length !== 16) return 'Номер карты — 16 цифр'
  if (!/^\d{2}\/\d{2}$/.test(order.expiry)) return 'Формат срока ММ/ГГ'
  const [mm, yy] = order.expiry.split('/').map(Number)
  if (mm < 1 || mm > 12) return 'Неверный месяц срока действия'
  const now = new Date()
  const cy = now.getFullYear() % 100
  const cm = now.getMonth() + 1
  if (yy < cy || (yy === cy && mm < cm)) return 'Карта просрочена'
  if (order.cvv.length !== 3) return 'CVV — 3 цифры'
  return null
}

async function copyOrderId(id) {
  try {
    await navigator.clipboard.writeText(String(id))
    copied.value = true
    toast.show('Номер заказа скопирован')
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    toast.show('Не удалось скопировать номер', 'error')
  }
}

function submit() {
  error.value = ''
  if (!cart.items.length) { error.value = 'Корзина пуста'; return }
  if (hasOutOfStock.value) { error.value = 'В корзине есть отсутствующие товары'; return }

  const firstName = order.firstName.trim()
  const lastName = order.lastName.trim()
  const email = order.email.trim()
  const city = order.city.trim()
  const address = order.address.trim()
  const phoneDigits = order.phone.replace(/\D/g, '')

  if (!firstName || !lastName) { error.value = 'Укажите имя и фамилию'; return }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { error.value = 'Введите корректный email'; return }
  if (phoneDigits.length !== 11 || !phoneDigits.startsWith('7')) {
    error.value = 'Введите полный номер телефона (+7 и 10 цифр)'
    return
  }
  if (!order.country || !city || !address) { error.value = 'Заполните адрес доставки'; return }

  if (order.paymentMethod === 'card') {
    const err = validateCard()
    if (err) { error.value = err; return }
  }

  const newOrder = {
    id: Date.now(),
    userId: user.user.id,
    status: 'new',
    paymentMethod: order.paymentMethod,
    firstName,
    lastName,
    email,
    phone: order.phone.trim(),
    country: order.country,
    city,
    address,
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
.oos-alert {
  margin-bottom: 16px;
  border-color: var(--danger);
  color: var(--danger);
  font-weight: 600;
}
.block h2 { font-size: 1.05rem; margin-bottom: 12px; }
.block-head-with-badge {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.block-head-with-badge h2 { margin-bottom: 0; }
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

.pay-methods {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 16px;
}
.pay-opt {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px;
  border: 2px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg-elevated);
  cursor: pointer;
  transition: border-color var(--transition), background-color var(--transition), box-shadow var(--transition);
}
.pay-opt strong { font-size: 0.88rem; color: var(--text); }
.pay-opt span { font-size: 0.75rem; color: var(--text-dim); }
.pay-opt:hover { border-color: var(--border-strong); }
.pay-opt.on {
  border-color: var(--accent);
  background: var(--accent-soft);
  box-shadow: 2px 2px 0 var(--border-strong);
}
.pay-note {
  font-size: 0.88rem;
  color: var(--text-muted);
  padding: 10px 12px;
  background: var(--bg-muted);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
}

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
  gap: 10px;
  flex-wrap: wrap;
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
.copy-btn:hover { background: var(--mark); color: #0c0c0c; }
.receipt .muted { color: var(--text-muted); margin-bottom: 16px; }
.receipt ul { list-style: none; margin-bottom: 12px; }
.receipt li { padding: 6px 0; border-bottom: 1px solid var(--bg-muted); font-size: 0.95rem; }
.receipt .total { font-weight: 800; margin: 12px 0; font-size: 1.2rem; }
.receipt-actions { display: flex; gap: 10px; margin-top: 20px; flex-wrap: wrap; }

@media print {
  :global(.header),
  :global(.footer),
  :global(.toast-container),
  .page-title,
  .checkout,
  .receipt-actions,
  nav,
  .step-bar,
  .copy-btn {
    display: none !important;
  }
  .receipt { border: none; box-shadow: none; }
}

@media (max-width: 560px) {
  .row2, .pay-methods { grid-template-columns: 1fr; }
}
</style>