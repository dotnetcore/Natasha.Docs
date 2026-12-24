---
title: "5 脚本教程"
slug: docs/compile/Script
sidebar:
  order: 6
---

以下示例假设已完成预热（见 [2.1 智能编译模式 - 实现程序集](/docs/compile/SmartMode-Full/)），并使用智能模式。

## 配置选项

`ConfigSyntaxOptions` 接收一个修改 `CSharpParseOptions` 的委托。语言版本至少要设为 `CSharp8`：编译选项中启用了可空上下文，设为 `CSharp6` 时编译会报 CS8630。

```cs
using Microsoft.CodeAnalysis.CSharp;

var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
builder.ConfigSyntaxOptions(opt => opt.WithLanguageVersion(LanguageVersion.CSharp8));
```

## 添加脚本

### 跟随 Builder 的行为覆盖 Using Code
```cs
builder.WithCombineUsingCode(UsingLoadBehavior.WithAll);
var myCode = "public class S1{ }";
builder.Add(myCode);
```

### 自定义覆盖 Using Code
第二个参数指定这段脚本的 Using 覆盖行为。
```cs
builder.Add("public class S2{ }", UsingLoadBehavior.WithCurrent);
```
