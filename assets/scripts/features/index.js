// 项目覆盖主题的 features/index.js（hugo-toha/toha v4.16.0）。
// 主题原版只按构建期开关决定加载什么，mermaid / KaTeX 这类重库会在每个页面
// 都执行加载；这里在开关之外加一层「页面里是否真有对应内容」的运行时判断，
// 配合 helpers/script-bundle.html 里开启的 esbuild splitting，让它们成为
// 按需 fetched 的懒加载 chunk：
//   - TOC：只有生成了 #TableOfContents 的页面才加载；
//   - mermaid：只有页面里真有 .mermaid 容器才加载；
//   - KaTeX：公式目前只出现在文档页（body 带 type-docs 类）。
// 其余开关保持主题原样。主题升级后请比对一次上游文件。
if (process.env.FEATURE_VIDEOPLAYER === '1') {
  import('./videoplayer')
}

if (process.env.FEATURE_TOC === '1' && document.getElementById('TableOfContents')) {
  import('./toc')
}

if (process.env.FEATURE_DARKMODE === '1') {
  import('./darkmode')
}

if (process.env.FEATURE_THEME === '1') {
  import('./theme')
}

if (process.env.FEATURE_FLOWCHART === '1' && document.querySelector('.mermaid')) {
  import('./flowchart')
}

if (process.env.FEATURE_SYNTAXHIGHLIGHT === '1') {
  import('./syntaxhighlight')
}

if (process.env.FEATURE_MATH === '1' && document.body.classList.contains('type-docs')) {
  import('./math')
}

// 文档页专用：Mermaid 宽图保持可读宽度，并支持横向滚动/弹窗放大。
if (document.body.classList.contains('type-docs')) {
  import('./docs')
}

if (process.env.FEATURE_EMBEDPDF === '1') {
  import('./embedpdf')
}

if (process.env.FEATURE_COPYCODEBUTTON === '1') {
  import('./copyCode')
}

if (process.env.FEATURE_ANALYTICS === '1') {
  import('./analytics')
}
