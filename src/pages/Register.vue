<template>
  <main class="page auth">
    <div class="box">
      <h1>Регистрация</h1>
      <p class="sub">Создайте аккаунт для оформления заказов и отзывов</p>

      <form @submit.prevent="onSubmit" class="form" novalidate>
        <div class="field">
          <label for="reg-login">Логин *</label>
          <input
            id="reg-login"
            v-model="form.login"
            type="text"
            required
            minlength="3"
            maxlength="20"
            autocomplete="username"
            placeholder="latina_123"
            @input="error = ''"
          />
        </div>

        <div class="field">
          <label for="reg-email">Email *</label>
          <input
            id="reg-email"
            v-model="form.email"
            type="email"
            required
            autocomplete="email"
            placeholder="name@example.com"
            @input="error = ''"
          />
        </div>

        <div class="field">
          <label for="reg-phone">Телефон *</label>
          <input
            id="reg-phone"
            v-model="form.phone"
            type="tel"
            inputmode="tel"
            required
            autocomplete="tel"
            maxlength="18"
            placeholder="+7 (___) ___-__-__"
            @input="formatPhone"
          />
        </div>

        <div class="row">
          <div class="field">
            <label for="reg-first">Имя</label>
            <input
              id="reg-first"
              v-model="form.firstName"
              type="text"
              maxlength="50"
              autocomplete="given-name"
              @input="error = ''"
            />
          </div>
          <div class="field">
            <label for="reg-last">Фамилия</label>
            <input
              id="reg-last"
              v-model="form.lastName"
              type="text"
              maxlength="50"
              autocomplete="family-name"
              @input="error = ''"
            />
          </div>
        </div>

        <div class="field">
          <label for="reg-pass">Пароль *</label>
          <div class="pass-wrap">
            <input
              id="reg-pass"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              required
              minlength="6"
              maxlength="64"
              autocomplete="new-password"
              placeholder="Минимум 6 символов"
              @input="error = ''"
            />
            <button
              type="button"
              class="pass-toggle"
              :aria-label="showPassword ? 'Скрыть пароль' : 'Показать пароль'"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? 'Скрыть' : 'Показать' }}
            </button>
          </div>
        </div>

        <p v-if="error" class="err" role="alert">{{ error }}</p>

        <button type="submit" class="btn btn-primary btn-block">Создать аккаунт</button>
      </form>

      <p class="hint">
        Уже есть аккаунт?
        <router-link :to="loginLink">Войти</router-link>
      </p>
    </div>
  </main>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore, useToastStore } from '../stores'

const userStore = useUserStore()
const toast = useToastStore()
const route = useRoute()
const router = useRouter()

const form = reactive({
  login: '',
  email: '',
  phone: '',
  password: '',
  firstName: '',
  lastName: ''
})

const error = ref('')
const showPassword = ref(false)

const safeRedirect = computed(() => {
  const target = typeof route.query.redirect === 'string' ? route.query.redirect : ''
  return target.startsWith('/') && !target.startsWith('//') ? target : '/profile'
})

const loginLink = computed(() =>
  route.query.redirect
    ? { path: '/login', query: { redirect: route.query.redirect } }
    : '/login'
)

function formatPhone(e) {
  error.value = ''
  let d = form.phone.replace(/\D/g, '')

  if (!d.length || (e?.inputType === 'deleteContentBackward' && d === '7')) {
    form.phone = ''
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
  form.phone = f
}

function onSubmit() {
  error.value = ''

  const login = form.login.trim()
  const email = form.email.trim().toLowerCase()
  const digits = form.phone.replace(/\D/g, '')

  if (!/^[A-Za-z0-9_]{3,20}$/.test(login)) {
    error.value = 'Логин: от 3 до 20 символов (латиница, цифры и _)'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    error.value = 'Введите корректный email'
    return
  }
  if (digits.length !== 11 || !digits.startsWith('7')) {
    error.value = 'Введите полный номер телефона (+7 и 10 цифр)'
    return
  }
  if (form.password.trim().length < 6) {
    error.value = 'Пароль должен быть не менее 6 символов (не только пробелы)'
    return
  }

  const res = userStore.register({
    ...form,
    login,
    email,
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim()
  })

  if (!res.ok) {
    error.value = res.error
    return
  }

  toast.show('Аккаунт создан')
  router.push(safeRedirect.value)
}
</script>

<style scoped>
.auth {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 200px);
  padding: 32px 16px;
}
.box {
  width: 100%;
  max-width: 420px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
  padding: 28px 24px;
}
.box h1 {
  font-family: var(--font-display);
  font-weight: 800;
  margin-bottom: 4px;
  letter-spacing: -0.03em;
}
.sub {
  color: var(--text-muted);
  font-size: 0.88rem;
  margin-bottom: 18px;
}
.hint {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-top: 18px;
  text-align: center;
}
.hint a {
  color: var(--accent);
  font-weight: 700;
}
.form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.field label {
  display: block;
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  margin-bottom: 6px;
  color: var(--text-dim);
}
.pass-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.pass-wrap input {
  padding-right: 86px;
}
.pass-toggle {
  position: absolute;
  right: 8px;
  padding: 4px 8px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-muted);
  border-radius: var(--radius-sm);
}
.pass-toggle:hover {
  color: var(--accent);
  background: var(--bg-muted);
}
.err {
  color: var(--danger);
  font-weight: 600;
  font-size: 0.88rem;
}
.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
@media (max-width: 480px) {
  .row {
    grid-template-columns: 1fr;
  }
}
</style>