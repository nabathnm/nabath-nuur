import {
    m,
    easeInOut,
    useTransform,
    type MotionValue,
    type Variants,
} from "framer-motion";
import { CalendarDays } from "lucide-react";
import type { Experience } from "@/models/experience";
import { getCardConfig } from "@/utils/experience-stack";
import { getProjectTheme } from "@/config/project-theme";
import Glass from "@/components/ui/glass";

interface StackCardProps {
    experience: Experience;
    index: number;
    total: number;
    isActive: boolean;
    scrollYProgress: MotionValue<number>;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const contentVariants: Variants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.07,
            delayChildren: 0.05,
        },
    },
};

const itemVariants: Variants = {
    hidden: {
        opacity: 0.35,
        y: 8,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
            ease: EASE,
        },
    },
};

export function StackCard({
    experience,
    index,
    total,
    isActive,
    scrollYProgress,
}: StackCardProps) {
    const config = getCardConfig(index, total);

    const y = useTransform(scrollYProgress, config.input, config.y, {
        ease: easeInOut,
    });

    const theme = getProjectTheme(index);
    const tasks = experience.tasks?.slice(0, 3) ?? [];

    return (
        <m.div
            style={{
                y,
                zIndex: config.zIndex,
                // Glow hanya muncul pada card aktif agar tidak menumpuk pada card di belakangnya.
                boxShadow: isActive
                    ? "0 24px 55px rgba(0, 0, 0, 0.5), 0 0 32px rgba(136, 192, 208, 0.14)"
                    : "none",
            }}
            aria-hidden={!isActive}
            className={`group absolute inset-0 flex w-[90%] flex-col overflow-hidden rounded-3xl border bg-gradient-to-br from-[#2B313D] via-[#242933] to-[#1E222A] text-white transition-[border-color,box-shadow] duration-500 ease-out will-change-transform ${
                isActive ? theme.border : "border-white/10"
            }`}
        >
            <Glass rounded="rounded-3xl" />

            {/* ───────── Active Rim & Ambient Glow ───────── */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute -right-16 -top-16 z-0 h-52 w-52 rounded-full blur-3xl transition-opacity duration-500 ${theme.orb} ${
                    isActive ? "opacity-50" : "opacity-0"
                }`}
            />
            <div
                className={`pointer-events-none absolute inset-x-8 top-0 z-30 h-px bg-gradient-to-r from-transparent via-[#88C0D0]/40 to-transparent transition-opacity duration-500 ${
                    isActive ? "opacity-100" : "opacity-0"
                }`}
            />

            <m.div
                variants={contentVariants}
                initial="hidden"
                animate={isActive ? "visible" : "hidden"}
                className="relative z-10 flex h-full min-h-0 flex-col"
            >
                {/* ───────── Header / Cover ───────── */}
                <m.header
                    variants={itemVariants}
                    className="relative isolate h-40 shrink-0 overflow-hidden border-b border-white/10 bg-[#1E222A] sm:h-48 lg:h-52"
                >
                    {/* Image / Fallback */}
                    {experience.image ? (
                        <img
                            src={experience.image}
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                    ) : (
                        <div
                            className={`absolute inset-0 blur-2xl transition-opacity duration-500 ${theme.orb} ${
                                isActive ? "opacity-55" : "opacity-0"
                            }`}
                        />
                    )}

                    {/* Overlay gelap agar menyatu mulus ke body darkmode */}
                    <div className="absolute inset-0 bg-gradient-to-b from-[#1E222A]/60 via-[#1E222A]/15 to-[#242933]" />

                    {/* Meta + Title */}
                    <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                            <p
                                className="max-w-[60%] truncate text-[10px] font-semibold uppercase tracking-[0.22em] sm:text-xs"
                                style={{ color: theme.accent }}
                            >
                                {experience.company}
                            </p>

                            <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#2E3440]/75 px-2.5 py-1 text-[10px] font-medium text-white/85 backdrop-blur-md sm:text-xs">
                                <CalendarDays
                                    size={12}
                                    className="shrink-0 opacity-75"
                                />
                                <span className="whitespace-nowrap">
                                    {experience.start} — {experience.end}
                                </span>
                            </div>
                        </div>

                    </div>
                </m.header>

                {/* ───────── Body (Nord Darkmode) ───────── */}
                <m.div
                    variants={itemVariants}
                    className="relative flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto bg-gradient-to-b from-[#242933] to-[#1E222A] p-5 text-white sm:p-6"
                >
                    {/* Role & Description */}
                    <div className="flex flex-col gap-3.5">
                        <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[1fr_2fr] sm:gap-5">
                            <h3
                                title={experience.role}
                                className="text-base font-bold leading-snug tracking-tight text-white sm:text-lg"
                            >
                                {experience.role}
                            </h3>

                            <p className="text-xs font-normal leading-relaxed text-white/65 sm:text-sm">
                                {experience.description}
                            </p>
                        </div>

                        {/* Responsibilities */}
                        {tasks.length > 0 && (
                            <section className="flex flex-col items-start border-t border-white/10 pt-3.5">
                                <ul className="flex flex-col gap-2">
                                    {tasks.map((task, idx) => (
                                        <li
                                            key={`${experience.id}-${idx}`}
                                            className="flex items-start gap-2.5"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="shrink-0 text-xs leading-5"
                                                style={{ color: theme.accent }}
                                            >
                                                ✦
                                            </span>

                                            <span className="text-xs font-normal leading-relaxed text-white/75 sm:text-sm">
                                                {task}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </div>
                </m.div>
            </m.div>
        </m.div>
    );
}
