<template>
  <main class="page">
    <div class="container">
      <h1 class="page-title">Сравнение</h1>
      <p class="sub">
        До 3 товаров. За каждый «лучший» параметр начисляется 1 балл —
        победитель подсвечивается.
      </p>

      <div v-if="!items.length" class="empty-state ink-empty">
        <p>Список сравнения пуст</p>
        <router-link to="/catalog" class="btn btn-primary" style="margin-top:14px">В каталог</router-link>
      </div>

      <template v-else>
        <!-- Score banner -->
        <div v-if="items.length === 2" class="score-banner">
          <div
            v-for="(p, i) in items"
            :key="'sc'+p.id"
            class="score-card"
            :class="{ win: winnerId === p.id, lose: winnerId && winnerId !== p.id }"
          >
            <img
              v-if="p.image"
              :src="'/images/' + mainImage(p)"
              :alt="p.name"
              class="score-img"
            />
            <div>
              <router-link :to="`/product/${p.id}`" class="score-name">{{ p.name }}</router-link>
              <p class="score-pts">
                <strong>{{ scores[i] }}</strong> {{ pointsWord(scores[i]) }}
              </p>
            </div>
            <span v-if="winnerId === p.id" class="badge-win">Победитель</span>
            <span v-else-if="winnerId === null && items.length >= 2" class="badge-draw">Ничья</span>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Параметр</th>
                <th v-for="p in items" :key="'h'+p.id">
                  <div class="th-prod">
                    <img
                      v-if="p.image"
                      :src="'/images/' + mainImage(p)"
                      :alt="p.name"
                      class="th-img"
                    />
                    <div>
                      <router-link :to="`/product/${p.id}`">{{ p.name }}</router-link>
                      <button type="button" class="rm" @click="compare.toggle(p.id)" aria-label="Убрать">×</button>
                    </div>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.key">
                <td class="param">
                  {{ row.label }}
                  <span v-if="row.scored" class="hint" title="Учитывается в баллах">★</span>
                </td>
                <td
                  v-for="(cell, ci) in row.cells"
                  :key="row.key + ci"
                  :class="{ better: cell.better, worse: cell.worse }"
                >
                  {{ cell.text }}
                  <span v-if="cell.better" class="plus">+1</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="actions">
          <button type="button" class="btn btn-outline btn-small" @click="compare.clear()">Очистить</button>
          <router-link to="/catalog" class="btn btn-secondary btn-small">В каталог</router-link>
        </div>
      </template>
    </div>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import categories from '../data/categories.json'
import { useCompareStore, useProductsStore, useCartStore } from '../stores'

const compare = useCompareStore()
const products = useProductsStore()
const cart = useCartStore()

const items = computed(() =>
  compare.ids.map((id) => products.getById(id)).filter(Boolean)
)

function catName(id) {
  return categories.find((c) => c.id === id)?.name || id
}

function mainImage(p) {
  const imgs = p.images?.length ? p.images : (p.image ? [p.image] : [])
  if (!imgs.length) return ''
  const preferred = imgs.find((n) =>
    !/bottom|kit|box|-6\.|-5\.|dav3-5|sl2-6|beast-6/i.test(n)
  )
  return preferred || imgs[0]
}

function pointsWord(n) {
  const m = n % 100
  if (m >= 11 && m <= 14) return 'баллов'
  const d = n % 10
  if (d === 1) return 'балл'
  if (d >= 2 && d <= 4) return 'балла'
  return 'баллов'
}

function numFrom(str) {
  if (typeof str === 'number') return str
  if (!str) return null
  const m = String(str).replace(',', '.').match(/[\d.]+/)
  return m ? parseFloat(m[0]) : null
}

function dpiOf(p) {
  return numFrom(p.dpi) || extractSpec(p, /dpi|разрешение/i)
}
function weightOf(p) {
  return extractSpec(p, /вес/i)
}
function pollOf(p) {
  return extractSpec(p, /частота опроса|polling/i)
}
function batteryOf(p) {
  return extractSpec(p, /автоном|время.*работ/i)
}

function extractSpec(p, re) {
  if (!p.specs) return null
  for (const g of p.specs) {
    for (const [k, v] of g.items || []) {
      if (re.test(k)) return numFrom(v)
    }
  }
  return null
}

const analysis = computed(() => {
  const list = items.value
  if (!list.length) return { rows: [], scores: [], winnerId: undefined }

  const scores = list.map(() => 0)
  const rows = []

  function pushRow(key, label, values, opts = {}) {
    const { scored = false, lowerBetter = false } = opts
    const nums = values.map((v) => (typeof v === 'object' ? v.num : null))
    const texts = values.map((v) => (typeof v === 'object' ? v.text : String(v ?? '—')))

    let bestIdx = -1
    if (scored && list.length >= 2) {
      const valid = nums.map((n, i) => (n != null && !Number.isNaN(n) ? { n, i } : null)).filter(Boolean)
      if (valid.length >= 2) {
        valid.sort((a, b) => lowerBetter ? a.n - b.n : b.n - a.n)
        const best = valid[0].n
        const winners = valid.filter((v) => v.n === best)
        if (winners.length === 1) {
          bestIdx = winners[0].i
          scores[bestIdx] += 1
        }
      } else if (valid.length === 1) {
        bestIdx = valid[0].i
        scores[bestIdx] += 1
      }
    }

    rows.push({
      key,
      label,
      scored,
      cells: texts.map((text, i) => ({
        text,
        better: bestIdx === i,
        worse: bestIdx !== -1 && bestIdx !== i && list.length === 2
      }))
    })
  }

  pushRow(
    'price',
    'Цена',
    list.map((p) => {
      const n = cart.discountedPrice(p)
      return { text: n.toLocaleString('ru-RU') + ' ₽', num: n }
    }),
    { scored: true, lowerBetter: true }
  )

  pushRow(
    'rating',
    'Рейтинг',
    list.map((p) => ({ text: '★ ' + p.rating, num: Number(p.rating) || 0 })),
    { scored: true }
  )

  pushRow(
    'stock',
    'Наличие',
    list.map((p) => ({ text: p.inStock ? 'В наличии' : 'Скоро', num: p.inStock ? 1 : 0 })),
    { scored: true }
  )

  pushRow(
    'discount',
    'Скидка',
    list.map((p) => ({
      text: p.discount ? '−' + p.discount + '%' : 'нет',
      num: Number(p.discount) || 0
    })),
    { scored: true }
  )

  pushRow(
    'cat',
    'Категория',
    list.map((p) => catName(p.category))
  )

  if (list.every((p) => p.category === 'mice')) {
    pushRow(
      'dpi',
      'DPI',
      list.map((p) => {
        const n = dpiOf(p)
        return { text: n != null ? n.toLocaleString('ru-RU') : (p.dpi || '—'), num: n }
      }),
      { scored: true }
    )
    pushRow(
      'weight',
      'Вес (г)',
      list.map((p) => {
        const n = weightOf(p)
        return { text: n != null ? n + ' г' : '—', num: n }
      }),
      { scored: true, lowerBetter: true }
    )
    pushRow(
      'poll',
      'Частота опроса',
      list.map((p) => {
        const n = pollOf(p)
        return { text: n != null ? n + ' Гц' : '—', num: n }
      }),
      { scored: true }
    )
    pushRow(
      'bat',
      'Автономность (ч)',
      list.map((p) => {
        const n = batteryOf(p)
        return { text: n != null ? 'до ' + n + ' ч' : '—', num: n }
      }),
      { scored: true }
    )
    pushRow(
      'conn',
      'Подключение',
      list.map((p) => p.connection || '—')
    )
  }

  if (list.every((p) => p.category === 'keyboards')) {
    pushRow(
      'layout',
      'Формат',
      list.map((p) => p.layout || '—')
    )
    pushRow(
      'sw',
      'Переключатели',
      list.map((p) => p.switchType || '—')
    )
  }

  if (list.every((p) => p.category === 'headsets')) {
    pushRow(
      'hconn',
      'Подключение',
      list.map((p) => p.connection || '—')
    )
    pushRow(
      'mic',
      'Микрофон',
      list.map((p) => p.mic || '—')
    )
  }

  pushRow(
    'desc',
    'Описание',
    list.map((p) => p.description || '—')
  )

  let winnerId
  if (list.length >= 2) {
    const maxS = Math.max(...scores)
    const tops = scores.map((s, i) => (s === maxS ? i : -1)).filter((i) => i >= 0)
    winnerId = tops.length === 1 ? list[tops[0]].id : null
  }

  return { rows, scores, winnerId }
})

const rows = computed(() => analysis.value.rows)
const scores = computed(() => analysis.value.scores)
const winnerId = computed(() => analysis.value.winnerId)
</script>

<style scoped>
.sub { color: var(--text-muted); margin-bottom: 20px; max-width: 52ch; }

.score-banner {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}
.score-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  position: relative;
  box-shadow: var(--shadow);
}
.score-card.win {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.score-card.lose { opacity: 0.75; }
.score-img {
  width: 96px; height: 64px;
  object-fit: contain;
  background: #fff;
  border-radius: var(--radius-sm);
  border: 1.5px solid var(--border);
}
.score-name { font-weight: 700; display: block; margin-bottom: 4px; }
.score-pts { color: var(--text-muted); font-size: 0.9rem; }
.score-pts strong { color: var(--text); font-size: 1.25rem; }
.badge-win, .badge-draw {
  position: absolute; top: 10px; right: 10px;
  font-size: 0.72rem; font-weight: 800;
  padding: 3px 8px; border-radius: var(--radius-sm);
  border: 1.5px solid var(--border-strong);
}
.badge-win { background: var(--accent); color: var(--accent-text); }
.badge-draw { background: var(--bg-muted); color: var(--text-muted); }

.table-wrap {
  overflow-x: auto;
  background: var(--bg-card);
  border: 2px solid var(--border-strong);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}
table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
th, td {
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid var(--border);
  vertical-align: top;
  min-width: 150px;
}
th { background: var(--bg-muted); }
.param {
  font-weight: 700;
  color: var(--text-muted);
  min-width: 130px;
}
.hint { color: var(--warning); font-size: 0.75rem; margin-left: 4px; }
.th-prod { display: flex; gap: 10px; align-items: center; }
.th-img {
  width: 72px; height: 48px;
  object-fit: contain;
  background: #fff;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
}
.rm {
  margin-left: 6px;
  color: var(--danger);
  font-size: 1.1rem;
}
td.better {
  background: var(--accent-soft);
  font-weight: 700;
}
td.worse { color: var(--text-dim); }
.plus {
  display: inline-block;
  margin-left: 6px;
  font-size: 0.75rem;
  color: var(--accent);
  font-weight: 800;
}
.actions { display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap; }

@media (max-width: 640px) {
  .score-banner { grid-template-columns: 1fr; }
  th, td { padding: 10px 8px; font-size: 0.82rem; min-width: 110px; }
  .th-img { width: 56px; height: 40px; }
  .score-img { width: 72px; height: 48px; }
}
</style>