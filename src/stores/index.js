import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import productsData from '../data/products.json'

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

export const useUserStore = defineStore('user', () => {
  const user = ref(load('user', null))
  const users = ref(load('users', []))

  // Seed default admin
  if (users.value.length === 0) {
    users.value.push({
      id: 1,
      login: 'admin',
      email: 'admin@seliver.ru',
      phone: '+7 (999) 000-00-00',
      password: 'admin123',
      firstName: 'Админ',
      lastName: 'SeliveR',
      isAdmin: true
    })
    save('users', users.value)
  }

  watch(user, (v) => save('user', v), { deep: true })
  watch(users, (v) => save('users', v), { deep: true })

  const isLoggedIn = computed(() => !!user.value)
  const isAdmin = computed(() => !!user.value?.isAdmin)

  function register(form) {
    const loginClean = form.login.trim().toLowerCase()
    const emailClean = form.email.trim().toLowerCase()

    if (users.value.some((u) => u.login.toLowerCase() === loginClean)) {
      return { ok: false, error: 'Логин уже занят' }
    }
    if (users.value.some((u) => u.email.toLowerCase() === emailClean)) {
      return { ok: false, error: 'Email уже зарегистрирован' }
    }
    if (form.password.length < 6) {
      return { ok: false, error: 'Пароль должен быть не менее 6 символов' }
    }

    const newUser = {
      id: Date.now(),
      login: form.login.trim(),
      email: emailClean,
      phone: form.phone,
      password: form.password,
      firstName: form.firstName?.trim() || '',
      lastName: form.lastName?.trim() || '',
      isAdmin: loginClean === 'admin'
    }

    users.value.push(newUser)
    const session = { ...newUser }
    delete session.password
    user.value = session
    return { ok: true }
  }

  function login(loginName, password) {
    const loginClean = loginName.trim().toLowerCase()
    const found = users.value.find(
      (u) => u.login.toLowerCase() === loginClean && u.password === password
    )
    if (!found) return { ok: false, error: 'Неверный логин или пароль' }

    const session = { ...found }
    delete session.password
    user.value = session
    return { ok: true }
  }

  function logout() {
    user.value = null
    sessionStorage.removeItem('admin_unlocked')
  }

  function updateProfile(data) {
    if (!user.value) return
    Object.assign(user.value, data)
    const idx = users.value.findIndex((u) => Number(u.id) === Number(user.value.id))
    if (idx !== -1) {
      users.value[idx] = { ...users.value[idx], ...data }
    }
  }

  return {
    user,
    users,
    isLoggedIn,
    isAdmin,
    register,
    login,
    logout,
    updateProfile
  }
})

export const useCartStore = defineStore('cart', () => {
  const items = ref(load('cart', []))

  watch(items, (v) => save('cart', v), { deep: true })

  const count = computed(() =>
    items.value.reduce((s, i) => s + (Number(i.quantity) || 1), 0)
  )

  function discountedPrice(product) {
    if (!product) return 0
    const d = Number(product.discount) || 0
    return Math.round(Number(product.price) * (1 - d / 100))
  }

  const subtotal = computed(() =>
    items.value.reduce((s, i) => {
      const price = i.price != null ? discountedPrice(i) : (i.finalPrice || 0)
      return s + price * (Number(i.quantity) || 1)
    }, 0)
  )

  const deliveryPrice = computed(() => (subtotal.value >= 3000 ? 0 : 499))
  const total = computed(() => subtotal.value + deliveryPrice.value)

  function add(product, qty = 1) {
    const q = Math.max(1, parseInt(qty, 10) || 1)
    const existing = items.value.find((i) => Number(i.id) === Number(product.id))
    if (existing) {
      existing.quantity = (Number(existing.quantity) || 1) + q
      existing.finalPrice = discountedPrice(product)
      existing.price = product.price
      existing.discount = product.discount
    } else {
      items.value.push({
        ...product,
        quantity: q,
        finalPrice: discountedPrice(product)
      })
    }
  }

  function remove(id) {
    items.value = items.value.filter((i) => Number(i.id) !== Number(id))
  }

  function updateQuantity(id, quantity) {
    const val = parseInt(quantity, 10)
    if (isNaN(val) || val < 1) {
      remove(id)
      return
    }
    const item = items.value.find((i) => Number(i.id) === Number(id))
    if (item) item.quantity = val
  }

  function clear() {
    items.value = []
  }

  return {
    items,
    count,
    subtotal,
    deliveryPrice,
    total,
    discountedPrice,
    add,
    remove,
    updateQuantity,
    clear
  }
})

export const useFavoritesStore = defineStore('favorites', () => {
  const items = ref(load('favorites', []))

  watch(items, (v) => save('favorites', v), { deep: true })

  const count = computed(() => items.value.length)

  function isFavorite(id) {
    return items.value.some((i) => Number(i.id) === Number(id))
  }

  function toggle(product) {
    const idx = items.value.findIndex((i) => Number(i.id) === Number(product.id))
    if (idx !== -1) {
      items.value.splice(idx, 1)
      return false
    }
    items.value.push(product)
    return true
  }

  function remove(id) {
    items.value = items.value.filter((i) => Number(i.id) !== Number(id))
  }

  return { items, count, isFavorite, toggle, remove }
})

export const useProductsStore = defineStore('products', () => {
  const STORAGE_VER = 'products_v11'
  let initialProducts = productsData
  try {
    if (localStorage.getItem('products_ver') !== STORAGE_VER) {
      localStorage.removeItem('products')
      localStorage.setItem('products_ver', STORAGE_VER)
    } else {
      initialProducts = load('products', productsData)
    }
  } catch {
    initialProducts = productsData
  }
  const products = ref(initialProducts)

  watch(products, (v) => save('products', v), { deep: true })

  function getById(id) {
    return products.value.find((p) => Number(p.id) === Number(id))
  }

  function addProduct(product) {
    const maxId = products.value.reduce((m, p) => Math.max(m, Number(p.id)), 0)
    const id = maxId + 1
    const sku = String(id).padStart(4, '0')
    products.value.push({ ...product, id, sku, reviews: product.reviews || [] })
  }

  function updateProduct(id, data) {
    const idx = products.value.findIndex((p) => Number(p.id) === Number(id))
    if (idx !== -1) {
      products.value[idx] = { ...products.value[idx], ...data }
    }
  }

  function deleteProduct(id) {
    products.value = products.value.filter((p) => Number(p.id) !== Number(id))
  }

  function addReview(productId, review) {
    const p = getById(productId)
    if (!p) return
    if (!p.reviews) p.reviews = []
    const withId = {
      id: review.id || Date.now() + Math.floor(Math.random() * 1000),
      author: review.author,
      rating: Number(review.rating),
      text: review.text
    }
    p.reviews.push(withId)
    const sum = p.reviews.reduce((s, r) => s + r.rating, 0)
    p.rating = Math.round((sum / p.reviews.length) * 10) / 10
  }

  function deleteReview(productId, reviewId) {
    const p = getById(productId)
    if (!p || !p.reviews) return
    p.reviews = p.reviews.filter((r) => Number(r.id) !== Number(reviewId))
    if (p.reviews.length > 0) {
      const sum = p.reviews.reduce((s, r) => s + r.rating, 0)
      p.rating = Math.round((sum / p.reviews.length) * 10) / 10
    } else {
      p.rating = 0
    }
  }

  function allReviews() {
    const list = []
    for (const p of products.value) {
      for (const r of p.reviews || []) {
        list.push({
          ...r,
          productId: p.id,
          productName: p.name,
          productSku: p.sku
        })
      }
    }
    return list
  }

  return {
    products,
    getById,
    addProduct,
    updateProduct,
    deleteProduct,
    addReview,
    deleteReview,
    allReviews
  }
})

export const useToastStore = defineStore('toast', () => {
  const message = ref('')
  const type = ref('success')
  let timer = null

  function show(msg, t = 'success', ms = 2500) {
    message.value = msg
    type.value = t
    clearTimeout(timer)
    timer = setTimeout(() => {
      message.value = ''
    }, ms)
  }

  return { message, type, show }
})

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref(load('orders', []))

  watch(orders, (v) => save('orders', v), { deep: true })

  const totalSales = computed(() =>
    orders.value.reduce((s, o) => s + (Number(o.total) || 0), 0)
  )

  function add(order) {
    orders.value.push(order)
  }

  function updateStatus(id, status) {
    const o = orders.value.find((x) => Number(x.id) === Number(id))
    if (o) o.status = status
  }

  function remove(id) {
    orders.value = orders.value.filter((o) => Number(o.id) !== Number(id))
  }

  return { orders, totalSales, add, updateStatus, remove }
})

export const useCompareStore = defineStore('compare', () => {
  const ids = ref(load('compare', []))

  watch(ids, (v) => save('compare', v), { deep: true })

  function toggle(id) {
    const targetId = Number(id)
    const i = ids.value.findIndex((x) => Number(x) === targetId)
    if (i !== -1) {
      ids.value.splice(i, 1)
      return false
    }
    if (ids.value.length >= 3) {
      ids.value.shift()
    }
    ids.value.push(targetId)
    return true
  }

  function has(id) {
    return ids.value.some((x) => Number(x) === Number(id))
  }

  function clear() {
    ids.value = []
  }

  return { ids, toggle, has, clear }
})

export function resetDemoData() {
  ;[
    'products',
    'products_ver',
    'cart',
    'favorites',
    'orders',
    'compare',
    'users',
    'user',
    'theme'
  ].forEach((k) => localStorage.removeItem(k))
  sessionStorage.removeItem('admin_unlocked')
  location.reload()
}