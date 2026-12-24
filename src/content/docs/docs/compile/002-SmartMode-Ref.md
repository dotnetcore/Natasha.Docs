---
title: "2.2 智能编译模式 - 引用程序集"
slug: docs/compile/SmartMode-Ref
sidebar:
  order: 3
---

## 为何使用引用程序集

引用程序集不包括实现，不会因为具体实现的不同导致意外情况，具有很强的包容性。

## 前提条件

1. 引入 `DotNetCore.Compile.Environment` 环境包（3.2.0 已验证可用）。编译时，该包会把引用程序集输出到程序目录下的 `refs` 文件夹。
2. 引入 `DotNetCore.Natasha.CSharp.Compiler` 编译单元包和 `DotNetCore.Natasha.CSharp.Compiler.Domain` Core 版本的编译域包。
3. 使用预热方法为智能编译做准备。
4. 智能编译。


## 预热案例

### 链式预热

从 V9 版本起，Natasha 支持链式预热：

```cs
NatashaManagement
    //获取链式构造器
    .GetInitializer()
    //使用引用程序集中的命名空间
    .WithRefUsing()
    //使用引用程序集中的元数据
    .WithRefReference()
    //使用文件来持久化缓存 命名空间
    .WithFileUsingCache()
    //过滤哪些元数据是不能用的，被排除的
    .WithExcludeReferences((asm, asmStr) => { return false; })
    //注册域构造器
    .Preheating<NatashaDomainCreator>();
```

同一类设置只能选一个：`WithRefUsing` 与 `WithMemoryUsing`、`WithRefReference` 与 `WithMemoryReference` 写在同一条链上时，后调用的覆盖先调用的。

如果不指定 using 相关的 API，预热会跳过 Using 的处理。例如只调用 `WithRefReference`，那么 Natasha 预热时只处理元数据，不缓存 Using Code。这样可以按需预热，定制程度更高。

### 普通预热
1. 泛型预热方法会自动创建编译域创建者单例。
2. 传入 `false` 时，Natasha 使用引用程序集预热。传入 `true` 则使用内存中的实现程序集，见 [2.1 智能编译模式 - 实现程序集](/docs/compile/SmartMode-Full/)。
3. 第一个参数 `useRuntimeUsing` 为 `false` 时，从引用程序集提取 Using Code。
4. 第二个参数 `useRuntimeReference` 为 `false` 时，从引用程序集提取元数据。
```cs
//注册编译域并预热方法
NatashaManagement.Preheating<NatashaDomainCreator>(false, false);
//等价的链式写法（V9 版本起可用）
NatashaManagement
    //获取链式构造器
    .GetInitializer()
    //使用引用程序集中的命名空间
    .WithRefUsing()
    //使用引用程序集中的元数据
    .WithRefReference()
    //注册域构造器
    .Preheating<NatashaDomainCreator>();
```

### Using缓存预热
第三个参数 `useFileCache` 设为 `true` 时，第一次预热会把 Using Code 写入程序目录下的 `Natasha.Namespace.cache` 文件，之后重启会直接从该文件加载。
```cs
//注册编译域并预热方法
NatashaManagement.Preheating<NatashaDomainCreator>(false, false, true);
//等价的链式写法（V9 版本起可用）
NatashaManagement
    //获取链式构造器
    .GetInitializer()
    //使用引用程序集中的命名空间
    .WithRefUsing()
    //使用引用程序集中的元数据
    .WithRefReference()
    //使用文件来持久化缓存 命名空间
    .WithFileUsingCache()
    //注册域构造器
    .Preheating<NatashaDomainCreator>();
```

### 分开预热
```cs
//注册编译域
NatashaManagement.RegistDomainCreator<NatashaDomainCreator>();
//预热方法
NatashaManagement.Preheating(false, false);
```

### 过滤预热
排除方法的第一个参数 `asmName` 在提取 Using 时为 `null`，判断前请先检查它。
```cs
//如果存在 Dapper 主版本高于 12 的程序集，则不要将它加入缓存。
//传入排除方法
NatashaManagement.Preheating<NatashaDomainCreator>((asmName, name) => {
    if (asmName != null && asmName.Name != null)
    {
        if (asmName.Name.Contains("Dapper") && asmName.Version!.Major > 12)
        {
            return true;
        }
    }
    return false;
}, false, false, true);
```

> 也许您的环境过于复杂，从而遇到一些意外，请您精简代码之后，确保异常能够重现，提交 issue 给 Natasha。 


## 智能编译

在预热后请参考以下代码

```cs
AssemblyCSharpBuilder builder = new();
var myAssembly = builder
    .UseRandomLoadContext()
    .UseSmartMode() //启用智能模式
    .Add("public class A{ }")
    .GetAssembly();
```

智能模式会合并共享域与当前域的元数据和 Using，并启用语义检查。智能模式的 API 逻辑为：
```cs
.WithCombineReferences(item => item.UseAllReferences())
.WithCombineUsingCode(UsingLoadBehavior.WithAll)
.WithReleaseCompile()
.WithSemanticCheck();
```

可以参考[元数据管理与微调](/docs/compile/Metadata/) 对元数据的合并行为进行微调。
可以参考[微调Using覆盖](/docs/compile/Metadata/#元数据微调) 对 Using Code 的合并行为进行微调。

## 其他案例

#### 批量排除程序集

```cs
NatashaManagement.Preheating<NatashaDomainCreator>((asmName, name) => {
    if (name != null)
    {
        if (name.Contains("System"))
        {
            if (
            name.Contains("Net") ||
            name.Contains("Xml") ||
            name.Contains("IO") ||
            name.Contains("Reflection") ||
            name.Contains("Threading") ||
            name.Contains("Security") ||
            name.Contains("Diagnostics") ||
            name.Contains("Data") ||
            name.Contains("Resources.") ||
            name.Contains("Drawing") ||
            name.Contains("Text") ||
            name.Contains("Globalization") ||
            name.Contains("Service") ||
            name.Contains("Web") ||
            name.Contains("Window") ||
            name.Contains("ComponentModel")
            )
            {
                //排除
                return true;
            }
            return false;
        }
        if (name.Contains("Natasha"))
        {
            //加载
            return false;
        }
        if (name.Contains("ConsoleApp3"))
        {
            //加载
            return false;
        }
    }
    return true;
}, false, false);
```

#### 根据版本排除程序集

该示例使用 AssemblyName 判断程序集名称及版本，以下代码排除了 Dapper 主版本号高于 12 的程序集引用文件。与上一节相同，判断前要先检查 `asmName` 是否为 `null`：

```cs
NatashaManagement.Preheating<NatashaDomainCreator>((asmName, name) => {
    if (asmName != null && asmName.Name != null)
    {
        if (asmName.Name.Contains("Dapper") && asmName.Version!.Major > 12)
        {
            return true;
        }
    }
    return false;
}, false, false);
```

> 减少程序集引用文件的加载，可以有效控制内存涨幅。
