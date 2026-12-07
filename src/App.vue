<template>
  <div id="app-container">
    <Header />
    <main class="main-content">
      <router-view v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </router-view>
    </main>
    <Footer />

    <div class="toast-container" aria-live="polite">
      <Transition name="toast-anim">
        <div v-if="toast.message" class="toast" :class="toast.type" role="status">
          {{ toast.message }}
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import Header from './components/layout/Header.vue'
import Footer from './components/layout/Footer.vue'
import { useToastStore } from './stores'

const toast = useToastStore()

onMounted(() => {
  if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark')
  }
})
</script>

<style scoped>
#app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.toast-anim-enter-active,
.toast-anim-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.toast-anim-enter-from,
.toast-anim-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>