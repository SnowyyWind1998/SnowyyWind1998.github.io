import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { load } from 'js-yaml'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import site from '../site.js'
import { layout, home, archive, tags, article, about, notFound, escape, tagPath } from '../src/views.js'

const preview = process.argv.includes('--drafts')
const output = preview ? 'dist' : 'build'
const md = new MarkdownIt({
  linkify: true,
  highlight(code, language) {
    return language && hljs.getLanguage(language) ? hljs.highlight(code, { language }).value : ''
  },
})
md.renderer.rules.heading_open = (tokens, index, options, env, self) => {
  if (tokens[index].tag === 'h2') {
    const id = 'section-' + (env.toc.length + 1)
    tokens[index].attrSet('id', id)
    env.toc.push({ id, title: tokens[index + 1].content })
  }
  return self.renderToken(tokens, index, options)
}

function readPost(file) {
  const slug = file.slice(0, -3)
  const source = readFileSync('posts/' + file, 'utf8').replaceAll('\r\n', '\n')
  const match = source.match(/^---\n([\s\S]*?)\n---\n/)
  if (!match || !/^[a-z0-9-]+$/.test(slug)) throw Error(file + ' 文件名或文章头格式错误')
  const meta = load(match[1])
  if (meta.draft !== undefined && typeof meta.draft !== 'boolean')
    throw Error(file + ' draft 只能是 true 或 false')
  if (meta.draft && !preview) return null
  const { date, cover, tags } = meta
  if (
    !['title', 'summary', 'category', 'cover', 'date'].every(
      (key) => typeof meta[key] === 'string' && meta[key].trim(),
    ) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    isNaN(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date ||
    !Array.isArray(tags) ||
    tags.some((t) => typeof t !== 'string' || !t.trim() || /[/\\]|^\.+$/.test(t)) ||
    !/^\/images\/[\w.-]+$/.test(cover) ||
    !existsSync('public' + cover)
  ) {
    throw Error(file + ' 请检查标题、简介、日期、分类、标签和封面路径')
  }
  const body = source.slice(match[0].length)
  const toc = []
  const html = md.render(body, { toc })
  const text = body
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/[#*`>]/g, '')
    .trim()
  const minutes = Math.max(1, Math.ceil(text.replace(/\s/g, '').length / 320))
  return { ...meta, url: '/posts/' + slug + '/', tags: [...new Set(tags)], html, text, toc, minutes }
}

const posts = readdirSync('posts')
  .filter((f) => f.endsWith('.md'))
  .map(readPost)
  .filter(Boolean)
  .sort((a, b) => b.date.localeCompare(a.date))
const tagList = [...new Set(posts.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b, 'zh'))
const urls = []
function save(path, content) {
  mkdirSync(dirname(output + path), { recursive: true })
  writeFileSync(output + path, content)
}
function page(path, title, content, post) {
  if (path !== '/404.html') urls.push(site.url + path)
  save(
    path.endsWith('/') ? decodeURIComponent(path) + 'index.html' : path,
    layout(path, title, content, post),
  )
}

rmSync(output, { force: true, recursive: true })
cpSync('public', output, { recursive: true })
page('/', site.title, home(posts))
page('/archive/', '文章归档', archive(posts))
page('/tags/', '标签', tags(posts, tagList))
for (const tag of tagList) {
  page(
    tagPath(tag),
    tag,
    archive(
      posts.filter((p) => p.tags.includes(tag)),
      tag,
    ),
  )
}
posts.forEach((post, i) => page(post.url, post.title, article(post, posts[i - 1], posts[i + 1]), post))
page('/about/', '关于我', about(md.render(readFileSync('about.md', 'utf8'), { toc: [] })))
page('/404.html', '页面未找到', notFound())
save(
  '/search.json',
  JSON.stringify(
    posts.map(({ title, url, category, tags, summary, text, date }) => ({
      title,
      url,
      category,
      tags,
      summary,
      text,
      date,
    })),
  ),
)
save(
  '/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => '<url><loc>' + escape(url) + '</loc></url>').join('\n')}
</urlset>`,
)
save('/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + site.url + '/sitemap.xml\n')
save(
  '/rss.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${escape(site.name)} · ${escape(site.title)}</title><link>${site.url}/</link>
<atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml" />
<description>${escape(site.description)}</description><language>zh-cn</language>
${posts
  .map(
    (p) => `<item><title>${escape(p.title)}</title><description>${escape(p.summary)}</description>
<link>${site.url + p.url}</link><guid>${site.url + p.url}</guid>
<pubDate>${new Date(p.date + 'T00:00:00+08:00').toUTCString()}</pubDate></item>`,
  )
  .join('\n')}
</channel></rss>`,
)
console.log(`生成了 ${posts.length} 篇文章、${tagList.length} 个标签页${preview ? '（含草稿）' : ''}`)
