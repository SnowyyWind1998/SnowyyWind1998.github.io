import { writeFileSync } from 'node:fs'
import { dump } from 'js-yaml'
import site from '../site.js'
const [, , slug, ...title] = process.argv
if (!slug || !/^[a-z0-9-]+$/.test(slug)) throw Error('用法：npm run new -- my-post 文章标题')
const file = 'posts/' + slug + '.md'
const info = {
  title: title.join(' ') || '未命名文章',
  date: new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date()),
  category: site.categories[1] || '随笔',
  tags: [],
  cover: '/images/lake.webp',
  summary: '在此填写文章简介。',
  draft: true,
}
writeFileSync(file, '---\n' + dump(info) + '---\n\n## 开篇\n\n从这里开始写。\n', { flag: 'wx' })
console.log('已创建 ' + file + '，发布时将 draft 改为 false。')
