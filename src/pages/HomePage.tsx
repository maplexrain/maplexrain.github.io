import { Ambience } from '../components/Ambience'
import { Navbar } from '../components/Navbar'
import { Hero } from '../components/Hero'
import { HowItWorks } from '../components/HowItWorks'
import { TrySection } from '../components/TrySection'
import { RolesSection } from '../components/RolesSection'
import { OwnIt } from '../components/OwnIt'
import { Gallery } from '../components/Gallery'
import { DownloadCta } from '../components/DownloadCta'
import { Footer } from '../components/Footer'

export function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Ambience />
      <Navbar />

      <main className="relative z-10">
        <Hero />
        <HowItWorks />
        <TrySection />
        <RolesSection />
        <OwnIt />
        <Gallery />
        <DownloadCta />
      </main>

      <Footer />
    </div>
  )
}
