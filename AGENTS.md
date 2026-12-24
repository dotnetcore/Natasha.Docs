# AGENTS.md

给编码 agent 看的说明。面向读者的内容在 `README.md`。

## 这是什么

[Natasha](https://github.com/dotnetcore/Natasha) 的文档站点，基于 Astro Starlight，公开仓库。目前只有简体中文。不要在这里提交内部地址、令牌或私有数据。

## 命令

Node.js 22.12 或更高版本，pnpm 版本以 `package.json` 的 `packageManager` 为准（当前 12.30.1）。

- `pnpm install --frozen-lockfile`：安装依赖，CI 也用这条。
- `pnpm dev`：本地开发服务器。
- `pnpm build`：构建到 `dist/`。`build.yml` 在 PR 上跑它，Azure 工作流在推送 `main` 时也跑它。
- `pnpm preview`：预览构建结果。站内搜索只在构建后可用。
- `pnpm check`：`vp check`，检查格式、lint 和类型。
- `pnpm format`：`vp fmt`，按 `vite.config.ts` 的规则格式化。

CI 不跑 `pnpm check` 和 `pnpm format`，提交前要在本地跑。

## 目录

- `src/content/docs/docs/`：所有页面，Markdown 或 MDX。`compile/`、`template/`、`release_notes/` 等子目录由侧边栏自动生成。
- `src/content/docs/index.mdx`：首页（`template: splash`）。`.impeccable/surfaces/` 记录首页的设计约定，`PRODUCT.md` 是读者和定位，改首页前先读这两个。
- `src/content/docs/<语言>/`：将来的译文目录，目前没有。
- `astro.config.mjs`：站点配置，包括侧边栏、语言、代码块别名和旧地址跳转。
- `src/components/`、`src/styles/`、`src/route-data.ts`、`src/preferences.ts`：站点的自定义组件、样式、分享图和结构化数据、配色偏好。
- `src/ui-labels.ts`：自定义组件的界面文字。增加语言时在这里补充。
- `public/images/`：正文图片。`public/robots.txt` 和 `public/staticwebapp.config.json`（Azure 的 404 重写）属于部署配置。
- `dist/`、`.astro/`：构建产物，已被忽略，不要提交。

## 约定

- 每个页面的 front matter 都写了 `slug`，网址由它决定。改 `slug` 会改网址，也会让 `astro.config.mjs` 里指向它的侧边栏条目失效（例如 `docs/00-1-Why`、`docs/ecosystem`、`docs/常见问题`），改前要一起检查。
- `compile/` 和 `template/` 的页面用 `sidebar.order` 排序。新增一级目录时，要在 `astro.config.mjs` 的 `sidebar` 里加一项。
- 正文图片要写 `alt`。没有 `alt` 的图片，或者在链接里的图片，不会被点击放大（见 `src/components/MarkdownContent.astro`）。
- 代码块语言 `CS` 和 `C#` 已映射为 `csharp`。新的别名写在 `astro.config.mjs` 的 `expressiveCode` 里。
- 格式：无分号、单引号、`printWidth` 200。`md`、`mdx`、`json`、`yaml` 不由 `vp fmt` 处理（见 `vite.config.ts` 的 `ignorePatterns`）。
- 旧的 `/zh-Hans/` 和 `/ja-JP/` 地址靠 `astro.config.mjs` 里的脚本跳回现在的地址。不要删除，除非确认没有外部链接。

## 陷阱

- 推送 `main` 会部署正式站点（Azure Static Web Apps，`production` 环境）。PR 会生成预览站点。
- Azure 工作流文件名和它引用的 secret 名都带着应用编号（`delightful-sky-087ceb100`）。改名前要先到 Azure 核对。
- `compress-images.yml` 在图片变动时会压缩图片。推送到 `main` 的图片会自动开一个 "Auto Compress Images" PR，合并前要看一眼。
- `renovate.json` 已关闭（`enabled: false`），依赖升级是手动做的。

## 不要碰

- `LICENSE`。
- `pnpm-lock.yaml`：只在依赖变动时改。CI 用 `--frozen-lockfile`，锁文件和 `package.json` 不一致时安装会失败。
