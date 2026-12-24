---
title: "14. 复用编译单元与进阶用法"
slug: docs/compile/Reuse
sidebar:
  order: 15
---

## 复用编译单元

同一个 `AssemblyCSharpBuilder` 可以编译多次。下一次编译前，先用 `ClearScript()` 清空上一次的语法树，再用 `SetAssemblyName()` 换一个新的程序集名。

```cs
NatashaManagement.RegistDomainCreator<NatashaDomainCreator>();
NatashaManagement.Preheating<NatashaDomainCreator>(true, true);

var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
builder.SetAssemblyName("ReuseFirst").Add("public class A { public static int V => 1; }");
var first = builder.GetAssembly();

// 清空语法树，复用上一次的编译选项与引用，换一个新的程序集名
builder.ClearScript().Reset().SetAssemblyName("ReuseSecond").Add("public class B { public static int V => 2; }");
var second = builder.GetAssembly();

Console.WriteLine("A 在第二次的程序集中：" + (second.GetType("A") != null));
Console.WriteLine("B.V = " + second.GetType("B")!.GetProperty("V")!.GetValue(null));
```

输出为 `A 在第二次的程序集中：False` 和 `B.V = 2`。

- `Reset()` 会复用上一次编译的编译选项和引用，细节见它的 XML 注释。不调用 `Reset()` 也能完成第二次编译，因此它是复用选项的写法，而不是必需步骤。
- 不调用 `ClearScript()` 时，上一次编译的类型会留在新程序集中。
- 不换程序集名时，第二次编译会抛出 `FileLoadException`（在 Linux 上），提示同名程序集已经加载。

## 编译日志

`SetLogEvent()` 与 `LogCompilationEvent` 的作用相同，都是注册编译日志回调。成功与失败的编译都会触发回调。`GetFullLog()` 返回最近一次编译的完整日志。

```cs
NatashaManagement.RegistDomainCreator<NatashaDomainCreator>();
NatashaManagement.Preheating<NatashaDomainCreator>(true, true);

var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
int count = 0;
builder.SetLogEvent(log =>
{
    count++;
    Console.WriteLine("日志非空：" + (log.ToString().Length > 0));
});

builder.SetAssemblyName("LogOk").Add("public class A { }");
builder.GetAssembly();
Console.WriteLine("成功编译后，回调次数：" + count);

// 复用时回调仍然有效，不需要重新注册
builder.ClearScript().Reset().SetAssemblyName("LogAgain").Add("public class B { }");
builder.GetAssembly();
Console.WriteLine("复用编译后，回调次数：" + count);

// 失败的编译同样触发回调，然后抛出异常
builder.ClearScript().Reset().SetAssemblyName("LogFail").Add("public class C { public int X = \"s\"; }");
try
{
    builder.GetAssembly();
}
catch (Exception ex)
{
    Console.WriteLine("编译失败：" + ex.GetType().Name + "，回调次数：" + count);
}
Console.WriteLine("GetFullLog 非空：" + (builder.GetFullLog().ToString().Length > 0));
```

每次编译都会触发一次回调。输出中的回调次数先是 1，复用编译后变为 2，失败的编译同样会触发回调，最后变为 3。

## 访问私有成员

`WithPrivateAccess()` 让编译器忽略访问性检查，允许代码引用其他类型的私有成员。它只放行编译阶段。下面的例子读取 `List<int>` 的私有字段 `_size`。该字段是 .NET 的内部实现，这里只用来演示：

```cs
using System.Reflection;

NatashaManagement.RegistDomainCreator<NatashaDomainCreator>();
NatashaManagement.Preheating<NatashaDomainCreator>(true, true);

var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
builder.SetAssemblyName("PrivateAccess").WithPrivateAccess()
    .Add("public class PrivateReader { public static int Read(System.Collections.Generic.List<int> list) => list._size; }");
var asm = builder.GetAssembly();
Console.WriteLine("编译通过：" + (asm.GetType("PrivateReader") != null));

try
{
    asm.GetType("PrivateReader")!.GetMethod("Read")!.Invoke(null, new object[] { new List<int> { 1, 2, 3 } });
}
catch (TargetInvocationException ex)
{
    Console.WriteLine("运行时抛出：" + ex.InnerException!.GetType().Name);
}
```

输出为 `编译通过：True` 和 `运行时抛出：FieldAccessException`。

- 不调用 `WithPrivateAccess()` 时，同样的代码在编译阶段报 `CS1061`，找不到 `_size`。
- 编译通过不代表运行时可以访问。CLR 仍然会检查访问权限，本例在 Linux 上运行时抛出 `FieldAccessException`。

## 排除合并的 using

`AppendExceptUsings()` 把指定的命名空间排除在合并进编译单元的 `using` 之外。被排除后，依赖这些 `using` 的代码会编译失败。

```cs
NatashaManagement.RegistDomainCreator<NatashaDomainCreator>();
NatashaManagement.Preheating<NatashaDomainCreator>(true, true);

string script = "public class G { public static int F() => new[] { 1, 2 }.Count(); }";

var normal = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
normal.SetAssemblyName("ExceptNormal").Add(script, UsingLoadBehavior.WithAll);
normal.GetAssembly();
Console.WriteLine("未排除：编译通过");

var except = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
except.AppendExceptUsings("System.Linq");
except.SetAssemblyName("ExceptLinq").Add(script, UsingLoadBehavior.WithAll);
try
{
    except.GetAssembly();
    Console.WriteLine("排除后：编译通过");
}
catch (Exception ex)
{
    Console.WriteLine("排除后：" + ex.GetType().Name);
}
```

输出为 `未排除：编译通过` 和 `排除后：NatashaException`。排除的集合保存在构建器上，`ClearScript()` 与 `Reset()` 不会清除它。复用这个构建器时，`System.Linq` 仍然被排除。
