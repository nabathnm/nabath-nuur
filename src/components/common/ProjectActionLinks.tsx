import { cn } from "@/lib/utils"
import { ExternalLink } from "lucide-react"

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  )
}

export interface ProjectActionLinksProps {
  title?: string
  demoUrl?: string | null
  githubUrl?: string | null
  className?: string
  size?: "sm" | "md"
}

/** Direct Live Demo and Source Code action links for a project card. */
export function ProjectActionLinks({
  title,
  demoUrl,
  githubUrl,
  className,
  size = "sm",
}: ProjectActionLinksProps) {
  const cleanDemo = demoUrl?.trim() || null
  const cleanSource = githubUrl?.trim() || null

  if (!cleanDemo && !cleanSource) return null

  const sizeClass =
    size === "md"
      ? "px-4 py-2 text-xs gap-2"
      : "px-3.5 py-1.5 text-[11px] gap-1.5"

  const labelSuffix = title ? ` for ${title}` : ""

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {cleanDemo && (
        <a
          href={cleanDemo}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Live demo${labelSuffix}`}
          className={cn(
            "inline-flex items-center rounded-full border border-[#88C0D0]/35 bg-[#88C0D0]/10 font-medium text-[#88C0D0] transition-colors hover:border-[#88C0D0]/60 hover:bg-[#88C0D0]/20",
            sizeClass
          )}
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          <span>Live Demo</span>
        </a>
      )}

      {cleanSource && (
        <a
          href={cleanSource}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Source code${labelSuffix}`}
          className={cn(
            "inline-flex items-center rounded-full border border-white/15 bg-white/5 font-medium text-white/80 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white",
            sizeClass
          )}
        >
          <GithubIcon className="h-3.5 w-3.5 shrink-0" />
          <span>Source</span>
        </a>
      )}
    </div>
  )
}
