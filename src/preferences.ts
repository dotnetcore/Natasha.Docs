// 读者的宽度和配色偏好。prePaint 放进 <head>，在页面绘制前恢复上次的选择，避免闪烁。

export const WIDTH_KEY = 'natasha-content-width'
export const THEME_KEY = 'natasha-theme'

export const THEMES = ['default', 'ocean', 'sakura', 'forest'] as const

// “跟随系统”使用的配色。
export const SYSTEM_PALETTE = 'forest'

export const prePaint = `(() => {
  let width, choice
  try {
    width = localStorage.getItem('${WIDTH_KEY}')
    choice = localStorage.getItem('${THEME_KEY}')
  } catch {}
  const root = document.documentElement
  root.dataset.contentWidth = width === 'narrow' ? 'narrow' : 'wide'
  const theme = (choice || '').split('-')[0]
  root.dataset.colorTheme = ${JSON.stringify(THEMES)}.includes(theme) ? theme : '${SYSTEM_PALETTE}'
})()`
