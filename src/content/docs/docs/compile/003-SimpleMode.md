---
title: "3 轻便编译模式"
slug: docs/compile/SimpleMode
sidebar:
  order: 4
---

## 前提条件

1. 引入 `DotNetCore.Natasha.CSharp.Compiler` 编译单元包和 `DotNetCore.Natasha.CSharp.Compiler.Domain` Core 版本的编译域包。
2. 调用过预热方法，预热方法见 [2.1 智能编译模式 - 实现程序集](/docs/compile/SmartMode-Full/)。预热只写入共享域，不会写入新建的随机域。
3. 使用简洁编译。

## 简洁编译

轻便模式只合并 [当前域] 的元数据和 Using，所以新建的随机域需要自己带上所需的引用。下面这段代码即使预热过也会失败：

```cs
new AssemblyCSharpBuilder().UseRandomLoadContext().UseSimpleMode().Add("public class A{ }").GetAssembly();
//报错：CS0518 Predefined type 'System.Object' is not defined or imported
```

随机域是空的，轻便模式不会去共享域取元数据，因此找不到 `System.Object`。需要用 `ConfigLoadContext` 把 `object` 所在的程序集加入当前域：

```cs
AssemblyCSharpBuilder builder = new();
var myAssembly = builder
    .UseRandomLoadContext()
    .ConfigLoadContext(ldc => ldc.AddReferenceAndUsingCode<object>())
    .UseSimpleMode() //启用轻便模式
    .Add("public class A{ }")
    .GetAssembly();
```

轻便模式会合并[当前域]的元数据和 Using，并关闭语义检查。轻便模式的 API 逻辑为：
```cs
 .WithCurrentReferences()
 .WithCombineUsingCode(UsingLoadBehavior.WithCurrent)
 .WithReleaseCompile()
 .WithoutSemanticCheck();
```

可以参考[元数据管理与微调](/docs/compile/Metadata/) 对元数据的合并行为进行微调。
可以参考[微调Using覆盖](/docs/compile/Metadata/#元数据微调) 对 Using Code 的合并行为进行微调。
