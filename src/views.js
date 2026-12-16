import { readFileSync } from 'node:fs'
import site from '../site.js'

export function escape(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
const icon = (name) =>
  readFileSync('node_modules/lucide-static/icons/' + name + '.svg', 'utf8').replace(
    '<svg',
    '<svg aria-hidden="true"',
  )
const mark = readFileSync('public/mark.svg', 'utf8').replace(
  '<svg',
  '<svg class="mark" aria-hidden="true"',
)
const github = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.5.5.25 5.8.25 12.3c0 5.2 3.36 9.6 8 11.15.6.11.81-.26.81-.57v-2.22c-3.28.71-3.97-1.39-3.97-1.39-.54-1.36-1.31-1.72-1.31-1.72-1.07-.73.08-.72.08-.72 1.18.08 1.81 1.22 1.81 1.22 1.05 1.8 2.76 1.28 3.43.98.1-.76.41-1.28.75-1.57-2.62-.3-5.36-1.3-5.36-5.83 0-1.29.46-2.35 1.21-3.17-.12-.3-.52-1.51.12-3.13 0 0 .99-.32 3.24 1.21a11.3 11.3 0 0 1 5.9 0C17.2 5.01 18.19 5.33 18.19 5.33c.64 1.62.24 2.83.12 3.13.75.82 1.21 1.88 1.21 3.17 0 4.54-2.76 5.53-5.38 5.83.42.37.8 1.08.8 2.19v3.23c0 .31.21.68.81.57a11.76 11.76 0 0 0 8-11.15C23.75 5.8 18.5.5 12 .5Z"/></svg>`
const socials = `<div class="socials"><a href="${site.github}" target="_blank" rel="noopener">${github} GitHub</a><a href="/rss.xml">${icon('rss')} RSS 订阅</a></div>`
const nav = [
  ['/', '首页'],
  ['/archive/', '归档'],
  ['/tags/', '标签'],
  ['/about/', '关于'],
]
const button = (id, label, content) =>
  `<button type="button" id="${id}" title="${label}" aria-label="${label}">${content}</button>`

export function layout(path, title, content, post) {
  const name = escape(site.name)
  const fullTitle = escape(title) + ' · ' + name
  const desc = escape(post?.summary || site.description)
  const canonical = site.url + path
  return `<!doctype html>
<html lang="${site.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${fullTitle}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${post ? 'article' : 'website'}">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.url + (post?.cover || '/images/lake.webp')}">
${post?.draft || path === '/404.html' ? '<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="/mark.svg">
<link rel="alternate" type="application/rss+xml" title="${name}" href="/rss.xml">
${path === '/' ? '<link rel="preload" href="/fonts/brush.woff2" as="font" type="font/woff2" crossorigin>' : ''}
<script>try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light'}catch{}</script>
<link rel="stylesheet" href="/style.css">
<script defer src="/blog.js"></script>
</head>
<body>
<header><div class="wrap header-inner">
<a class="brand" href="/">${mark}${name}</a>
<nav id="nav" aria-label="主导航">${nav.map(([url, label]) => `<a href="${url}" ${path === url || (url === '/tags/' && path.startsWith(url)) ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
<div class="actions">${button('search', '搜索文章 ( / )', icon('search'))}<i></i>${button('theme', '切换深色模式', icon('moon') + icon('sun'))}
<button type="button" id="menu" aria-label="展开导航" aria-controls="nav" aria-expanded="false">${icon('menu')}${icon('x')}</button></div>
</div></header>
<main>${content}</main>
<footer><div class="wrap"><span>© ${new Date().getFullYear()} ${name}</span>${socials}</div></footer>
<dialog aria-label="搜索文章"><form method="dialog">${icon('search')}<input id="query" type="search" placeholder="搜索标题、标签或正文…" aria-label="搜索关键词" autocomplete="off"><button aria-label="关闭搜索">${icon('x')}</button></form><div id="results" aria-live="polite"></div></dialog>
${button('top', '返回顶部', icon('arrow-up'))}
</body></html>`
}

function meta(p) {
  return `<div class="meta"><span class="category">${p.draft ? '草稿 · ' : ''}${escape(p.category)}</span><time datetime="${p.date}">${p.date.replaceAll('-', '.')}</time><span>${icon('clock-3')}${p.minutes} 分钟阅读</span></div>`
}
function card(p, index) {
  return `<article class="card" data-category="${escape(p.category)}">
<a href="${p.url}"><div class="cover"><img ${index > 2 ? 'loading="lazy"' : ''} src="${p.cover}" alt="" width="830" height="464"></div>
<div class="card-body">${meta(p)}<h3>${escape(p.title)}</h3><p>${escape(p.summary)}</p></div></a></article>`
}
export function home(posts) {
  const all = posts.map((p) => p.category)
  const categories = [...new Set([...site.categories.filter((c) => all.includes(c)), ...all])]
  return `<section class="hero"><img class="landscape" src="/images/lake.webp" alt="" fetchpriority="high">
<div class="wrap"><h1>${escape(site.title)}<span class="seal" aria-hidden="true">雪风</span></h1>
<p>${escape(site.description)}</p>${socials}</div></section>
<section class="wrap feed"><div class="toolbar">
<h2>最新文章</h2>
<div class="filters" role="group" aria-label="文章分类">
${['全部', ...categories].map((c, i) => `<button data-filter="${i ? escape(c) : ''}" aria-pressed="${!i}">${escape(c)}</button>`).join('')}
</div>
<div class="view" role="group" aria-label="文章布局">
${button('grid', '网格视图', icon('layout-grid'))}${button('list', '列表视图', icon('list'))}</div>
</div>
<div class="cards">${posts.map(card).join('')}</div>
${posts.length ? '' : '<p>还没有发布文章。</p>'}
<button hidden id="more" class="outline">加载更多 ${icon('chevron-down')}</button>
</section>`
}

export const tagPath = (t) => '/tags/' + encodeURIComponent(t) + '/'
function tagLink(tag, n) {
  return `<a class="tag" href="${tagPath(tag)}"># ${escape(tag)}${n ? ' <small>' + n + '</small>' : ''}</a>`
}
export function tags(posts, list) {
  return `<section class="page"><h1>文章标签</h1><p class="sub">共 ${list.length} 个标签</p><div class="tag-cloud">${list.map((t) => tagLink(t, posts.filter((p) => p.tags.includes(t)).length)).join('')}</div></section>`
}
export function archive(posts, tag) {
  const years = [...new Set(posts.map((p) => p.date.slice(0, 4)))]
  return `<section class="page">
${tag ? '<a class="back" href="/tags/">' + icon('arrow-left') + '全部标签</a>' : ''}
<h1>${tag ? '# ' + escape(tag) : '文章归档'}</h1><p class="sub">共 ${posts.length} 篇文章</p>
${years
  .map(
    (y) =>
      `<h2 class="year">${y}</h2>${posts
        .filter((p) => p.date.startsWith(y))
        .map(
          (p) =>
            `<a class="row" href="${p.url}"><time datetime="${p.date}">${p.date.slice(5)}</time><strong>${escape(p.title)}</strong><span>${escape(p.category)}</span></a>`,
        )
        .join('')}`,
  )
  .join('')}</section>`
}
export function article(p, newer, older) {
  return `<div class="progress"></div><article class="page post">
<a href="/" class="back">${icon('arrow-left')}返回首页</a>
<h1>${escape(p.title)}</h1>${meta(p)}
<img src="${p.cover}" class="banner" alt="">
${p.toc.length > 1 ? `<details><summary>文章目录</summary>${p.toc.map((t) => `<a href="#${t.id}">${escape(t.title)}</a>`).join('')}</details>` : ''}
<div class="prose">${p.html}</div>
<div class="end"><div class="tag-cloud">${p.tags.map((t) => tagLink(t)).join('')}</div><button id="copy-link">${icon('link')}复制链接</button></div>
<div class="neighbors">${[older, newer].map((other, i) => (other ? `<a href="${other.url}"><small>${i ? '下一篇 →' : '← 上一篇'}</small>${escape(other.title)}</a>` : '<span></span>')).join('')}</div>
</article>`
}
export function about(html) {
  return `<section class="page about"><h1>关于我</h1><img class="banner" src="/images/lake.webp" alt=""><div class="prose">${html}</div>${socials}</section>`
}
export function notFound() {
  return `<section class="page"><h1>404 · 页面未找到</h1><p>这个地址没有对应的文章。</p><a class="back" href="/">${icon('arrow-left')}返回首页</a></section>`
}
