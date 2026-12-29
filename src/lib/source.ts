import type { ComponentType } from 'react'
import type { StructuredData } from 'fumadocs-core/mdx-plugins/remark-structure'
import type { TOCItemType } from 'fumadocs-core/toc'
import { loader, type StaticSource, type VirtualFile } from 'fumadocs-core/source'

/**
 * 站点是纯静态 SPA，没有 Node 服务端，因此不使用 fumadocs-mdx 的 server 运行时
 * （它会引入 node:path / node:fs）。这里直接用 Vite 的集合查询 glob 在构建期
 * 把 MDX 编成普通模块，再交给 fumadocs-core 的 loader 生成页面树与导航。
 */

interface CompiledDocModule {
  default: ComponentType<{ components?: Record<string, unknown> }>
  toc?: TOCItemType[]
  structuredData?: StructuredData
  frontmatter?: {
    title?: string
    description?: string
    icon?: string
  }
}

export interface DocPageData {
  title: string
  description?: string
  icon?: string
  body: ComponentType<{ components?: Record<string, unknown> }>
  toc: TOCItemType[]
  structuredData?: StructuredData
}

interface DocMetaData {
  title?: string
  pages?: string[]
}

type DocsSourceConfig = {
  pageData: DocPageData
  metaData: DocMetaData
}

const docModules = import.meta.glob('/content/docs/**/*.{mdx,md}', {
  query: { collection: 'docs' },
  eager: true,
}) as Record<string, CompiledDocModule>

const metaModules = import.meta.glob('/content/docs/**/*.{json,yaml}', {
  query: { collection: 'docs' },
  import: 'default',
  eager: true,
}) as Record<string, DocMetaData>

const CONTENT_ROOT = '/content/docs/'

const files: VirtualFile<DocsSourceConfig>[] = [
  ...Object.entries(docModules).map(([filePath, mod]) => {
    const relativePath = filePath.slice(CONTENT_ROOT.length)
    const frontmatter = mod.frontmatter ?? {}
    return {
      type: 'page' as const,
      path: relativePath,
      absolutePath: filePath,
      data: {
        ...frontmatter,
        title: frontmatter.title ?? relativePath,
        body: mod.default,
        toc: mod.toc ?? [],
        structuredData: mod.structuredData,
      },
    }
  }),
  ...Object.entries(metaModules).map(([filePath, data]) => ({
    type: 'meta' as const,
    path: filePath.slice(CONTENT_ROOT.length),
    absolutePath: filePath,
    data,
  })),
]

const docsSource: StaticSource<DocsSourceConfig> = { files }

export const source = loader({
  baseUrl: '/docs',
  source: docsSource,
})