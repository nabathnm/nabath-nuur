export interface ProjectGlowTheme {
  border: string
  shadow: string
  orb: string
  backglow: string
  accent: string
}

export const PROJECT_GLOW_THEMES: ProjectGlowTheme[] = [
  {
    border: "border-white/15 hover:border-[#88C0D0]/40",
    shadow:
      "shadow-[0_24px_50px_rgba(0,0,0,0.45),0_0_35px_rgba(136,192,208,0.08)] hover:shadow-[0_30px_60px_rgba(0,0,0,0.55),0_0_45px_rgba(136,192,208,0.22)]",
    orb: "bg-[#88C0D0]/20",
    backglow: "from-[#88C0D0]/12 via-transparent to-[#5E81AC]/10",
    accent: "#88C0D0",
  },
  {
    border: "border-white/15 hover:border-[#A3BE8C]/40",
    shadow:
      "shadow-[0_24px_50px_rgba(0,0,0,0.45),0_0_35px_rgba(163,190,140,0.08)] hover:shadow-[0_30px_60px_rgba(0,0,0,0.55),0_0_45px_rgba(163,190,140,0.22)]",
    orb: "bg-[#A3BE8C]/20",
    backglow: "from-[#A3BE8C]/12 via-transparent to-[#8FBCBB]/10",
    accent: "#A3BE8C",
  },
  {
    border: "border-white/15 hover:border-[#EBCB8B]/40",
    shadow:
      "shadow-[0_24px_50px_rgba(0,0,0,0.45),0_0_35px_rgba(235,203,139,0.08)] hover:shadow-[0_30px_60px_rgba(0,0,0,0.55),0_0_45px_rgba(235,203,139,0.22)]",
    orb: "bg-[#EBCB8B]/20",
    backglow: "from-[#EBCB8B]/12 via-transparent to-[#D08770]/10",
    accent: "#EBCB8B",
  },
  {
    border: "border-white/15 hover:border-[#81A1C1]/40",
    shadow:
      "shadow-[0_24px_50px_rgba(0,0,0,0.45),0_0_35px_rgba(129,161,193,0.08)] hover:shadow-[0_30px_60px_rgba(0,0,0,0.55),0_0_45px_rgba(129,161,193,0.22)]",
    orb: "bg-[#81A1C1]/20",
    backglow: "from-[#81A1C1]/12 via-transparent to-[#5E81AC]/10",
    accent: "#81A1C1",
  },
]

export function getProjectTheme(index: number): ProjectGlowTheme {
  return PROJECT_GLOW_THEMES[index % PROJECT_GLOW_THEMES.length]
}
