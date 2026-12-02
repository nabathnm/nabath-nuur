import portfolioData from "virtual:portfolio-data"
import type { Tool } from "../models/tool"

export function useTools(category?: string) {
  const tools = category
    ? portfolioData.tools.filter((t) => t.category === category)
    : portfolioData.tools

  return {
    tools: tools as Tool[],
    loading: false,
    error: null as string | null,
  }
}
