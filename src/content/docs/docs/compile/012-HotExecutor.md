---
title: "12. 使用 HotExecutor 的扩展"
slug: docs/compile/HotExecutor
sidebar:
  order: 13
---

## 介绍

HotExecutor（热执行）面向控制台程序。它在程序运行期间监视源码，目标是修改源码后无需停止程序，就能在运行中看到新的结果。

它由两个包组成。`DotNetCore.Natasha.CSharp.HotExecutor` 负责监视与编译，`DotNetCore.Natasha.CSharp.HotExecutor.SG` 是源码生成器，会在程序启动前注入启动代码。

## 使用方法

1. 引入以下包，括号中为版本号。
   - `DotNetCore.Natasha.CSharp.HotExecutor`（10.0.0.3）
   - `DotNetCore.Natasha.CSharp.HotExecutor.SG`（9.0.0.5）
   - `DotNetCore.Natasha.CSharp.Compiler.Domain`（10.0.0.1）。缺少它时，源码生成器生成的代码会因找不到 `NatashaDomainCreator` 而编译失败（CS0246）。
2. 在项目目录或它的上级目录中放一个 `.sln` 文件。库启动时会向上查找 `*.sln`。在 Linux 上，找不到 `.sln` 时静态初始化会抛出 `NullReferenceException`。
   - 库不识别 `.slnx`。新版 SDK 的 `dotnet new sln` 默认生成 `.slnx`，请改用 `dotnet new sln --format sln`。
   - 若 `.sln` 与 `.csproj` 放在同一个目录，在 Linux 上不带参数的 `dotnet build` 会改为构建解决方案，项目本身不会被重新编译。把 `.sln` 放在上级目录可以避免这个问题。
3. 编写程序。`Main` 不需要调用 HotExecutor 的任何 API：

```cs
for (int i = 0; i < 40; i++)
{
    Show();
    Thread.Sleep(1000);
}

static void Show()
{
    Console.WriteLine("value v1");
    //DS "ds-v1"
}
```

用 `dotnet run` 启动，或直接运行生成的可执行文件。在 Linux 上用 `dotnet app.dll` 启动时，库会从 `dotnet` 所在的目录向上查找项目文件，静态初始化抛出 `NullReferenceException`。

`//DS` 注释后面的表达式，在热编译生效后会通过 `HEProxy.ShowMessage` 输出。Debug 模式使用 `//DS`，Release 模式使用 `//RS`。`ShowMessage` 默认是 `Console.WriteLine`。在 Linux 上热编译不生效，因此这一行不会输出任何内容。

## 已知限制

- 在 Linux 上，程序可以编译和运行，但修改源码后热编译不生效。库重新构建时启动的是 `dotnet.exe`，Linux 上没有这个程序。
- Windows 上的热编译行为不在本说明范围内。
