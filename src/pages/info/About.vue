<template>
  <main class="info-page">
    <div class="container">
      <h1>О компании</h1>
      <div class="content">
        <h2>SeliveR - Ваш надежный партнер в мире игровой периферии</h2>
        <p>Компания SeliveR была основана в 2020 году с целью предоставить геймерам лучшую игровую периферию от мировых брендов. Мы тщательно отбираем каждый товар в нашем каталоге, чтобы гарантировать качество и надежность.</p>
        
        <h3>Наша миссия</h3>
        <p>Помочь геймерам всех уровней найти идеальное оборудование для своих нужд - от casual-геймеров до профессиональных киберспортсменов.</p>
        
        <h3>Почему выбирают нас?</h3>
        <ul>
          <li>✓ Оригинальные товары от официальных дистрибьюторов</li>
          <li>✓ Большой выбор брендов: Razer, Logitech, SteelSeries, HyperX, ASUS ROG, Corsair</li>
          <li>✓ Конкурентные цены и частые акции</li>
          <li>✓ Доставка по всей России за 1-3 дня</li>
          <li>✓ Профессиональная техническая поддержка</li>
          <li>✓ Гарантия на все товары</li>
        </ul>
        
        <h3>Наша команда</h3>
        <p>Мы - команда увлеченных геймеров и специалистов, которые знают, что нужно для комфортной и успешной игры. Каждый член команды готов помочь вам выбрать именно то оборудование, которое подойдет вам лучше всего.</p>
        
        <h3>Контакты</h3>
        <p>Email: info@seliver.ru<br>
        Телефон: +7 (999) 999-99-99<br>
        Режим работы: Пн-Пт 10:00-20:00, Сб-Вс 11:00-19:00 (GMT+3)</p>
      </div>
    </div>
  </main>
</template>

<script>
export default {
  name: 'About'
}
</script>

<style scoped>
.info-page {
  flex: 1;
  padding: 40px 0;
}

.info-page h1 {
  text-align: center;
  margin-bottom: 40px;
}

.content {
  background-color: white;
  padding: 40px;
  border-radius: 8px;
  line-height: 1.8;
}

.content h2 {
  margin-top: 0;
  margin-bottom: 20px;
  color: var(--primary-black);
}

.content h3 {
  margin-top: 30px;
  margin-bottom: 15px;
  color: var(--primary-green);
}

.content p {
  margin-bottom: 15px;
  color: var(--primary-gray);
}

.content ul {
  list-style: none;
  padding-left: 0;
}

.content li {
  padding: 10px 0;
  color: var(--primary-gray);
}

@media (max-width: 768px) {
  .content {
    padding: 25px;
  }
}
</style>