<template>
  <main class="page profile">
    <div class="container">
      <h1 class="page-title">Личный кабинет</h1>

      <div class="grid" v-if="userStore.user">
        <section class="card panel">
          <h2>Профиль</h2>
          
          <form v-if="isEditing" @submit.prevent="saveProfile" class="edit-form">
            <div class="field">
              <label>Имя</label>
              <input v-model="editForm.firstName" type="text" />
            </div>
            <div class="field">
              <label>Фамилия</label>
              <input v-model="editForm.lastName" type="text" />
            </div>
            <div class="field">
              <label>Телефон</label>
              <input v-model="editForm.phone" type="tel" />
            </div>
            <div class="btn-group">
              <button type="submit" class="btn btn-primary btn-small">Сохранить</button>
              <button type="button" class="btn btn-outline btn-small" @click="isEditing = false">Отмена</button>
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
          <p v-if="!myOrders.length" class="dim">Вы еще не совершали покупок</p>
          
          <div v-else class="orders-list">
            <div v-for="o in myOrders" :key="o.id" class="order-item">
              <div class="order-head" @click="toggleOrder(o.id)">
                <div>
                  <strong>Заказ #{{ o.id }}</strong>
                  <span class="dim">{{ formatDate(o.date) }}</span>
                </div>
                <div class="order-meta">
                  <span class="status-badge" :class="o.status">{{ statusLabel(o.status) }}</span>
                  <strong>{{ o.total?.toLocaleString('ru-RU') }} ₽</strong>
                </div>
              </div>

              <div v-if="expandedOrders.includes(o.id)" class="order-details">
                <p class="dim" style="margin-bottom: 6px;">Адрес: {{ o.country }}, г. {{ o.city }}, {{ o.address }}</p>
                <ul class="order-goods">
                  <li v-for="item in o.items" :key="item.id">
                    <span>{{ item.name }} × {{ item.quantity }}</span>
                    <span>{{ ((item.finalPrice || item.price) * item.quantity).toLocaleString('ru-RU') }} ₽</span>
                  </li>
                </ul>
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
const expandedOrders = ref([])
const editForm = reactive({ firstName: '', lastName: '', phone: '' })

const myOrders = computed(() => {
  if (!userStore.user) return []
  return ordersStore.orders
    .filter((o) => Number(o.userId) === Number(userStore.user.id))
    .reverse()
})

function startEdit() {
  editForm.firstName = userStore.user.firstName || ''
  editForm.lastName = userStore.user.lastName || ''
  editForm.phone = userStore.user.phone || ''
  isEditing.value = true
}

function saveProfile() {
  userStore.updateProfile({
    firstName: editForm.firstName.trim(),
    lastName: editForm.lastName.trim(),
    phone: editForm.phone.trim()
  })
  isEditing.value = false
  toast.show('Данные сохранены')
}

function toggleOrder(id) {
  const idx = expandedOrders.value.indexOf(id)
  if (idx !== -1) expandedOrders.value.splice(idx, 1)
  else expandedOrders.value.push(id)
}

function logout() {
  if (confirm('Вы действительно хотите выйти?')) {
    userStore.logout()
    router.push('/')
  }
}

function formatDate(iso) {
  try { return new Date(iso).toLocaleString('ru-RU') } catch { return iso }
}

function statusLabel(s) {
  return ({ new: 'Новый', packing: 'Собран', shipped: 'Отправлен', done: 'Завершен' })[s] || s || 'Новый'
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

.edit-form { display: flex; flex-direction: column; gap: 10px; margin-bottom: 10px; }
.field label { display: block; font-size: 0.75rem; font-weight: 700; margin-bottom: 4px; color: var(--text-dim); }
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
  cursor: pointer; gap: 10px;
}
.order-meta { display: flex; align-items: center; gap: 12px; }
.status-badge {
  font-size: 0.75rem; font-weight: 700; padding: 2px 6px; border-radius: 4px;
  background: var(--bg-muted); color: var(--text-muted);
}
.status-badge.done { background: var(--accent-soft); color: var(--accent); }

.order-details {
  margin-top: 12px; padding-top: 10px;
  border-top: 1px dashed var(--border);
}
.order-goods { list-style: none; display: flex; flex-direction: column; gap: 4px; }
.order-goods li {
  display: flex; justify-content: space-between; font-size: 0.9rem;
}

@media (max-width: 800px) { .grid { grid-template-columns: 1fr; } }
</style>