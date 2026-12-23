# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

主要读者是初次评估 Natasha 的 .NET 开发者。他们手上有运行时动态生成代码的需求，来站点判断 Natasha 能不能解决问题，并跑通第一次动态编译。

## Product Purpose

这是 [Natasha](https://github.com/dotnetcore/Natasha) 的文档站点，线上地址为 <https://natasha.dotnetcore.xyz>。Natasha 是基于 Roslyn 的 C# 动态程序集构建库，开发者在程序运行时用 C# 代码构建程序集、类型和方法。

站点帮读者了解这个库能做什么、怎么装、怎么用。由主要读者推断的成功标准（尚未单独确认）：读者能判断 Natasha 是否适合自己的场景，并照着文档跑通第一个动态编译。

## Positioning

和手写 Emit、表达式树、直接调用 Roslyn 相比，文档主推以下四点：

- **直接写 C# 代码**：动态逻辑用 C# 源码表达，不用手写 IL 或拼表达式树。
- **域隔离与卸载**：支持域管理、插件管理和热插拔。
- **完整编译流程**：提供完整的错误提示，可以自动添加引用和 `using`。
- **按需控制内存**：可以预热全部元数据省去准备工作，也可以只添加用到的引用。

## Operating Context

- 读者的动作是把 NuGet 包引入自己的 .NET 项目，再照抄、改写文档里的代码。
- 内容分为项目简介、动机说明、编译教程、模板教程、周边生态、常见问题和更新历史。
- 维护者在 `src/content/docs/docs/` 里写 Markdown。页面右侧的编辑链接指向 GitHub 仓库 `dotnetcore/Natasha.Docs`。
- 仓库的默认分支是 `main`，其他人也会向它提交。推送后会触发 Azure Static Web Apps（正式站点）和 GitHub Pages 两条部署工作流。
- 库的源码、issue 和发布在 `dotnetcore/Natasha`。

## Capabilities and Constraints

现状（来自仓库，2026-12-23）：

- 静态站点，使用 Astro Starlight 构建，需要 Node.js 22.12 或更高版本和 pnpm。
- 站内搜索只在构建后的站点里可用。
- 目前只有简体中文。旧站点的 `/zh-Hans/`、`/ja-JP/` 链接经 404 页跳到现在的地址。

已确认的约束：

- 以后要恢复多语言，中文是源语言。调整结构时要留出增加英文、日文等译文的位置。

已知的内容缺口（待核实哪一侧过期）：

- 站点写的兼容范围是 `netcoreapp2.0+ / netcoreapp3.0+`，库的 README 写的是 `netstandard2.0`，域包要求 `netcore3.1+`。
- 库在 GitHub 上的最新 Release 是 `v9.0.0.1`（2024-11），站点更新历史最后一条是 `5.1.0.0`（2023/03）。
- 更新历史首页只链接到 2022 年，没有链接已有的 2023 页面。
- 模板教程第一篇标注了“该文档已停更”。

## Brand Commitments

- 名称为 Natasha。
- 保留 .NET Core Community (NCC) 成员项目的身份标识和 MIT © dotnetcore 署名。
- 现有素材：logo `src/assets/logo.png`，图标 `public/favicon.png`。

## Evidence on Hand

- 演示动图：`public/images/console.gif`（动态生成类型）、`public/images/create_controller_deletion.gif`（创建并删除 Controller）。
- 插图：`public/images/` 下的 SVG。
- 教程和常见问题里的 C# 代码示例，包括同一功能的 Emit、表达式树和 Natasha 写法对照。
- 周边生态页列出两个使用相关技术的项目链接。
- 仓库里没有性能基准、用户评价和采用案例，不要编造。

## Product Principles

1. 先让初次评估者看懂“能解决什么问题”，再展开 API 细节。
2. 从首页到第一次成功编译的路径要短、连续，示例代码可以直接运行。
3. 卖点用代码和文档里可核对的行为说明。
4. 内容结构以中文为源，并能承载以后的译文。
