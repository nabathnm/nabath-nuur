/* Experience card theme definitions */
export type ExperienceTheme = "blue" | "dark" | "orange" | "green" | "white";

export interface ExperienceThemeConfig {
    container: string;
    eyebrow: string;
    title: string;
    companyPill: string;
    datePill: string;
    divider: string;
    descLabel: string;
    descText: string;
    taskCard: string;
    taskDot: string;
    taskText: string;
    footerPillIcon: string;
    footerPillLabel: string;
    glowColor: string;
}

const THEME_CYCLE: ExperienceTheme[] = ["blue", "dark", "orange", "green", "white"];

export const THEMES: Record<ExperienceTheme, ExperienceThemeConfig> = {
    blue: {
        container:
            "bg-gradient-to-br from-[#5E81AC] via-[#3F628A] to-[#1E3A5F] text-white border border-[#81A1C1]/40 shadow-[0_24px_50px_rgba(94,129,172,0.35)]",
        eyebrow: "text-[#88C0D0]",
        title: "text-white",
        companyPill: "bg-white/15 border-white/20 text-white",
        datePill: "bg-white/10 border-white/15 text-white/90",
        divider: "border-white/15",
        descLabel: "text-[#88C0D0]",
        descText: "text-white/90",
        taskCard:
            "border-white/15 bg-white/10 hover:bg-white/20 hover:border-white/30 text-white shadow-xs backdrop-blur-md",
        taskDot: "bg-[#88C0D0] shadow-[0_0_8px_rgba(136,192,208,0.8)]",
        taskText: "text-white/95",
        footerPillIcon: "bg-white text-[#2E3440]",
        footerPillLabel: "text-white",
        glowColor: "bg-[#88C0D0]/25",
    },
    dark: {
        container:
            "bg-gradient-to-br from-[#1E222A] via-[#2E3440] to-[#252B36] text-white border border-white/15 shadow-[0_24px_55px_rgba(0,0,0,0.55)]",
        eyebrow: "text-[#88C0D0]",
        title: "text-white",
        companyPill: "bg-[#88C0D0]/15 border-[#88C0D0]/30 text-[#88C0D0]",
        datePill: "bg-white/10 border-white/15 text-white/80",
        divider: "border-white/10",
        descLabel: "text-[#88C0D0]/85",
        descText: "text-white/85",
        taskCard:
            "border-white/10 bg-white/[0.07] hover:bg-white/[0.14] hover:border-[#88C0D0]/30 text-white/90 shadow-xs backdrop-blur-md",
        taskDot: "bg-[#88C0D0] shadow-[0_0_8px_rgba(136,192,208,0.7)]",
        taskText: "text-white/90",
        footerPillIcon: "bg-[#88C0D0] text-[#2E3440]",
        footerPillLabel: "text-[#88C0D0]",
        glowColor: "bg-[#88C0D0]/20",
    },
    orange: {
        container:
            "bg-gradient-to-br from-[#D08770] via-[#C5765F] to-[#BF616A] text-white border border-[#EBCB8B]/30 shadow-[0_24px_50px_rgba(208,135,112,0.35)]",
        eyebrow: "text-[#EBCB8B]",
        title: "text-white",
        companyPill: "bg-white/15 border-white/25 text-white",
        datePill: "bg-white/10 border-white/15 text-white/90",
        divider: "border-white/15",
        descLabel: "text-[#EBCB8B]",
        descText: "text-white/95",
        taskCard:
            "border-white/20 bg-white/15 hover:bg-white/25 hover:border-white/35 text-white shadow-xs backdrop-blur-md",
        taskDot: "bg-[#EBCB8B] shadow-[0_0_8px_rgba(235,203,139,0.8)]",
        taskText: "text-white",
        footerPillIcon: "bg-white text-[#BF616A]",
        footerPillLabel: "text-white",
        glowColor: "bg-[#EBCB8B]/25",
    },
    green: {
        container:
            "bg-gradient-to-br from-[#8FBC8F] via-[#A3BE8C] to-[#4F7942] text-[#2E3440] border border-white/50 shadow-[0_24px_50px_rgba(163,190,140,0.35)]",
        eyebrow: "text-[#2E3440]/75 font-bold",
        title: "text-[#2E3440]",
        companyPill: "bg-[#2E3440]/10 border-[#2E3440]/15 text-[#2E3440]",
        datePill: "bg-white/40 border-white/60 text-[#2E3440]",
        divider: "border-[#2E3440]/15",
        descLabel: "text-[#2E3440]/75 font-semibold",
        descText: "text-[#2E3440]/90",
        taskCard:
            "border-[#2E3440]/15 bg-white/70 hover:bg-white/90 hover:border-[#2E3440]/30 text-[#2E3440] shadow-xs backdrop-blur-md",
        taskDot: "bg-[#2E3440] shadow-[0_0_6px_rgba(46,52,64,0.4)]",
        taskText: "text-[#2E3440] font-medium",
        footerPillIcon: "bg-[#2E3440] text-white",
        footerPillLabel: "text-[#2E3440]",
        glowColor: "bg-white/30",
    },
    white: {
        container:
            "bg-[#ECEFF4] text-[#2E3440] border border-white/90 shadow-[0_22px_45px_rgba(0,0,0,0.28)]",
        eyebrow: "text-[#4C566A]/80 font-bold",
        title: "text-[#2E3440]",
        companyPill: "bg-white border-[#2E3440]/10 text-[#5E81AC]",
        datePill: "bg-white border-[#2E3440]/10 text-[#4C566A]",
        divider: "border-[#2E3440]/10",
        descLabel: "text-[#4C566A]",
        descText: "text-[#3B4252]",
        taskCard:
            "border-[#2E3440]/[0.08] bg-white hover:border-[#5E81AC]/40 text-[#3B4252] shadow-xs",
        taskDot: "bg-[#5E81AC]",
        taskText: "text-[#3B4252] font-medium",
        footerPillIcon: "bg-[#2E3440] text-white",
        footerPillLabel: "text-[#2E3440]",
        glowColor: "bg-[#88C0D0]/20",
    },
};

export function getExperienceTheme(index: number): ExperienceTheme {
    return THEME_CYCLE[index % THEME_CYCLE.length];
}

export function getArtType(role: string, index: number): "mobile" | "frontend" | "algorithm" | "network" | "blocks" {
    const r = role.toLowerCase();
    if (r.includes("mobile") || r.includes("flutter") || r.includes("android")) return "mobile";
    if (r.includes("front") || r.includes("web") || r.includes("react")) return "frontend";
    if (r.includes("practicum") || r.includes("algorithm") || r.includes("assistant")) return "algorithm";
    if (r.includes("public") || r.includes("relation") || r.includes("media")) return "network";
    const arts: Array<"mobile" | "frontend" | "algorithm" | "network" | "blocks"> = [
        "mobile",
        "frontend",
        "algorithm",
        "network",
        "blocks",
    ];
    return arts[index % arts.length];
}

