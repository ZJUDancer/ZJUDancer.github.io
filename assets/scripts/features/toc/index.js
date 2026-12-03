// 项目覆盖主题的 features/toc/index.js（hugo-toha/toha v4.16.0）。
// 唯一改动：原版无条件等 DOMContentLoaded；改用 js.Batch 分包后本模块是
// 懒加载 chunk，执行时该事件可能已经触发。加 readyState 判断兜底。
// 其余与上游保持一致，主题升级后请比对一次。
import { getDeviceState } from '../../core'

// Toggle Table of Contents on click. Here, class "hide" open the toc
function toggleTOC () {
  const toc = document.getElementById('toc-section')
  if (toc == null) {
    return
  }

  if (toc.classList.contains('hide')) {
    toc.classList.remove('hide')
  } else {
    // if sidebar-section is open, then close it first
    const sidebar = document.getElementById('sidebar-section')
    if (sidebar != null && sidebar.classList.contains('hide')) {
      sidebar.classList.remove('hide')
    }
    // add "hide" class
    toc.classList.add('hide')
    // if it is mobile device. then scroll to top.
    const { isMobile } = getDeviceState()
    if (isMobile && toc.classList.contains('hide')) {
      document.body.scrollTop = 0
      document.documentElement.scrollTop = 0
    }
  }
  if (document.getElementById('hero-area') != null) {
    document.getElementById('hero-area').classList.toggle('hide')
  }
}

function bindTOC () {
  // bind click event to #toc-toggle in navbar-2.html
  const toggle = document.getElementById('toc-toggler')
  if (toggle) toggle.addEventListener('click', toggleTOC)

  // hide TOC when user clicks on a TOC link.
  // Only applies if it's mobile.
  const toc = document.getElementById('TableOfContents')
  if (toc) {
    toc.addEventListener('click', (event) => {
      const { isMobile } = getDeviceState()
      if (isMobile && event.target.nodeName === 'A') {
        toggleTOC()
      }
    })
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bindTOC)
} else {
  bindTOC()
}