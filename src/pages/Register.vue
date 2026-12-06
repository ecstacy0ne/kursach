<template>
  <main class="page auth">
    <div class="box">
      <h1>Регистрация</h1>
      <form @submit.prevent="onSubmit" class="form">
        <div class="field">
          <label>Логин</label>
          <input v-model="form.login" type="text" required minlength="3" pattern="[A-Za-z0-9_]+" title="Латиница, цифры, _" />
        </div>
        <div class="field">
          <label>Email</label>
          <input v-model="form.email" type="email" required />
        </div>
        <div class="field">
          <label>Телефон</label>
          <input v-model="form.phone" type="tel" required @input="formatPhone" placeholder="+7 (___) ___-__-__" />
        </div>
        <div class="row">
          <div class="field"><label>Имя</label><input v-model="form.firstName" type="text" /></div>
          <div class="field"><label>Фамилия</label><input v-model="form.lastName" type="text" /></div>
        </div>
        <div class="field">
          <label>Пароль</label>
          <input v-model="form.password" type="password" required minlength="6" placeholder="Минимум 6 символов" />
        </div>
        <p v-if="error" class="err">{{ error }}</p>
        <button type="submit" class="btn btn-primary btn-block">Создать аккаунт</button>
      </form>
      <p class="hint">Уже есть аккаунт? <router-link to="/login">Войти</router-link></p>
    </div>
  </main>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore, useToastStore } from '../stores'

const userStore = useUserStore()
const toast = useToastStore()
const router = useRouter()
const form = reactive({ login: '', email: '', phone: '', password: '', firstName: '', lastName: '' })
const error = ref('')

function formatPhone() {
  let d = form.phone.replace(/\D/g, '')
  if (!d.length) {
    form.phone = ''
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
  form.phone = f
}

function onSubmit() {
  error.value = ''
  const login = form.login.trim()
  if (!/^[A-Za-z0-9_]{3,20}$/.test(login)) {
    error.value = 'Логин: 3–20 символов, латиница/цифры/_'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    error.value = 'Некорректный email'
    return
  }
  const digits = form.phone.replace(/\D/g, '')
  if (digits.length !== 11) {
    error.value = 'Телефон: 11 цифр'
    return
  }
  if (form.password.length < 6) {
    error.value = 'Пароль минимум 6 символов'
    return
  }
  const res = userStore.register({ ...form, login })
  if (!res.ok) { error.value = res.error; return }
  toast.show('Аккаунт создан')
  router.push('/profile')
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
  max-width: 400px;
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  box-shadow: 6px 6px 0 var(--border-strong);
  padding: 28px 24px;
}
.box h1 {
  font-family: var(--font-display);
  font-weight: 800;
  margin-bottom: 6px;
  letter-spacing: -0.03em;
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
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  margin-bottom: 6px;
  color: var(--text-dim);
}
.err {
  color: var(--danger);
  font-weight: 600;
  font-size: 0.88rem;
}
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
@media (max-width: 480px) {
  .row { grid-template-columns: 1fr; }
  .box { box-shadow: 4px 4px 0 var(--border-strong); }
}
</style>