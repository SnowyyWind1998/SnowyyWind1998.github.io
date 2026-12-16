const $ = (selector) => document.querySelector(selector)
const root = document.documentElement
function remember(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {}
}
function syncTheme() {
  const label = root.dataset.theme === 'dark' ? '切换浅色模式' : '切换深色模式'
  $('#theme').title = label
  $('#theme').setAttribute('aria-label', label)
}
syncTheme()
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  remember('theme', root.dataset.theme)
  syncTheme()
}
function toggleMenu(open) {
  $('#menu').setAttribute('aria-expanded', open)
  $('#nav').classList.toggle('open', open)
}
$('#menu').onclick = () => toggleMenu(!$('#nav').classList.contains('open'))
document.addEventListener('click', (e) => {
  if (!e.target.closest('header')) toggleMenu(false)
})

if ($('.cards')) {
  const cards = [...document.querySelectorAll('.card')]
  const filters = [...document.querySelectorAll('[data-filter]')]
  let limit = 6
  function refresh() {
    const category = new URLSearchParams(location.search).get('category')
    const active = filters.find((b) => b.dataset.filter === category) || filters[0]
    filters.forEach((b) => b.setAttribute('aria-pressed', b === active))
    let count = 0
    cards.forEach((card) => {
      const matches = !active.dataset.filter || active.dataset.filter === card.dataset.category
      card.hidden = !matches || ++count > limit
    })
    $('#more').hidden = count <= limit
  }
  filters.forEach(
    (b) =>
      (b.onclick = () => {
        const url = new URL(location.href)
        if (b.dataset.filter) url.searchParams.set('category', b.dataset.filter)
        else url.searchParams.delete('category')
        history.pushState(null, '', url)
        limit = 6
        refresh()
      }),
  )
  window.addEventListener('popstate', refresh)
  $('#more').onclick = () => {
    limit += 6
    refresh()
  }
  function setView(view) {
    $('.cards').classList.toggle('list', view === 'list')
    for (const id of ['list', 'grid']) $('#' + id).setAttribute('aria-pressed', view === id)
    remember('view', view)
  }
  $('#list').onclick = () => setView('list')
  $('#grid').onclick = () => setView('grid')
  let view
  try {
    view = localStorage.getItem('view')
  } catch {}
  setView(view || 'grid')
  refresh()
}

const dialog = $('dialog')
const input = $('#query')
const results = $('#results')
let posts
function renderResults() {
  if (!posts) return
  const query = input.value.trim().toLowerCase()
  const terms = query.split(/\s+/)
  const matches = query
    ? posts.filter((p) => terms.every((t) => p.search.includes(t)))
    : posts.slice(0, 5)
  results.textContent = query
    ? matches.length
      ? '找到 ' + matches.length + ' 篇文章'
      : '没有找到文章，试试其他关键词。'
    : '最近发布'
  for (const p of matches) {
    const link = document.createElement('a')
    link.href = p.url
    const title = document.createElement('strong')
    title.textContent = p.title
    const info = document.createElement('small')
    const start = p.text.toLowerCase().indexOf(terms[0])
    const snippet = query && start >= 0 ? p.text.slice(Math.max(0, start - 16), start + 60) : p.summary
    info.textContent = p.category + ' · ' + snippet
    link.append(title, info)
    results.append(link)
  }
  results.scrollTop = 0
}
async function search() {
  toggleMenu(false)
  dialog.showModal()
  input.value = ''
  input.focus()
  results.textContent = '正在加载…'
  if (!posts) {
    try {
      const res = await fetch('/search.json')
      if (!res.ok) throw Error()
      posts = (await res.json()).map((p) => ({
        ...p,
        search: [p.title, p.category, ...p.tags, p.summary, p.text].join(' ').toLowerCase(),
      }))
    } catch {
      results.textContent = '搜索加载失败，请关闭后重试。'
      return
    }
  }
  renderResults()
}
$('#search').onclick = search
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
input.oninput = renderResults
input.onkeydown = (e) => {
  if (e.isComposing) return
  if (e.key === 'Enter' || e.key === 'ArrowDown') {
    e.preventDefault()
    if (e.key === 'Enter') results.querySelector('a')?.click()
    else results.querySelector('a')?.focus()
  }
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggleMenu(false)
  if (dialog.open || e.isComposing) return
  if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) {
    e.preventDefault()
    search()
  }
})

const progress = $('.progress')
function scrollStatus() {
  $('#top').hidden = scrollY < 500
  if (progress)
    progress.style.width = (scrollY / Math.max(1, root.scrollHeight - innerHeight)) * 100 + '%'
}
window.addEventListener('scroll', scrollStatus, { passive: true })
scrollStatus()
$('#top').onclick = () => window.scrollTo(0, 0)
function copyWith(button, getText) {
  const label = button.innerHTML
  let timer
  button.onclick = async () => {
    const text = getText()
    try {
      await navigator.clipboard.writeText(text)
      button.textContent = '已复制'
      clearTimeout(timer)
      timer = setTimeout(() => (button.innerHTML = label), 1800)
    } catch {
      window.prompt('请手动复制', text)
    }
  }
}
if ($('#copy-link')) copyWith($('#copy-link'), () => location.origin + location.pathname)
document.querySelectorAll('pre > code').forEach((code) => {
  const button = document.createElement('button')
  button.textContent = '复制'
  code.parentNode.prepend(button)
  copyWith(button, () => code.textContent)
})
