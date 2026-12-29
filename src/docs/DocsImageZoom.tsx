import { useEffect, useState } from 'react'

interface ZoomImage {
  src: string
  alt: string
}

/** 点击文档正文中的配图后全屏查看，便于看清界面里的细小标注。 */
export function DocsImageZoom() {
  const [image, setImage] = useState<ZoomImage | null>(null)

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const target = event.target
      if (!(target instanceof HTMLImageElement)) return
      if (!target.closest('.docs-body')) return
      if (!target.currentSrc) return
      setImage({ src: target.currentSrc, alt: target.alt })
    }

    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  useEffect(() => {
    if (!image) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setImage(null)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [image])

  if (!image) return null

  return (
    <div
      className="docs-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="查看大图"
      onClick={() => setImage(null)}
    >
      <button
        type="button"
        className="docs-lightbox-close"
        onClick={() => setImage(null)}
        aria-label="关闭大图"
      >
        ×
      </button>
      <figure className="docs-lightbox-figure" onClick={(event) => event.stopPropagation()}>
        <img src={image.src} alt={image.alt} />
        {image.alt ? <figcaption>{image.alt}</figcaption> : null}
      </figure>
    </div>
  )
}