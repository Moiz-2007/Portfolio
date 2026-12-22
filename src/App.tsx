import { useEffect } from 'react'
import { ArrowUpRight } from 'lucide-react'
import Nav from './components/layout/Nav'
import GridBackdrop from './components/grid/GridBackdrop'
import Opening from './sections/Opening'
import StudioIntro from './sections/StudioIntro'
import Work from './sections/Work'
import Collaborations from './sections/Collaborations'
import Research from './sections/Research'
import About from './sections/About'
import Toolkit from './sections/Toolkit'
import Contact from './sections/Contact'
import { PROFILE } from './data/portfolio'
import { setupMotionSystem } from './animations'

export default function App() {
  useEffect(() => setupMotionSystem(), [])

  return (
    <div className="app">
      <GridBackdrop />
      <div className="scroll-progress-bar" aria-hidden="true" />
      <Nav />

      <main id="main">
        <Opening />
        <StudioIntro />
        <Work />
        <Collaborations />
        <Research />
        <About />
        <Toolkit />
        <Contact />
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <div className="footer-left">
            <span>© 2026 ABDUL MOIZ</span>
            <span className="footer-sep">·</span>
            <span>VIT VELLORE, INDIA</span>
          </div>
          <div className="footer-center">DESIGNED &amp; BUILT IN THE BROWSER</div>
          <div className="footer-right">
            <a href={PROFILE.github} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight size={11} className="footer-ext-icon" />
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <ArrowUpRight size={11} className="footer-ext-icon" />
            </a>
            <a href="#top" className="footer-top">
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>

    </div>
  )
}
