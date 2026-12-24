---
title: "4 元数据管理与微调"
slug: docs/compile/Metadata
sidebar:
  order: 5
---

## 元数据管理

### 增加元数据

`NatashaLoadContext` 负责保存编译所需的 [元数据引用] 和 [Using Code]。预热后，先获取一个 `NatashaLoadContext` 实例：

```cs
var loadContext = DomainManagement.Random();
```

也可以从编译单元取得：`new AssemblyCSharpBuilder().UseRandomLoadContext().LoadContext`。

从实现程序集（类型或程序集）中寻找 [元数据引用] 和 [Using Code] 并添加：

```cs
loadContext.AddReferenceAndUsingCode(typeof(Uri));
loadContext.AddReferenceAndUsingCode(typeof(Uri).Assembly);
```

从引用程序集文件中寻找 [元数据引用] 和 [Using Code] 并添加。文件路径可以指向 `DotNetCore.Compile.Environment` 输出的 `refs` 文件夹：

```cs
loadContext.AddReferenceAndUsingCode(Path.Combine(AppContext.BaseDirectory, "refs", "System.Runtime.dll"));
```

### 单独增加 [元数据引用]

`AddReferences` 直接传入程序集，或用泛型参数指定类型所在的程序集。它的 `AssemblyCompareInformation` 参数决定域中已存在同名程序集时如何取舍，例如 `UseHighVersion` 保留版本较高的程序集。

```cs
loadContext.AddReferences(typeof(Uri).Assembly);
loadContext.AddReferences<Uri>();
```

也可以直接操作元数据记录器。第三个参数的作用与 `AddReferences` 相同：

```cs
using Microsoft.CodeAnalysis;

loadContext.ReferenceRecorder.AddReference(
    typeof(Uri).Assembly.GetName(),
    MetadataReference.CreateFromFile(typeof(Uri).Assembly.Location),
    AssemblyCompareInformation.UseHighVersion);
```

### 单独增加 [Using Code]

`AddUsings` 接收 `HashSet<string>`、程序集，或泛型参数所在的程序集：

```cs
loadContext.AddUsings<Uri>();
loadContext.AddUsings(typeof(Uri).Assembly);
```

`UsingRecorder` 提供更多重载。它既可以接收字符串或字符串集合，也可以接收程序集或类型：

```cs
//字符串
loadContext.UsingRecorder.Using("System.Text");
loadContext.UsingRecorder.Using(new[] { "System.IO", "System.Net" });
//程序集
loadContext.UsingRecorder.Using(typeof(Uri).Assembly);
loadContext.UsingRecorder.Using(new[] { typeof(Uri).Assembly });
//类型
loadContext.UsingRecorder.Using(typeof(Uri));
loadContext.UsingRecorder.Using(new[] { typeof(Uri) });
```

## 元数据微调

以下示例假设已完成预热（见 [2.1 智能编译模式 - 实现程序集](/docs/compile/SmartMode-Full/)），并共用一个 `builder`，它是 `AssemblyCSharpBuilder` 的实例。

### 完整覆盖
合并共享域的 [元数据引用] 和 [Using Code]
```cs
var builder = new AssemblyCSharpBuilder();
builder.WithCombineReferences(item => item.UseAllReferences());
builder.WithCombineUsingCode(UsingLoadBehavior.WithAll);
```

### 部分覆盖
合并当前域的 [元数据引用] 和 [Using Code]
```cs
builder.WithCurrentReferences();
builder.WithCombineUsingCode(UsingLoadBehavior.WithCurrent);
```

### 自定义
不合并 [Using Code]，只使用自己传入的 [元数据引用]
```cs
builder.WithSpecifiedReferences(new[] { MetadataReference.CreateFromFile(typeof(object).Assembly.Location) });
builder.WithoutCombineUsingCode();
```
