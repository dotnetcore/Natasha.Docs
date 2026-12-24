---
title: "1.域的概念与使用"
slug: docs/compile/Domain
sidebar:
  order: 1
---

## 开始

只使用域功能时，引用包 `DotNetCore.Natasha.Domain`。要在域里编译代码时，同时引用 `DotNetCore.Natasha.CSharp.Compiler` 和 `DotNetCore.Natasha.CSharp.Compiler.Domain`。

`DotNetCore.Natasha.Domain` 为 域 的实现包。
`DotNetCore.Natasha.CSharp.Compiler.Domain` 为 Natasha 编译单元与 域的粘合包。

## 创建域

```cs
//创建名为 demo-domain 的非主域
var domain = new NatashaDomain("demo-domain");
```

`NatashaDomain` 的无参构造函数是受保护的，外部代码只能传入域名来创建。域名不能是 `Default`，否则会抛出异常。创建后请保存实例并复用，不要重复创建。

## 加载插件

插件如何输出完整依赖、如何屏蔽引用接口，请参照[微软文档](https://learn.microsoft.com/en-us/dotnet/core/tutorials/creating-app-with-plugin-support#simple-plugin-with-no-dependencies)。

### 插件加载

`LoadPlugin(string path, Func<AssemblyName, bool>? excludeAssembliesFunc = null)` 方法接收插件文件路径，返回 `Assembly`。`excludeAssembliesFunc` 用于指定不需要加载的依赖项。

### 程序集比较器

`NatashaDomain` 自带程序集比较逻辑。通过 `SetAssemblyLoadBehavior(AssemblyCompareInformation loadBehavior)` 可以指定插件依赖的加载行为。例如传入 `AssemblyCompareInformation.UseHighVersion`，插件加载时会把它的依赖与共享域中已有的程序集比较：程序集名相同时，加载版本较高的那一个。

### 封装 API

`Natasha.Domain` 把插件加载和程序集比较器合并成了 4 个扩展方法，每个方法对应一种比较方式：

- `LoadPluginWithHighDependency`：`UseHighVersion`
- `LoadPluginWithLowDependency`：`UseLowVersion`
- `LoadPluginUseDefaultDependency`：`UseDefault`
- `LoadPluginWithAllDependency`：`None`

以第一个方法为例：比对时如果依赖的版本有高有低，则选择高版本，而不是加载低版本。使用前请阅读方法注释，有问题请到 GitHub 提交 issue。

### 注意事项

ALC（`AssemblyLoadContext`）不能加载引用程序集，因为引用程序集不包含可执行代码。
