import type { ImageMetadata } from 'astro'

/** 首页、随笔列表等聚合视图中使用的统一条目结构 */
export interface ArchiveItem {
  href: string
  title: string
  published: Date
  description?: string
  /** 可选头图：本地图片带尺寸信息，远程 / public 路径为字符串 */
  cover?: ImageMetadata | string
  /** 随笔的体裁标签，如「诗歌」「散文」；文章不需要 */
  label?: string
}
