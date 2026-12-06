<template>
  <main class="info-page">
    <div class="container">
      <h1>Оплата</h1>
      <div class="content">
        <h2>Способы оплаты</h2>
        <p>В магазине SeliveR доступны следующие способы оплаты:</p>
        
        <h3>💳 Карты</h3>
        <p>Принимаем все основные платежные карты:</p>
        <ul>
          <li>Visa</li>
          <li>Mastercard</li>
          <li>Мир</li>
        </ul>
        <p>Оплата полностью безопасна и защищена современными системами шифрования. Никакие ваши финансовые данные не хранятся на нашем сервере.</p>
        
        <h3>🏦 Банковский перевод</h3>
        <p>Мы также принимаем оплату путем прямого банковского перевода на наш расчетный счет. Реквизиты будут отправлены вам после оформления заказа.</p>
        
        <h3>💰 Наличные при получении</h3>
        <p>Вы можете оплатить заказ наличными при получении курьером. Доступно для некоторых регионов.</p>
        
        <h2>Безопасность платежей</h2>
        <p>Все платежи защищены системой SSL-шифрования. Ваши данные карты передаются в защищенном виде и обрабатываются только авторизованными платежными системами.</p>
        
        <h2>Возврат денежных средств</h2>
        <p>Если вы решите вернуть товар в течение 14 дней с момента покупки, денежные средства будут возвращены на исходный способ оплаты в течение 5-7 рабочих дней.</p>
      </div>
    </div>
  </main>
</template>

<script>
export default {
  name: 'Payment'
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
  margin-top: 30px;
  margin-bottom: 15px;
  color: var(--primary-black);
}

.content h3 {
  margin-top: 25px;
  margin-bottom: 15px;
  color: var(--primary-green);
}

.content p {
  margin-bottom: 15px;
  color: var(--primary-gray);
}

.content ul {
  list-style: none;
  padding-left: 20px;
}

.content li {
  padding: 8px 0;
  color: var(--primary-gray);
}

.content li:before {
  content: "• ";
  color: var(--primary-green);
  font-weight: bold;
  margin-right: 10px;
}

@media (max-width: 768px) {
  .content {
    padding: 25px;
  }
}
</style>