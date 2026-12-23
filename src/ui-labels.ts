// 自定义组件的界面文字。以后增加语言时，在这里按 lang 加一项。
const labels = {
  'zh-CN': {
    contentWidth: '内容宽度',
    wide: '宽',
    narrow: '窄',
    zoomImage: '放大图片',
    closeImage: '关闭',
    followSystem: '跟随系统',
    themes: { default: '原版', ocean: '海洋', sakura: '樱花', forest: '森林' },
    stage: {
      copy: '复制代码',
      copied: '已复制',
      play: '播放动画',
      pause: '暂停动画',
      timeline: '动画时间轴',
      compiler: 'Roslyn 编译',
      collectible: '可回收的加载上下文',
      assembly: '程序集',
      delegate: '委托',
      released: '引用已释放',
      collected: 'GC 回收了整个域',
      console: '控制台',
      steps: [
        { name: '源码', caption: '动态逻辑就是一段 C# 字符串。' },
        { name: '编译', caption: 'Roslyn 编译这段源码。智能模式会合并引用和 using，并做语义检查。' },
        { name: '装载', caption: '程序集装进随机命名的加载上下文，再从里面取出委托。' },
        { name: '执行', caption: '像普通方法一样调用委托，拿到返回值。' },
        { name: '卸载', caption: '调用 Dispose()。引用全部释放后，GC 回收整个域。' },
      ],
    },
  },
}

export const uiLabels = (lang: string) => labels[lang as keyof typeof labels] ?? labels['zh-CN']
