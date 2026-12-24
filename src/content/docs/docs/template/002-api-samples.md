---
title: "2. 模板 API 用法展示"
slug: docs/template/api-samples
sidebar:
  order: 2
---

本页示例已在 `DotNetCore.Natasha.CSharp.Template.Core` 10.0.0.1 上编译并运行验证。该包的目标框架为 `netcoreapp3.1`、`net5.0`、`net6.0`、`net7.0`、`net8.0`，示例在 `net8.0` 上运行。

<br/>

- **引入**

```shell
dotnet add package DotNetCore.Natasha.CSharp.Template.Core --version 10.0.0.1
dotnet add package DotNetCore.Natasha.CSharp.Compiler.Domain --version 10.0.0.1
```

`NatashaDomainCreator` 位于 `DotNetCore.Natasha.CSharp.Compiler.Domain` 包中，预热时需要它。

- **预热**

```cs
NatashaManagement.Preheating<NatashaDomainCreator>(true, true);
```

预热在一个进程中只执行一次。下文示例都假设已经执行过这一行。

> 提示：下文中用 `CreateDomain`、`UseDomain` 或 `RandomDomain` 创建的域，都带有 `c => c.UseSmartMode()` 选项。不加这个选项时，编译会报 `CS0518`。

<br/>

- **NDelegate**

```cs
// NDelegate 支持：

// 普通方法：        Func/Action
// 异步方法：        AsyncFunc（仅 Func）
// 非安全方法：      UnsafeFunc（仅 Func）
// 非安全异步方法：  UnsafeAsyncFunc（仅 Func）

var func = NDelegate
  //创建域（或复用同名的域）
  .CreateDomain("NDomain2", c => c.UseSmartMode())
  //在域中创建 Func<string,int> 方法；单参数 Func 的参数名为 arg
  .Func<string, int>("return arg.Length;");

Console.WriteLine(func("abc"));   // 3
//卸载
DomainManagement.Remove("NDomain2");
```

```cs
var func = NDelegate
    //使用随机域
    .RandomDomain(c => c.UseSmartMode())
    //在随机域中创建 Func<string,int> 方法
    .Func<string, int>("return arg.Length;");

Console.WriteLine(func("abc"));   // 3
```

```cs
public class NormalTestModel
{
    public int Age { get; set; }
}
```

```cs
NormalTestModel model = new NormalTestModel();
var action = NDelegate
  .CreateDomain("NDomain6", c => c.UseSmartMode())
  //两个以上参数从 arg1 开始命名
  .Action<NormalTestModel, int, int>("arg1.Age=arg2+arg3;");
action(model, 1, 2);
Console.WriteLine(model.Age);   // 3
```

案例2：异步方法

```cs
var action = NDelegate
  .DefaultDomain(c => c.UseSmartMode())
  .AsyncFunc<string, string, Task<string>>(@"
      string result = arg1 +"" ""+ arg2;
      await Task.Delay(1000);
      Console.WriteLine(result);
      return result;");

string result = await action("Hello", "World1!");
//result = "Hello World1!"
```

案例3：非安全异步方法

`Unsafe` 相关的方法需要开启非安全编译选项。这类方法的方法体内不能使用 `await`（编译报 `CS4004`），下面的例子只返回结果。

```cs
var unsafeAction = NDelegate
  .DefaultDomain(c => c.UseSmartMode().ConfigCompilerOption(opt => opt.WithUnsafeCompile()))
  .UnsafeAsyncFunc<string, string, Task<string>>(@"return arg1 + "" "" + arg2;");

string unsafeResult = await unsafeAction("Hello", "World3!");
//unsafeResult = "Hello World3!"
```

<br/>
<br/>

#### FastMethodOperator

<br/>

- 普通定制

> 快速定制一个方法

```cs
var action = FastMethodOperator.DefaultDomain()
             .Param<string>("str1")
             .Param(typeof(string), "str2")
             .Body("return str1+str2;")
             .Return<string>()
             .Compile<Func<string, string, string>>();

var result = action("Hello ", "World!");    //result:   "Hello World!"
```

<br/>

```cs
var delegateAction = FastMethodOperator.RandomDomain(c => c.UseSmartMode())
       .Async()
       //不指定 Param 和 Return 时，参数与返回值由 Compile 的委托类型推断，参数名为 arg1、arg2
       .Body(@"
               await Task.Delay(100);
               string result = arg1 +"" ""+ arg2;
               Console.WriteLine(result);
               return result;")
       .Compile<Func<string, string, Task<string>>>();

string result = await delegateAction?.Invoke("Hello", "World2!");   //result:   "Hello World2!"
```

<br/>
<br/>

#### DelegateOperator

> 快速实现委托

```cs
//定义一个委托
public delegate string GetterDelegate(int value);

var action = NDelegate.RandomDomain(c => c.UseSmartMode()).Delegate<GetterDelegate>("value += 101; return value.ToString();");
string result = action(1);
//result: "102"
```

<br/>
<br/>

#### FakeMethodOperator

> 快速复制方法并实现

```cs
public class Test
{
   public string Handler(string str)
   {
        return null;
   }
}
```

```cs
var action = FakeMethodOperator.RandomDomain(c => c.UseSmartMode())
             .UseMethod(typeof(Test).GetMethod("Handler"))
             .StaticMethodBody(" str += \"hello\";return str; ")
             .Compile<Func<string, string>>();

string result = action("xiao");
//result: "xiaohello"
```

`StaticMethodBody` 会复制原方法的签名，并把它生成为 `static` 方法，方法体使用传入的代码。

<br/>
<br/>
