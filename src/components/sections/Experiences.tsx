import { Container, Section } from "@/components/layout/Container";
import { SectionEditorialHeader } from "@/components/common/SectionEditorialHeader";
import CatHeadPointer from "@/components/svg/CatHeadPointer";
import { useExperiences } from "@/hooks/useExperiences";
import { useLenis } from "@/lib/lenis";
import { AnimatePresence, m, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "framer-motion";
import Snap from "lenis/snap";
import { useCallback, useEffect, useRef, useState } from "react";
import { StackCard } from "../common/StackCard";
import { EXPERIENCE_SNAP_CONFIG } from "@/config/experience-snap";

const HAIRLINE_CELL = "shadow-[inset_-1px_-1px_0_0_rgba(255,255,255,0.06)]";

export default function Experiences() {
    const { experiences } = useExperiences();
    const lenis = useLenis();
    const reduce = useReducedMotion() ?? false;
    const trackRef = useRef<HTMLDivElement>(null);
    const isClickScrollingRef = useRef(false);
    const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [activeId, setActiveId] = useState<number>(experiences[0]?.id ?? 1);
    const tabsRef = useRef<HTMLDivElement>(null);

// Geser tab aktif ke tengah saat activeId berubah
useEffect(() => {
  const container = tabsRef.current;
  const activeTab = container?.querySelector<HTMLElement>('[aria-selected="true"]');
  if (!container || !activeTab) return;

  const left =
    activeTab.offsetLeft - container.clientWidth / 2 + activeTab.clientWidth / 2;
  container.scrollTo({ left, behavior: "smooth" });
}, [activeId]);

    // Keep activeId valid when the experiences array (re)loads
    useEffect(() => {
        if (experiences.length > 0 && !experiences.some((exp) => exp.id === activeId)) {
            setActiveId(experiences[0].id);
        }
    }, [experiences, activeId]);

    const activeIndex = Math.max(
        0,
        experiences.findIndex((exp) => exp.id === activeId)
    );

    // Scroll progress of the sticky track (0 -> 1)
    const { scrollYProgress } = useScroll({
        target: trackRef,
        offset: ["start start", "end end"],
    });

    // Spring smoothing (skipped when the user prefers reduced motion)
    const smoothProgress = useSpring(scrollYProgress, {
        damping: 28,
        stiffness: 90,
        mass: 0.45,
    });
    const stackProgress = reduce ? scrollYProgress : smoothProgress;

    // Release the programmatic-scroll lock (with optional delay), cancelling pending timers
    const releaseClickLock = useCallback((delay = 0) => {
        if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
        if (delay <= 0) {
            isClickScrollingRef.current = false;
            return;
        }
        unlockTimerRef.current = setTimeout(() => {
            isClickScrollingRef.current = false;
        }, delay);
    }, []);

    // Update active experience from scroll position
    useMotionValueEvent(scrollYProgress, "change", (latest) => {
        if (isClickScrollingRef.current || experiences.length === 0) return;

        const index = Math.min(
            experiences.length - 1,
            Math.max(0, Math.round(latest * (experiences.length - 1)))
        );
        const targetId = experiences[index]?.id;

        if (targetId !== undefined && targetId !== activeId) {
            setActiveId(targetId);
        }
    });

    // Lenis proximity snap for regular cards (0 to N-2); last card has no snap so user can scroll freely to Footer
    useEffect(() => {
        if (!lenis || reduce || experiences.length <= 1) return;

        const defaultSnap = new Snap(lenis, {
            type: "proximity",
            distanceThreshold: EXPERIENCE_SNAP_CONFIG.distanceThreshold,
            duration: EXPERIENCE_SNAP_CONFIG.duration,
            easing: EXPERIENCE_SNAP_CONFIG.easing,
            debounce: EXPERIENCE_SNAP_CONFIG.debounce,
        });

        const section = trackRef.current;
        if (section) {
            const defaultPoints = section.querySelectorAll<HTMLElement>('[data-experience-snap="default"]');
            if (defaultPoints.length > 0) {
                defaultSnap.addElements(Array.from(defaultPoints), { align: "start" });
            }
        }

        return () => {
            defaultSnap.destroy();
        };
    }, [lenis, reduce, experiences]);

    // Cancel programmatic scroll lock on manual wheel / touch; clear timers on unmount
    useEffect(() => {
        const cancel = () => releaseClickLock();

        window.addEventListener("wheel", cancel, { passive: true });
        window.addEventListener("touchstart", cancel, { passive: true });

        return () => {
            window.removeEventListener("wheel", cancel);
            window.removeEventListener("touchstart", cancel);
            if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
        };
    }, [releaseClickLock]);

    // Programmatic scroll to a given experience stage
    const scrollToExperience = (targetIndex: number) => {
        const target = experiences[targetIndex];
        if (!trackRef.current || !target) return;

        isClickScrollingRef.current = true;
        setActiveId(target.id);

        const trackEl = trackRef.current;
        const trackTop = window.scrollY + trackEl.getBoundingClientRect().top;
        const totalScrollable = trackEl.offsetHeight - window.innerHeight;
        const targetProgress = targetIndex / Math.max(1, experiences.length - 1);
        const targetScrollY = trackTop + totalScrollable * targetProgress;

        if (lenis) {
            lenis.scrollTo(targetScrollY, {
                immediate: reduce,
                duration: EXPERIENCE_SNAP_CONFIG.duration,
                easing: EXPERIENCE_SNAP_CONFIG.easing,
                onComplete: () => releaseClickLock(60),
            });
            if (reduce) releaseClickLock(60);
        } else {
            window.scrollTo({ top: targetScrollY, behavior: reduce ? "auto" : "smooth" });
            releaseClickLock(750);
        }
    };

    if (experiences.length === 0) return null;

    const trackHeight =
        experiences.length <= 1 ? "100vh" : `${(experiences.length - 1) * 70 + 100}vh`;

    return (
        <Section
            id="experiences"
            aria-labelledby="experiences-heading"
            className="bg-[#2E3440]"
        >
            <div className="grid w-full grid-cols-1 border-t border-l border-white/[0.06] lg:grid-cols-[minmax(16px,0.24fr)_7.12fr_minmax(16px,0.24fr)]">
                {/* Header Row */}
                <div aria-hidden="true" className={`hidden lg:block ${HAIRLINE_CELL}`} />
                <div className={`min-w-0 ${HAIRLINE_CELL}`}>
                    <SectionEditorialHeader
                        label="Experiences"
                        count={experiences.length}
                        title="Work Experiences"
                        headingId="experiences-heading"
                        subtitle={
                            <>
                                Professional journey and roles I&apos;ve contributed to in{" "}
                                <span className="text-[#88C0D0]">software engineering</span>.
                            </>
                        }
                    />
                </div>
                <div aria-hidden="true" className={`hidden lg:block ${HAIRLINE_CELL}`} />

                {/* Sticky Scroll Track Row */}
                <div aria-hidden="true" className={`hidden lg:block ${HAIRLINE_CELL}`} />
                <div className={`min-w-0 ${HAIRLINE_CELL}`}>
                    {/* SCROLL TRACK */}
                    <div ref={trackRef} style={{ height: trackHeight }} className="relative z-10">
                {/* Snap targets (consumed by Lenis Snap) */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 bottom-[100vh]"
                >
                    {experiences.map((exp, index) => {
                        const isLast = index === experiences.length - 1;
                        return (
                            <div
                                key={`snap-${exp.id}`}
                                data-experience-snap={isLast ? "last" : "default"}
                                style={{
                                    top: `${(index / Math.max(1, experiences.length - 1)) * 100}%`,
                                }}
                                className="absolute inset-x-0 h-px"
                            />
                        );
                    })}
                </div>

                {/* STICKY STAGE */}
                <div className="sticky top-0 flex h-dvh w-full flex-col overflow-hidden">
                    {/* Top navbar clearance grid band (matching Hero row 1) */}
                    <div
                        aria-hidden="true"
                        className="relative z-10 flex h-[76px] shrink-0 items-end border-b border-white/[0.06] px-6 pb-2 lg:h-[80px]"
                    >
                        <div className="flex w-full items-center justify-between font-mono text-[9px] uppercase tracking-[0.26em] text-white/20">
                            <span>EXPERIENCE // TIMELINE</span>
                            <span>STACK STAGE</span>
                        </div>
                    </div>

                    {/* Main Sticky Workspace below navbar rail */}
                    <div className="relative flex flex-1 items-center overflow-hidden py-6 sm:py-8">
                        {/* Full-height 2:3 vertical grid divider matching side rails */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-0 hidden lg:block"
                        >
                            <Container className="grid h-full grid-cols-5 lg:max-w-none">
                                <div className="col-span-2 h-full border-r border-white/[0.06]" />
                            </Container>
                        </div>

                        <Container className="relative z-10 lg:max-w-none">
                            {/* MOBILE / TABLET TABS (< lg) */}

                            <div className="relative mb-6 lg:hidden">
                            {/* Garis atas & bawah */}
                            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

                            {/* Fade kiri & kanan */}
                            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-[#0b0d12] to-transparent" />
                            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-[#0b0d12] to-transparent" />

                            <div
                                ref={tabsRef}
                                role="tablist"
                                aria-label="Experiences navigation tabs"
                                className="no-scrollbar flex items-center gap-1 overflow-x-auto scroll-smooth px-4 py-2.5"
                            >
                                {experiences.map((experience, index) => {
                                const active = experience.id === activeId;
                                return (
                                    <button
                                    key={experience.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    aria-label={`Experience ${index + 1}: ${experience.role} at ${experience.company}`}
                                    tabIndex={active ? 0 : -1}
                                    onClick={() => scrollToExperience(index)}
                                    className={`group relative flex shrink-0 items-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#88C0D0]/60 ${
                                        active
                                        ? "bg-[#88C0D0]/10 text-white"
                                        : "text-white/40 hover:bg-white/[0.03] hover:text-white/70"
                                    }`}
                                    >
                                    {/* Ikon: lebar beranimasi agar tidak loncat */}
                                    <span
                                        className={`grid transition-all duration-300 ease-out ${
                                        active
                                            ? "mr-1.5 grid-cols-[1fr] opacity-100"
                                            : "mr-0 grid-cols-[0fr] opacity-0"
                                        }`}
                                    >
                                        <span className="overflow-hidden">
                                        <CatHeadPointer className="h-3.5 w-3.5 shrink-0" />
                                        </span>
                                    </span>

                                    <span>{experience.company}</span>

                                    {/* Indikator garis bawah */}
                                    <span
                                        className={`absolute inset-x-3.5 -bottom-0.5 h-px origin-center bg-[#88C0D0] transition-transform duration-300 ease-out ${
                                        active ? "scale-x-100" : "scale-x-0"
                                        }`}
                                    />
                                    </button>
                                );
                                })}
                            </div>
                            </div>

                            <div className="grid grid-cols-1 items-center gap-6 sm:gap-8 lg:grid-cols-5 lg:gap-0">
                                {/* LEFT — desktop experience list */}
                                <div
    role="tablist"
    aria-label="Experiences list"
    aria-orientation="vertical"
    className="hidden flex-col justify-center lg:col-span-2 lg:flex lg:-ml-[var(--section-px)]"
>
    {experiences.map((experience, index) => {
        const active = experience.id === activeId;

        return (
            <button
                key={experience.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Experience ${index + 1}: ${experience.role} at ${experience.company}`}
                tabIndex={active ? 0 : -1}
                onClick={() => scrollToExperience(index)}
                className="group relative flex w-full items-center border-t border-white/[0.06] py-4 text-left transition-colors duration-300 last:border-b focus:outline-none lg:pl-[var(--section-px)] lg:pr-8 xl:pr-12 2xl:pr-16"
            >
                <div className="flex w-full items-center gap-6">
                    {/* Active indicator */}
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center">
                        {active && (
                            <m.div
                                layoutId="activeExperienceIndicator"
                                transition={
                                    reduce
                                        ? { duration: 0 }
                                        : {
                                              type: "spring",
                                              stiffness: 380,
                                              damping: 30,
                                          }
                                }
                            >
                                <CatHeadPointer className="h-16 w-16 drop-shadow-[0_2px_10px_rgba(136,192,208,0.2)]" />
                            </m.div>
                        )}
                    </div>

                    {/* Company & Role */}
                    <div className="min-w-0 flex-1">
                        <span
                            className={`block truncate text-5xl font-semibold tracking-tight transition-colors duration-300 ${
                                active
                                    ? "text-white"
                                    : "text-white/35 group-hover:text-white/70"
                            }`}
                        >
                            {experience.company}
                        </span>

                        <AnimatePresence initial={false}>
                            {active && (
                                <m.div
                                    key="role"
                                    initial={
                                        reduce
                                            ? { opacity: 1, height: "auto" }
                                            : { opacity: 0, height: 0, y: -6 }
                                    }
                                    animate={{ opacity: 1, height: "auto", y: 0 }}
                                    exit={
                                        reduce
                                            ? { opacity: 0, height: 0 }
                                            : { opacity: 0, height: 0, y: -6 }
                                    }
                                    transition={
                                        reduce
                                            ? { duration: 0 }
                                            : {
                                                  duration: 0.3,
                                                  ease: [0.22, 1, 0.36, 1],
                                              }
                                    }
                                    className="overflow-hidden"
                                >
                                    <span className="block pt-1 text-xl font-medium text-[#88C0D0]">
                                        {experience.role}
                                    </span>
                                </m.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </button>
        );
    })}
</div>


                                {/* RIGHT — scroll-driven card stack */}
                                <div className="lg:col-span-3 lg:pl-8 xl:pl-12 2xl:pl-16">
                                    <div className="relative w-full pt-9 sm:pt-10">
                                        <div className="relative h-[450px] w-full sm:h-[480px] lg:h-[clamp(440px,54dvh,540px)] flex justify-center">
                                            {experiences.map((experience, index) => (
                                                <StackCard
                                                    key={experience.id}
                                                    experience={experience}
                                                    index={index}
                                                    total={experiences.length}
                                                    isActive={index === activeIndex}
                                                    scrollYProgress={stackProgress}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Container>
                    </div>
                </div>
            </div>
                </div>
                <div aria-hidden="true" className={`hidden lg:block ${HAIRLINE_CELL}`} />
            </div>
        </Section>
    );
}