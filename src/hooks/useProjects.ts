import portfolioData from "virtual:portfolio-data"
import type { Project } from "../models/project"

export function useProjects() {
  return {
    projects: portfolioData.projects as Project[],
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
