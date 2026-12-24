---
title: "包说明"
slug: docs/compile
sidebar:
  order: 0
---

<br/>


### 域实现包

`DotNetCore.Natasha.DynamicLoad.Base` 包为编译单元与域的粘合接口包，自定义实现域并给 Natasha 编译单元用。

`DotNetCore.Natasha.Domain` Natasha 官方的 Core3.0+ 域操作包。

`Natasha.CSharp.Compiler.Domain` 继承自 `DotNetCore.Natasha.Domain` 并实现了 `DotNetCore.Natasha.DynamicLoad.Base` 编译粘合接口包。它不包含编译单元，编译代码时还要引用 `DotNetCore.Natasha.CSharp.Compiler`。

### 编译单元包

`DotNetCore.Natasha.CSharp.Compiler` Natasha 基础编译单元包。如果您不使用模板包，可以单独引用此包进行编译。


### 扩展包

`DotNetCore.Natasha.CSharp.Template.Core` 在编译单元基础上构建的模板编译包。

`DotNetCore.Natasha.CSharp.Extension.Ambiguity` 在编译单元基础上扩展，解决二义性引用的包。详见 [Ambiguity](/docs/compile/Ambiguity/)。

`DotNetCore.Natasha.CSharp.Extension.Codecov` 在编译单元基础上扩展的统计动态程序集使用率的包。

`DotNetCore.Natasha.CSharp.Extension.CompileDirector` 编译导演，在编译过程中持续学习 using 的使用情况。详见 [CompileDirector](/docs/compile/CompileDirector/)。

`DotNetCore.Natasha.CSharp.Extension.MethodCreator` Natasha 的快捷方法构建扩展。详见 [MethodCreator](/docs/compile/MethodCreator/)。

`DotNetCore.Natasha.CSharp.HotExecutor` 动态重载控制台代码结果。详见 [HotExecutor](/docs/compile/HotExecutor/)。