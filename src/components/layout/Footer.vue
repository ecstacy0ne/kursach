<template>
  <footer class="footer">
    <div class="container">
      <div class="top">
        <div class="brand">
          <div class="brand-row">
            <span class="mark">Sv</span>
            <strong>SeliveR</strong>
          </div>
          <p>Магазин игровой периферии. Без лишнего шума — только железо, которое реально нужно.</p>
        </div>
        <div class="col">
          <h4>Разделы</h4>
          <router-link to="/catalog">Каталог</router-link>
          <router-link to="/about">О магазине</router-link>
          <router-link to="/delivery">Доставка</router-link>
          <router-link to="/payment">Оплата</router-link>
        </div>
        <div class="col">
          <h4>Документы</h4>
          <router-link to="/offer">Оферта</router-link>
          <router-link to="/agreement">Соглашение</router-link>
          <router-link to="/privacy">Конфиденциальность</router-link>
        </div>
        <div class="col">
          <h4>Связь</h4>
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
  margin-bottom: 32px;
}
.brand-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.mark {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  background: var(--accent);
  color: #fff;
  font-weight: 800;
  font-size: 0.72rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.brand strong {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text);
  letter-spacing: -0.03em;
}
.brand p {
  line-height: 1.55;
  max-width: 32ch;
  margin: 0;
  color: var(--text-dim);
  font-size: 0.88rem;
}
.col h4 {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text);
  margin-bottom: 12px;
  font-weight: 700;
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