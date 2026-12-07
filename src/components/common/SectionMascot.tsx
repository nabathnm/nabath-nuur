import { m, useInView, useReducedMotion } from "framer-motion"
import { useRef } from "react"

export interface SectionMascotProps {
  src: string
  alt?: string
  duration?: number
  rotateRange?: [number, number, number]
}

/**
 * Maskot stiker di kanan judul section agar posisi dan ukurannya
 * konsisten persis antara section Tools dan Experiences.
 */
export function SectionMascot({
  src,
  alt = "Cat mascot",
  duration = 4.5,
  rotateRange = [-1.5, 2, -1.5],
}: SectionMascotProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const isInView = useInView(ref, { margin: "100px 0px" })
  const active = !reduceMotion && isInView

  return (
    <m.div
      ref={ref}
      animate={
        active
          ? {
              y: [-6, 6, -6],
              rotate: rotateRange,
            }
          : undefined
      }
      transition={{
        duration,
        repeat: active ? Infinity : 0,
        ease: "easeInOut",
      }}
      className="pointer-events-none absolute right-[var(--section-px)] top-1/2 z-20 -translate-y-1/2 select-none"
    >
      <img
        src={src}
        alt={alt}
        decoding="async"
        draggable={false}
        className="pointer-events-auto h-20 w-20 object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:scale-105 sm:h-28 sm:w-28 md:h-36 md:w-36 lg:h-48 lg:w-48 xl:h-56 xl:w-56"
      />
    </m.div>
  )
}
