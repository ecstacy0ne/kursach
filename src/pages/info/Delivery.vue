<template>
  <main class="info-page">
    <div class="container">
      <h1>Доставка</h1>
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab"
          type="button"
          @click="currentTab = tab"
          :class="{ active: currentTab === tab }"
          class="tab-btn"
        >{{ tab }}</button>
      </div>
      <div class="content">
        <div v-if="currentTab === 'Курьер'">
          <h2>Доставка курьером</h2>
          <p>Доставка до двери по России.</p>
          <h3>Сроки</h3>
          <ul>
            <li>Москва и область: 1–2 рабочих дня</li>
            <li>СПб и область: 2–3 рабочих дня</li>
            <li>Другие города: 3–5 рабочих дней</li>
          </ul>
          <h3>Стоимость</h3>
          <ul>
            <li>Базовая: 499 ₽</li>
            <li><strong>Бесплатно от 3000 ₽</strong></li>
          </ul>
        </div>
        <div v-if="currentTab === 'Магазин'">
          <h2>Самовывоз</h2>
          <p>Бесплатно. Заказ готов через 2–4 часа в рабочее время.</p>
          <h3>Пункты</h3>
          <ul>
            <li>Москва, ул. Тверская, 1 (10:00–20:00)</li>
            <li>Санкт-Петербург, Невский пр., 1 (11:00–20:00)</li>
            <li>Екатеринбург, ул. Малышева, 1 (10:00–19:00)</li>
          </ul>
        </div>
      </div>

      <section class="faq">
        <h2>Частые вопросы</h2>
        <div v-for="(item, i) in faq" :key="i" class="faq-item">
          <button type="button" class="faq-q" @click="open = open === i ? null : i" :aria-expanded="open === i">
            {{ item.q }}
            <span>{{ open === i ? '−' : '+' }}</span>
          </button>
          <div v-show="open === i" class="faq-a">{{ item.a }}</div>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
const currentTab = ref('Курьер')
const tabs = ['Курьер', 'Магазин']
const open = ref(null)
const faq = [
  { q: 'Когда списываются деньги?', a: 'При оформлении заказа. Если товар «скоро будет», оплата после поступления.' },
  { q: 'Можно ли изменить адрес?', a: 'Да, напишите на info@seliver.ru до передачи в доставку.' },
  { q: 'Что с возвратом?', a: '14 дней с момента получения, если товар без следов использования.' },
  { q: 'Есть ли трек-номер?', a: 'Да, приходит на email после передачи курьеру.' }
]
</script>

<style scoped>
.faq { margin-top: 32px; }
.faq h2 { margin-bottom: 16px; }
.faq-item {
  background: var(--bg-card);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-sm);
  margin-bottom: 8px;
  overflow: hidden;
}
.faq-q {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  font-weight: 600;
  font-size: 0.95rem;
  text-align: left;
  color: var(--text);
}
.faq-q:hover { background: var(--bg-muted); }
.faq-a {
  padding: 0 16px 14px;
  color: var(--text-muted);
  font-size: 0.9rem;
  line-height: 1.55;
}
</style>
