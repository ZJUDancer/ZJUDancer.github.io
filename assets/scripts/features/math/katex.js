// 项目覆盖主题的 features/math/katex.js（hugo-toha/toha v4.16.0）。
// 唯一改动：原版无条件等 DOMContentLoaded；改用 js.Batch 分包后本模块是
// 懒加载 chunk，执行时 DOMContentLoaded 可能已经触发，监听器会永远等不到。
// 参照上游 mermaid.js 的写法加 readyState 判断。其余与上游保持一致，
// 主题升级后请比对一次。
import renderMathInElement from 'katex/contrib/auto-render'
import * as params from '@params'

const defaultOptions = {
  delimiters: [
    { left: '$$', right: '$$', display: true },
    { left: '\\[', right: '\\]', display: true },
    { left: '$', right: '$', display: false },
    { left: '\\(', right: '\\)', display: false }
  ]
}

function renderMath () {
  renderMathInElement(
    document.body,
    {
      ...defaultOptions,
      ...(params.math?.katex || {})
    }
  )
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', renderMath)
} else {
  renderMath()
}