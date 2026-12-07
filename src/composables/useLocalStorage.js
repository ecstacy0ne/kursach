import { ref, watch } from 'vue'

function readStorage(key, initial) {
  try {
    const saved = localStorage.getItem(key)
    return saved !== null ? JSON.parse(saved) : initial
  } catch {
    return initial
  }
}

export function useLocalStorage(key, initial, deep = false) {
  const data = ref(readStorage(key, initial))

  watch(
    data,
    (val) => {
      try {
        localStorage.setItem(key, JSON.stringify(val))
      } catch {}
    },
    { deep }
  )

  return data
}