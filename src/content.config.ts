import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import type { ImageFunction } from 'astro/content/config';

/**
 * 时间字段统一按北京时间（UTC+8）解析。
 * 支持：
 *   published: 2026-11-27 20:35
 *   published: 2026-11-27
 *   published: 2026-11-27T20:35:00+08:00
 */
const dateField = z
  .union([z.string(), z.date()])
  .transform((value, ctx) => {
    if (value instanceof Date) return value;

    const raw = value.trim();
    if (!raw) {
      ctx.addIssue({ code: 'custom', message: '时间不能为空' });
      return z.NEVER;
    }

    // 只有日期时补上 00:00；没有时区信息时按北京时间处理
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw} 00:00` : raw;
    const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);
    const iso = normalized.replace(' ', 'T') + (hasZone ? '' : '+08:00');
    const date = new Date(iso);

    if (Number.isNaN(date.getTime())) {
      ctx.addIssue({ code: 'custom', message: `无法解析时间：${raw}` });
      return z.NEVER;
    }

    return date;
  });

/**
 * 可选头图：
 *   cover: ./covers/x.jpg      → 相对 Markdown 文件，构建时自动优化尺寸
 *   cover: /images/x.jpg      → public 目录下的站内路径，原样使用
 *   cover: https://.../x.jpg  → 远程图片，原样使用
 * 以 ./ 或 ../ 开头交给 Astro 的 image() 处理；其余必须是站内绝对路径或完整网址。
 */
const coverField = (image: ImageFunction) =>
  z.union([
    z.string().refine((value) => /^(\/|https?:\/\/|data:)/i.test(value), {
      message: '头图路径需以 ./（本地图片）、/（public 目录）或 http(s):// 开头',
    }),
    image(),
  ])

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().optional(),
      published: dateField,
      category: z.string().optional(),
      tags: z.array(z.string()).optional(),
      id: z.string().optional(),
      slug: z.string().optional(),
      cover: coverField(image).optional(),
      indent: z.boolean().optional(),
    }),
});

const essays = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/essays' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().optional(),
      type: z.string(),
      published: dateField,
      id: z.string().optional(),
      cover: coverField(image).optional(),
      indent: z.boolean().optional(),
    }),
});

const feed = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/feed' }),
  schema: z.object({
    date: dateField,
    draft: z.boolean().optional(),
  }),
});

export const collections = { posts, essays, feed };
