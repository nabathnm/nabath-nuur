import { lazy, Suspense } from "react"
import { LazyMotion } from "framer-motion"
import Navbar from "./components/layout/Navbar"
import Hero from "./components/sections/Hero"
import HeroAboutDivider from "./components/common/HeroAboutDivider"
import About from "./components/sections/About"
import Tools from "./components/sections/Tools"
import UfoCursor from "./components/ui/UfoCursor"

const loadMotionFeatures = () =>
  import("framer-motion").then((mod) => mod.domMax)

const Projects = lazy(() => import("./components/sections/Projects"))
const Experiences = lazy(() => import("./components/sections/Experiences"))
const Footer = lazy(() => import("./components/sections/Footer"))

export function App() {
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <div className="relative min-h-screen w-full bg-[#2E3440]">
        <Navbar />

        <div className="relative z-10">
          <Hero />
          <HeroAboutDivider />
          <About />
          {/* <Services /> */}
          <Tools />

          <Suspense
            fallback={
              <div id="projects" className="min-h-screen" aria-hidden="true" />
            }
          >
            <Projects />
          </Suspense>

          <Suspense
            fallback={
              <div
                id="experiences"
                className="min-h-screen"
                aria-hidden="true"
              />
            }
          >
            <Experiences />
          </Suspense>

          <Suspense
            fallback={
              <div
                id="contact"
                className="min-h-[260px]"
                aria-hidden="true"
              />
            }
          >
            <Footer />
          </Suspense>
        </div>

        {/* Smooth Cursor-Following UFO Companion */}
        <UfoCursor />
      </div>
    </LazyMotion>
  )
}

export default App
