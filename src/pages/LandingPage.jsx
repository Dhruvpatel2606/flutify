import Navbar            from '../components/layout/Navbar'
import HeroSection        from '../components/landing/HeroSection'
import MetricsBar         from '../components/landing/MetricsBar'
import FeatureStrip       from '../components/landing/FeatureStrip'
import FeatureCards       from '../components/landing/FeatureCards'
import PracticePreview    from '../components/landing/PracticePreview'
import ContinuePractice   from '../components/library/ContinuePractice'
import PopularCategories  from '../components/landing/PopularCategories'
import Testimonials       from '../components/landing/Testimonials'
import Statistics         from '../components/landing/Statistics'
import CTASection         from '../components/landing/CTASection'
import Footer             from '../components/layout/Footer'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ivory font-inter antialiased page-enter">
      <Navbar />
      <main>
        <HeroSection />
        <MetricsBar />
        <FeatureStrip />
        <FeatureCards />
        <PracticePreview />
        <ContinuePractice />
        <PopularCategories />
        <Testimonials />
        <Statistics />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}
