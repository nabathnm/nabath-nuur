import type { HTMLAttributes, ReactNode, Ref } from "react"
import { cn } from "@/lib/utils"

/* =====================================================
   SECTION SHELL
   Wrapper luar section yang menangani full-bleed (w-full)
   atau contained (max-width + global horizontal padding).
====================================================== */

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  /** Elemen HTML semantik (default: "section") */
  as?: "section" | "footer"
  ref?: Ref<HTMLElement>
  /**
   * - "full" (default): membentang selebar viewport (untuk background, glow, sticky stage).
   *   Gunakan <Container> di dalamnya untuk konten yang butuh batas lebar & padding.
   * - "contained": langsung menerapkan `--container-max` & `--section-px` pada section.
   */
  layout?: "full" | "contained"
  /** Matikan padding horizontal saat `layout="contained"` */
  noPadding?: boolean
  /** Mode overflow (default "x-clip" agar `position: sticky` tetap bekerja) */
  overflow?: "x-clip" | "hidden" | "visible"
  children: ReactNode
}

const OVERFLOW_CLASSES: Record<NonNullable<SectionProps["overflow"]>, string> = {
  "x-clip": "overflow-x-clip",
  hidden: "overflow-hidden",
  visible: "overflow-visible",
}

export function Section({
  as = "section",
  ref,
  layout = "full",
  noPadding = false,
  overflow = "x-clip",
  className,
  children,
  ...props
}: SectionProps) {
  const sectionClassName = cn(
    "relative w-full text-white",
    OVERFLOW_CLASSES[overflow],
    layout === "contained" && "mx-auto max-w-[var(--container-max)]",
    layout === "contained" && !noPadding && "px-[var(--section-px)]",
    className
  )

  if (as === "footer") {
    return (
      <footer ref={ref} className={sectionClassName} {...props}>
        {children}
      </footer>
    )
  }

  return (
    <section ref={ref} className={sectionClassName} {...props}>
      {children}
    </section>
  )
}

/* =====================================================
   CONTAINER
   Mengatur alignment konten di dalam section:
   - variant="contained" (default): terpusat dgn `--container-max` & `--section-px`
   - variant="full": edge-to-edge `w-full` tanpa padding horizontal
====================================================== */

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>
  variant?: "contained" | "full"
  /** Tetap pakai `max-w-[var(--container-max)]` tanpa padding horizontal */
  noPadding?: boolean
  children: ReactNode
}

export function Container({
  ref,
  variant = "contained",
  noPadding = false,
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <div
      ref={ref}
      className={cn(
        "w-full",
        variant === "contained" && "mx-auto max-w-[var(--container-max)]",
        variant === "contained" && !noPadding && "px-[var(--section-px)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

/* =====================================================
   SECTION MINI HEADER
   Header mini seragam (garis + label kiri, counter kanan)
   agar tampil identik dan di posisi vertikal yang sama.
====================================================== */

export interface SectionMiniHeaderProps {
  /** Label nama section (misal: "Tools", "Projects", "Experiences", "Services") */
  label: string
  /** Jumlah item terpilih yang ditampilkan sebagai `({count}) Selected` */
  count: number
  /** Teks setelah angka (default: "Selected") */
  countLabel?: string
  /**
   * Jika `true`, header dipin absolut di `top-[var(--section-header-top)]`
   * (untuk sticky stage full-height seperti Experiences).
   */
  pinned?: boolean
  /**
   * Jika `true` (default), dibungkus `<Container>` agar sejajar dengan grid global.
   * Set `false` jika sudah berada di dalam `<Container>`.
   */
  contained?: boolean
  className?: string
}

const padCount = (n: number) => String(n).padStart(2, "0")

export function SectionMiniHeader({
  label,
  count,
  countLabel = "Selected",
  pinned = false,
  contained = true,
  className,
}: SectionMiniHeaderProps) {
  const row = (
    <div
      className={cn(
        "flex w-full items-center justify-between",
        !contained && className
      )}
    >
      <div className="flex items-center gap-3">
        <span className="h-px w-8 bg-white/30" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-white/35">
          {label}
        </span>
      </div>

      <span className="text-[10px] uppercase tracking-[0.3em] text-white/25">
        ({padCount(count)}) {countLabel}
      </span>
    </div>
  )

  const content = contained ? (
    <Container className={cn(!pinned && className)}>{row}</Container>
  ) : (
    row
  )

  if (pinned) {
    return (
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-[var(--section-header-top)] z-20",
          className
        )}
      >
        {content}
      </div>
    )
  }

  return content
}
