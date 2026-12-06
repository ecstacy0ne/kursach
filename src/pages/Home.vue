<template>
  <main class="page home">
    <!-- Главный экран -->
    <section class="hero">
      <div class="container hero-inner">
        <p class="eyebrow">Бутик хардвера</p>
        <h1>Инструменты,<br />а не игрушки</h1>
        <p class="lead">
          Мы собираем девайсы, которые решают исход матчей и дарят тактильный экстаз при работе. Никакого маркетингового мусора — только чистая инженерия.
        </p>
        <div class="cta">
          <router-link to="/catalog" class="btn btn-primary btn-large">Открыть каталог</router-link>
          <router-link to="/about" class="btn btn-secondary btn-large">Концепция студии</router-link>
        </div>
      </div>
    </section>

    <!-- Бренды -->
    <section class="section brands-section">
      <div class="container brands">
        <span>Razer</span>
        <span>Logitech G</span>
        <span>SteelSeries</span>
        <span>HyperX</span>
        <span>WLMouse</span>
        <span>Corsair</span>
      </div>
    </section>

    <!-- Арсенал (Журнальные категории) -->
    <section class="section arsenal-section">
      <div class="container">
        <div class="section-head">
          <h2>Арсенал</h2>
          <p class="text-muted">Выберите свой инструмент</p>
        </div>
        <div class="categories-grid">
          <router-link to="/catalog?category=mice" class="cat-card">
            <div class="cat-content">
              <h3>Сенсоры и глайд</h3>
              <p>Мыши для абсолютной точности</p>
            </div>
            <div class="cat-bg">🖱️</div>
          </router-link>
          <router-link to="/catalog?category=keyboards" class="cat-card">
            <div class="cat-content">
              <h3>Тайпинг и отклик</h3>
              <p>Механика и магнитные свитчи</p>
            </div>
            <div class="cat-bg">⌨️</div>
          </router-link>
          <router-link to="/catalog?category=headsets" class="cat-card">
            <div class="cat-content">
              <h3>Сцена и позиционирование</h3>
              <p>Студийный и игровой звук</p>
            </div>
            <div class="cat-bg">🎧</div>
          </router-link>
          <router-link to="/catalog?category=mousepads" class="cat-card">
            <div class="cat-content">
              <h3>Контроль и скорость</h3>
              <p>Премиальные поверхности</p>
            </div>
            <div class="cat-bg">⬛</div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Манифест студии -->
    <section class="section manifesto-section">
      <div class="container">
        <div class="manifesto-grid">
          <div class="manifesto-text">
            <h2>Искусство<br />контроля</h2>
          </div>
          <div class="manifesto-desc">
            <p>
              Мы отказываемся от пластиковых погремушек с RGB-гирляндами. В <b>SeliveR</b> попадает только то железо, 
              которое мы тестируем сами: от звука тайпинга до идеального баланса веса мыши.
            </p>
            <p>
              Ваш стол — это ваше рабочее место и ваша студия. Каждая деталь на нем должна быть безупречной.
            </p>
            <router-link to="/catalog" class="link" style="margin-top: 16px; display: inline-block;">Собрать свой сетап →</router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- Принципы работы -->
    <section class="section features-section">
      <div class="container">
        <div class="features">
          <div class="feature">
            <span class="num">01</span>
            <h3>Логистика без компромиссов</h3>
            <p>Надежная упаковка и доставка 1–3 дня по РФ. Заказы от 3000 ₽ отправляем за наш счет.</p>
          </div>
          <div class="feature">
            <span class="num">02</span>
            <h3>Подлинная инженерия</h3>
            <p>Работаем напрямую с брендами. Никаких серых партий и реплик — только сертифицированный хардвер.</p>
          </div>
          <div class="feature">
            <span class="num">03</span>
            <h3>Право на тест-драйв</h3>
            <p>Форма и клик — вещи индивидуальные. Даем 14 дней на проверку боем. Не легло в руку? Вернем деньги.</p>
          </div>
          <div class="feature">
            <span class="num">04</span>
            <h3>Культура подбора</h3>
            <p>Мы не просто продаем коробки. Команда тестирует каждый свитч и глайд, чтобы найти ваш идеальный инструмент.</p>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
// Скрипт теперь пустой, так как главная страница стала чисто презентационной
// Вся логика товаров ушла в Каталог
</script>

<style scoped>
/* Герой-секция */
.hero { padding: 80px 0 60px; }
.hero-inner {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: var(--bg-card);
  background-image: radial-gradient(circle at 50% 0%, var(--bg-muted), transparent 70%);
  border: 1px solid var(--border);
  border-radius: 24px;
  padding: 80px 40px;
  box-shadow: var(--shadow-lg);
}
.eyebrow {
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: var(--accent);
  margin-bottom: 24px;
}
.hero h1 { 
  max-width: 18ch; 
  margin-bottom: 24px;
  font-size: clamp(2.5rem, 5vw, 4rem);
  line-height: 1.1;
  letter-spacing: -0.04em;
}
.lead { 
  color: var(--text-muted); 
  max-width: 60ch; 
  margin-bottom: 40px; 
  font-size: 1.15rem; 
  line-height: 1.6;
}
.cta { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; }
.btn-large { padding: 14px 28px; font-size: 1rem; }

/* Общие отступы */
.section { margin-top: 100px; }
.section-head { margin-bottom: 32px; }
.section-head h2 { margin-bottom: 8px; }
.link {
  font-weight: 600;
  color: var(--text-muted);
  font-size: 0.95rem;
  transition: color var(--transition);
}
.link:hover { color: var(--accent); }

/* Бренды */
.brands-section { margin-top: 30px; padding: 40px 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.brands {
  display: flex; justify-content: space-around; flex-wrap: wrap; gap: 32px;
  font-family: var(--font-display); font-weight: 700; font-size: 1.25rem;
  color: var(--text-dim); opacity: 0.6; letter-spacing: -0.02em;
}

/* Арсенал (Категории) */
.categories-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}
.cat-card {
  position: relative;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 40px;
  min-height: 220px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
  box-shadow: var(--shadow);
  transition: transform var(--transition), border-color var(--transition), box-shadow var(--transition);
}
.cat-card:hover {
  transform: translateY(-4px);
  border-color: var(--border-strong);
  box-shadow: var(--shadow-lg);
}
.cat-content { position: relative; z-index: 2; }
.cat-content h3 { font-size: 1.4rem; margin-bottom: 8px; }
.cat-content p { color: var(--text-muted); font-size: 0.95rem; }
.cat-bg {
  position: absolute;
  right: 20px;
  top: 20px;
  font-size: 6rem;
  opacity: 0.05;
  transition: transform 0.4s ease, opacity 0.4s ease;
}
.cat-card:hover .cat-bg {
  transform: scale(1.1) rotate(-5deg);
  opacity: 0.1;
}

/* Манифест */
.manifesto-section {
  background: var(--ink);
  color: var(--bg);
  padding: 100px 0;
  margin-top: 120px;
}
.manifesto-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 64px;
  align-items: center;
}
.manifesto-text h2 {
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  color: var(--bg);
  line-height: 1;
}
.manifesto-desc p {
  font-size: 1.1rem;
  line-height: 1.7;
  color: #a19d95; /* Специфичный цвет для темного блока */
  margin-bottom: 20px;
}
.manifesto-desc b { color: var(--bg); }
.manifesto-desc .link { color: var(--accent); border-bottom: 1px solid transparent; }
.manifesto-desc .link:hover { border-color: var(--accent); }

/* Принципы работы */
.features-section { margin-top: 100px; margin-bottom: 40px; }
.features { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px; }
.feature { border-top: 2px solid var(--border-strong); padding-top: 24px; }
.feature .num {
  font-family: var(--font-display); font-size: 0.9rem; font-weight: 800;
  color: var(--accent); display: block; margin-bottom: 16px;
}
.feature h3 { margin-bottom: 12px; font-size: 1.15rem; }
.feature p { color: var(--text-muted); font-size: 0.95rem; line-height: 1.6; }

@media (max-width: 900px) {
  .hero-inner { padding: 60px 24px; }
  .categories-grid { grid-template-columns: 1fr; }
  .cat-card { min-height: 180px; padding: 32px; }
  .manifesto-grid { grid-template-columns: 1fr; gap: 32px; }
  .features { grid-template-columns: 1fr 1fr; gap: 40px 24px; }
}
@media (max-width: 480px) {
  .hero h1 { font-size: 2.2rem; }
  .features { grid-template-columns: 1fr; }
}
</style>