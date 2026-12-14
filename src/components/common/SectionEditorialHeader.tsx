import type { ReactNode } from "react"
import { Container, SectionMiniHeader } from "@/components/layout/Container"
import TextRoll from "@/components/ui/text-roll"

export interface SectionEditorialHeaderProps {
  /** Label di mini header atas (misal: "Projects", "Experiences") */
  label: string
  /** Jumlah item pada mini header */
  count: number
  /** Judul utama yang dirender dengan animasi TextRoll */
  title: string
  /** ID opsional pada elemen <h2> untuk target aria-labelledby */
  headingId?: string
  /** Subtitle editorial di bawah divider */
  subtitle: ReactNode
}

/**
 * Header editorial full-bleed setinggi 70dvh yang konsisten untuk section utama.
 */
export function SectionEditorialHeader({
  label,
  count,
  title,
  headingId,
  subtitle,
}: SectionEditorialHeaderProps) {
  return (
    <header className="relative z-10 flex min-h-[70dvh] flex-col justify-between overflow-hidden pt-(--section-header-top) pb-6 sm:pb-8">
      {/* Subtle atmospheric glow for viewport balance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#88C0D0]/[0.05] blur-3xl sm:h-[30rem] sm:w-[30rem]" />
      </div>

      <SectionMiniHeader
        label={label}
        count={count}
        className="relative z-10"
      />

      {/* Centered Editorial Stage */}
      <Container className="relative z-10 my-auto flex flex-col items-center py-8 text-center md:py-10">
        <h2
          id={headingId}
          className="text-balance text-center text-[clamp(2.5rem,9.5vw,10rem)] font-black leading-none tracking-tight drop-shadow-[0_2px_0_rgba(255,255,255,0.45)]"
        >
          <TextRoll>{title}</TextRoll>
        </h2>

        {/* Divider dengan titik aksen Nord di tengah */}
        <div className="relative mt-8 w-full md:mt-10">
          <div className="h-0.75 w-full rounded-full bg-linear-to-r from-transparent via-white/80 to-transparent" />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#88C0D0] shadow-[0_0_12px_#88C0D0]"
          />
        </div>

        {/* Subtitle */}
        <p className="mt-6 max-w-4xl text-balance text-[clamp(1rem,2.4vw,2.15rem)] font-semibold leading-snug tracking-wide text-white/70 md:mt-8 2xl:max-w-none 2xl:whitespace-nowrap">
          {subtitle}
        </p>
      </Container>
    </header>
  )
}
