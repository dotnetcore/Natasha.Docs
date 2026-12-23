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
  },
}

export const uiLabels = (lang: string) => labels[lang as keyof typeof labels] ?? labels['zh-CN']
