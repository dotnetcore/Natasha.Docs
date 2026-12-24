---
title: "6. 高级编译技巧"
slug: docs/compile/Advanced
sidebar:
  order: 7
---
## API 规范

- **With 系列 API：** 带有关闭、排除、枚举附加值等条件状态开关时使用的 API。例如 `WithCombineUsingCode` 和 `WithoutCombineUsingCode`、`WithHighVersionDependency`、`WithLowVersionDependency`、`WithDebugCompile`、`WithReleaseCompile`、`WithFileOutput` 等。编译选项的 API 也都是作为附加条件赋给选项的，因此都以 With 开头。（注：与 Roslyn 风格不同，With 方法不返回新对象。）

- **Set 系列 API：** 属单向赋值类 API，例如 `SetDllFilePath`、`SetReferencesFilter` 等。

- **Config 系列 API：** 具有对主类中某个重要组件的额外配置，通常是各类 options 操作的 API，例如 `ConfigCompilerOption`、`ConfigSyntaxOptions` 等。

- **特殊功能 API：** 此类 API 需要非常独立且明确的功能，常用而显眼，例如 `UseRandomLoadContext`、`UseSmartMode`、`OutputAsFullAssembly`、`GetAssembly` 等。

## 动态调试

Natasha 支持动态源代码调试。通过 `WithDebugCompile`、`WithReleaseCompile` 等 API 选择编译模式，并决定调试信息的保存方式。

本页的示例都使用智能模式的构建器，参见 [智能编译](/docs/compile/SmartMode-Full/)。使用前需要先预热，之后每个示例各自创建构建器：

```cs
NatashaManagement.Preheating<NatashaDomainCreator>(true, true);
var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
// 不传参数：Debug 模式，调试信息格式由平台决定（Linux 上生成 .pdb 文件）
builder.WithDebugCompile();
// ForCore：调试信息保存为 portable pdb 文件
builder.WithDebugCompile(item => item.ForCore());
// ForAssembly：调试信息嵌入程序集，不生成 .pdb 文件
builder.WithDebugCompile(item => item.ForAssembly());
// Release 模式不生成 pdb 文件，无法断点调试。需要调试时请使用 Debug 模式
builder.WithReleaseCompile();
// WithReleasePlusCompile 同样不生成 pdb 文件
builder.WithReleasePlusCompile();
```

以上每一行都是一种选择，实际使用时只保留需要的一行。

`ForCore`、`ForStandard` 和 `ForAssembly` 是 `DebugConfiguration` 提供的三种调试信息格式：

- `ForCore()`：保存为 portable pdb 文件，适用于 CoreCLR 和 Mono。
- `ForStandard()`：保存为 Windows 格式的 pdb 文件。在 Linux 上编译失败（CS0041，无法写入调试信息）。
- `ForAssembly()`：把 portable pdb 嵌入程序集，不生成 `.pdb` 文件。

## 生成程序集

在程序集被编译前，可能需要进行以下配置。

#### 程序集名称

```cs
var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
//设置程序集名字
builder.SetAssemblyName("MyAssembly");
//使用随机名（初始化时不传入名字，默认使用随机名）。与上一行二选一
builder.WithRandomAssenblyName();
```

`WithRandomAssenblyName` 是库中的实际拼写，调用时需要保持一致。

#### 语义相关配置

以下每一行都是一个独立的选项，按需选用：

```cs
var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
//启用语义检查
builder.WithSemanticCheck();
//关闭语义检查
builder.WithoutSemanticCheck();
//在语义创建过程中开启访问级别检查
builder.WithAnalysisAccessibility();
//在语义创建过程中关闭访问性检查
builder.WithoutAnalysisAccessibility();
//增加语义处理插件，插件接收 (builder, compilation, flag)，返回处理后的 compilation
builder.AddSemanticAnalysistor((b, compilation, flag) => compilation);
//清除内置的语义处理插件
builder.ClearInnerSemanticAnalysistor();
```

## 配置编译细节

以下选项通过 `ConfigCompilerOption` 设置。示例需要 `using Microsoft.CodeAnalysis;` 和 `using Natasha.CSharp.Compiler;`。

```cs
var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
builder.ConfigCompilerOption(opt => opt
    //即使是被禁断的提示，也要报告出来（与 SuppressMessage 相关）
    .WithSuppressReportor()
    //指定编译平台
    .WithPlatform(Platform.X64)
    //指定编译标识，会替换默认的编译标识。要增加标识请使用 AppendCompilerFlag
    .WithCompilerFlag(CompilerBinderFlags.IgnoreAccessibility)
    //指定输出方式，类库、应用程序还是其他
    .WithOutputKind(OutputKind.DynamicallyLinkedLibrary)
    //导入所有的元数据
    .WithAllMetadata()
    //仅导入内部元数据
    .WithInternalMetadata()
    //仅导入公共元数据（默认）
    .WithPublicMetadata()
    //指定诊断信息作为何种级别报告出来
    .WithDiagnosticLevel(ReportDiagnostic.Default)
    //不禁用低版本程序集
    .WithLowerVersionsAssembly()
    //指定空引用的检查级别
    .WithNullableCompile(NullableContextOptions.Disable)
    //允许使用 unsafe 代码编译
    .WithUnsafeCompile());
```

默认不允许使用 unsafe 代码。需要时调用 `WithUnsafeCompile()`。`WithoutUnsafeCompile()` 用于关闭它。

## 输出

#### 文件输出

Natasha 支持 dll、pdb 和 xml 文件输出，其中 xml 保存程序集的注释信息。以下三种写法任选其一，不要同时使用：

```cs
var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
builder.Add("public class A { public int M() => 1; }");
//写法一：输出到文件夹，以程序集名为文件名，写入 dll 和 xml 文件（Debug 模式还会写入 pdb）
builder.WithFileOutput("output");
//写法二：一次指定三个文件的路径
builder.WithFileOutput("output/MyAssembly.dll", "output/MyAssembly.pdb", "output/MyAssembly.xml");
//写法三：分别设置三个文件的路径
builder.SetDllFilePath("output/MyAssembly.dll")
    .SetPdbFilePath("output/MyAssembly.pdb")
    .SetCommentFilePath("output/MyAssembly.xml");
```

> 注意：`AssemblyCSharpBuilder` 默认按 Debug 模式编译，写文件时会生成 pdb。智能模式使用 Release 编译，不产生 pdb，需要时调用 `WithDebugCompile()`。

#### 程序集输出

Natasha 提供与程序集输出相关的配置：

```cs
var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
//输出完整程序集（默认）
builder.OutputAsFullAssembly();
//输出时包含私有成员
builder.WithPrivateMembersOutput();
//输出时不包含私有成员
builder.WithoutPrivateMembersOutput();
```

只编译并写入文件、不把程序集加载到当前域时，使用 `CompileWithoutAssembly()`：

```cs
var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
builder.Add("public class A { public int M() => 1; }");
builder
    .OutputAsFullAssembly()
    .WithFileOutput("output")
    .CompileWithoutAssembly();
```

#### 引用程序集输出

引用程序集只保存类型和成员的声明，没有方法体，用于编译期引用。输出引用程序集时，使用智能模式的构建器并调用 `CompileWithoutAssembly()`：

```cs
var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
builder.Add("public class A { public int M() => 1; }");
builder
    .OutputAsRefAssembly()
    .WithFileOutput("output")
    .CompileWithoutAssembly();
```

> 注意：引用程序集不能被加载执行，因此不能对它调用 `GetAssembly()`，否则会抛出 `BadImageFormatException`。引用程序集输出需要 Release 编译，智能模式已经是 Release。默认构建器按 Debug 编译，要先调用 `WithReleaseCompile()`，否则抛出 `IndexOutOfRangeException`。
