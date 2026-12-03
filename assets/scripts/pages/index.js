// 项目覆盖主题的 pages/index.js（hugo-toha/toha v4.16.0）。
// 本站没有笔记（notes）和站内搜索页，裁掉 note / search（后者引入 fuse.js）。
// 保留 single（文档正文 #post-content 的标题锚点）和 home（首页打字轮播，
// 内部有 DOM 判断，非首页不会执行）。主题升级后请比对一次上游文件。
import './single'
import './home'