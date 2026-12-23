import { glob, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import { satteri } from '@astrojs/markdown-satteri'
import { prePaint } from './src/preferences'

// 旧站点的中文页面在 /zh-Hans/ 下。这些网址会落到 404 页，再去掉前缀跳到现在的地址。
const redirectOldLocale = "/^\\/(zh-Hans|ja-JP)\\//.test(location.pathname)&&location.replace(location.pathname.replace(/^\\/[^/]+/,'')+location.search+location.hash)"

// GitHub Pages 把项目站点放在 /<仓库名>/ 下，部署工作流用 BASE_PATH 传入这个前缀。
const base = process.env.BASE_PATH || '/'

// Astro 不会给正文和首页里以 / 开头的链接、图片加前缀，构建完成后统一补上。
const prefixBase = {
  name: 'prefix-base',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      if (base === '/') return
      const root = fileURLToPath(dir)
      for await (const file of glob('**/*.html', { cwd: root })) {
        const html = await readFile(root + file, 'utf8')
        await writeFile(
          root + file,
          html.replace(/(\s(?:href|src)=")(\/(?!\/)[^"]*)/g, (match, attr, url) => (url === base || url.startsWith(`${base}/`) ? match : attr + base + url)),
        )
      }
    },
  },
}

// 正文图片延迟加载。
const lazyImage = {
  filter: ['img'],
  visit(node, context) {
    context.setProperty(node, 'loading', 'lazy')
    context.setProperty(node, 'decoding', 'async')
  },
}
const lazyImages = { name: 'lazy-images', element: lazyImage, mdxJsxFlowElement: lazyImage, mdxJsxTextElement: lazyImage }

export default defineConfig({
  base,
  site: 'https://natasha.dotnetcore.xyz',
  // 保留正文里的直引号，不自动换成弯引号。
  markdown: { processor: satteri({ features: { smartPunctuation: false }, hastPlugins: [lazyImages] }) },
  integrations: [
    starlight({
      title: 'Natasha',
      description: 'Natasha 助您便利地动态调用代码',
      logo: { src: './src/assets/logo.png', alt: 'Natasha' },
      favicon: '/favicon.png',
      // 目前只有简体中文。以后加翻译时，在这里增加语言，并把译文放到 src/content/docs/<语言>/。
      locales: { root: { label: '简体中文', lang: 'zh-CN' } },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/dotnetcore/Natasha' }],
      editLink: { baseUrl: 'https://github.com/dotnetcore/Natasha.Docs/edit/main/' },
      // 部分旧文档的代码块写的是 CS 和 C#。
      expressiveCode: { shiki: { langAlias: { CS: 'csharp', 'C#': 'csharp' } } },
      head: [
        { tag: 'script', content: redirectOldLocale },
        { tag: 'script', content: prePaint },
      ],
      customCss: ['./src/styles/themes.css', './src/styles/site.css'],
      components: {
        MarkdownContent: './src/components/MarkdownContent.astro',
        PageTitle: './src/components/PageTitle.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      routeMiddleware: './src/route-data.ts',
      sidebar: [
        'docs',
        'docs/00-1-Why',
        { label: '编译教程', collapsed: true, items: [{ autogenerate: { directory: 'docs/compile' } }] },
        { label: '模板教程', collapsed: true, items: [{ autogenerate: { directory: 'docs/template' } }] },
        { label: '周边生态', slug: 'docs/ecosystem' },
        { label: '常见问题', slug: 'docs/常见问题' },
        { label: '更新历史', collapsed: true, items: [{ autogenerate: { directory: 'docs/release_notes' } }] },
      ],
    }),
    prefixBase,
  ],
})
