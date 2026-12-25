#!/usr/bin/env node
// 文档发布的轻量门禁：不依赖第三方包，随 mise / CI 的 build 任务运行。
// 重点拦截：缺失元数据、公开凭据、明显草稿占位、失效语法与错误的站内链接。

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const docsRoot = path.join(repoRoot, 'content', 'docs')
const errors = []
let checked = 0

function walk (dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (entry.name.endsWith('.md')) out.push(full)
  }
  return out.sort()
}

function rel (file) {
  return path.relative(repoRoot, file).replaceAll('\\', '/')
}

function addError (file, line, message) {
  const suffix = line ? `:${line}` : ''
  errors.push(`${rel(file)}${suffix}  ${message}`)
}

function field (fm, key) {
  const match = fm.match(new RegExp(`^${key}:\\s*(.*?)\\s*$`, 'm'))
  if (!match) return ''
  return match[1].replace(/^["']|["']$/g, '').trim()
}

function parseAliases (fm) {
  const inline = field(fm, 'aliases')
  if (inline.startsWith('[')) {
    return inline.replace(/^\[|\]$/g, '').split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean)
  }
  const block = fm.match(/^aliases:\s*\n((?:\s+-\s+.+\n?)+)/m)
  if (!block) return []
  return block[1].split('\n').map(line => line.replace(/^\s*-\s*/, '').trim().replace(/^["']|["']$/g, '')).filter(Boolean)
}

function stripInlineCode (line) {
  return line
    .replace(/(`+)([^`]*?)\1/g, '')
    .replace(/\]\([^)]*\)/g, ']')
}

function normaliseRoute (route) {
  let clean = route.split('#')[0].split('?')[0]
  if (!clean.startsWith('/')) clean = `/${clean}`
  if (!clean.endsWith('/')) clean += '/'
  return clean
}

const files = walk(docsRoot)
const pages = []
const routes = new Set()
const aliases = new Set()

for (const file of files) {
  let source = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  if (source.charCodeAt(0) === 0xFEFF) source = source.slice(1)
  const fmMatch = source.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)
  const fm = fmMatch ? fmMatch[1] : ''
  const bodyStart = fmMatch ? source.slice(fmMatch[0].length) : source
  const base = path.basename(file)
  const isIndex = base === '_index.md'
  const draft = field(fm, 'draft') === 'true'
  const page = { file, fm, body: bodyStart, isIndex, draft }

  if (isIndex) {
    const dir = path.dirname(path.relative(docsRoot, file)).replaceAll('\\', '/')
    const route = dir === '.' ? '/docs/' : `/docs/${dir}/`
    if (!draft) routes.add(route)
    for (const alias of parseAliases(fm)) {
      aliases.add(normaliseRoute(alias))
      if (!draft) routes.add(normaliseRoute(alias))
    }
  } else {
    checked++
    const dir = path.dirname(path.relative(docsRoot, file)).replaceAll('\\', '/')
    if (!draft) routes.add(`/docs/${dir}/`)
    for (const alias of parseAliases(fm)) {
      aliases.add(normaliseRoute(alias))
      if (!draft) routes.add(normaliseRoute(alias))
    }

    for (const key of ['lastUpdated', 'maintainer', 'appliesTo', 'docStatus']) {
      if (!field(fm, key)) addError(file, 1, `front matter 缺少 ${key}`)
    }
    const updated = field(fm, 'lastUpdated')
    if (updated && !/^\d{4}-\d{2}-\d{2}$/.test(updated)) {
      addError(file, 1, 'lastUpdated 需使用 YYYY-MM-DD')
    }
    const status = field(fm, 'docStatus')
    if (status && !['review', 'draft'].includes(status)) {
      addError(file, 1, `docStatus 只能是 review 或 draft（当前为 ${status}）`)
    }
    if (field(fm, 'maintainer') === '已确认') addError(file, 1, '不要用“已确认”占位，维护人须写具体责任主体')
  }
  pages.push(page)
}

const placeholderPatterns = [
  [/截图提示|此处可插入|文档维护中|仍在维护/, '仍有未清理的占位提示'],
  [/\?\?\?\s*\*?\*?|\?\?\?/, '仍有 ??? 等草稿标记'],
  [/（存疑）|\(存疑\)/, '仍有“存疑”标记，请改为待确认说明'],
  [/未提交的更改|包含 Git 冲突标记/, '不应公开临时工作现场说明']
]

for (const page of pages) {
  const { file, fm, body, isIndex, draft } = page
  const lines = body.split('\n')
  const flags = new Array(lines.length).fill(false)
  let fence = null
  let fenceStart = 0
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const m = line.match(/^\s*(`{3,}|~{3,})/)
    if (m) {
      if (!fence) {
        fence = { char: m[1][0], len: m[1].length }
        fenceStart = i + 1
        flags[i] = true
      } else if (m[1][0] === fence.char && m[1].length >= fence.len) {
        flags[i] = true
        fence = null
      } else {
        flags[i] = true
      }
      continue
    }
    if (fence) flags[i] = true
  }
  if (fence) addError(file, fenceStart, '代码围栏未闭合')

  if (!isIndex) {
    const headings = []
    for (let i = 0; i < lines.length; i++) {
      const lineNo = i + 1
      const line = lines[i]
      if (!draft) {
        const privateIp = line.match(/\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/)
        if (privateIp) addError(file, lineNo, `公开文档不应写入具体内网 IP：${privateIp[0]}`)

        const assignmentRe = /(?:密码|口令|password|passwd)\s*(?:为|是)?\s*[:：=]\s*["'`]?([^"'`\s]+)/gi
        let assignment
        while ((assignment = assignmentRe.exec(line)) !== null) {
          const value = assignment[1]
          if (/[<>{}$]|待确认|向.{0,8}(?:获取|确认)|负责人|请向|请勿|不要|不得|不记录|占位|模板|示例|留空|为空/.test(value)) continue
          addError(file, lineNo, '疑似在公开文档写入口令字面量，请改为占位符或向负责队员获取的说明')
        }
      }

      if (flags[i]) continue
      const plain = stripInlineCode(line)

      const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/)
      if (heading) {
        const text = heading[2].replace(/[`*_[\]]/g, '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim()
        if (text) headings.push({ text, line: lineNo })
      }

      if (!draft) {
        if (/==[^=\s][^=\n]*==/.test(plain)) addError(file, lineNo, '不支持 ==高亮== 语法，会原样显示')
        if (/<\s*https?:\/\/[^>]*[^\x00-\x7F][^>]*>/.test(line) || /<\s*https?:\/\/[^>]*\s[^>]*>/.test(line)) {
          addError(file, lineNo, '尖括号自动链接里含有空格或非 ASCII 字符，会把说明文字并入 URL')
        }
        if (/^ {0,3}-{2,}\s*$/.test(line)) {
          const prev = i - 1
          if (prev >= 0 && !flags[prev]) {
            const p = lines[prev].trim()
            const isBlockStart = /^(#|[-*+]\s|>|<|!\[|\||\d+[.)]\s|---+$|===+$)/.test(p)
            if (p && !isBlockStart) addError(file, lineNo, '分隔线紧贴普通段落，会把上一行变成未预期的 Setext 标题（请空一行）')
          }
        }
        if (/^--(?=[^\s-])/.test(line.trim())) addError(file, lineNo, '以 -- 开头的伪子项不会渲染为列表')
        for (const [re, msg] of placeholderPatterns) {
          if (re.test(line)) addError(file, lineNo, msg)
        }
      }

      for (const m of line.matchAll(/<img\b[^>]*\balt=["']([^"']*)["'][^>]*>/gi)) {
        const alt = m[1].trim()
        if (!alt || /^image(?:[-_ ]?\d+)?$/i.test(alt)) addError(file, lineNo, 'HTML 图片缺少有意义的 alt 文本')
      }
      for (const m of line.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)) {
        if (!m[1].trim()) addError(file, lineNo, 'Markdown 图片缺少 alt 文本')
      }

      for (const m of line.matchAll(/\]\((\/docs\/[^)\s]+)\)/g)) {
        const target = normaliseRoute(m[1])
        if (!target.startsWith('/docs/')) continue
        // 校验推迟到所有页面收集完成之后
        page.links = page.links || []
        page.links.push({ target, line: lineNo })
      }
    }

    if (!draft) {
      const seen = new Map()
      for (const h of headings) {
        if (!h.text || h.text.length < 2) continue
        if (seen.has(h.text)) {
          addError(file, h.line, `标题“${h.text}”与第 ${seen.get(h.text)} 行重复，右侧目录会出现同名项`)
        } else {
          seen.set(h.text, h.line)
        }
      }

      const referenced = new Set()
      for (let i = 0; i < lines.length; i++) {
        if (flags[i]) continue
        for (const m of lines[i].matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
          referenced.add(decodeURIComponent(m[1].split(/[?#]/)[0]))
        }
        for (const m of lines[i].matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)) {
          referenced.add(decodeURIComponent(m[1].split(/[?#]/)[0]))
        }
      }
      for (const src of referenced) {
        if (/^(https?:)?\/\//i.test(src) || src.startsWith('data:')) continue
        if (!fs.existsSync(path.resolve(path.dirname(file), src))) {
          addError(file, 1, `正文引用的本地图片不存在：${src}`)
        }
      }
      const bundleFiles = fs.readdirSync(path.dirname(file), { withFileTypes: true })
        .filter(entry => entry.isFile() && /\.(webp|png|jpe?g|gif|svg)$/i.test(entry.name))
        .map(entry => entry.name)
      for (const asset of bundleFiles) {
        if (!referenced.has(asset)) {
          addError(file, 1, `page bundle 中的图片未被正文引用，仍可能被发布：${asset}`)
        }
      }
    }
  }
}

for (const page of pages) {
  for (const link of page.links || []) {
    if (!routes.has(link.target) && !aliases.has(link.target)) {
      addError(page.file, link.line, `站内链接目标不存在：${link.target}`)
    }
  }
}

if (errors.length) {
  console.error(`docs 检查未通过，共 ${errors.length} 个问题（已检查 ${checked} 篇正文）：`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

console.log(`docs 检查通过：${checked} 篇正文，${routes.size} 个公开路由，${aliases.size} 个别名。`)
