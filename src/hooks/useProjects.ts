import portfolioData from "virtual:portfolio-data"
import type { Project } from "../models/project"

export function useProjects(limit?: number) {
  const allProjects = portfolioData.projects as Project[]
  const projects =
    typeof limit === "number" && limit > 0
      ? allProjects.slice(0, limit)
      : allProjects

  return {
    projects,
    totalCount: allProjects.length,
    loading: false,
    error: null as string | null,
  }
}

export function useProjectDetail(id: string) {
  const project =
    portfolioData.projects.find((item) => item.id === id) ?? null
  return {
    project: project as Project | null,
    loading: false,
    error: null as string | null,
  }
}
