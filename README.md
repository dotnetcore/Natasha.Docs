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
```

`pnpm build` 把静态文件输出到 `dist/`，`pnpm preview` 用来预览构建结果。站内搜索只在构建后的站点里可用。

## 编写文档

- 文档放在 `src/content/docs/docs/`，图片放在 `public/images/`。
- 页面的网址由 front matter 里的 `slug` 决定。不写 `slug` 时按文件路径生成，并转成小写。
- `compile/` 和 `template/` 目录下的页面用 `sidebar.order` 排序。新增一级目录时，还要在 `astro.config.mjs` 的 `sidebar` 里加一项。

目前只有简体中文内容。
