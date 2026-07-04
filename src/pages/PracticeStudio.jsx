import PracticeNav from '../components/practice/PracticeNav'
import StudioHero from '../components/library/StudioHero'
import TodaysPractice from '../components/library/TodaysPractice'
import PracticeCategories from '../components/library/PracticeCategories'
import BasicNotes from '../components/library/BasicNotes'
import SargamPractice from '../components/library/SargamPractice'
import AlankarPractice from '../components/library/AlankarPractice'
import LongNotePractice from '../components/library/LongNotePractice'
import ContinuePractice from '../components/ContinuePractice'
import Achievements from '../components/library/Achievements'
import Footer from '../components/Footer'

export default function PracticeStudio() {
  return (
    <div className="min-h-screen bg-[#FAF8F2] font-inter antialiased overflow-x-hidden">
      {/* Passing no song title so the nav can adapt or just display default */}
      <PracticeNav />
      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 md:py-20 flex flex-col gap-16 md:gap-24">
        <StudioHero />
        <TodaysPractice />
        <PracticeCategories />
        <BasicNotes />
        <SargamPractice />
        <AlankarPractice />
        <LongNotePractice />
        
        <section>
          <div className="mb-10">
            <h2 className="font-display text-[2.25rem] font-semibold text-[#1E4D3D] mb-2"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              Continue Practicing
            </h2>
            <p className="font-inter text-sm text-[#1E4D3D]/60 max-w-2xl">
              Jump back into your recently practiced Alankars.
            </p>
          </div>
          {/* Re-using the landing page component for recent practice items */}
          <div className="-mt-8">
            <ContinuePractice />
          </div>
        </section>
        
        <Achievements />
      </main>
      
      <Footer />
    </div>
  )
}
