---
title: "9. 使用 Codecov 的扩展"
slug: docs/compile/Codecov
sidebar:
  order: 10
---

## 使用方法

1. 引入 `DotNetCore.Natasha.CSharp.Extension.Codecov` 扩展包。
2. 编码。

示例使用智能模式的构建器（参见 [智能编译](/docs/compile/SmartMode-Full/)），插桩代码可以直接找到 Codecov 的类型。

```cs
NatashaManagement.Preheating<NatashaDomainCreator>(true, true);
var builder = new AssemblyCSharpBuilder().UseRandomLoadContext().UseSmartMode();
builder.Add(@"public class A
{
    public static int Method(int x)
    {
        int a = x + 1;
        if (x > 10)
        {
            a = 0;
        }
        return a;
    }
}");
builder.WithCodecov();
Assembly asm = builder.GetAssembly();
//执行被分析的方法后，再获取统计结果
asm.GetType("A")!.GetMethod("Method")!.Invoke(null, new object[] { 1 });
List<(string MethodName, bool[] Usage)>? list = asm.GetCodecovCollection();
Show(list);


public static void Show(List<(string MethodName, bool[] Usage)> list)
{
    for (int i = 0; i < list!.Count; i++)
    {
        if (list[i].Usage != null)
        {
            if (list[i].Usage.Length == 0)
            {
                Console.WriteLine($"{list[i].MethodName} 执行：100%");
            }
            else
            {
                var executeCount = list[i].Usage.Count(item => item);
                Console.WriteLine($"{list[i].MethodName} 执行：{((double)executeCount / list[i].Usage.Length).ToString("P")}");
            }
        }
        else
        {
            Console.WriteLine($"{list[i].MethodName} 未执行！");
        }
    }
}
```

## 说明

Codecov 作为 Natasha 的扩展库发布。

`asm.GetCodecovCollection()` 返回一个集合，每个元素包含方法名和该方法的执行记录 `Usage`：

- `Usage` 为 `null`：该方法还没有执行过。上例中的构造函数就是这种情况。
- `Usage` 有值：数组的每一项对应一个被统计的代码位置，`true` 表示执行过，`false` 表示没有执行。

上例中，调用 `Method(1)` 之后的实际结果如下：

```
A.Method: [true, true, false, true, true]
A..ctor: null
```

`x` 为 1 时不进入 `if` 分支，因此结果中有一项为 `false`。

> 注意：不使用 `UseSmartMode()` 的默认构建器，插桩代码找不到 `CodecovMonitor`，编译失败（CS0103）。此时需要在 `WithCodecov()` 之前调用 `builder.WithCombineUsingCode(UsingLoadBehavior.WithAll);`。

> 注意：同时引用 [Ambiguity 扩展](/docs/compile/Ambiguity/) 与 Codecov 两个扩展包（均为 10.0.0.3）时，`builder.WithCodecov()` 会因两个包都定义了该方法而编译失败（CS0121）。
