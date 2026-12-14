import { lazy, Suspense, useEffect, useRef } from "react"
import { LazyMotion } from "framer-motion"
import Navbar from "./components/layout/Navbar"
import Hero from "./components/sections/Hero"
import About from "./components/sections/About"
import Tools from "./components/sections/Tools"
import UfoCursor from "./components/ui/UfoCursor"
import { useLenis } from "./lib/lenis"
import { useRoute } from "./lib/router"

const loadMotionFeatures = () =>
  import("framer-motion").then((mod) => mod.domMax)

const Projects = lazy(() => import("./components/sections/Projects"))
const AllProjectsPage = lazy(() => import("./pages/AllProjectsPage"))
const Experiences = lazy(() => import("./components/sections/Experiences"))
const Footer = lazy(() => import("./components/sections/Footer"))

export function App() {
  const { route, pendingHash, clearPendingHash } = useRoute()
  const lenis = useLenis()
  const prevRouteRef = useRef(route)

  useEffect(() => {
    const routeChanged = prevRouteRef.current !== route
    prevRouteRef.current = route

    if (pendingHash && route === "/") {
      const targetId = pendingHash
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId)
        if (el) {
          if (lenis) {
            lenis.scrollTo(el, { offset: 0, duration: 1.0 })
          } else {
            el.scrollIntoView({ behavior: "smooth", block: "start" })
          }
        }
        clearPendingHash()
      }, 120)

      return () => window.clearTimeout(timer)
    }

    if (routeChanged) {
      if (lenis) {
        lenis.scrollTo(0, { immediate: true })
      } else {
        window.scrollTo(0, 0)
      }
    }

    return undefined
  }, [route, pendingHash, lenis, clearPendingHash])

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <div className="relative min-h-screen w-full bg-[#2E3440]">
        <Navbar />

        <main className="relative z-10">
          {route === "/projects" ? (
            <Suspense
              fallback={
                <div className="min-h-screen" aria-hidden="true" />
              }
            >
              <AllProjectsPage />
            </Suspense>
          ) : (
            <>
              <Hero />
              {/* <HeroAboutDivider /> */}
              <About />
              {/* <Services /> */}
              <Tools />

              <Suspense
                fallback={
                  <div
                    id="projects"
                    className="min-h-screen"
                    aria-hidden="true"
                  />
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
            </>
          )}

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
        </main>

        <UfoCursor />
      </div>
    </LazyMotion>
  )
}

export default App
