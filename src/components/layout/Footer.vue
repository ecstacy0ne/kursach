<template>
  <footer class="footer">
    <div class="container">
      <div class="top">
        <div class="brand">
          <router-link to="/" class="brand-row" aria-label="На главную">
            <BrandLogo class="footer-logo" />
          </router-link>
          <p>Магазин игровой периферии. Без лишнего шума — только железо, которое реально нужно.</p>
        </div>
        <div class="col">
          <router-link to="/catalog">Каталог</router-link>
          <router-link to="/about">О магазине</router-link>
          <router-link to="/delivery">Доставка</router-link>
          <router-link to="/payment">Оплата</router-link>
        </div>
        <div class="col">
          <router-link to="/offer">Оферта</router-link>
          <router-link to="/agreement">Соглашение</router-link>
          <router-link to="/privacy">Конфиденциальность</router-link>
        </div>
        <div class="col">
          <a href="mailto:info@seliver.ru">info@seliver.ru</a>
          <a href="tel:+79999999999">+7 (999) 999-99-99</a>
          <span class="dim">10:00–21:00 МСК</span>
        </div>
      </div>
      <div class="bottom">
        <span>© 2026 SeliveR</span>
        <span class="dim">Учебный проект · не коммерция</span>
      </div>
    </div>
  </footer>
</template>

<script setup>
import BrandLogo from '../BrandLogo.vue'
</script>

<style scoped>
.footer {
  margin-top: auto;
  padding: 48px 0 28px;
  background: var(--bg-card);
  color: var(--text-muted);
  font-size: 0.9rem;
  border-top: 1px solid var(--border);
  transition: background-color var(--transition), border-color var(--transition);
}
.footer a { color: var(--text-muted); }
.footer a:hover { color: var(--accent); }

.top {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1fr;
  gap: 32px;
  align-items: start;
  margin-bottom: 32px;
}
.brand-row {
  display: inline-flex;
  align-items: center;
  margin-bottom: 14px;
  color: var(--text);
}
.footer-logo {
  height: 26px;
}
.brand p {
  line-height: 1.55;
  max-width: 32ch;
  margin: 0;
  color: var(--text-dim);
  font-size: 0.88rem;
}
.col a,
.col .dim {
  display: block;
  margin-bottom: 8px;
  font-size: 0.9rem;
}
.col .dim { color: var(--text-dim); }
.bottom {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
  font-size: 0.82rem;
  color: var(--text-dim);
}
@media (max-width: 800px) {
  .top { grid-template-columns: 1fr 1fr; gap: 24px; }
  .brand { grid-column: 1 / -1; }
}
@media (max-width: 480px) {
  .top { grid-template-columns: 1fr; }
  .bottom { flex-direction: column; }
}
</style>