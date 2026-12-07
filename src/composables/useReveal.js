import { onMounted, onBeforeUnmount } from 'vue'

export function useReveal(selector = '[data-reveal]') {
  let observer = null

  onMounted(() => {
    const nodes = document.querySelectorAll(selector)
    if (!nodes.length) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced || !('IntersectionObserver' in window)) {
      nodes.forEach((el) => el.classList.add('is-visible'))
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    )

    nodes.forEach((el) => observer.observe(el))
  })

  onBeforeUnmount(() => observer?.disconnect())
}