---
title: "7. Natasha 的异常"
slug: docs/compile/EvenAndException
sidebar:
  order: 8
---

## 使用方法

Natasha 在语法检查或编译出错时会抛出 `NatashaException`。以下是它的主要成员（节选，省略了构造函数）：

```cs
public sealed class NatashaException : Exception
{
    //格式化后的脚本字符串
    public string Formatter;

    //错误类型
    public NatashaExceptionKind ErrorKind;

    //roslyn诊断集合
    public List<Diagnostic> Diagnostics;

    /// <summary>
    /// 详细的编译信息
    /// </summary>
    public string CompileMessage;
}
```

`ErrorKind` 的类型是 `NatashaExceptionKind` 枚举。本页涉及下面两个取值：

- `Syntax`：语法错误，由 `Add` 抛出。
- `Compile`：编译错误，编译失败时抛出。

枚举中的其他取值（如 `Assembly` 和 `Type`）本页不涉及。

### 如何监控和获取异常

Natasha 的事件执行流程如下：

1. 添加语法树时：
   - 使用 `Add` 会做语法检查。语法错误会立即抛出 `NatashaException`（`ErrorKind` 为 `Syntax`），`GetException()` 也会返回这个异常。
   - 使用 `FastAddScriptWithoutCheck` 不做语法检查，添加时不会抛出异常，语法错误要到编译时才会暴露。
   - 语法正确但有类型错误的代码，添加时不会报错，编译时才会失败。
2. 编译时：
   - 编译结束后，无论成功还是失败，都会先触发 `LogCompilationEvent`，用来获取编译后的信息。
   - 编译成功时继续触发 `CompileSucceedEvent`。
   - 编译失败时继续触发 `CompileFailedEvent`，随后抛出 `NatashaException`（`ErrorKind` 为 `Compile`）。
3. 编译周期之外：
   - 编译失败后，可以通过 `GetException()` 获取异常。编译成功后，`GetException()` 返回 `null`。

订阅这些事件的写法如下：

```cs
builder.LogCompilationEvent += log => Console.WriteLine("编译日志已生成");
builder.CompileSucceedEvent += (compilation, assembly) => Console.WriteLine("编译成功：" + assembly.GetName().Name);
builder.CompileFailedEvent += (compilation, diagnostics) => Console.WriteLine("编译失败，诊断数：" + diagnostics.Length);
```
