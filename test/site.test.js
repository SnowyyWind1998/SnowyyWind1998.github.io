import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { load } from 'js-yaml'
import site from '../site.js'

const read = (path) => readFileSync(path, 'utf8')
const output = 'build'
const posts = JSON.parse(read(output + '/search.json'))
const pages = readdirSync(output, { recursive: true }).filter((f) => f.endsWith('.html'))
const sitemap = read(output + '/sitemap.xml')
const rss = read(output + '/rss.xml')

test('页面链接、图片、目录锚点和样式文件都有对应目标', () => {
  for (const file of pages) {
    const html = read(output + '/' + file)
    assert.ok(html.includes('<h1>'), file)
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (url.startsWith('#section-'))
        assert.ok(html.includes('id="' + url.slice(1) + '"'), file + ' ' + url)
      if (!url.startsWith('/') || url.startsWith('//')) continue
      const path = decodeURIComponent(url.split(/[?#]/)[0])
      assert.ok(existsSync(output + path + (path.endsWith('/') ? 'index.html' : '')), file + ' ' + path)
    }
  }
})

test('搜索、RSS 和站点地图收录全部公开文章，排除草稿', () => {
  const sources = readdirSync('posts').filter((file) => file.endsWith('.md'))
  for (const file of sources) {
    const meta = load(
      read('posts/' + file)
        .replaceAll('\r\n', '\n')
        .split('\n---\n')[0]
        .slice(4),
    )
    const path = '/posts/' + file.slice(0, -3) + '/'
    const published = !meta.draft
    assert.equal(existsSync(output + path + 'index.html'), published, file)
    assert.equal(
      posts.some((p) => p.url === path),
      published,
      file,
    )
    assert.equal(rss.includes('<link>' + site.url + path + '</link>'), published, file)
    assert.equal(sitemap.includes('<loc>' + site.url + path + '</loc>'), published, file)
  }
  assert.equal((rss.match(/<item>/g) || []).length, posts.length)
  assert.equal((sitemap.match(/<loc>/g) || []).length, pages.length - 1)
})

test('按日期排序，所有标签页都指向对应文章', () => {
  posts.forEach((post, i) => {
    if (i) assert.ok(posts[i - 1].date >= post.date)
    for (const tag of post.tags) {
      assert.ok(read(output + '/tags/' + tag + '/index.html').includes('href="' + post.url + '"'))
    }
  })
})
