import { useEffect } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Download, Moon, Sun } from 'lucide-react'
import { TranslationProvider } from '@fuma-translate/react'
import { RootProvider } from 'fumadocs-ui/provider/react-router'
import { DocsLayout } from 'fumadocs-ui/layouts/docs'
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page'
import defaultMdxComponents from 'fumadocs-ui/mdx'
import { source } from '../lib/source'
import { DocsImageZoom } from './DocsImageZoom'
import { useI18n } from '../i18n'
import { useTheme } from '../theme/ThemeProvider'
import { useGitHubRepo } from '../hooks/useGitHubRepo'

/** Fumadocs UI 内置文案的中文翻译（键名与 fumadocs-ui 的翻译键一致） */
const zhDocsTranslations: Record<string, string> = {
  'On this page(table of contents)': '本页目录',
  'No Headings(table of contents)': '暂无小标题',
  'Table of Contents(inline table of contents)': '目录',
  'Hide Sidebar(sidebar)': '收起侧栏',
  'Show Sidebar(sidebar)': '展开侧栏',
  'Collapse Sidebar(sidebar)(aria-label)': '收起侧栏',
  'Open Sidebar(sidebar)(aria-label)': '展开侧栏',
  'Close Sidebar(sidebar)(aria-label)': '关闭侧栏',
  'Close Sidebar(aria-label)': '关闭侧栏',
  'Skip to Content(skip link)': '跳到正文',
  'Previous Page(pagination)': '上一篇',
  'Next Page(pagination)': '下一篇',
  'Search(search trigger)': '搜索',
  'Search(search dialog)': '搜索',
  'Open Search(search trigger)(aria-label)': '打开搜索',
  'Close Search(search dialog)(aria-label)': '关闭搜索',
  'No results found(search dialog)': '没有找到相关内容',
  'Copy Markdown(page actions)': '复制 Markdown',
  'Copied Markdown(page actions)': '已复制 Markdown',
  'View as Markdown(page actions)': '以 Markdown 查看',
  'Edit on GitHub(edit page)': '在 GitHub 上编辑',
  'Last updated on(page footer)': '最后更新于',
  'Light(theme switcher)(aria-label)': '浅色主题',
  'Dark(theme switcher)(aria-label)': '深色主题',
  'System(theme switcher)(aria-label)': '跟随系统',
  'Toggle Theme(theme switcher)(aria-label)': '切换主题',
}

function isExternalHref(href: string): boolean {
  return /^(https?:)?\/\//.test(href) || href.startsWith('mailto:') || href.startsWith('#')
}

function DocsLink({ href = '', ...props }: ComponentProps<'a'>) {
  if (href.startsWith('/') && !isExternalHref(href)) {
    return <Link to={href} {...props} />
  }
  return <a href={href} {...props} />
}

const docsMdxComponents = {
  ...defaultMdxComponents,
  a: DocsLink,
}

function DocsBrand({ href = '/', className }: ComponentProps<'a'>) {
  return (
    <Link to={href} className={className} aria-label="归一 Unyra 首页">
      <span className="docs-brand-en">Unyra</span>
      <span className="docs-brand-zh">归一</span>
    </Link>
  )
}

function DocsNavActions() {
  const { theme, toggleTheme } = useTheme()
  const { locale, toggleLocale } = useI18n()

  return (
    <div className="docs-nav-actions">
      <button
        type="button"
        onClick={toggleLocale}
        className="docs-icon-btn docs-lang-btn"
        aria-label="切换界面语言"
      >
        {locale === 'zh' ? 'EN' : '中文'}
      </button>
      <button
        type="button"
        onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
        className="docs-icon-btn"
        aria-label={theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'}
      >
        {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
      </button>
    </div>
  )
}

function DocsSidebarFooter() {
  const { downloadUrl } = useGitHubRepo()
  return (
    <div className="docs-sidebar-footer">
      <a href={downloadUrl} className="docs-download-btn" target="_blank" rel="noreferrer">
        <Download size={14} />
        免费下载 Windows 版
      </a>
      <Link to="/" className="docs-home-link">
        回到官网首页
        <ArrowUpRight size={13} />
      </Link>
    </div>
  )
}

function DocsNotFound(): ReactNode {
  return (
    <DocsPage toc={[]} breadcrumb={{ enabled: false }} footer={{ enabled: false }}>
      <div className="docs-eyebrow">使用教程</div>
      <DocsTitle className="docs-title">没有找到这篇文档</DocsTitle>
      <DocsDescription className="docs-desc">它可能被移走了，或者地址写错了。</DocsDescription>
      <div className="docs-missing-actions">
        <Link to="/docs" className="docs-missing-btn">
          回到新手教程
        </Link>
        <Link to="/" className="docs-missing-link">
          回到官网首页
        </Link>
      </div>
    </DocsPage>
  )
}

export function DocsRoute() {
  const { pathname } = useLocation()

  const slug = decodeURI(pathname.replace(/^\/docs\/?/, '')).replace(/\/+$/, '')
  const slugs = slug ? slug.split('/') : []
  const page = source.getPage(slugs)
  const tree = source.getPageTree()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    document.title = page ? `${page.data.title} — 归一 Unyra` : '使用教程 — 归一 Unyra'
  }, [page])

  const PageBody = page?.data.body

  return (
    <RootProvider search={{ enabled: false }} theme={{ enabled: false }}>
      <TranslationProvider translations={zhDocsTranslations}>
        <DocsLayout
          tree={tree}
          nav={{ url: '/', title: DocsBrand, children: <DocsNavActions /> }}
          searchToggle={{ enabled: false }}
          themeSwitch={{ enabled: false }}
          sidebar={{ footer: <DocsSidebarFooter /> }}
        >
          {page && PageBody ? (
            <DocsPage toc={page.data.toc} breadcrumb={{ enabled: false }} footer={{ enabled: true }}>
              <div className="docs-eyebrow">
                <span className="docs-eyebrow-dot" />
                使用教程
              </div>
              <DocsTitle className="docs-title">{page.data.title}</DocsTitle>
              {page.data.description ? (
                <DocsDescription className="docs-desc">{page.data.description}</DocsDescription>
              ) : null}
              <DocsBody className="docs-body">
                <PageBody components={docsMdxComponents} />
              </DocsBody>
            </DocsPage>
          ) : (
            <DocsNotFound />
          )}
          <DocsImageZoom />
        </DocsLayout>
      </TranslationProvider>
    </RootProvider>
  )
}