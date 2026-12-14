"use client"

import { useMemo, useState } from "react"
import { m } from "framer-motion"
import { ArrowLeft, ExternalLink, Search } from "lucide-react"
import { Container, Section, SectionMiniHeader } from "@/components/layout/Container"
import Glass from "@/components/ui/glass"
import TextRoll from "@/components/ui/text-roll"
import { getProjectTheme } from "@/config/project-theme"
import { useProjects } from "@/hooks/useProjects"
import { navigate } from "@/lib/router"

const pad = (n: number) => String(n).padStart(2, "0")

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  )
}

export default function AllProjectsPage() {
  const { projects } = useProjects()
  const [selectedTech, setSelectedTech] = useState<string>("All")
  const [query, setQuery] = useState("")

  const techFilters = useMemo(() => {
    const counts = new Map<string, number>()
    for (const project of projects) {
      for (const tech of project.techStack ?? []) {
        counts.set(tech, (counts.get(tech) ?? 0) + 1)
      }
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tech]) => tech)

    return ["All", ...sorted]
  }, [projects])

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects.filter((project) => {
      const matchesTech =
        selectedTech === "All" ||
        (project.techStack ?? []).includes(selectedTech)

      if (!matchesTech) return false
      if (!q) return true

      const inTitle = project.title.toLowerCase().includes(q)
      const inSubtitle = project.subtitle.toLowerCase().includes(q)
      const inDesc = project.description.toLowerCase().includes(q)
      const inTech = (project.techStack ?? []).some((t) =>
        t.toLowerCase().includes(q)
      )
      return inTitle || inSubtitle || inDesc || inTech
    })
  }, [projects, selectedTech, query])

  return (
    <Section id="projects" className="min-h-screen bg-transparent pt-28 pb-16 md:pt-32">
      <Container className="flex flex-col gap-10">
        {/* Top bar: Back button + Mini Header */}
        <div className="flex flex-col gap-6">
          <div>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault()
                navigate("/")
              }}
              className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white/80 backdrop-blur-md transition-colors hover:border-[#88C0D0]/50 hover:bg-[#88C0D0]/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
              <span>Back to Home</span>
            </a>
          </div>

          <SectionMiniHeader
            label="All Projects"
            count={filteredProjects.length}
            countLabel="Total"
            contained={false}
          />
        </div>

        {/* Title & Subtitle */}
        <div className="flex flex-col gap-4">
          <h1 className="text-balance text-[clamp(2.5rem,7vw,6.5rem)] font-black leading-[1.02] tracking-tight drop-shadow-[0_2px_0_rgba(255,255,255,0.4)]">
            <TextRoll>All Projects</TextRoll>
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-white/65 sm:text-base">
            Complete archive of projects I&apos;ve designed and built across web,
            mobile, and software engineering explorations.
          </p>
        </div>

        {/* Search & Filter Controls */}
        {projects.length > 0 && (
          <div className="flex flex-col gap-4 border-y border-white/10 py-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Tech stack pills */}
            <div className="flex flex-wrap items-center gap-2">
              {techFilters.map((tech) => {
                const active = selectedTech === tech
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => setSelectedTech(tech)}
                    className={`rounded-full border px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider transition-colors ${
                      active
                        ? "border-[#88C0D0]/60 bg-[#88C0D0]/15 text-[#88C0D0]"
                        : "border-white/10 bg-white/[0.03] text-white/55 hover:border-white/25 hover:text-white/85"
                    }`}
                  >
                    {tech}
                  </button>
                )
              })}
            </div>

            {/* Search input */}
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search project or tech..."
                aria-label="Search projects"
                className="w-full rounded-full border border-white/15 bg-white/[0.04] py-2 pl-10 pr-4 text-xs text-white placeholder:text-white/35 backdrop-blur-md transition-colors focus:border-[#88C0D0]/60 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Projects Grid */}
        {projects.length === 0 ? (
          <div className="flex min-h-[280px] items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02]">
            <p className="text-sm text-white/45">No projects found.</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-center">
            <p className="text-sm text-white/60">
              No projects match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTech("All")
                setQuery("")
              }}
              className="rounded-full border border-[#88C0D0]/40 bg-[#88C0D0]/10 px-4 py-1.5 text-xs font-medium text-[#88C0D0] transition-colors hover:bg-[#88C0D0]/20"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {filteredProjects.map((project, index) => {
              const theme = getProjectTheme(index)
              const features = (project.features ?? []).slice(0, 3)
              const techStack = project.techStack ?? []

              return (
                <m.article
                  key={project.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(index * 0.05, 0.3),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`group relative flex flex-col overflow-hidden rounded-[1.75rem] border ${theme.border} bg-white/[0.03] ${theme.shadow} backdrop-blur-xl transition-[border-color,box-shadow] duration-300`}
                >
                  <Glass rounded="rounded-[1.75rem]" />

                  {/* Cover Image */}
                  <div className="relative aspect-16/10 w-full overflow-hidden border-b border-white/10 bg-linear-to-br from-[#3B4252] to-[#2E3440]">
                    {project.imageUrl ? (
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-xs text-white/25">
                          No project image
                        </span>
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#2E3440]/85 via-transparent to-[#2E3440]/20" />

                    {/* Index Pill */}
                    <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-[#2E3440]/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white/80 backdrop-blur-md">
                      {pad(index + 1)}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="relative z-10 flex flex-1 flex-col justify-between gap-5 p-6">
                    <div className="flex flex-col gap-3">
                      {project.subtitle && (
                        <span
                          className="text-[10px] font-semibold uppercase tracking-[0.22em]"
                          style={{ color: theme.accent }}
                        >
                          {project.subtitle}
                        </span>
                      )}

                      <h2 className="text-xl font-bold leading-snug tracking-tight text-white">
                        {project.title}
                      </h2>

                      {project.description && (
                        <p className="line-clamp-3 text-xs leading-relaxed text-white/60 sm:text-sm">
                          {project.description}
                        </p>
                      )}

                      {features.length > 0 && (
                        <ul className="mt-1 space-y-1.5 border-t border-white/10 pt-3">
                          {features.map((feature, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs leading-relaxed text-white/55"
                            >
                              <span
                                aria-hidden="true"
                                className="shrink-0 text-[10px] leading-relaxed"
                                style={{ color: theme.accent }}
                              >
                                ✦
                              </span>
                              <span className="line-clamp-1">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="flex flex-col gap-4 border-t border-white/10 pt-4">
                      {techStack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {techStack.map((tech, i) => (
                            <span
                              key={i}
                              className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] uppercase tracking-wider text-white/50"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      {(project.demoUrl || project.githubUrl) && (
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          {project.demoUrl && (
                            <a
                              href={project.demoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#88C0D0]/35 bg-[#88C0D0]/10 px-3.5 py-1.5 text-[11px] font-medium text-[#88C0D0] transition-colors hover:bg-[#88C0D0]/20"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>Live Demo</span>
                            </a>
                          )}

                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-medium text-white/75 transition-colors hover:border-white/30 hover:text-white"
                            >
                              <GithubIcon className="h-3.5 w-3.5" />
                              <span>Source</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </m.article>
              )
            })}
          </div>
        )}
      </Container>
    </Section>
  )
}
