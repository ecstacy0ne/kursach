import { ref, watch, onMounted } from 'vue';

export function useLocalStorage(key, initial, deep = false) {
  const data = ref(initial);

  onMounted(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) data.value = JSON.parse(saved);
    } catch (e) {
    }
  });

  watch(data, (val) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
    }
  }, { deep });

  return data;
}