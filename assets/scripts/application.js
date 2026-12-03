// 项目覆盖主题的 scripts/application.js（hugo-toha/toha v4.16.0）。
// 唯一改动：去掉 '@fortawesome/fontawesome-free/js/all' 的 JS 版图标。
// 原因：FA 的 JS bootstrap 在生产构建（NODE_ENV=production）下出错会被
// 其内部 bunker 静默吞掉，图标整站不渲染；且 JS 版约 1.4MB 原始体积，
// 与 webfont CSS 功能重复。图标改由 override.scss 引入的 FA webfont CSS
// 渲染（见 assets/styles/override.scss 顶部），体积更小也不依赖 JS 启动。
// 其余与上游保持一致，主题升级后请比对一次。
// 模块包成功执行的标志：放在第一行。script-bundle.html 里的传统内联兜底脚本
// 在 DOMContentLoaded 时检查它——微信内置浏览器（X5 等旧内核）可能完全不执行
// type="module" 脚本，届时由兜底脚本接管导航展开/下拉/侧栏/滚动换色。
window.__zjudancerApp = true;

import 'popper.js'
import 'bootstrap'
import feather from 'feather-icons'

import './core'
import './features'
import './sections'
import './pages'

feather.replace();