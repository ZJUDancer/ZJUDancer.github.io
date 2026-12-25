// 文档页专用增强：Mermaid 图保留最小可读宽度、宽图横向滚动与弹窗放大。
// 只在正文包含 .mermaid 时处理；渲染失败或旧浏览器不执行模块脚本时，
// 仍回退到 override.scss 中的 max-width:100% 展示。

const MIN_SCALE = 0.82
let diagramDialog = null
let dialogOwner = null
let dialogBody = null

function supportsDialog () {
  return typeof HTMLDialogElement !== 'undefined' &&
    typeof HTMLDialogElement.prototype.showModal === 'function'
}

function ensureDiagramFrame (block) {
  if (block.parentElement && block.parentElement.classList.contains('docs-diagram-frame')) {
    return block.parentElement
  }

  const frame = document.createElement('div')
  frame.className = 'docs-diagram-frame'
  block.parentNode.insertBefore(frame, block)
  frame.appendChild(block)

  const tools = document.createElement('div')
  tools.className = 'docs-diagram-tools'
  tools.hidden = true

  const hint = document.createElement('span')
  hint.className = 'docs-diagram-hint'
  hint.textContent = '宽图可横向滚动'

  const zoom = document.createElement('button')
  zoom.type = 'button'
  zoom.className = 'docs-diagram-zoom'
  zoom.textContent = '放大查看'
  zoom.setAttribute('aria-label', '放大查看流程图')
  zoom.hidden = !supportsDialog()
  zoom.addEventListener('click', () => openDiagram(block))

  block.addEventListener('keydown', (event) => {
    if (event.target !== block) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openDiagram(block)
    }
  })

  tools.append(hint, zoom)
  frame.appendChild(tools)
  return frame
}

function sizeDiagram (block) {
  const svg = block.querySelector('svg')
  if (!svg || !svg.viewBox || !svg.viewBox.baseVal) return false
  const naturalWidth = Math.ceil(svg.viewBox.baseVal.width)
  const availableWidth = block.clientWidth
  if (!naturalWidth || !availableWidth) return false

  // 能把整图放进容器时缩小到容器宽度；否则最多缩到 82%，剩余宽度通过滚动查看。
  const targetWidth = Math.max(
    Math.min(naturalWidth, availableWidth),
    Math.ceil(naturalWidth * MIN_SCALE)
  )

  svg.style.width = `${targetWidth}px`
  svg.style.maxWidth = 'none'
  svg.style.height = 'auto'

  const scrollable = targetWidth > availableWidth + 2
  block.classList.toggle('is-scrollable', scrollable)
  if (scrollable) {
    block.tabIndex = 0
    block.setAttribute('role', 'group')
    block.setAttribute('aria-label', `宽幅流程图，当前以约 ${Math.round((targetWidth / naturalWidth) * 100)}% 比例显示，可横向滚动，按回车放大查看`)
  } else {
    block.removeAttribute('tabindex')
    block.removeAttribute('role')
    block.removeAttribute('aria-label')
  }

  const frame = ensureDiagramFrame(block)
  frame.querySelector('.docs-diagram-tools').hidden = !scrollable
  return true
}

function getDiagramDialog () {
  if (diagramDialog) return diagramDialog

  diagramDialog = document.createElement('dialog')
  diagramDialog.className = 'docs-diagram-dialog'
  diagramDialog.setAttribute('aria-labelledby', 'docs-diagram-dialog-title')

  const head = document.createElement('div')
  head.className = 'docs-diagram-dialog-head'

  const title = document.createElement('strong')
  title.id = 'docs-diagram-dialog-title'
  title.textContent = '流程图放大查看'

  const actions = document.createElement('div')
  actions.className = 'docs-diagram-dialog-actions'

  const fit = document.createElement('button')
  fit.type = 'button'
  fit.dataset.action = 'fit'
  fit.textContent = '适应窗口'

  const close = document.createElement('button')
  close.type = 'button'
  close.dataset.action = 'close'
  close.textContent = '关闭'

  actions.append(fit, close)
  head.append(title, actions)

  dialogBody = document.createElement('div')
  dialogBody.className = 'docs-diagram-dialog-body'
  dialogBody.tabIndex = 0
  dialogBody.setAttribute('aria-label', '放大后的流程图，可滚动查看')

  diagramDialog.append(head, dialogBody)
  document.body.appendChild(diagramDialog)

  actions.addEventListener('click', (event) => {
    const action = event.target.closest('button')?.dataset.action
    if (action === 'close') diagramDialog.close()
    if (action === 'fit') toggleDialogFit()
  })

  diagramDialog.addEventListener('click', (event) => {
    if (event.target === diagramDialog) diagramDialog.close()
  })

  diagramDialog.addEventListener('close', () => {
    const svg = dialogBody.querySelector('svg')
    if (svg && dialogOwner) {
      dialogOwner.appendChild(svg)
      sizeDiagram(dialogOwner)
    }
    dialogBody.replaceChildren()
    dialogOwner = null
    diagramDialog.dataset.mode = 'original'
  })

  return diagramDialog
}

function toggleDialogFit () {
  if (!diagramDialog || !dialogBody) return
  const svg = dialogBody.querySelector('svg')
  if (!svg) return
  const naturalWidth = Number(diagramDialog.dataset.naturalWidth)
  const fitButton = diagramDialog.querySelector('[data-action="fit"]')
  const isFit = diagramDialog.dataset.mode === 'fit'

  if (isFit) {
    svg.style.width = `${naturalWidth}px`
    svg.style.maxWidth = 'none'
    diagramDialog.dataset.mode = 'original'
    fitButton.textContent = '适应窗口'
  } else {
    svg.style.width = '100%'
    svg.style.maxWidth = '100%'
    diagramDialog.dataset.mode = 'fit'
    fitButton.textContent = '原始大小'
  }
  dialogBody.scrollTop = 0
  dialogBody.scrollLeft = 0
}

function openDiagram (block) {
  if (!supportsDialog()) return
  const svg = block.querySelector('svg')
  if (!svg) return

  const dialog = getDiagramDialog()
  const naturalWidth = Math.ceil(svg.viewBox.baseVal.width)
  dialogOwner = block
  dialog.dataset.naturalWidth = naturalWidth
  dialog.dataset.mode = 'original'
  dialog.querySelector('[data-action="fit"]').textContent = '适应窗口'

  svg.style.width = `${naturalWidth}px`
  svg.style.maxWidth = 'none'
  dialogBody.appendChild(svg)
  dialog.showModal()
  dialogBody.scrollTop = 0
  dialogBody.scrollLeft = 0
}

function scanDiagrams () {
  if (!document.body.classList.contains('type-docs')) return
  const blocks = document.querySelectorAll('#post-content .mermaid')
  blocks.forEach((block) => {
    if (block.dataset.docsDiagramReady === 'true') return
    if (sizeDiagram(block)) {
      block.dataset.docsDiagramReady = 'true'
      return
    }
    if (block.dataset.docsDiagramWatching === 'true') return
    block.dataset.docsDiagramWatching = 'true'

    // Mermaid 懒加载 chunk 完成渲染后会把 SVG 写进容器，监听这一次变化。
    const observer = new MutationObserver(() => {
      if (!sizeDiagram(block)) return
      block.dataset.docsDiagramReady = 'true'
      delete block.dataset.docsDiagramWatching
      observer.disconnect()
    })
    observer.observe(block, { childList: true, subtree: true })
  })
}

function initDocsSpy () {
  const links = [...document.querySelectorAll('#toc-section .toc a[href^="#"], .docs-mobile-toc a[href^="#"]')]
  if (!links.length) return

  const targets = links.map((link) => {
    let id = link.hash.slice(1)
    try { id = decodeURIComponent(id) } catch {}
    return { link, target: document.getElementById(id) }
  }).filter((item) => item.target)
  if (!targets.length) return

  let ticking = false
  const update = () => {
    ticking = false
    const nav = document.getElementById('top-navbar')
    const offset = (nav ? nav.getBoundingClientRect().bottom : 0) + 80
    let current = targets[0].target
    for (const item of targets) {
      if (item.target.getBoundingClientRect().top <= offset) current = item.target
      else break
    }
    targets.forEach(({ link, target }) => {
      const active = target === current
      link.classList.toggle('active', active)
      if (active) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  const requestUpdate = () => {
    if (ticking) return
    ticking = true
    window.requestAnimationFrame(update)
  }

  window.addEventListener('scroll', requestUpdate, { passive: true })
  window.addEventListener('resize', requestUpdate, { passive: true })
  update()
}

function initDocs () {
  scanDiagrams()
  initDocsSpy()
  window.addEventListener('load', scanDiagrams, { once: true })

  let resizeTimer
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      document.querySelectorAll('#post-content .mermaid').forEach((block) => {
        if (block.dataset.docsDiagramReady === 'true' && block.querySelector('svg')) {
          sizeDiagram(block)
        }
      })
    }, 150)
  })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDocs, { once: true })
} else {
  initDocs()
}
