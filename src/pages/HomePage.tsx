import { Navbar } from '@/components/Navbar'
import { Hero } from '@/components/Hero'
import { WhySection } from '@/components/WhySection'
import { Showcase } from '@/components/Showcase'
import { LocalFirst } from '@/components/LocalFirst'
import { Gallery } from '@/components/Gallery'
import { DownloadCta } from '@/components/DownloadCta'
import { Footer } from '@/components/Footer'

export function HomePage() {
  return (
    <div className="relative min-h-screen bg-paper text-ink">
      <div className="paper-grain" aria-hidden="true" />
      <Navbar />
      <main>
        <Hero />
        <WhySection />
        <Showcase />
        <LocalFirst />
        <Gallery />
        <DownloadCta />
      </main>
      <Footer />
    </div>
  )
}
