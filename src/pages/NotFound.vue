<template>
  <main class="page">
    <div class="container empty-state">
      <div class="emoji">404</div>
      <h1>Страница не найдена</h1>
      <p class="text-muted">Возможно, ссылка устарела или страница была удалена</p>
      <router-link to="/" class="btn btn-primary mt-2">На главную</router-link>
    </div>
  </main>
</template>

<style scoped>
.emoji {
  font-size: 4rem;
  font-weight: 800;
  color: var(--accent);
  margin-bottom: 8px;
}
h1 { margin-bottom: 8px; }
.mt-2 { margin-top: 20px; display: inline-flex; }
</style>