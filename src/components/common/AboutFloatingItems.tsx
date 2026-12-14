"use client";

import {
  m,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Check,
  GitBranch,
  Layers,
  Sparkles,
} from "lucide-react";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";

// Asset imports
import cvImg from "../sticker/cv.webp";
import ubImg from "../sticker/ub.webp";

/* =====================================================
   2D MOTION TYPES & SHARED CONSTELLATION CONTEXT
====================================================== */

interface OrbitSpec {
  /** Horizontal orbit radius in px */
  rx: number;
  /** Vertical orbit radius in px */
  ry: number;
  /** Seconds per full 360° revolution */
  duration: number;
  /** 1 = clockwise, -1 = counter-clockwise */
  direction: 1 | -1;
  /** Starting phase angle in radians to avoid synchronized motion */
  phase: number;
}

interface DriftSpec {
  /** Subtle horizontal drift amplitude (px) */
  x: number;
  /** Subtle vertical drift amplitude (px) */
  y: number;
  /** Independent horizontal drift duration (s) */
  durationX: number;
  /** Independent vertical drift duration (s) */
  durationY: number;
}

interface RotationSpec {
  /** Resting Z-rotation angle (deg), kept within [-5, 5] */
  base: number;
  /** Gentle oscillation amplitude around base (deg) */
  amplitude: number;
  /** Rotation cycle duration (s) */
  duration: number;
}

interface ConstellationMotionContextValue {
  clock: MotionValue<number>;
  smoothNX: MotionValue<number>;
  smoothNY: MotionValue<number>;
  animateActive: boolean;
  parallaxActive: boolean;
  isCompactViewport: boolean;
}

const ConstellationMotionContext =
  createContext<ConstellationMotionContextValue | null>(null);

interface AboutFloatingItemsProps {
  introOpacity: MotionValue<number>;
}

interface FloatingCardProps {
  children: React.ReactNode;
  className?: string;
  orbit: OrbitSpec;
  drift: DriftSpec;
  rotation: RotationSpec;
  /** Maximum 2D cursor parallax displacement (px) */
  parallaxStrength: number;
  delay?: number;
}

const COMPACT_MOTION_SCALE = 0.55;
const TWO_PI = Math.PI * 2;
const clampRot = (deg: number) => Math.max(-5, Math.min(5, deg));

/**
 * FloatingCard — 4 strictly separated 2D transform layers (no 3D/perspective):
 * 1. Anchor & Entrance Layer  (layout position + fade/scale-in)
 * 2. Cursor Parallax Layer    (mouse-driven 2D offset via spring-damped MotionValues)
 * 3. Orbital Path Layer       (continuous circular/elliptical path from shared clock)
 * 4. Floating Drift + 2D Rot  (independent x/y drift + gentle -5°..+5° Z-rotation)
 */
function FloatingCard(props: FloatingCardProps) {
  const ctx = useContext(ConstellationMotionContext);
  if (!ctx) return null;

  return <FloatingCardLayers {...props} ctx={ctx} />;
}

interface FloatingCardLayersProps extends FloatingCardProps {
  ctx: ConstellationMotionContextValue;
}

function FloatingCardLayers({
  children,
  className = "",
  orbit,
  drift,
  rotation,
  parallaxStrength,
  delay = 0,
  ctx,
}: FloatingCardLayersProps) {
  const {
    clock,
    smoothNX,
    smoothNY,
    animateActive,
    parallaxActive,
    isCompactViewport,
  } = ctx;

  const motionScale = isCompactViewport ? COMPACT_MOTION_SCALE : 1;
  const rx = orbit.rx * motionScale;
  const ry = orbit.ry * motionScale;
  const angularSpeed = TWO_PI / Math.max(1, orbit.duration);

  // Layer 2: Orbital path (smooth parametric circle/ellipse)
  const orbitX = useTransform(clock, (t) =>
    animateActive
      ? Math.cos(t * angularSpeed * orbit.direction + orbit.phase) * rx
      : 0
  );
  const orbitY = useTransform(clock, (t) =>
    animateActive
      ? Math.sin(t * angularSpeed * orbit.direction + orbit.phase) * ry
      : 0
  );

  // Layer 1: Cursor parallax (2D mouse response with per-card intensity)
  const effectiveParallax = parallaxActive ? parallaxStrength * motionScale : 0;
  const parallaxX = useTransform(
    smoothNX,
    [-1, 1],
    [-effectiveParallax, effectiveParallax]
  );
  const parallaxY = useTransform(
    smoothNY,
    [-1, 1],
    [-effectiveParallax * 0.78, effectiveParallax * 0.78]
  );

  // Layer 3: Independent horizontal & vertical floating drift
  const driftX = drift.x * motionScale;
  const driftY = drift.y * motionScale;

  // Layer 4: Gentle 2D Z-axis rotation strictly bounded to [-5deg, +5deg]
  const rotMin = clampRot(rotation.base - rotation.amplitude * motionScale);
  const rotMax = clampRot(rotation.base + rotation.amplitude * motionScale);
  const restRotate = clampRot(rotation.base);

  return (
    <m.div
      initial={{ opacity: 0, scale: 0.78 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        opacity: { duration: 0.55, delay, ease: "easeOut" },
        scale: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
      }}
      className={`pointer-events-auto absolute cursor-default select-none ${className}`}
    >
      {/* Layer 1: Cursor 2D Parallax */}
      <m.div
        style={{ x: parallaxX, y: parallaxY }}
        className="will-change-transform"
      >
        {/* Layer 2: Continuous 2D Circular / Elliptical Orbit */}
        <m.div
          style={{ x: orbitX, y: orbitY }}
          className="will-change-transform"
        >
          {/* Layer 3: Independent 2D Floating Drift */}
          <m.div
            animate={
              animateActive
                ? {
                    x: [-driftX, driftX],
                    y: [-driftY, driftY],
                  }
                : { x: 0, y: 0 }
            }
            transition={
              animateActive
                ? {
                    x: {
                      duration: drift.durationX,
                      repeat: Infinity,
                      repeatType: "mirror",
                      ease: "easeInOut",
                      delay: delay * 0.7,
                    },
                    y: {
                      duration: drift.durationY,
                      repeat: Infinity,
                      repeatType: "mirror",
                      ease: "easeInOut",
                      delay: delay * 1.1,
                    },
                  }
                : { duration: 0.35 }
            }
            className="will-change-transform"
          >
            {/* Layer 4: Gentle 2D Z-Rotation & Subtle Hover Scale */}
            <m.div
              animate={
                animateActive
                  ? { rotate: [rotMin, rotMax] }
                  : { rotate: restRotate }
              }
              transition={
                animateActive
                  ? {
                      rotate: {
                        duration: rotation.duration,
                        repeat: Infinity,
                        repeatType: "mirror",
                        ease: "easeInOut",
                        delay: delay * 0.5,
                      },
                    }
                  : { duration: 0.35 }
              }
              whileHover={
                animateActive
                  ? {
                      scale: 1.04,
                      transition: { duration: 0.25, ease: "easeOut" },
                    }
                  : undefined
              }
              className="will-change-transform"
            >
              {children}
            </m.div>
          </m.div>
        </m.div>
      </m.div>
    </m.div>
  );
}

export default function AboutFloatingItems({
  introOpacity,
}: AboutFloatingItemsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const isInView = useInView(containerRef, { margin: "100px 0px" });

  // Pause motion work completely once the fullscreen scroll mask hides the constellation
  const [isStageVisible, setIsStageVisible] = useState(
    () => introOpacity.get() > 0.02
  );
  useMotionValueEvent(introOpacity, "change", (latest) => {
    const visible = latest > 0.02;
    setIsStageVisible((prev) => (prev === visible ? prev : visible));
  });

  // Adapt motion complexity on mobile / coarse-pointer devices
  const [deviceEnv, setDeviceEnv] = useState({
    isCoarsePointer: false,
    isCompactViewport: false,
  });

  useEffect(() => {
    const updateDeviceEnv = () => {
      const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
      const isCompactViewport = window.innerWidth < 1024;
      setDeviceEnv((prev) =>
        prev.isCoarsePointer === isCoarsePointer &&
        prev.isCompactViewport === isCompactViewport
          ? prev
          : { isCoarsePointer, isCompactViewport }
      );
    };

    updateDeviceEnv();
    window.addEventListener("resize", updateDeviceEnv, { passive: true });
    return () => window.removeEventListener("resize", updateDeviceEnv);
  }, []);

  const animateActive = !reduceMotion && isInView && isStageVisible;
  const parallaxActive = animateActive && !deviceEnv.isCoarsePointer;

  // Single shared orbital clock (pauses automatically when off-screen or reduced motion)
  const clock = useMotionValue(0);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (!animateActive) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;
      elapsedRef.current += dt / 1000;
      clock.set(elapsedRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [animateActive, clock]);

  // Normalized cursor coordinates (-1 .. +1) smoothed via spring (zero React re-renders)
  const pointerNX = useMotionValue(0);
  const pointerNY = useMotionValue(0);
  const smoothNX = useSpring(pointerNX, {
    stiffness: 85,
    damping: 26,
    mass: 0.7,
  });
  const smoothNY = useSpring(pointerNY, {
    stiffness: 85,
    damping: 26,
    mass: 0.7,
  });

  useEffect(() => {
    if (!parallaxActive) {
      pointerNX.set(0);
      pointerNY.set(0);
      return;
    }

    const handlePointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const nx = Math.max(-1, Math.min(1, (e.clientX / w - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (e.clientY / h - 0.5) * 2));
      pointerNX.set(nx);
      pointerNY.set(ny);
    };

    const handlePointerLeave = () => {
      pointerNX.set(0);
      pointerNY.set(0);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener(
      "pointerleave",
      handlePointerLeave
    );

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerLeave
      );
    };
  }, [parallaxActive, pointerNX, pointerNY]);

  const contextValue: ConstellationMotionContextValue = {
    clock,
    smoothNX,
    smoothNY,
    animateActive,
    parallaxActive,
    isCompactViewport: deviceEnv.isCompactViewport,
  };

  return (
    <ConstellationMotionContext.Provider value={contextValue}>
      <m.div
        ref={containerRef}
        style={{ opacity: introOpacity }}
        className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-hidden"
        aria-hidden="true"
      >
        {/* =========================================================================
            1. TOP-RIGHT: Code Craft / Daily Streak Card (Elliptical CW Orbit)
            ========================================================================= */}
        <FloatingCard
          className="hidden lg:block top-[14%] right-[3%] xl:right-[6%]"
          orbit={{ rx: 14, ry: 9, duration: 24, direction: 1, phase: 0.25 }}
          drift={{ x: 6, y: 9, durationX: 5.4, durationY: 6.8 }}
          rotation={{ base: -2.5, amplitude: 2.0, duration: 7.5 }}
          parallaxStrength={16}
          delay={0.1}
        >
          <div className="flex flex-col gap-1.5 rounded-2xl border border-white/70 bg-[#ECEFF4] p-3.5 shadow-[0_12px_28px_rgba(0,0,0,0.18)] text-[#2E3440] min-w-[195px] max-w-[215px]">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#4C566A]">
                CODE CRAFT
              </span>
              <span className="flex h-2 w-2 relative">
                {animateActive && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#A3BE8C] opacity-75" />
                )}
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#A3BE8C]" />
              </span>
            </div>
            <p className="text-xs font-bold leading-tight text-[#2E3440]">
              Daily GitHub Streak
            </p>
            <p className="text-[10px] text-[#4C566A]">420+ commits in 2026</p>
            <div className="mt-1 flex items-center justify-between pt-1.5 border-t border-[#D8DEE9]">
              <div className="flex -space-x-1.5">
                <span className="h-4 w-4 rounded-full bg-[#88C0D0] border border-[#ECEFF4] flex items-center justify-center text-[8px] font-bold text-[#2E3440]">
                  R
                </span>
                <span className="h-4 w-4 rounded-full bg-[#81A1C1] border border-[#ECEFF4] flex items-center justify-center text-[8px] font-bold text-white">
                  F
                </span>
                <span className="h-4 w-4 rounded-full bg-[#B48EAD] border border-[#ECEFF4] flex items-center justify-center text-[8px] font-bold text-white">
                  T
                </span>
              </div>
              <span className="flex items-center gap-1 text-[9px] font-mono font-semibold text-[#5E81AC]">
                <GitBranch className="h-2.5 w-2.5" /> main
              </span>
            </div>
          </div>
        </FloatingCard>

        {/* =========================================================================
            2. TOP-MID LEFT: Goal Complete Lime Pill (Circular CCW Orbit)
            ========================================================================= */}
        <FloatingCard
          className="hidden md:block top-[12%] left-[24%] xl:left-[27%]"
          orbit={{ rx: 11, ry: 11, duration: 19, direction: -1, phase: 1.5 }}
          drift={{ x: 5, y: 7, durationX: 4.6, durationY: 5.9 }}
          rotation={{ base: -3.0, amplitude: 2.0, duration: 6.4 }}
          parallaxStrength={12}
          delay={0.2}
        >
          <div className="flex items-center gap-2 rounded-full border border-[#8FBC8F] bg-[#A3BE8C] px-4 py-2 text-xs font-bold text-[#2E3440] shadow-[0_10px_24px_rgba(163,190,140,0.35)]">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#2E3440] text-[#A3BE8C]">
              <Check className="h-2.5 w-2.5 stroke-[3]" />
            </span>
            <span className="tracking-tight">Build successful!</span>
            <Sparkles className="h-3.5 w-3.5 text-[#2E3440]" />
          </div>
        </FloatingCard>

        {/* =========================================================================
            3. TOP-MID RIGHT: Core Stack Squircle Badge (Elliptical CW Orbit)
            ========================================================================= */}
        <FloatingCard
          className="hidden md:block top-[10%] right-[24%] xl:right-[27%]"
          orbit={{ rx: 15, ry: 8, duration: 28, direction: 1, phase: 2.8 }}
          drift={{ x: 7, y: 6, durationX: 6.1, durationY: 4.9 }}
          rotation={{ base: 2.8, amplitude: 2.0, duration: 7.1 }}
          parallaxStrength={10}
          delay={0.3}
        >
          <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-[#ECEFF4] p-2.5 px-3.5 text-[#2E3440] shadow-[0_12px_24px_rgba(0,0,0,0.16)]">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#88C0D0]/20 text-[#5E81AC]">
              <Layers className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#4C566A]">
                CORE STACK
              </span>
              <span className="text-xs font-bold text-[#2E3440]">
                Flutter & React
              </span>
            </div>
          </div>
        </FloatingCard>

        {/* =========================================================================
            4. MID-LEFT: Coffee Chat / Developer Philosophy (Tall Ellipse CCW)
            ========================================================================= */}
        <FloatingCard
          className="hidden md:block top-[34%] left-[2%] xl:left-[4%]"
          orbit={{ rx: 12, ry: 16, duration: 31, direction: -1, phase: 4.1 }}
          drift={{ x: 6, y: 10, durationX: 6.7, durationY: 5.3 }}
          rotation={{ base: 1.5, amplitude: 2.0, duration: 8.2 }}
          parallaxStrength={20}
          delay={0.15}
        >
          <div className="flex flex-col gap-1.5 rounded-2xl rounded-tl-sm border border-white/70 bg-[#ECEFF4] p-4 text-[#2E3440] shadow-[0_14px_32px_rgba(0,0,0,0.2)] max-w-[215px]">
            <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#5E81AC]">
              <span>Nabath Nuur</span>
              <span>•</span>
              <span>Chat ☕</span>
            </div>
            <p className="text-xs font-medium leading-relaxed text-[#2E3440]">
              "Crafting clean, accessible, and delightful digital interfaces."
            </p>
          </div>
        </FloatingCard>

        {/* =========================================================================
            5. BOTTOM-LEFT (UPPER): Campus / UB Milestone Card (Circular CW)
            ========================================================================= */}
        <FloatingCard
          className="hidden md:block bottom-[22%] left-[3%] xl:left-[5%]"
          orbit={{ rx: 13, ry: 13, duration: 22, direction: 1, phase: 5.2 }}
          drift={{ x: 8, y: 7, durationX: 5.2, durationY: 6.5 }}
          rotation={{ base: -2.8, amplitude: 2.0, duration: 6.9 }}
          parallaxStrength={18}
          delay={0.4}
        >
          <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-[#ECEFF4] p-3 pr-4 text-[#2E3440] shadow-[0_14px_30px_rgba(0,0,0,0.18)] max-w-[240px]">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-white/70 p-1 flex items-center justify-center border border-white/80">
              <img
                src={ubImg}
                alt="Universitas Brawijaya"
                decoding="async"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#5E81AC]">
                ACADEMIC
              </span>
              <span className="truncate text-xs font-bold text-[#2E3440]">
                Univ. Brawijaya
              </span>
              <span className="text-[10px] text-[#4C566A]">
                IT Major • Class of '26
              </span>
            </div>
          </div>
        </FloatingCard>

        {/* =========================================================================
            6. MID-RIGHT (LOWER): UI Motion Yellow Badge (Elliptical CCW)
            ========================================================================= */}
        <FloatingCard
          className="hidden md:block bottom-[24%] right-[3%] xl:right-[5%]"
          orbit={{ rx: 10, ry: 14, duration: 26, direction: -1, phase: 0.9 }}
          drift={{ x: 5, y: 8, durationX: 5.8, durationY: 4.7 }}
          rotation={{ base: 3.0, amplitude: 2.0, duration: 6.6 }}
          parallaxStrength={14}
          delay={0.45}
        >
          <div className="flex flex-col gap-1 rounded-2xl border border-[#D8A657] bg-[#EBCB8B] p-3.5 text-[#2E3440] shadow-[0_14px_30px_rgba(235,203,139,0.3)] min-w-[175px]">
            <span className="text-[8px] font-bold uppercase tracking-[0.22em] text-[#7D5A18]">
              PASSION
            </span>
            <span className="text-xs font-bold leading-tight text-[#2E3440]">
              UI Motion & Polish
            </span>
            <div className="mt-1 flex items-center justify-between text-[10px] text-[#7D5A18] font-semibold pt-1 border-t border-[#D8A657]/40">
              <span>Fluid Design</span>
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#2E3440] text-[#EBCB8B]">
                <Check className="h-2 w-2 stroke-[3]" />
              </span>
            </div>
          </div>
        </FloatingCard>

        {/* =========================================================================
            7. BOTTOM-RIGHT: CV / Profile Badge (Elliptical CW)
            ========================================================================= */}
        <FloatingCard
          className="hidden lg:block bottom-[9%] right-[14%] xl:right-[17%]"
          orbit={{ rx: 16, ry: 10, duration: 29, direction: 1, phase: 3.6 }}
          drift={{ x: 7, y: 8, durationX: 6.4, durationY: 5.5 }}
          rotation={{ base: -2.0, amplitude: 2.2, duration: 7.8 }}
          parallaxStrength={22}
          delay={0.5}
        >
          <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-[#ECEFF4] p-2.5 pr-4 text-[#2E3440] shadow-[0_12px_28px_rgba(0,0,0,0.18)]">
            <div className="h-9 w-9 overflow-hidden rounded-xl bg-white p-1 flex items-center justify-center shadow-inner">
              <img
                src={cvImg}
                alt="Curriculum Vitae"
                decoding="async"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold leading-tight text-[#2E3440]">
                Resume / Profile
              </span>
              <span className="text-[10px] font-semibold text-[#A3BE8C]">
                Open to Opportunities
              </span>
            </div>
          </div>
        </FloatingCard>
      </m.div>
    </ConstellationMotionContext.Provider>
  );
}
