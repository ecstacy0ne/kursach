<template>
  <main class="page auth">
    <div class="box">
      <h1>Вход</h1>
      <form @submit.prevent="onSubmit" class="form">
        <div class="field">
          <label>Логин</label>
          <input v-model="form.login" type="text" required autocomplete="username" />
        </div>
        <div class="field">
          <label>Пароль</label>
          <input v-model="form.password" type="password" required autocomplete="current-password" />
        </div>
        <p v-if="error" class="err">{{ error }}</p>
        <button type="submit" class="btn btn-primary btn-block">Войти</button>
      </form>
      <p class="hint">Нет аккаунта? <router-link to="/register">Регистрация</router-link></p>
      <p class="demo">Демо-админ: admin / admin123</p>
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
const form = reactive({ login: '', password: '' })
const error = ref('')

function onSubmit() {
  error.value = ''
  const res = userStore.login(form.login, form.password)
  if (!res.ok) { error.value = res.error; return }
  toast.show('С возвращением')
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
.demo {
  margin-top: 14px;
  padding: 10px 12px;
  background: var(--mark);
  color: #0c0c0c;
  border: 2px solid var(--border-strong);
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
  font-weight: 700;
}
</style>