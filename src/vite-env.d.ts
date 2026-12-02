/// <reference types="vite/client" />

declare module "virtual:portfolio-data" {
  import type { Experience } from "@/models/experience"
  import type { Project } from "@/models/project"
  import type { Tool } from "@/models/tool"

  export interface PortfolioData {
    projects: Project[]
    experiences: Experience[]
    tools: Tool[]
  }

  const portfolioData: PortfolioData
  export default portfolioData
}
