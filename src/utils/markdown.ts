import { marked } from 'marked'

marked.setOptions({
  gfm: true,
  // 与站点正文一致：单个换行也换行
  breaks: true,
})

/** 渲染 Markdown 片段（用于 description 等短文本） */
export const renderMarkdown = (value?: string): string => {
  if (!value?.trim()) return ''
  return marked.parse(value, { async: false }) as string
}

/** 渲染行内 Markdown，不产生 <p> 等块级包裹 */
export const renderInlineMarkdown = (value?: string): string => {
  if (!value?.trim()) return ''
  return marked.parseInline(value, { async: false }) as string
}

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
}

const stripTags = (html: string) =>
  html
    .replace(/<br\s*\/?>/gi, ' ')
    // 块级元素之间补空格，行内标签（strong、em、code、a）直接去掉
    .replace(/<\/(?:p|div|li|h[1-6]|blockquote|pre|tr|td|th|table|ul|ol|figure|figcaption)>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, entity => ENTITIES[entity] ?? entity)
    .replace(/\s+/g, ' ')
    .trim()

/** 把 Markdown 转成纯文本，用于 RSS 等不支持 HTML 的场景 */
export const markdownToText = (value?: string): string | undefined => {
  if (!value?.trim()) return undefined
  return stripTags(renderMarkdown(value)) || undefined
}
