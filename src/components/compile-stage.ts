// 首页的编译舞台。整个画面是时间 t 的函数：render(t) 不依赖上一帧，所以能暂停、拖动和跳转。

type Point = { x: number; y: number }
type Box = Point & { w: number; h: number }
type Flyer = { element: HTMLElement; text: string; kind: string }

const clamp = (value: number) => Math.min(1, Math.max(0, value))
// 把 value 在 [from, to] 内的进度换成 0 到 1。
const span = (value: number, from: number, to: number) => clamp((value - from) / (to - from))
const easeOut = (x: number) => 1 - (1 - x) ** 4
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
// 欠阻尼弹簧：越过目标一点再落稳。
const spring = (x: number) => (x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(8 * x))
const lerp = (a: number, b: number, x: number) => a + (b - a) * x
const center = (box: Box): Point => ({ x: box.x + box.w / 2, y: box.y + box.h / 2 })

function bezier(a: Point, b: Point, c: Point, d: Point, x: number): Point {
  const y = 1 - x
  const w = [y * y * y, 3 * y * y * x, 3 * y * x * x, x * x * x]
  return {
    x: w[0] * a.x + w[1] * b.x + w[2] * c.x + w[3] * d.x,
    y: w[0] * a.y + w[1] * b.y + w[2] * c.y + w[3] * d.y,
  }
}

const randomName = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (byte) => byte.toString(16).padStart(2, '0')).join('') + '…'

const CELL = 12
const GAP = 5
const PER_ROW = 9
// 播完一轮后停在结尾的秒数。
const HOLD = 1.2

class CompileStage extends HTMLElement {
  private $ = <T extends Element = HTMLElement>(selector: string) => this.querySelector<T>(selector)!
  private $$ = <T extends Element = HTMLElement>(selector: string) => [...this.querySelectorAll<T>(selector)]

  private body = this.$('.body')
  private canvas = this.$<HTMLCanvasElement>('canvas')
  private context = this.canvas.getContext('2d')
  private range = this.$<HTMLInputElement>('input')
  private playButton = this.$<HTMLButtonElement>('.play')
  private stepButtons = this.$$<HTMLButtonElement>('.steps button')
  private captions = this.$$('.captions li')
  private lines = this.$$('.line')
  private chars = this.$$('pre i')
  private flyers: Flyer[] = this.$$('[data-fly]').map((element) => ({ element, text: element.textContent!, kind: element.dataset.fly! }))

  private durations = this.stepButtons.map((button) => Number(button.dataset.duration))
  private starts = this.durations.map((_, index) => this.durations.slice(0, index).reduce((sum, value) => sum + value, 0))
  private total = this.durations.reduce((sum, value) => sum + value, 0)

  private motion = matchMedia('(prefers-reduced-motion: reduce)')
  private time = 0
  private playing = false
  private visible = false
  private frame = 0
  private last = 0
  private phase = -1
  private typed = -1
  private stale = true
  private boxes: Record<'gate' | 'cells' | 'method' | 'handle' | 'output', Box> | null = null
  private origins: Box[] = []
  private colors: Record<string, string> = {}
  private font = ''

  connectedCallback() {
    this.range.max = String(this.total)
    this.range.addEventListener('input', () => {
      this.pause()
      this.seek(Number(this.range.value))
    })
    this.playButton.addEventListener('click', () => {
      if (this.playing) return this.pause()
      if (this.time >= this.total) this.restart()
      this.play()
    })
    this.stepButtons.forEach((button, index) =>
      button.addEventListener('click', () => {
        // 减少动态效果时直接停在这一阶段结束的画面。
        if (this.motion.matches) {
          this.pause()
          return this.seek(this.starts[index] + this.durations[index] - 0.01)
        }
        this.seek(this.starts[index])
        this.play()
      }),
    )
    this.bindCopy()
    this.syncButton()

    const invalidate = () => {
      this.stale = true
      this.render()
    }
    new ResizeObserver(invalidate).observe(this.body)
    this.$('pre').addEventListener('scroll', invalidate, { passive: true })
    new MutationObserver(invalidate).observe(document.documentElement, { attributeFilter: ['data-theme', 'data-color-theme'] })
    void document.fonts.ready.then(invalidate)

    new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting
      this.schedule()
    }).observe(this)

    this.motion.addEventListener('change', () => this.motion.matches && this.pause())
    if (this.motion.matches) this.seek(this.starts[4] - 0.01)
    else this.play()
    this.render()
  }

  private bindCopy() {
    const button = this.$<HTMLButtonElement>('.copy')
    const label = button.textContent!
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(this.$('pre code').textContent!)
      } catch {
        // 没有剪贴板权限时选中代码，让读者自己复制。
        return getSelection()?.selectAllChildren(this.$('pre code'))
      }
      button.textContent = this.dataset.copied!
      setTimeout(() => (button.textContent = label), 2000)
    })
  }

  private play() {
    this.playing = true
    this.syncButton()
    this.schedule()
  }

  private pause() {
    this.playing = false
    this.syncButton()
  }

  private syncButton() {
    this.playButton.classList.toggle('playing', this.playing)
    this.playButton.setAttribute('aria-label', (this.playing ? this.playButton.dataset.pause : this.playButton.dataset.play)!)
  }

  private seek(time: number) {
    this.time = time
    this.render()
  }

  private restart() {
    this.time = 0
    for (const element of this.$$('[data-id]')) element.textContent = (element.dataset.id === 'context' ? 'N' : '') + randomName()
    this.stale = true
  }

  private schedule() {
    if (this.frame || !this.playing || !this.visible) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.frame = 0
    if (!this.playing || !this.visible) return
    // 帧时间戳可能早于 schedule 里记下的时刻，不能让 t 倒退到 0 以下。
    this.time += Math.max(0, Math.min(0.05, (now - this.last) / 1000))
    this.last = now
    if (this.time > this.total + HOLD) this.restart()
    this.render()
    this.frame = requestAnimationFrame(this.tick)
  }

  private measure() {
    const origin = this.body.getBoundingClientRect()
    const box = (element: Element): Box => {
      const rect = element.getBoundingClientRect()
      return { x: rect.left - origin.left, y: rect.top - origin.top, w: rect.width, h: rect.height }
    }
    this.boxes = {
      gate: box(this.$('.gate')),
      cells: box(this.$('.cells')),
      method: box(this.$('.method')),
      handle: box(this.$('.handle')),
      output: box(this.$('.output code')),
    }
    this.origins = this.flyers.map((flyer) => box(flyer.element))

    const ratio = window.devicePixelRatio || 1
    this.canvas.width = Math.round(origin.width * ratio)
    this.canvas.height = Math.round(origin.height * ratio)
    this.context?.setTransform(ratio, 0, 0, ratio, 0, 0)

    const style = getComputedStyle(this)
    const color = (name: string) => style.getPropertyValue(name).trim()
    this.colors = {
      p: color('--sl-color-gray-2'),
      k: color('--sl-color-purple-high'),
      t: color('--sl-color-blue-high'),
      m: color('--sl-color-orange-high'),
      s: color('--sl-color-green-high'),
      accent: color('--sl-color-text-accent'),
      strong: color('--sl-color-white'),
    }
    this.font = getComputedStyle(this.$('pre')).fontFamily
    this.stale = false
  }

  private render() {
    const time = Math.min(this.time, this.total)
    const phase = this.starts.findLastIndex((start) => time >= start)
    const [source, compile, load, run, unload] = this.starts.map((start, index) => span(time, start, start + this.durations[index]))

    if (phase !== this.phase) {
      this.phase = phase
      for (const line of this.lines) line.classList.toggle('on', line.dataset.steps!.split(' ').includes(String(phase)))
      this.stepButtons.forEach((button, index) => (index === phase ? button.setAttribute('aria-current', 'step') : button.removeAttribute('aria-current')))
      this.captions.forEach((caption, index) => caption.classList.toggle('on', index === phase))
    }

    const typed = Math.round(span(source, 0.05, 0.85) * this.chars.length)
    if (typed !== this.typed) {
      this.typed = typed
      this.chars.forEach((char, index) => char.classList.toggle('pending', index >= typed))
    }

    this.range.value = String(time)
    this.range.setAttribute('aria-valuetext', this.captions[phase].dataset.name!)

    const released = unload > 0.18
    this.$('.gate').classList.toggle('on', phase === 1)
    this.$('.method').classList.toggle('on', run > 0.34 && run < 0.7)
    this.$('.handle').classList.toggle('free', released)
    const set = (name: string, value: number) => this.style.setProperty(name, value.toFixed(3))
    set('--fill', compile)
    set('--alive', lerp(0.3, 1, easeOut(span(compile, 0, 0.3))) * (1 - span(unload, 0.3, 0.7)))
    set('--built', lerp(0.15, 1, easeOut(span(load, 0.2, 0.7))))
    set('--collected', easeOut(span(unload, 0.7, 0.9)))
    set('--held', released ? 0.75 : lerp(0.25, 1, easeOut(span(load, 0.65, 0.9))))
    set('--printed', span(run, 0.82, 0.92))

    this.draw(compile, load, run, unload)
  }

  private draw(compile: number, load: number, run: number, unload: number) {
    if (this.stale || !this.boxes) this.measure()
    const context = this.context
    const boxes = this.boxes!
    if (!context) return
    context.clearRect(0, 0, this.canvas.width, this.canvas.height)
    context.textBaseline = 'middle'
    context.textAlign = 'center'

    const gate = center(boxes.gate)
    const count = this.flyers.length

    this.flyers.forEach((flyer, index) => {
      const order = index / count
      const color = this.colors[flyer.kind]
      const origin = center(this.origins[index])
      const slot = {
        x: boxes.cells.x + (index % PER_ROW) * (CELL + GAP) + CELL / 2,
        y: boxes.cells.y + Math.floor(index / PER_ROW) * (CELL + GAP) + CELL / 2,
      }

      // 编译：源码里的词离开原位，带着残影飞进编译器，途中收缩成方块。
      const flight = span(compile, 0.04 + order * 0.46, 0.44 + order * 0.46)
      if (flight > 0 && flight < 1) {
        for (let ghost = 3; ghost >= 0; ghost--) {
          const x = easeInOut(clamp(flight - ghost * 0.045))
          const at = bezier(origin, { x: lerp(origin.x, gate.x, 0.3), y: origin.y - 90 }, { x: gate.x - 110, y: gate.y + 50 }, gate, x)
          context.globalAlpha = (ghost ? 0.22 / ghost : 1) * (1 - span(x, 0.92, 1))
          context.fillStyle = color
          if (x < 0.7) {
            context.font = `${lerp(13, 9, x)}px ${this.font}`
            context.fillText(flyer.text, at.x, at.y)
          } else {
            context.fillRect(at.x - 4, at.y - 4, 8, 8)
          }
        }
      }

      // 装载：方块从编译器落进程序集。卸载：带着各自的速度散开下坠。
      const landing = span(load, order * 0.45, 0.45 + order * 0.45)
      if (landing <= 0) return
      const fall = span(unload, 0.28 + (index % 5) * 0.035, 0.82 + (index % 4) * 0.045)
      if (fall >= 1) return
      const x = lerp(gate.x, slot.x, spring(landing)) + Math.sin(index * 12.9898) * 90 * fall
      const y = lerp(gate.y, slot.y, spring(landing)) + (Math.cos(index * 78.233) * 70 - 60) * fall + 220 * fall * fall
      context.save()
      context.translate(x, y)
      context.rotate(fall * Math.sin(index * 4.1) * 5)
      context.globalAlpha = Math.min(1, landing * 4) * (1 - fall)
      context.fillStyle = color
      context.fillRect(-CELL / 2, -CELL / 2, CELL, CELL)
      context.restore()
    })

    // 委托：宿主程序持有的、指向域内方法的引用。
    const bound = easeOut(span(load, 0.65, 0.95))
    const cut = span(unload, 0.1, 0.4)
    // 释放后胶囊里的文字变宽或变窄，右缘不动，所以从右缘量起。
    const from = { x: boxes.handle.x + boxes.handle.w - 60, y: boxes.handle.y }
    const to = { x: boxes.method.x + boxes.method.w, y: boxes.method.y + boxes.method.h / 2 }
    const along = (x: number) => bezier(from, { x: from.x, y: lerp(from.y, to.y, 0.6) }, { x: from.x, y: to.y }, to, x)
    if (bound > 0 && cut < 1) {
      context.globalAlpha = 1 - cut
      context.strokeStyle = this.colors.accent
      context.lineWidth = 1.5
      // 断开时两截从中点向两端缩回。
      for (const [start, end] of [
        [0, Math.min(bound, 0.5 - cut / 2)],
        [0.5 + cut / 2, bound],
      ]) {
        if (end <= start) continue
        context.beginPath()
        for (let step = 0; step <= 16; step++) {
          const at = along(lerp(start, end, step / 16))
          if (step) context.lineTo(at.x, at.y)
          else context.moveTo(at.x, at.y)
        }
        context.stroke()
      }
    }

    // 执行：调用沿引用进入 Say()，返回值飞到控制台。
    const call = span(run, 0.08, 0.38)
    if (call > 0 && call < 1) {
      const at = along(easeInOut(call))
      context.globalAlpha = 1
      context.fillStyle = this.colors.accent
      context.beginPath()
      context.arc(at.x, at.y, 6, 0, Math.PI * 2)
      context.fill()
    }
    const back = span(run, 0.42, 0.86)
    if (back > 0 && back < 1) {
      const start = center(boxes.method)
      const end = center(boxes.output)
      const at = bezier(start, { x: start.x + 180, y: start.y }, { x: end.x + 180, y: end.y }, end, easeInOut(back))
      context.globalAlpha = 1
      context.fillStyle = this.colors.strong
      context.font = `${lerp(17, 13, back)}px ${this.font}`
      context.fillText('Hello World!', at.x, at.y)
    }
    context.globalAlpha = 1
  }
}

customElements.define('compile-stage', CompileStage)
