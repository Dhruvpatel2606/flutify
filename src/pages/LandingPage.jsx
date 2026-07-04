import Navbar            from '../components/Navbar'
import HeroSection        from '../components/HeroSection'
import FeatureStrip       from '../components/FeatureStrip'
import FeatureCards       from '../components/FeatureCards'
import PracticePreview    from '../components/PracticePreview'
import ContinuePractice   from '../components/ContinuePractice'
import PopularCategories  from '../components/PopularCategories'
import Testimonials       from '../components/Testimonials'
import Statistics         from '../components/Statistics'
import CTASection         from '../components/CTASection'
import Footer             from '../components/Footer'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F2] font-inter antialiased">
      <Navbar />
      <main>
        <HeroSection />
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
