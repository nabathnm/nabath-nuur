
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
import { getExperienceTheme, THEMES } from "@/config/experience-theme";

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

    const y = useTransform(
        scrollYProgress,
        config.input,
        config.y,
        {
            ease: easeInOut,
        },
    );

    const theme = THEMES[getExperienceTheme(index)];

    const tasks = experience.tasks?.slice(0, 3) ?? [];

    return (
        <m.div
            style={{
                y,
                zIndex: config.zIndex,

                // Glow hanya muncul pada card aktif.
                // Inline style memastikan shadow card
                // yang tertumpuk benar-benar dihilangkan.
                boxShadow: isActive
                    ? "0 0 32px rgba(255, 255, 255, 0.12)"
                    : "none",
            }}
            aria-hidden={!isActive}
            className={`
                group absolute inset-0 flex w-[90%] flex-col
                overflow-hidden rounded-3xl
                ring-1 ring-inset ring-white/5
                transition-[border-color,box-shadow]
                duration-500 ease-out
                will-change-transform
                ${theme.container}
                ${isActive ? "shadow-none" : "shadow-none"}
            `}
        >
            {/* ───────── Active Glow ───────── */}
            <div
                aria-hidden="true"
                className={`
                    pointer-events-none absolute inset-0
                    z-0 rounded-3xl
                    transition-opacity duration-500 ease-out
                    ${
                        isActive
                            ? "opacity-100"
                            : "opacity-0"
                    }
                `}
                style={{
                    boxShadow: isActive
                        ? "inset 0 0 24px rgba(255, 255, 255, 0.04)"
                        : "none",
                }}
            />

            {/* ───────── Top Highlight ───────── */}
            <div
                className={`
                    pointer-events-none absolute inset-x-8
                    top-0 z-30 h-px
                    bg-gradient-to-r from-transparent
                    via-white/25 to-transparent
                    transition-opacity duration-500
                    ${
                        isActive
                            ? "opacity-100"
                            : "opacity-0"
                    }
                `}
            />

            <m.div
                variants={contentVariants}
                initial="hidden"
                animate={isActive ? "visible" : "hidden"}
                className="
                    relative z-10 flex h-full
                    min-h-0 flex-col
                "
            >
                {/* ───────── Header / Cover ───────── */}
                <m.header
                    variants={itemVariants}
                    className="
                        relative isolate h-40 shrink-0
                        overflow-hidden border-b
                        border-white/10
                        sm:h-48 lg:h-52
                    "
                >
                    {/* Image / Fallback */}
                    {experience.image ? (
                        <img
                            src={experience.image}
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            decoding="async"
                            className="
                                absolute inset-0 h-full w-full
                                object-cover
                                transition-transform
                                duration-700 ease-out
                                group-hover:scale-105
                            "
                        />
                    ) : (
                        <div
                            className={`
                                absolute inset-0
                                blur-2xl
                                transition-opacity
                                duration-500
                                ${theme.glowColor}
                                ${
                                    isActive
                                        ? "opacity-60"
                                        : "opacity-0"
                                }
                            `}
                        />
                    )}

                    {/* Overlay */}
                    <div
                        className="
                            absolute inset-0
                            bg-gradient-to-b
                            from-black/55
                            via-black/10
                            to-black/80
                        "
                    />

                    {/* Meta + Title */}
                    <div
                        className="
                            absolute inset-0 flex
                            flex-col justify-between
                            p-5 sm:p-6
                        "
                    >
                        <div
                            className="
                                flex items-start
                                justify-between gap-3
                            "
                        >
                            <p
                                className="
                                    max-w-[60%] truncate
                                    text-[10px]
                                    font-semibold uppercase
                                    tracking-[0.22em]
                                    text-white/80
                                    sm:text-xs
                                "
                            >
                                {experience.company}
                            </p>

                            <div
                                className="
                                    flex shrink-0
                                    items-center gap-1.5
                                    rounded-full
                                    border border-white/15
                                    bg-black/25
                                    px-2.5 py-1
                                    text-[10px]
                                    font-medium
                                    text-white/85
                                    backdrop-blur-md
                                    sm:text-xs
                                "
                            >
                                <CalendarDays
                                    size={12}
                                    className="
                                        shrink-0 opacity-70
                                    "
                                />

                                <span
                                    className="
                                        whitespace-nowrap
                                    "
                                >
                                    {experience.start} —{" "}
                                    {experience.end}
                                </span>
                            </div>
                        </div>

                        <h3
                            title={experience.role}
                            className="
                                line-clamp-2
                                text-xl font-semibold
                                leading-tight
                                tracking-tight
                                text-white
                                sm:text-2xl lg:text-3xl
                            "
                        >
                            {experience.role}
                        </h3>
                    </div>
                </m.header>

                {/* ───────── Body ───────── */}
                <m.div
                    variants={itemVariants}
                    className="
                        flex min-h-0 flex-1
                        flex-col gap-3
                        overflow-y-auto
                        bg-white p-4
                        text-black
                    "
                >
                    {/* Role & Description */}
                    <div
                        className="
                            flex flex-col gap-3
                        "
                    >
                        <div
                            className="
                                grid
                                grid-cols-[1fr_2fr]
                                items-start gap-5
                            "
                        >
                            <h3
                                title={experience.role}
                                className="
                                    text-lg font-bold
                                    leading-snug
                                    tracking-tight
                                    text-black
                                "
                            >
                                {experience.role}
                            </h3>

                            <p
                                className="
                                    text-sm font-normal
                                    leading-relaxed
                                    text-black
                                "
                            >
                                {experience.description}
                            </p>
                        </div>

                        {/* Responsibilities */}
                        {tasks.length > 0 && (
                            <section
                                className="
                                    flex flex-col
                                    items-start
                                "
                            >
                                <ul
                                    className="
                                        flex flex-col gap-1
                                    "
                                >
                                    {tasks.map(
                                        (task, idx) => (
                                            <li
                                                key={`
                                                    ${experience.id}-${idx}
                                                `}
                                                className="
                                                    flex
                                                    items-start
                                                    gap-2
                                                "
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="
                                                        shrink-0
                                                        text-lg
                                                        leading-6
                                                        text-black
                                                    "
                                                >
                                                    ✦
                                                </span>

                                                <span
                                                    className="
                                                        text-sm
                                                        font-normal
                                                        leading-relaxed
                                                        text-black
                                                    "
                                                >
                                                    {task}
                                                </span>
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </section>
                        )}
                    </div>
                </m.div>
            </m.div>
        </m.div>
    );
}
