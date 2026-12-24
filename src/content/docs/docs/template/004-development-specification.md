---
title: "4. 建议的封装规范"
slug: docs/template/development-specification
sidebar:
  order: 4
---

## Natasha 封装规约

Natasha 有自己的封装规则，这可以让封装者思路更加清晰，并让作品更加容易维护。

<br/>

## 一个完整的 Operator

Operator 作为动态构建对外使用的操作类，一个 Operator 可大致由以下 3 部分组成：

- Template
- Builder
- Package / Extension

Template + Compiler => Builder
Package(Builder) + API + Extension => Operator  

<br/>

## 脚本构建器（Builder）

作为 Operator 最重要的核心部分，Builder 主要为 Operator 提供委托，可以从外部接收配置，可以在内部组合模板并进行编译。  
其大致分为两部分 Template 模板与 Compiler 编译器：

<br/>

- Template 构建模板
  使用 Template 模板构建运行时脚本字符串，模板对外暴漏 API 以方便使用者组成编译字符串。
  - `UsingTemplate<T>` 是 Natasha 内置模板，提供了从命名空间到完整对象的代码构建。
  - `DelegateTemplate<T>` 是 Natasha 内置模板，提供了方法代码的构建。
  - `FieldTemplate<T>` 是 Natasha 内置模板，提供了字段代码的构建。
  - `PropertyTemplate<T>` 是 Natasha 内置模板，提供了属性代码的构建。

<br/>  
     
- Compiler 编译器
  编译器接收模板提供的字符串并进行编译，完成 Builder 的编译任务。
  - `AssemblyCSharpBuilder`：把字符串编译成程序集（`GetAssembly()`），并提取元数据。

<br/>

  直接使用 Natasha 内置的 Builder 可以快速实现定制，例如 `OopBuilder<T>` 与 `MethodBuilder<T>` 泛型类。
  前者为对象构造提供模板，后者专注构建方法。

<br/>
     
## 操作类（Operator）

Operator 在 Builder 的基础上进行了 Package 封装，Operator 存储了 Builder 提供的编译结果，对外暴漏用户级别的 API 。
<br/>

#### 案例

例如 Natasha 内置的 [FastMethodOperator](https://github.com/dotnetcore/Natasha/blob/main/src/Natasha.CSharp/Component/Core/Natasha.CSharp.Template.Core/API/Level1/Operator/FastMethodOperator.cs) 在 [MethodBuilder](https://github.com/dotnetcore/Natasha/blob/main/src/Natasha.CSharp/Component/Core/Natasha.CSharp.Template.Core/API/Builder/MethodBuilder.cs) 的基础上进行了包装和简化。`FastMethodOperator` 的构造函数中定制了一个专属自己的脚本构建流程，其中的设置如下，它让生成的方法成为 `public static`：

```cs
this.Access(AccessFlags.Public)
.Modifier(ModifierFlags.Static)
.UseRandomName();
```
