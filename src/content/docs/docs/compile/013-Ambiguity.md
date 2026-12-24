---
title: "13. 使用 Ambiguity 的扩展"
slug: docs/compile/Ambiguity
sidebar:
  order: 14
---

## 介绍

两个被导入的命名空间含有同名类型时，编译器会报 `CS0104`（二义性引用）。`DotNetCore.Natasha.CSharp.Extension.Ambiguity` 在语义检查阶段处理这类错误，尝试移除其中一条 `using`，让代码可以编译。

## 使用方法

1. 引入 `DotNetCore.Natasha.CSharp.Extension.Ambiguity` 扩展包（10.0.0.3）。
2. 使用智能模式 `UseSmartMode()`，然后调用 `WithCodecov()`。

```cs
NatashaManagement.RegistDomainCreator<NatashaDomainCreator>();
NatashaManagement.Preheating<NatashaDomainCreator>(true, true);

var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
builder.SetAssemblyName("AmbiguityDemo");
builder.Add("using N1; using N2; namespace N1 { public class Dup { public static int V => 1; } } namespace N2 { public class Dup { public static int V => 2; } } public class A { public static int Get() => Dup.V; }");
builder.WithCodecov();
var asm = builder.GetAssembly();
Console.WriteLine("Dup.V = " + asm.GetType("A")!.GetMethod("Get")!.Invoke(null, null));
```

输出为 `Dup.V = 2`。编译后 `Dup` 指向 `N2.Dup`。去掉 `WithCodecov()` 后，同样的代码会报 `CS0104`。

`WithCodecov()` 是这个包中扩展方法的实际名称。[Codecov 扩展](/docs/compile/Codecov/) 的扩展方法也叫 `WithCodecov()`，用途不同。同时引用 Ambiguity 与 Codecov 两个包（均为 10.0.0.3）时，`builder.WithCodecov()` 编译失败，报 CS0121，因为两个包都定义了该方法，调用不明确。

## 说明

- 语义检查需要开启。`UseSmartMode()` 会开启它。`UseSimpleMode()` 会关闭它（源码中调用 `WithoutSemanticCheck()`），此时扩展不会运行。
- 扩展不能处理所有 `CS0104`。例如 `System.Timers` 与 `System.Threading` 都含有 `Timer`，即使调用了 `WithCodecov()`，编译仍然报 `CS0104`。遇到这种情况，需要在代码中写明类型的完整名称，或删除其中一条 `using`。
