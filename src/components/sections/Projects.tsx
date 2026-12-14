"use client"

import { Container, Section, SectionMiniHeader } from "@/components/layout/Container"
import { getProjectTheme } from "@/config/project-theme"
import { useLenis } from "@/lib/lenis"
import { navigate } from "@/lib/router"
import {
  m,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion"
import { ArrowDown, ArrowUpRight } from "lucide-react"
import { useEffect, useRef } from "react"
import Snap from "lenis/snap"
import { useProjects } from "../../hooks/useProjects"
import { ProjectActionLinks } from "../common/ProjectActionLinks"
import Glass from "../ui/glass"
import TextRoll from "../ui/text-roll"

/* =====================================================
   TYPES & HELPERS
====================================================== */

// Diturunkan dari hook supaya selalu sinkron dengan tipe project yang ada.
type Project = ReturnType<typeof useProjects>["projects"][number]

const MAX_FEATURES = 4
const HOME_PROJECT_LIMIT = 3


const IMAGE_REVEAL_OFFSET = "60%"

const pad = (n: number) => String(n).padStart(2, "0")


const PROJECT_SNAP_CONFIG = {
  // Durasi lebih singkat agar tidak menahan scroll lama-lama
  duration: 0.7,
  // Easing quartic ease-out yang lembut
  easing: (t: number) => 1 - Math.pow(1 - t, 4),
  // Debounce lebih santai agar user leluasa scroll tanpa langsung ter-snap
  debounce: 300,
  // Jangkauan rendah: hanya snap jika scroll berhenti dalam rentang 12% dari target
  distanceThreshold: "12%" as const,
}

/* =====================================================
   PROJECTS HEADER (Bouncing Text)
====================================================== */

function ProjectsHeader({ count, reduce }: { count: number; reduce: boolean }) {
  return (
    <header className="relative z-10 flex min-h-[70dvh] flex-col justify-between overflow-hidden pt-(--section-header-top) pb-6 sm:pb-8">
      {/* Subtle atmospheric glow for full-viewport balance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#88C0D0]/[0.05] blur-3xl sm:h-[30rem] sm:w-[30rem]" />
      </div>

      <SectionMiniHeader
        label="Projects"
        count={count}
        className="relative z-10"
      />

      {/* Centered Editorial Stage */}
      <Container className="relative z-10 my-auto flex flex-col items-center py-8 text-center md:py-10">
        {/* Main Title (TextRoll - 3D Huruf Timbul) */}
        <h2 className="text-balance text-center text-[clamp(2.5rem,9.5vw,10rem)] font-black leading-none tracking-tight drop-shadow-[0_2px_0_rgba(255,255,255,0.45)]">
          <TextRoll>Selected Project</TextRoll>
        </h2>

        {/* Divider: tetap tegas, tapi memudar di ujung dan ada titik aksen di tengah */}
        <div className="relative mt-8 w-full md:mt-10">
          <div className="h-0.75 w-full rounded-full bg-linear-to-r from-transparent via-white/80 to-transparent" />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#88C0D0] shadow-[0_0_12px_#88C0D0]"
          />
        </div>

        {/* Subtitle */}
        <p className="mt-6 max-w-4xl text-balance text-[clamp(1rem,2.4vw,2.15rem)] font-semibold leading-snug tracking-wide text-white/70 md:mt-8 2xl:max-w-none 2xl:whitespace-nowrap">
          A selection of projects I&apos;ve built while exploring{" "}
          <span className="text-[#88C0D0]">software engineering</span>.
        </p>
      </Container>
    </header>
  )
}

/* =====================================================
   PROJECT PANEL
====================================================== */

interface ProjectPanelProps {
  project: Project
  index: number
  reduce: boolean
}

function ProjectPanel({
  project,
  index,
  reduce,
}: ProjectPanelProps) {
  const ref = useRef<HTMLElement>(null)

  const imageLeft = index % 2 === 0
  const motionOn = !reduce

  const { scrollYProgress: enterRaw } = useScroll({
    target: ref,
    offset: ["start end", `start ${IMAGE_REVEAL_OFFSET}`],
  })

  const { scrollYProgress: full } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })

  /* ---------- IMAGE MASK REVEAL & SCALE (INSTANT / NO-DELAY) ---------- */
  const insetY = useTransform(enterRaw, [0, 1], [16, 0])
  const insetX = useTransform(enterRaw, [0, 1], [10, 0])
  const radius = useTransform(enterRaw, [0, 1], [100, 32])
  const cardScale = useTransform(enterRaw, [0, 1], [0.93, 1])
  const imageScale = useTransform(enterRaw, [0, 1], [1.10, 1])

  const clipPath = useMotionTemplate`inset(${insetY}% ${insetX}% round ${radius}px)`

  /* ---------- PARALLAX ---------- */

  const imageY = useTransform(full, [0, 1], ["-7%", "7%"])
  const numberY = useTransform(full, [0, 1], ["12%", "-12%"])

  /* ---------- TEXT REVEAL ---------- */

  const titleOpacity = useTransform(enterRaw, [0.25, 0.75], [0, 1])
  const titleY = useTransform(enterRaw, [0.25, 0.75], [40, 0])

  /* ---------- PROJECT DATA ---------- */

  const theme = getProjectTheme(index)
  const features = (project.features ?? []).slice(0, MAX_FEATURES)
  const techStack = project.techStack ?? []

  const sideImage = imageLeft ? "lg:left-0" : "lg:right-0"
  const sideText = imageLeft ? "lg:right-0" : "lg:left-0"

  return (
    <article
      ref={ref}
      aria-label={project.title ?? `Project ${index + 1}`}
      className="relative scroll-mt-20 md:scroll-mt-24 lg:scroll-mt-24"
    >
      {/* Target anchor snap presisi di bawah floating navbar */}
      <div
        data-project-snap
        className="pointer-events-none absolute -top-16 md:-top-20 lg:-top-24 inset-x-0 h-px"
      />

      <Container className="flex flex-col justify-center py-6 md:py-8 lg:py-10">
        <div className="relative flex flex-col gap-6 lg:block lg:min-h-[72dvh]">
          {/* Outlined index */}

          <m.span
            aria-hidden="true"
            style={motionOn ? { y: numberY } : undefined}
            className={`pointer-events-none absolute -top-6 z-0 hidden select-none text-[clamp(8rem,20vw,20rem)] font-semibold leading-none text-transparent lg:block ${sideText}`}
          >
            <span
              style={{
                WebkitTextStroke: "2px rgba(255,255,255,0.07)",
              }}
            >
              {pad(index + 1)}
            </span>
          </m.span>

          {/* Title block */}

          <m.div
            style={
              motionOn
                ? {
                    opacity: titleOpacity,
                    y: titleY,
                  }
                : undefined
            }
            className={`relative z-30 lg:absolute lg:top-0 lg:w-[48%] ${sideText}`}
          >

            <h3 className="pt-6 wrap-break-word text-[clamp(2.5rem,6.2vw,10rem)] font-bold font-accent leading-[0.92] tracking-[0.04em] text-primary [text-shadow:0_2px_40px_rgba(46,52,64,0.55)]">
              {project.title}
            </h3>
          </m.div>

          {/* Subtle Ambient Back-Glow (Ref: Divider Card aesthetic) */}
          <div
            className={`pointer-events-none absolute z-0 rounded-[2.5rem] bg-linear-to-br ${theme.backglow} blur-3xl opacity-60 transition-opacity duration-500 hidden sm:block lg:bottom-6 lg:h-[92%] lg:w-[70%] ${sideImage}`}
          />

          <m.div
            style={motionOn ? { clipPath, scale: cardScale } : undefined}
            className={`group/card relative z-10 aspect-4/5 w-full overflow-hidden rounded-[2rem] border ${theme.border} bg-linear-to-br from-[#3B4252] to-[#2E3440] ${theme.shadow} transition-[border-color,box-shadow] duration-500 sm:aspect-16/10 lg:absolute lg:bottom-10 lg:aspect-auto lg:h-[88%] lg:w-[68%] ${sideImage}`}
          >
            {/* Ambient Corner Glow Orbs inside card */}
            <div
              className={`pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full ${theme.orb} blur-3xl transition-opacity duration-500 group-hover/card:opacity-100 opacity-60 z-20`}
            />
            <div className="pointer-events-none absolute -left-12 -bottom-12 h-44 w-44 rounded-full bg-white/5 blur-2xl z-20" />

            {project.imageUrl ? (
              <m.img
                src={project.imageUrl}
                alt={project.title ?? "Project"}
                loading="lazy"
                decoding="async"
                draggable={false}
                style={
                  motionOn
                    ? {
                        y: imageY,
                        scale: imageScale,
                      }
                    : undefined
                }
                className="absolute inset-x-0 top-[-8%] h-[116%] w-full object-cover will-change-transform"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <span className="text-sm text-white/25">
                  No project image
                </span>
              </div>
            )}

            {/* Nord shade */}

            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#2E3440]/70 via-[#2E3440]/10 to-[#2E3440]/30 z-10" />
          </m.div>

          {/* Glass info panel */}

          <div
            className={`relative z-20 lg:absolute lg:bottom-[10%] lg:w-[40%] ${sideText}`}
          >
            <div
              className={`group/info relative overflow-hidden rounded-[2rem] border ${theme.border} bg-white/4 p-6 ${theme.shadow} backdrop-blur-xl transition-all duration-500 md:p-8 lg:max-h-[62dvh]`}
            >
              <Glass rounded="rounded-[2rem]" />

              {/* Top-corner subtle glow orb */}
              <div
                className={`pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full ${theme.orb} blur-2xl transition-opacity duration-500 group-hover/info:opacity-100 opacity-50 z-0`}
              />

              <div className="relative z-10 flex flex-col gap-4 md:gap-5">
                {/* Description */}

                {project.description && (
                  <p className="text-sm leading-relaxed text-white/60 lg:line-clamp-4">
                    {project.description}
                  </p>
                )}

                {/* Features */}

                {features.length > 0 && (
                  <ul className="space-y-2 border-t border-white/10 pt-4">
                    {features.map((feature, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-[13px] leading-relaxed text-white/55"
                      >
                        <span
                          className="shrink-0 select-none text-[11px] leading-relaxed"
                          style={{
                            color: theme.accent,
                            opacity: 0.9,
                          }}
                          aria-hidden="true"
                        >
                          ✦
                        </span>

                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Tech stack */}

                {techStack.length > 0 && (
                  <div className="flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    {techStack.map((tech, i) => (
                      <span
                        key={i}
                        className="rounded-full border border-white/10 bg-white/3 hover:bg-white/8 hover:border-white/20 transition-colors px-3 py-1.5 text-[10px] uppercase tracking-wider text-white/45 hover:text-white/70"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {/* Direct Demo & Source actions */}
                <ProjectActionLinks
                  title={project.title}
                  demoUrl={project.demoUrl}
                  githubUrl={project.githubUrl}
                  size="md"
                  className={
                    project.description || features.length > 0 || techStack.length > 0
                      ? "border-t border-white/10 pt-4"
                      : undefined
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </article>
  )
}

/* =====================================================
   PROJECT LIST
====================================================== */

function ProjectList({
  projects,
  reduce,
}: {
  projects: Project[]
  reduce: boolean
}) {
  return (
    <Container variant="full" className="relative z-10">
      {projects.map((project, index) => (
        <ProjectPanel
          key={project.id}
          project={project}
          index={index}
          reduce={reduce}
        />
      ))}
    </Container>
  )
}

/* =====================================================
   PROJECTS SECTION
====================================================== */

export default function Projects() {
  const { projects, totalCount, loading, error } = useProjects(HOME_PROJECT_LIMIT)
  const reduce = useReducedMotion() ?? false
  const lenis = useLenis()

  // Inisialisasi snap dengan jangkauan rendah (subtle proximity snap)
  useEffect(() => {
    if (!lenis || reduce || projects.length === 0) return

    const snap = new Snap(lenis, {
      type: "proximity",
      distanceThreshold: PROJECT_SNAP_CONFIG.distanceThreshold,
      duration: PROJECT_SNAP_CONFIG.duration,
      easing: PROJECT_SNAP_CONFIG.easing,
      debounce: PROJECT_SNAP_CONFIG.debounce,
    })

    const section = document.getElementById("projects")
    if (section) {
      const snapPoints = section.querySelectorAll<HTMLElement>("[data-project-snap]")
      if (snapPoints.length > 0) {
        snap.addElements(Array.from(snapPoints), { align: "start" })
      }
    }

    return () => {
      snap.destroy()
    }
  }, [lenis, reduce, projects])

  if (loading) {
    return (
      <Section
        id="projects"
        className="flex min-h-125 items-center justify-center bg-transparent"
      >
        <p className="text-white/40">Loading projects...</p>
      </Section>
    )
  }

  if (error) {
    return (
      <Section
        id="projects"
        className="flex min-h-125 items-center justify-center bg-transparent"
      >
        <p className="text-red-300/70">
          Failed to load projects.
        </p>
      </Section>
    )
  }

  if (projects.length === 0) {
    return (
      <Section
        id="projects"
        className="flex min-h-125 items-center justify-center bg-transparent"
      >
        <p className="text-white/40">
          No projects found.
        </p>
      </Section>
    )
  }

  return (
    <Section
      id="projects"
      className="bg-transparent"
    >
      <ProjectsHeader count={projects.length} reduce={reduce} />

      <ProjectList
        projects={projects}
        reduce={reduce}
      />

      {/* CTA ke halaman All Projects */}
      <Container className="relative z-10 mt-6 flex justify-center pb-8 md:mt-10">
        <a
          href="/projects"
          onClick={(e) => {
            e.preventDefault()
            navigate("/projects")
          }}
          className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-white/15 bg-white/[0.04] px-7 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[0_12px_32px_rgba(0,0,0,0.1)] backdrop-blur-xl transition-[border-color,background-color,box-shadow] duration-300 hover:border-[#88C0D0]/50 hover:bg-[#88C0D0]/12 hover:shadow-[0_16px_40px_rgba(136,192,208,0.1)]"
        >
          <span>View All Projects</span>
            <ArrowUpRight className="h-4 w-4 text-[#88C0D0] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </Container>
    </Section>
  )
}