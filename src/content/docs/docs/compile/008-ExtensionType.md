---
title: "8. 使用 Natasha 的类型扩展"
slug: docs/compile/ExtensionType
sidebar:
  order: 9
---

以下方法都是 `Type` 的扩展方法。注释中的结果是实际运行的输出。

```cs
using System;
using System.Collections;
using System.Collections.Generic;

Console.WriteLine(typeof(Dictionary<string, List<int>>[]).GetRuntimeName());
//Dictionary<String,List<Int32>>[]
Console.WriteLine(typeof(Dictionary<string, List<int>>[]).GetDevelopName());
//System.Collections.Generic.Dictionary<System.String,System.Collections.Generic.List<System.Int32>>[]
Console.WriteLine(typeof(Dictionary<,>).GetDevelopNameWithoutFlag());
//System.Collections.Generic.Dictionary<,>
Console.WriteLine(typeof(Dictionary<string, List<int>>[]).GetAvailableName());
//System.Collections.Generic.Dictionary_System.String_System.Collections.Generic.List_System.Int32__@@
Console.WriteLine(typeof(Dictionary<string, List<int>>).IsImplementFrom<IDictionary>());
//True
Console.WriteLine(typeof(Dictionary<string, List<int>>).IsSimpleType());
//False
Console.WriteLine(typeof(List<>).With(typeof(int)).GetRuntimeName());
//List<Int32>

foreach (var type in typeof(Dictionary<string, List<int>>).GetAllTypes())
{
    Console.WriteLine(type.GetRuntimeName());
}
//Dictionary<String,List<Int32>>
//String
//List<Int32>
//Int32
```

各方法的作用如下：

- `GetRuntimeName()`：运行时类名，例如 `Dictionary<String,List<Int32>>[]`。
- `GetDevelopName()`：带命名空间的完整类名。
- `GetDevelopNameWithoutFlag()`：带命名空间的完整类名，泛型参数写成开放形式，例如 `Dictionary<,>`。
- `GetAvailableName()`：把完整类名中的 `<`、`>` 和 `,` 替换为 `_`，把 `[` 和 `]` 替换为 `@`，得到可以用作文件名的名字。
- `GetAllTypes()`：返回 `HashSet<Type>`，包含类型本身、元素类型和泛型参数。集合中的类型是构造后的类型，例如 `List<int>`，而不是开放泛型 `List<>`。集合的枚举顺序没有约定，上面的顺序只是一次运行的结果。
- `IsImplementFrom<T>()`：判断类型是否实现接口 `T`。
- `IsSimpleType()`：判断类型是否为值类型、`string`、委托或 `Type`。
- `With(...)`：用传入的类型参数构造泛型类型，相当于 `MakeGenericType`。
