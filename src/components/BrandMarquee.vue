<script setup>
const brands = [
  { key: 'razer', name: 'Razer', query: 'Razer' },
  { key: 'logitech', name: 'Logitech G', query: 'Logitech' },
  { key: 'steelseries', name: 'SteelSeries', query: 'SteelSeries' },
  { key: 'hyperx', name: 'HyperX', query: 'HyperX' },
  { key: 'wlmouse', name: 'WLMouse', query: 'WLMouse' },
  { key: 'corsair', name: 'Corsair', query: 'Corsair' },
  { key: 'red-square', name: 'IO by Red Square', query: 'Red Square' }
]

const trackItems = [...brands, ...brands]
</script>

<template>
  <section class="brands-section" aria-label="Бренды">
    <div class="marquee-viewport">
      <div class="marquee-belt">
        <div
          v-for="half in 2"
          :key="half"
          class="marquee-group"
          :aria-hidden="half === 2 ? 'true' : undefined"
        >
          <router-link
            v-for="(brand, idx) in trackItems"
            :key="`${half}-${idx}-${brand.key}`"
            :to="{ path: '/catalog', query: { q: brand.query } }"
            :tabindex="half === 2 ? -1 : undefined"
            class="brand-item"
          >
            {{ brand.name }}
          </router-link>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.brands-section {
  --brand-gap: 48px;
  margin-top: 24px;
  padding: 28px 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  overflow: hidden;
}

.marquee-viewport {
  width: 100%;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
  mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
}

.marquee-belt {
  display: flex;
  width: max-content;
  will-change: transform;
  animation: marquee-scroll 28s linear infinite !important;
}

.marquee-group {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--brand-gap);
  padding-right: var(--brand-gap);
}

.brand-item {
  display: inline-flex;
  align-items: center;
  gap: var(--brand-gap);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.25rem;
  letter-spacing: -0.02em;
  color: var(--text-dim);
  white-space: nowrap;
  transition: color var(--transition), transform var(--transition);
}

.brand-item::after {
  content: "•";
  font-size: 0.85rem;
  color: var(--border-strong);
  pointer-events: none;
}

.brand-item:hover {
  color: var(--accent);
}

@keyframes marquee-scroll {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(-50%, 0, 0);
  }
}

@media (max-width: 640px) {
  .brands-section {
    --brand-gap: 32px;
    padding: 22px 0;
  }
  .brand-item {
    font-size: 1.05rem;
  }
  .marquee-belt {
    animation-duration: 22s !important;
  }
}
</style>