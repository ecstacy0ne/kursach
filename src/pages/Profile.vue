<template>
  <main class="page profile">
    <div class="container">
      <h1 class="page-title">Личный кабинет</h1>

      <div class="grid" v-if="userStore.user">
        <section class="card panel">
          <h2>Профиль</h2>

          <form v-if="isEditing" @submit.prevent="saveProfile" class="edit-form" novalidate>
            <div class="field">
              <label for="prof-first">Имя</label>
              <input
                id="prof-first"
                v-model="editForm.firstName"
                type="text"
                maxlength="50"
                autocomplete="given-name"
                @input="editError = ''"
              />
            </div>
            <div class="field">
              <label for="prof-last">Фамилия</label>
              <input
                id="prof-last"
                v-model="editForm.lastName"
                type="text"
                maxlength="50"
                autocomplete="family-name"
                @input="editError = ''"
              />
            </div>
            <div class="field">
              <label for="prof-phone">Телефон</label>
              <input
                id="prof-phone"
                v-model="editForm.phone"
                type="tel"
                inputmode="tel"
                autocomplete="tel"
                maxlength="18"
                placeholder="+7 (___) ___-__-__"
                @input="formatPhone"
              />
            </div>
            <p v-if="editError" class="err" role="alert">{{ editError }}</p>
            <div class="btn-group">
              <button type="submit" class="btn btn-primary btn-small">Сохранить</button>
              <button type="button" class="btn btn-outline btn-small" @click="cancelEdit">Отмена</button>
            </div>
          </form>

          <div v-else>
            <div class="row"><span>Логин</span><strong>{{ userStore.user.login }}</strong></div>
            <div class="row"><span>Email</span><strong>{{ userStore.user.email }}</strong></div>
            <div class="row"><span>Телефон</span><strong>{{ userStore.user.phone || '—' }}</strong></div>
            <div class="row">
              <span>Имя</span>
              <strong>{{ [userStore.user.firstName, userStore.user.lastName].filter(Boolean).join(' ') || '—' }}</strong>
            </div>
            <button type="button" class="btn btn-secondary btn-block" style="margin-top: 14px;" @click="startEdit">
              Редактировать профиль
            </button>
          </div>

          <router-link v-if="cart.count" to="/checkout" class="btn btn-primary btn-block" style="margin-top: 12px;">
            Оформить заказ ({{ cart.count }})
          </router-link>
          <button type="button" class="btn btn-outline btn-block" style="margin-top: 10px;" @click="logout">
            Выйти
          </button>
        </section>

        <section class="card panel">
          <h2>История заказов</h2>
          <p v-if="!myOrders.length" class="dim">Вы ещё не совершали покупок</p>

          <div v-else class="orders-list">
            <div v-for="o in myOrders" :key="o.id" class="order-item">
              <div
                class="order-head"
                role="button"
                tabindex="0"
                :aria-expanded="expandedOrders.includes(o.id)"
                @click="toggleOrder(o.id)"
                @keydown.enter.space.prevent="toggleOrder(o.id)"
              >
                <div>
                  <strong>Заказ #{{ o.id }}</strong>
                  <span class="dim date-sub">{{ formatDate(o.date) }}</span>
                </div>
                <div class="order-meta">
                  <span class="status-badge" :class="o.status || 'new'">{{ statusLabel(o.status) }}</span>
                  <strong>{{ (Number(o.total) || 0).toLocaleString('ru-RU') }} ₽</strong>
                </div>
              </div>

              <div v-if="expandedOrders.includes(o.id)" class="order-details">
                <p class="dim" style="margin-bottom: 4px;">
                  Адрес: {{ o.country }}, г. {{ o.city }}, {{ o.address }}
                </p>
                <p class="dim" style="margin-bottom: 8px;">
                  Оплата: {{ paymentLabel(o.paymentMethod) }}
                </p>
                <ul class="order-goods">
                  <li v-for="item in o.items" :key="item.id">
                    <span>{{ item.name }} × {{ item.quantity }}</span>
                    <span>{{ (cart.discountedPrice(item) * item.quantity).toLocaleString('ru-RU') }} ₽</span>
                  </li>
                </ul>

                <div class="order-actions">
                  <button type="button" class="btn btn-secondary btn-small" @click="repeatOrder(o)">
                    Повторить заказ
                  </button>

                  <template v-if="!o.status || o.status === 'new'">
                    <template v-if="confirmCancelId === o.id">
                      <span class="confirm-note">Отменить заказ?</span>
                      <button type="button" class="btn btn-danger btn-small" @click="doCancelOrder(o.id)">Да</button>
                      <button type="button" class="btn btn-outline btn-small" @click="confirmCancelId = null">Нет</button>
                    </template>
                    <button v-else type="button" class="btn btn-outline btn-small" @click="confirmCancelId = o.id">
                      Отменить заказ
                    </button>
                  </template>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </main>
</template>

<script setup>
import { computed, ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore, useCartStore, useOrdersStore, useToastStore } from '../stores'

const userStore = useUserStore()
const cart = useCartStore()
const ordersStore = useOrdersStore()
const toast = useToastStore()
const router = useRouter()

const isEditing = ref(false)
const editError = ref('')
const expandedOrders = ref([])
const confirmCancelId = ref(null)
const editForm = reactive({ firstName: '', lastName: '', phone: '' })

const myOrders = computed(() => {
  if (!userStore.user) return []
  return ordersStore.orders
    .filter((o) => Number(o.userId) === Number(userStore.user.id))
    .slice()
    .reverse()
})

function startEdit() {
  editError.value = ''
  editForm.firstName = userStore.user.firstName || ''
  editForm.lastName = userStore.user.lastName || ''
  editForm.phone = userStore.user.phone || ''
  isEditing.value = true
}

function cancelEdit() {
  editError.value = ''
  isEditing.value = false
}

function formatPhone(e) {
  editError.value = ''
  let d = editForm.phone.replace(/\D/g, '')
  if (!d.length || (e?.inputType === 'deleteContentBackward' && d === '7')) {
    editForm.phone = ''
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
  editForm.phone = f
}

function saveProfile() {
  editError.value = ''
  const phoneClean = editForm.phone.trim()
  if (phoneClean) {
    const digits = phoneClean.replace(/\D/g, '')
    if (digits.length !== 11 || !digits.startsWith('7')) {
      editError.value = 'Введите полный номер телефона (+7 и 10 цифр) или оставьте поле пустым'
      return
    }
  }

  const res = userStore.updateProfile({
    firstName: editForm.firstName.trim(),
    lastName: editForm.lastName.trim(),
    phone: phoneClean
  })
  if (res && !res.ok) {
    editError.value = res.error || 'Ошибка сохранения'
    toast.show(editError.value, 'error')
    return
  }
  isEditing.value = false
  toast.show('Данные сохранены')
}

function toggleOrder(id) {
  const idx = expandedOrders.value.indexOf(id)
  if (idx !== -1) expandedOrders.value.splice(idx, 1)
  else expandedOrders.value.push(id)
}

function repeatOrder(order) {
  const { addedCount, skippedCount } = cart.reorder(order.items || [])
  if (addedCount === 0) {
    toast.show('Товаров из заказа сейчас нет в наличии', 'error')
    return
  }
  const msg = skippedCount > 0
    ? `Добавлено ${addedCount} поз. (нет в наличии: ${skippedCount})`
    : 'Товары добавлены в корзину'
  toast.show(msg, 'success', 3500, { label: 'В корзину →', to: '/cart' })
}

function doCancelOrder(id) {
  if (ordersStore.cancelOrder(id)) {
    toast.show('Заказ отменён')
  }
  confirmCancelId.value = null
}

function logout() {
  userStore.logout()
  toast.show('Вы вышли из аккаунта')
  router.push('/')
}

function formatDate(iso) {
  try { return new Date(iso).toLocaleString('ru-RU') } catch { return iso }
}

function paymentLabel(m) {
  return ({ card: 'Картой онлайн', sbp: 'СБП', cash: 'При получении' })[m] || 'Картой онлайн'
}

function statusLabel(s) {
  return ({
    new: 'Новый',
    packing: 'Собран',
    shipped: 'Отправлен',
    done: 'Завершён',
    cancelled: 'Отменён'
  })[s] || s || 'Новый'
}
</script>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 20px;
}
.panel {
  padding: 22px;
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}
.panel h2 { margin-bottom: 14px; font-size: 1.1rem; }
.row {
  display: flex; justify-content: space-between; gap: 12px;
  padding: 10px 0; border-bottom: 1px solid var(--border); font-size: 0.95rem;
}
.row span { color: var(--text-muted); }
.dim { color: var(--text-dim); font-size: 0.85rem; }
.date-sub { display: block; margin-top: 2px; }

.edit-form { display: flex; flex-direction: column; gap: 10px; margin-bottom: 10px; }
.field label { display: block; font-size: 0.75rem; font-weight: 700; margin-bottom: 4px; color: var(--text-dim); }
.err { color: var(--danger); font-size: 0.84rem; font-weight: 600; }
.btn-group { display: flex; gap: 8px; margin-top: 6px; }

.orders-list { display: flex; flex-direction: column; gap: 10px; }
.order-item {
  border: 1.5px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 12px 14px;
  background: var(--bg-elevated);
}
.order-head {
  display: flex; justify-content: space-between; align-items: center;
  cursor: pointer; gap: 10px; flex-wrap: wrap;
}
.order-meta { display: flex; align-items: center; gap: 12px; }
.status-badge {
  font-size: 0.75rem; font-weight: 700; padding: 2px 8px; border-radius: 4px;
  background: var(--bg-muted); color: var(--text-muted);
}
.status-badge.done { background: var(--accent-soft); color: var(--accent); }
.status-badge.cancelled { background: rgba(220, 38, 38, 0.12); color: var(--danger); }

.order-details {
  margin-top: 12px; padding-top: 10px;
  border-top: 1px dashed var(--border);
}
.order-goods { list-style: none; display: flex; flex-direction: column; gap: 4px; }
.order-goods li { display: flex; justify-content: space-between; font-size: 0.9rem; gap: 10px; }

.order-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
}
.confirm-note { font-size: 0.82rem; font-weight: 700; color: var(--danger); }

@media (max-width: 800px) { .grid { grid-template-columns: 1fr; } }
</style>