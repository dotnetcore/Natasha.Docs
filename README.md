# Natasha.Docs

The document for Natasha

[Natasha](https://github.com/dotnetcore/Natasha) 的文档站点，使用 [Astro Starlight](https://starlight.astro.build/) 构建。

## 本地开发

需要 Node.js 22.12 或更高版本，以及 pnpm。

```console
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm check
```

`pnpm build` 把静态文件输出到 `dist/`，`pnpm preview` 用来预览构建结果。站内搜索只在构建后的站点里可用。

`pnpm check` 用 [Vite+](https://viteplus.dev/) 检查代码格式、lint 和类型，`pnpm format` 按同一套规则格式化代码。

## 站点功能

下面几项是在 Starlight 默认功能上加的，做法参照 [hagilight](https://github.com/HagiCode-org/hagilight)，没有引入它的依赖。

- 正文宽窄切换：`src/components/PageTitle.astro` 和 `src/styles/site.css`。
- 配色选择：`src/components/ThemeSelect.astro` 和 `src/styles/themes.css`。没有选过的读者看到森林配色，明暗跟随系统。
- 图片点击放大：`src/components/MarkdownContent.astro`。只对带 `alt`、且不在链接里的正文图片生效。
- 分享图和结构化数据：`src/route-data.ts`。爬虫规则在 `public/robots.txt`。
- 这些组件的界面文字在 `src/ui-labels.ts`，增加语言时在这里补充。

## 部署

推送到 `main` 后有两条部署工作流：

- Azure Static Web Apps：正式站点 <https://natasha.dotnetcore.xyz>。
- GitHub Pages：需要先在仓库的 Settings → Pages 里把来源设为 GitHub Actions。

## 编写文档

- 文档放在 `src/content/docs/docs/`，图片放在 `public/images/`。
- 页面的网址由 front matter 里的 `slug` 决定。不写 `slug` 时按文件路径生成，并转成小写。
- `compile/` 和 `template/` 目录下的页面用 `sidebar.order` 排序。新增一级目录时，还要在 `astro.config.mjs` 的 `sidebar` 里加一项。

目前只有简体中文内容。
