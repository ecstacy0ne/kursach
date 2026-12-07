<template>
  <main class="page auth">
    <div class="box">
      <h1>Вход</h1>
      <p class="sub">Войдите по логину или email</p>

      <form @submit.prevent="onSubmit" class="form" novalidate>
        <div class="field">
          <label for="login-id">Логин или Email</label>
          <input
            id="login-id"
            v-model="form.login"
            type="text"
            required
            autocomplete="username"
            placeholder="admin или email@example.ru"
            @input="error = ''"
          />
        </div>

        <div class="field">
          <label for="login-pass">Пароль</label>
          <div class="pass-wrap">
            <input
              id="login-pass"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              required
              autocomplete="current-password"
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
        <button type="submit" class="btn btn-primary btn-block">Войти</button>
      </form>

      <p class="hint">
        Нет аккаунта?
        <router-link
          :to="{ path: '/register', query: route.query.redirect ? { redirect: route.query.redirect } : undefined }"
        >
          Регистрация
        </router-link>
      </p>
      <p class="demo">Демо-админ: admin (или admin@seliver.ru) / admin123</p>
    </div>
  </main>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore, useToastStore } from '../stores'

const userStore = useUserStore()
const toast = useToastStore()
const router = useRouter()
const route = useRoute()

const form = reactive({ login: '', password: '' })
const error = ref('')
const showPassword = ref(false)

function safeRedirect() {
  const r = route.query.redirect
  if (typeof r === 'string' && r.startsWith('/') && !r.startsWith('//')) {
    return r
  }
  return '/profile'
}

function onSubmit() {
  error.value = ''
  const identifier = form.login.trim()
  if (!identifier) {
    error.value = 'Введите логин или email'
    return
  }
  if (!form.password) {
    error.value = 'Введите пароль'
    return
  }

  const res = userStore.login(identifier, form.password)
  if (!res.ok) {
    error.value = res.error
    return
  }
  toast.show('С возвращением')
  router.push(safeRedirect())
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
.form { display: flex; flex-direction: column; gap: 12px; }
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
.demo {
  margin-top: 14px;
  padding: 10px 12px;
  background: var(--mark);
  color: #0c0c0c;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
  font-weight: 700;
}
</style>