import { Container, Section } from "@/components/layout/Container"
import { m, type Variants } from "framer-motion"
import { lazy, Suspense, useRef, useState } from "react"
import FloatingStickers from "../common/FloatingStickers"
import MagneticHeadline from "../common/MagneticHeadline"
import type { StickerInfo } from "../common/TerminalModal"

const TerminalModal = lazy(() => import("../common/TerminalModal"))

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const [selectedSticker, setSelectedSticker] = useState<StickerInfo | null>(null)

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.15,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 24,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: "easeOut",
      },
    },
  }

  return (
    <Section
      id="home"
      ref={heroRef}
      overflow="hidden"
      className="flex min-h-screen items-center pt-10 pb-12 sm:pt-10 lg:pt-0"
    >
      {/* Ambient background glow (pure CSS, lightweight) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-[#88C0D0]/[0.04] blur-3xl" />
        <div className="absolute top-1/2 -right-40 h-[500px] w-[500px] rounded-full bg-[#5E81AC]/[0.04] blur-3xl" />
      </div>

      {/* =====================================================
          HERO CONTENT (Left Editorial Headline + Right Standby Terminal)
      ====================================================== */}
      <div className="pointer-events-none relative z-10 flex min-h-screen w-full items-center pt-10 pb-16">
        <Container className="pointer-events-none relative flex">
          <m.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="pointer-events-none w-full"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 ">
              {/* Left Column: Interactive Editorial Typography */}
              <div className="lg:col-span-7 xl:col-span-7 text-left">
                <m.div
                  variants={itemVariants}
                  className="pointer-events-none relative z-10"
                >
                  {/* Interactive headline with magnetic cursor avoidance */}
                  <div className="pointer-events-auto inline-block">
                    <MagneticHeadline className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl leading-[1.08] tracking-[-0.03em]" />
                  </div>
                </m.div>
              </div>

              {/* Right Column: Standby Terminal Console (Docked next to text) */}
              <div className="lg:col-span-5 xl:col-span-5 w-full">
                <m.div
                  variants={itemVariants}
                  className="pointer-events-auto relative z-20 w-full"
                >
                  <Suspense
                    fallback={
                      <div
                        aria-hidden="true"
                        className="h-[340px] w-full rounded-2xl border border-white/10 bg-[#2E3440]/60 backdrop-blur-md"
                      />
                    }
                  >
                    <TerminalModal
                      sticker={selectedSticker}
                      onClose={() => setSelectedSticker(null)}
                    />
                  </Suspense>
                </m.div>
              </div>
            </div>
          </m.div>
        </Container>
      </div>

      {/* =====================================================
          FLOATING & DRAGGABLE STICKERS (z-30 on top of empty space)
      ====================================================== */}
      <FloatingStickers
        heroRef={heroRef}
        onSelectSticker={(info) => setSelectedSticker(info)}
      />
    </Section>
  )
}
