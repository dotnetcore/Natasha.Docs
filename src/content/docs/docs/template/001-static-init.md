---
title: "1. 模板初始化操作"
slug: docs/template/static-init
sidebar:
  order: 1
---

Natasha 的模板类（如 `NDelegate`、`NClass`、`NInterface`、`FastMethodOperator`）都继承自 `CompilerTemplate<T>`。基类提供了一组静态方法，用来指定编译单元使用哪个域（`NatashaLoadContext`）。派生类可以直接调用这些方法。下文把能调用它们的类型统称为 “Handler”。

<br/>

## 静态初始化方法

| 方法 | 作用 |
| --- | --- |
| `UseDomain(loadContext, option)` | 使用一个已有的域（`NatashaLoadContext`） |
| `UseCompiler(builder, option)` | 使用某个 `AssemblyCSharpBuilder` 所在的域 |
| `CreateDomain(name, option)` | 按名称创建域；同名域已存在时复用它；名称为 `default` 时使用默认域 |
| `DefaultDomain(option)` | 使用默认域 |
| `RandomDomain(option)` | 使用一个随机名称的新域 |

`option` 的类型是 `Action<AssemblyCSharpBuilder>`，可以省略。它用来配置编译单元，例如调用 `UseSmartMode()`。

`UseSmartMode()` 会合并当前域与主域的元数据和 `using`，并开启语义检查。用 `UseDomain`、`CreateDomain` 或 `RandomDomain` 新建的域如果不加这个选项，编译时会报 `CS0518`（`Predefined type 'System.Object' is not defined or imported`）。`DefaultDomain` 不受影响。

<br/>

## 预热

使用前需要先预热一次，通常放在程序启动时：

```cs
NatashaManagement.Preheating<NatashaDomainCreator>(true, true);
```

第一个参数 `useRuntimeUsing` 表示是否使用实现程序集的 `using`，第二个参数 `useRuntimeReference` 表示是否使用实现程序集的元数据。`NatashaDomainCreator` 来自 `DotNetCore.Natasha.CSharp.Compiler.Domain` 包。预热在一个进程中只执行一次，之后再次调用不会重复执行。

<br/>

## 使用示例

```cs
// 预热（每个进程执行一次）
NatashaManagement.Preheating<NatashaDomainCreator>(true, true);

// 1. 使用已有的域；DomainManagement.Create 会复用同名的域
var domain = DomainManagement.Create("domainJim");
var f1 = NDelegate.UseDomain(domain, c => c.UseSmartMode()).Func<string, int>("return arg.Length;");

// 2. 使用某个编译单元所在的域
var builder = new AssemblyCSharpBuilder();
var f2 = NDelegate.UseCompiler(builder, c => c.UseSmartMode()).Func<string, int>("return arg.Length;");

// 3. 创建名为 "domainJim2" 的域（同名域已存在时复用它）
var f3 = NDelegate.CreateDomain("domainJim2", c => c.UseSmartMode()).Func<string, int>("return arg.Length;");

// 4. 使用默认域
var f4 = NDelegate.DefaultDomain().Func<string, int>("return arg.Length;");

// 5. 使用随机域
var f5 = NDelegate.RandomDomain(c => c.UseSmartMode()).Func<string, int>("return arg.Length;");

Console.WriteLine(f1("abc"));   // 3
Console.WriteLine(f4("abc"));   // 3
```

<br/>
