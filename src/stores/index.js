import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import productsData from '../data/products.json'

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw !== null ? JSON.parse(raw) : fallback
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
  const loadedUsers = load('users', [])
  const users = ref(Array.isArray(loadedUsers) ? loadedUsers : [])

  if (!users.value.some((u) => String(u.login || '').toLowerCase() === 'admin')) {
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

    if (users.value.some((u) => String(u.login || '').toLowerCase() === loginClean)) {
      return { ok: false, error: 'Логин уже занят' }
    }
    if (users.value.some((u) => String(u.email || '').toLowerCase() === emailClean)) {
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
      isAdmin: false
    }

    users.value.push(newUser)
    const session = { ...newUser }
    delete session.password
    user.value = session
    return { ok: true }
  }

  function login(identifier, password) {
    const clean = String(identifier || '').trim().toLowerCase()
    const found = users.value.find(
      (u) =>
        (String(u.login || '').toLowerCase() === clean ||
          String(u.email || '').toLowerCase() === clean) &&
        u.password === password
    )
    if (!found) return { ok: false, error: 'Неверный логин/email или пароль' }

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
    if (!user.value || !data) return { ok: false, error: 'Пользователь не авторизован' }
    const { id, isAdmin: _isAdmin, password, ...safeData } = data

    if (safeData.login !== undefined) {
      safeData.login = String(safeData.login).trim()
      if (!safeData.login) return { ok: false, error: 'Логин не может быть пустым' }
      const nextLogin = safeData.login.toLowerCase()
      if (
        users.value.some(
          (u) =>
            Number(u.id) !== Number(user.value.id) &&
            String(u.login || '').toLowerCase() === nextLogin
        )
      ) {
        return { ok: false, error: 'Логин уже занят' }
      }
    }

    if (safeData.email !== undefined) {
      safeData.email = String(safeData.email).trim().toLowerCase()
      if (
        safeData.email &&
        users.value.some(
          (u) =>
            Number(u.id) !== Number(user.value.id) &&
            String(u.email || '').toLowerCase() === safeData.email
        )
      ) {
        return { ok: false, error: 'Email уже зарегистрирован' }
      }
    }

    if (safeData.firstName !== undefined) safeData.firstName = String(safeData.firstName).trim()
    if (safeData.lastName !== undefined) safeData.lastName = String(safeData.lastName).trim()

    Object.assign(user.value, safeData)
    const idx = users.value.findIndex((u) => Number(u.id) === Number(user.value.id))
    if (idx !== -1) {
      users.value[idx] = { ...users.value[idx], ...safeData }
    }
    return { ok: true }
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
  const loadedItems = load('cart', [])
  const items = ref(Array.isArray(loadedItems) ? loadedItems : [])

  watch(items, (v) => save('cart', v), { deep: true })

  const count = computed(() =>
    items.value.reduce(
      (s, i) => s + (i.quantity == null ? 1 : Math.max(0, Number(i.quantity) || 0)),
      0
    )
  )

  function discountedPrice(product) {
    if (!product) return 0
    const d = Number(product.discount) || 0
    return Math.round(Number(product.price) * (1 - d / 100))
  }

  function getQuantity(id) {
    const item = items.value.find((i) => Number(i.id) === Number(id))
    return item ? Math.max(0, Number(item.quantity) || 0) : 0
  }

  const subtotal = computed(() =>
    items.value.reduce((s, i) => {
      const price = i.price != null ? discountedPrice(i) : (i.finalPrice || 0)
      const qty = i.quantity == null ? 1 : Math.max(0, Number(i.quantity) || 0)
      return s + price * qty
    }, 0)
  )

  const deliveryPrice = computed(() => {
    if (items.value.length === 0) return 0
    return subtotal.value >= 3000 ? 0 : 499
  })

  const total = computed(() => subtotal.value + deliveryPrice.value)

  function add(product, qty = 1) {
    if (!product || product.inStock === false) return false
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
    return true
  }

  function reorder(orderItems = []) {
    const productsStore = useProductsStore()
    let addedCount = 0
    let skippedCount = 0
    for (const oldItem of orderItems) {
      const fresh = productsStore.getById(oldItem.id)
      if (fresh && fresh.inStock !== false) {
        add(fresh, oldItem.quantity || 1)
        addedCount++
      } else {
        skippedCount++
      }
    }
    return { addedCount, skippedCount }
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
    if (item) {
      item.quantity = val
      item.finalPrice = discountedPrice(item)
    }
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
    getQuantity,
    add,
    reorder,
    remove,
    updateQuantity,
    clear
  }
})

export const useFavoritesStore = defineStore('favorites', () => {
  const loadedFavorites = load('favorites', [])
  const items = ref(Array.isArray(loadedFavorites) ? loadedFavorites : [])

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
      const loaded = load('products', productsData)
      initialProducts = Array.isArray(loaded) ? loaded : productsData
    }
  } catch {
    initialProducts = productsData
  }
  const products = ref(JSON.parse(JSON.stringify(initialProducts)))

  function syncStoredCollections() {
    const byId = new Map(products.value.map((p) => [Number(p.id), p]))

    const cart = useCartStore()
    cart.items = cart.items
      .filter((item) => {
        const fresh = byId.get(Number(item.id))
        return fresh && fresh.inStock !== false
      })
      .map((item) => {
        const fresh = byId.get(Number(item.id))
        return {
          ...fresh,
          quantity: Math.max(1, parseInt(item.quantity, 10) || 1),
          finalPrice: cart.discountedPrice(fresh)
        }
      })

    const fav = useFavoritesStore()
    fav.items = fav.items
      .filter((item) => byId.has(Number(item.id)))
      .map((item) => ({ ...byId.get(Number(item.id)) }))
  }

  syncStoredCollections()

  watch(products, (v) => save('products', v), { deep: true })

  function getById(id) {
    return products.value.find((p) => Number(p.id) === Number(id))
  }

  function addProduct(product) {
    const maxId = products.value.reduce((m, p) => Math.max(m, Number(p.id)), 0)
    const prevLast = Number(load('products_last_id', 0)) || 0
    const id = Math.max(maxId, prevLast) + 1
    save('products_last_id', id)
    const sku = String(id).padStart(4, '0')
    products.value.push({ ...product, id, sku, reviews: product.reviews || [] })
  }

  function updateProduct(id, data) {
    const targetId = Number(id)
    const idx = products.value.findIndex((p) => Number(p.id) === targetId)
    if (idx === -1) return

    const updated = { ...products.value[idx], ...data }
    products.value[idx] = updated

    const cart = useCartStore()
    const cartItem = cart.items.find((i) => Number(i.id) === targetId)
    if (cartItem) {
      if (updated.inStock === false) {
        cart.remove(targetId)
      } else {
        Object.assign(cartItem, updated, {
          quantity: cartItem.quantity,
          finalPrice: cart.discountedPrice(updated)
        })
      }
    }

    const fav = useFavoritesStore()
    const favIdx = fav.items.findIndex((i) => Number(i.id) === targetId)
    if (favIdx !== -1) {
      fav.items[favIdx] = { ...updated }
    }
  }

  function deleteProduct(id) {
    const targetId = Number(id)
    products.value = products.value.filter((p) => Number(p.id) !== targetId)
    useCartStore().remove(targetId)
    useFavoritesStore().remove(targetId)
    const compare = useCompareStore()
    compare.ids = compare.ids.filter((x) => Number(x) !== targetId)
  }

  function addReview(productId, review) {
    const p = getById(productId)
    if (!p) return
    const rating = Number(review.rating)
    if (isNaN(rating) || rating < 1 || rating > 5) return
    if (!p.reviews) p.reviews = []
    const withId = {
      id: review.id || Date.now() + Math.floor(Math.random() * 1000),
      author: review.author,
      rating,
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
  const action = ref(null)
  let timer = null

  function hide() {
    clearTimeout(timer)
    message.value = ''
    action.value = null
  }

  function show(msg, t = 'success', ms = 3000, act = null) {
    message.value = msg
    type.value = t
    action.value = act
    clearTimeout(timer)
    timer = setTimeout(() => {
      message.value = ''
      action.value = null
    }, ms)
  }

  return { message, type, action, show, hide }
})

export const useOrdersStore = defineStore('orders', () => {
  const loadedOrders = load('orders', [])
  const orders = ref(Array.isArray(loadedOrders) ? loadedOrders : [])

  watch(orders, (v) => save('orders', v), { deep: true })

  const totalSales = computed(() =>
    orders.value
      .filter((o) => o.status !== 'cancelled')
      .reduce((s, o) => s + (Number(o.total) || 0), 0)
  )

  function add(order) {
    orders.value.push(order)
  }

  function updateStatus(id, status) {
    const o = orders.value.find((x) => Number(x.id) === Number(id))
    if (o) o.status = status
  }

  function cancelOrder(id) {
    const o = orders.value.find((x) => Number(x.id) === Number(id))
    if (!o || (o.status && o.status !== 'new')) return false
    o.status = 'cancelled'
    return true
  }

  function remove(id) {
    orders.value = orders.value.filter((o) => Number(o.id) !== Number(id))
  }

  return { orders, totalSales, add, updateStatus, cancelOrder, remove }
})

export const useCompareStore = defineStore('compare', () => {
  const loadedIds = load('compare', [])
  const ids = ref(Array.isArray(loadedIds) ? loadedIds : [])

  watch(ids, (v) => save('compare', v), { deep: true })

  function toggleWithInfo(id) {
    const targetId = Number(id)
    const i = ids.value.findIndex((x) => Number(x) === targetId)
    if (i !== -1) {
      ids.value.splice(i, 1)
      return { added: false, replacedName: null }
    }
    let replacedName = null
    if (ids.value.length >= 3) {
      const removedId = ids.value.shift()
      replacedName = useProductsStore().getById(removedId)?.name || 'предыдущий товар'
    }
    ids.value.push(targetId)
    return { added: true, replacedName }
  }

  function toggle(id) {
    return toggleWithInfo(id).added
  }

  function has(id) {
    return ids.value.some((x) => Number(x) === Number(id))
  }

  function clear() {
    ids.value = []
  }

  return { ids, toggle, toggleWithInfo, has, clear }
})

export function resetDemoData() {
  ;[
    'products',
    'products_ver',
    'products_last_id',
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