import path from "path"
import { createClient } from "@libsql/client"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv, type Plugin } from "vite"

const VIRTUAL_PORTFOLIO_DATA_ID = "virtual:portfolio-data"
const RESOLVED_VIRTUAL_ID = "\0" + VIRTUAL_PORTFOLIO_DATA_ID
const TURSO_FETCH_TIMEOUT_MS = 4000

function parseJsonArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String)
  if (typeof raw !== "string") return []
  const trimmed = raw.trim()
  if (!trimmed) return []
  try {
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      return JSON.parse(trimmed)
    }
  } catch {
    // fallback ke pemisahan per baris
  }
  return trimmed
    .split("\n")
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean)
}

function mapProjectRow(row: Record<string, unknown>) {
  return {
    id: String(row.id ?? ""),
    title: String(row.title ?? ""),
    subtitle: String(row.subtitle ?? ""),
    description: String(row.description ?? ""),
    features: parseJsonArray(row.features),
    techStack: parseJsonArray(row.tech_stack),
    imageUrl: row.image_url ? String(row.image_url) : null,
    demoUrl: row.demo_url ? String(row.demo_url) : null,
    githubUrl: row.github_url ? String(row.github_url) : null,
    createdAt: String(row.created_at ?? ""),
  }
}

function mapExperienceRow(row: Record<string, unknown>) {
  const imageValue = row.image ?? row.image_url
  return {
    id: Number(row.id ?? 0),
    role: String(row.role ?? ""),
    company: String(row.company ?? ""),
    start: String(row.start ?? ""),
    end: String(row.end ?? ""),
    description: String(row.description ?? ""),
    tasks: parseJsonArray(row.tasks),
    image: imageValue ? String(imageValue) : "",
  }
}

function mapToolRow(row: Record<string, unknown>) {
  return {
    id: Number(row.id ?? 0),
    name: String(row.name ?? ""),
    category: String(row.category ?? ""),
    svg: String(row.svg ?? ""),
  }
}

async function fetchPortfolioSnapshot(env: Record<string, string>) {
  const url =
    env.PORTOFOLIO_TURSO_DATABASE_URL || env.VITE_PORTOFOLIO_TURSO_DATABASE_URL
  const authToken =
    env.PORTOFOLIO_TURSO_AUTH_TOKEN || env.VITE_PORTOFOLIO_TURSO_AUTH_TOKEN

  const fallback = { projects: [], experiences: [], tools: [] }
  if (!url || !authToken) {
    console.warn("[turso-plugin] Turso credentials missing in .env; using fallback data.")
    return fallback
  }

  const projectsQuery =
    env.PORTOFOLIO_TURSO_PROJECTS_QUERY ||
    "SELECT * FROM projects ORDER BY created_at DESC"
  const experiencesQuery =
    env.PORTOFOLIO_TURSO_EXPERIENCES_QUERY ||
    "SELECT * FROM experiences ORDER BY id ASC"
  const toolsQuery =
    env.PORTOFOLIO_TURSO_TOOLS_QUERY ||
    "SELECT * FROM tools ORDER BY id ASC"

  const client = createClient({ url, authToken })

  try {
    const queryTask = Promise.all([
      client.execute(projectsQuery),
      client.execute(experiencesQuery),
      client.execute(toolsQuery),
    ])

    const timeoutTask = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("Turso query timed out")), TURSO_FETCH_TIMEOUT_MS)
    })

    const [projectsRes, experiencesRes, toolsRes] = await Promise.race([
      queryTask,
      timeoutTask,
    ])

    return {
      projects: projectsRes.rows.map((r) =>
        mapProjectRow(r as unknown as Record<string, unknown>)
      ),
      experiences: experiencesRes.rows.map((r) =>
        mapExperienceRow(r as unknown as Record<string, unknown>)
      ),
      tools: toolsRes.rows.map((r) =>
        mapToolRow(r as unknown as Record<string, unknown>)
      ),
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.warn(`[turso-plugin] Failed to fetch Turso data at build/dev time (${message}); using fallback data.`)
    return fallback
  } finally {
    client.close()
  }
}

function tursoPortfolioDataPlugin(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), "")
  let snapshotPromise: ReturnType<typeof fetchPortfolioSnapshot> | null = null

  return {
    name: "turso-portfolio-data",
    resolveId(id) {
      if (id === VIRTUAL_PORTFOLIO_DATA_ID) return RESOLVED_VIRTUAL_ID
      return undefined
    },
    async load(id) {
      if (id !== RESOLVED_VIRTUAL_ID) return undefined
      if (!snapshotPromise) {
        snapshotPromise = fetchPortfolioSnapshot(env)
      }
      const data = await snapshotPromise
      return `export default ${JSON.stringify(data)};`
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), tursoPortfolioDataPlugin(mode)],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
}))
