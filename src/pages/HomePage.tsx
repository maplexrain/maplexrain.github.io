import { useEffect, useState } from 'react'
import { GridBackdrop } from '../components/GridBackdrop'
import { ScrollRail } from '../components/ScrollRail'
import { Navbar } from '../components/Navbar'
import { Hero } from '../components/Hero'
import { WhySection } from '../components/WhySection'
import { Showcase } from '../components/Showcase'
import { LocalFirst } from '../components/LocalFirst'
import { Gallery } from '../components/Gallery'
import { DownloadCta } from '../components/DownloadCta'
import { Footer } from '../components/Footer'
import { CommandPalette } from '../components/CommandPalette'

export function HomePage() {
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div id="top" className="relative min-h-screen">
      <GridBackdrop />
      <ScrollRail />
      <Navbar onOpenPalette={() => setPaletteOpen(true)} />

      <main className="relative z-10 mx-auto w-full max-w-[1240px] border-x border-line">
        <Hero />
        <WhySection />
        <Showcase />
        <LocalFirst />
        <Gallery />
        <DownloadCta />
      </main>

      <Footer />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  )
}
