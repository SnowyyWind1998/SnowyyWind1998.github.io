# 风过山野 · SnowyyWind

中文静态博客，使用 Node.js 把 Markdown 生成独立 HTML 页面。前台无需数据库或后台服务。支持分类筛选、网格和列表、归档、标签、全文搜索、深色模式、阅读进度、目录、代码高亮与复制、RSS 和站点地图。

## 本地写作

使用 Node.js 22 或更高版本，建议使用 24。在项目根目录运行以下命令。

```sh
npm ci
npm run dev
```

打开 [本地预览](http://127.0.0.1:4321/)。开发服务会在文件保存后重新生成页面，刷新浏览器即可看到修改。按 `/`、`⌘ K` 或 `Ctrl K` 打开搜索。

在另一个终端新建文章。

```sh
npm run new -- first-note 第一篇笔记
```

打开 `posts/first-note.md`，填写顶部的 YAML 信息，在第二条分隔线下写正文。文件名将成为文章网址的一部分，请使用小写英文字母、数字和短横线。命令不会覆盖同名文件。

```markdown
---
title: 第一篇笔记
date: '2026-12-16'
category: 随笔
tags: [写作, 日常]
cover: /images/journal.webp
summary: 给这篇文章写一句简短的介绍。
draft: true
---

## 清晨

第一段正文。
```

- 把图片放到 `public/images/`，封面写成 `/images/文件名.webp`，文件名使用英文、数字、短横线或下划线。推荐接近 16∶9 的横图。
- 两个以上的二级标题会生成可折叠目录。代码块标明语言即可高亮，正文默认不执行内嵌 HTML。
- 发表前把 `draft` 改成 `false`。省略该字段也会公开，日期只用于排序，不会定时发布。公开仓库里的草稿源文件仍可被查看，请勿提交私人内容。
- `dist/` 是含草稿的开发预览，`build/` 才是正式产物。两个目录都由脚本重建，不要直接编辑。

## 换成自己的内容

- `site.js` 集中设置站名、首页文案、GitHub 主页、网站根地址和分类顺序。网址使用不带结尾斜杠的根域名。
- `about.md` 是关于页。初始简介和 `posts/` 下的八篇文章都是示例，发布前请替换或标记为草稿。
- `src/views.js` 管理页面模板，`public/style.css` 控制排版和主题，`public/blog.js` 负责交互。插画与字体说明见 [docs/artwork.md](docs/artwork.md)。首页书法字体只包含部分字，改标题时缺少的字会使用后备字体。
- 搜索首次打开时读取本站的 `search.json`，查询在浏览器内完成。主题和视图偏好保存在当前浏览器中。

## 构建和发布

```sh
npm test
npm run preview
```

`npm test` 先执行 `npm run build`，再检查站内链接、资源、目录锚点、草稿隔离、索引、文章顺序和标签页。可在 [正式产物预览](http://127.0.0.1:4173/) 查看结果。单独构建可用 `npm run build`。

项目按 `SnowyyWind1998.github.io` 根站点配置。在 GitHub 仓库的 Settings → Pages 中选择 GitHub Actions 为发布来源。将确认过的内容合入并推送到 `master` 后，`.github/workflows/pages.yml` 会运行测试并上传 `build/`。仅推送 `dev` 不会触发自动发布。也可以把 `build/` 内的文件托管到其他静态服务器的域名根目录。

正式站点提供 `/rss.xml`、`/sitemap.xml`、`/robots.txt` 和 `/404.html`。更换域名前先修改 `site.js`，再重新构建。
