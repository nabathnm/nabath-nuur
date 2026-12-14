import { Section } from "@/components/layout/Container"
import { m, type Variants } from "framer-motion"
import { lazy, Suspense, useRef, useState } from "react"
import HeroModularGrid from "../common/HeroModularGrid"
import MagneticHeadline from "../common/MagneticHeadline"
import type { StickerInfo } from "../common/TerminalModal"

const TerminalModal = lazy(() => import("../common/TerminalModal"))

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: "easeOut",
    },
  },
}

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const [selectedSticker, setSelectedSticker] = useState<StickerInfo | null>(null)

  return (
    <Section
      id="home"
      ref={heroRef}
      overflow="hidden"
      className="relative min-h-screen"
    >
      {/* Ambient background glow (pure CSS, lightweight) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-125 w-125 rounded-full bg-[#88C0D0]/[0.04] blur-3xl" />
        <div className="absolute top-1/2 -right-40 h-[500px] w-[500px] rounded-full bg-[#5E81AC]/[0.04] blur-3xl" />
      </div>

      {/* =====================================================
          INTERACTIVE ASYMMETRIC MODULAR GRID WORKSPACE
      ====================================================== */}
      <HeroModularGrid
        selectedStickerId={selectedSticker?.id ?? null}
        onSelectSticker={(info) => setSelectedSticker(info)}
        headline={
          <m.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="pointer-events-auto inline-block"
          >
            <MagneticHeadline className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl leading-[1.08] tracking-[-0.03em]" />
          </m.div>
        }
        terminal={
          <m.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="pointer-events-auto w-full"
          >
            <Suspense
              fallback={
                <div
                  aria-hidden="true"
                  className="h-85 w-full rounded-2xl border border-white/10 bg-[#2E3440]/60 backdrop-blur-md"
                />
              }
            >
              <TerminalModal
                sticker={selectedSticker}
                onClose={() => setSelectedSticker(null)}
              />
            </Suspense>
          </m.div>
        }
      />
    </Section>
  )
}
