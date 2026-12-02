"use client";

import { m, useReducedMotion } from "framer-motion";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

/* =====================================================
   GROUP HOVER COORDINATOR
   Menyelaraskan beberapa baris <BouncingText> dalam satu judul
   agar memantul bersamaan saat di-hover dan terkunci hingga selesai.
====================================================== */

interface BouncingGroupContextValue {
  isPlaying: boolean;
  registerFinishMs: (ms: number) => () => void;
}

const BouncingGroupContext = createContext<BouncingGroupContextValue | null>(null);

export interface BouncingTextGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function BouncingTextGroup({
  children,
  className,
  onMouseEnter,
  ...props
}: BouncingTextGroupProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const isPlayingRef = useRef(false);
  const durationsRef = useRef<Set<number>>(new Set());
  const timerRef = useRef<number | null>(null);

  const registerFinishMs = useCallback((ms: number) => {
    durationsRef.current.add(ms);
    return () => {
      durationsRef.current.delete(ms);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseEnter?.(e);
    if (isPlayingRef.current) return;

    const maxDuration = Math.max(0, ...durationsRef.current);
    if (maxDuration <= 0) return;

    isPlayingRef.current = true;
    setIsPlaying(true);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      isPlayingRef.current = false;
      setIsPlaying(false);
      timerRef.current = null;
    }, maxDuration);
  };

  const contextValue = useMemo(
    () => ({ isPlaying, registerFinishMs }),
    [isPlaying, registerFinishMs]
  );

  return (
    <BouncingGroupContext.Provider value={contextValue}>
      <div
        onMouseEnter={handleMouseEnter}
        className={cn("cursor-default", className)}
        {...props}
      >
        {children}
      </div>
    </BouncingGroupContext.Provider>
  );
}

/* =====================================================
   BOUNCING TEXT
====================================================== */

export interface BouncingTextProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Text content as string or children */
  children?: string;
  text?: string;
  /**
   * Amplitude of the bounce:
   * - 'subtle': gentle micro-bounce
   * - 'medium': balanced, expressive rebound (default)
   * - 'strong': energetic leap off the baseline
   */
  intensity?: "subtle" | "medium" | "strong";
  /** Stagger delay between each letter in seconds (default: 0.05s) */
  stagger?: number;
  /** Duration of a single letter bounce in seconds (default: 0.85s) */
  duration?: number;
  /** Offset count of previous letters (useful when combining multiple styled words) */
  delayOffset?: number;
  /**
   * Tempo behavior:
   * - 'varied' | 'organic': Every character has its own dynamic speed, tempo, and playful rhythm (default)
   * - 'wave': Progressive tempo wave (accelerating and decelerating smoothly)
   * - 'uniform': Classic uniform tempo
   */
  tempo?: "varied" | "organic" | "wave" | "uniform";
  /**
   * Intensity of tempo variance between characters (0 = uniform, 1 = maximum expressive variation, default: 0.45)
   */
  variation?: number;
  className?: string;
}

const INTENSITY_BASE = {
  subtle: { peak1: 0.22, peak2: 0.09, squash1: 0.92, squash2: 0.96 },
  medium: { peak1: 0.42, peak2: 0.16, squash1: 0.86, squash2: 0.94 },
  strong: { peak1: 0.70, peak2: 0.28, squash1: 0.80, squash2: 0.90 },
};

const IDLE_ANIMATE = { y: "0em", scaleY: 1 };
const IDLE_TRANSITION = { duration: 0 };
const KEYFRAME_TIMES = [0, 0.28, 0.52, 0.72, 0.88, 1];
const KEYFRAME_EASE = [0.22, 1, 0.36, 1] as const;

interface CharMotionSpec {
  char: string;
  index: number;
  endSeconds: number;
  animate: {
    y: string[];
    scaleY: number[];
  };
  transition: {
    duration: number;
    delay: number;
    times: number[];
    ease: readonly [number, number, number, number];
  };
}

function buildBouncingSpecs(
  content: string,
  options: {
    delayOffset: number;
    duration: number;
    intensity: "subtle" | "medium" | "strong";
    stagger: number;
    tempo: "varied" | "organic" | "wave" | "uniform";
    variation: number;
  }
): { words: CharMotionSpec[][]; maxFinishMs: number } {
  const { delayOffset, duration, intensity, stagger, tempo, variation } = options;
  const baseConfig = INTENSITY_BASE[intensity];
  const rawWords = content.split(" ");
  const totalChars = rawWords.reduce((acc, w) => acc + w.length, 0);

  let globalIndex = delayOffset;
  let latestEndSeconds = 0;
  const words: CharMotionSpec[][] = [];

  for (let wordIdx = 0; wordIdx < rawWords.length; wordIdx++) {
    const chars = rawWords[wordIdx].split("");
    const wordSpecs: CharMotionSpec[] = [];

    for (const char of chars) {
      const index = globalIndex++;

      // Deterministic pseudo-randomness based on character index (zero hydration mismatch)
      const seed = Math.abs(
        (Math.sin(index * 12.9898 + (wordIdx + 1) * 78.233) * 43758.5453) % 1
      );
      const seed2 = Math.abs(
        (Math.cos(index * 23.1415 + (wordIdx + 1) * 45.678) * 23421.631) % 1
      );

      let durationMult = 1;
      let delayJitter = 0;
      let heightFactor = 1;

      if (tempo === "varied" || tempo === "organic") {
        durationMult = 1 + (seed - 0.5) * 0.55 * variation;
        delayJitter = (seed2 - 0.5) * stagger * 0.85 * variation;
        heightFactor = 1 + (seed2 - 0.5) * 0.3 * variation;
      } else if (tempo === "wave") {
        const waveVal = Math.sin((index / Math.max(1, totalChars)) * Math.PI);
        durationMult = 0.85 + 0.35 * waveVal * variation;
        heightFactor = 0.9 + 0.25 * waveVal * variation;
      }

      const charDuration = Math.max(0.35, duration * durationMult);
      const charDelay = Math.max(0, index * stagger + delayJitter);
      const endSeconds = charDelay + charDuration;
      if (endSeconds > latestEndSeconds) {
        latestEndSeconds = endSeconds;
      }

      const peak1 = `-${(baseConfig.peak1 * heightFactor).toFixed(3)}em`;
      const peak2 = `-${(baseConfig.peak2 * heightFactor).toFixed(3)}em`;
      const squash1 = Math.max(0.7, 1 - (1 - baseConfig.squash1) * heightFactor);
      const squash2 = Math.max(0.85, 1 - (1 - baseConfig.squash2) * heightFactor);

      wordSpecs.push({
        char,
        index,
        endSeconds,
        animate: {
          y: ["0em", peak1, "0em", peak2, "0em", "0em"],
          scaleY: [1, 1, squash1, 1, squash2, 1],
        },
        transition: {
          duration: charDuration,
          delay: charDelay,
          times: KEYFRAME_TIMES,
          ease: KEYFRAME_EASE,
        },
      });
    }

    words.push(wordSpecs);
  }

  return {
    words,
    maxFinishMs: Math.ceil(latestEndSeconds * 1000) + 40,
  };
}

export function BouncingText({
  children,
  text,
  intensity = "medium",
  stagger = 0.05,
  duration = 0.85,
  delayOffset = 0,
  tempo = "varied",
  variation = 0.45,
  className = "",
  style,
  onMouseEnter,
  ...props
}: BouncingTextProps) {
  const content = text ?? children ?? "";
  const reduceMotion = useReducedMotion();
  const group = useContext(BouncingGroupContext);

  const [localPlaying, setLocalPlaying] = useState(false);
  const localPlayingRef = useRef(false);
  const localTimerRef = useRef<number | null>(null);

  const isPlaying = group ? group.isPlaying : localPlaying;

  // Precompute word tokens and per-character motion specs + total finish duration
  const { words, maxFinishMs } = useMemo(
    () =>
      buildBouncingSpecs(content, {
        delayOffset,
        duration,
        intensity,
        stagger,
        tempo,
        variation,
      }),
    [content, delayOffset, duration, intensity, stagger, tempo, variation]
  );

  // Register duration with parent group when used inside <BouncingTextGroup>
  useEffect(() => {
    if (!group || reduceMotion) return undefined;
    return group.registerFinishMs(maxFinishMs);
  }, [group, maxFinishMs, reduceMotion]);

  useEffect(() => {
    return () => {
      if (localTimerRef.current !== null) {
        window.clearTimeout(localTimerRef.current);
      }
    };
  }, []);

  const handleMouseEnter = (e: React.MouseEvent<HTMLSpanElement>) => {
    onMouseEnter?.(e);
    if (group || localPlayingRef.current || reduceMotion) return;

    localPlayingRef.current = true;
    setLocalPlaying(true);

    if (localTimerRef.current !== null) {
      window.clearTimeout(localTimerRef.current);
    }

    localTimerRef.current = window.setTimeout(() => {
      localPlayingRef.current = false;
      setLocalPlaying(false);
      localTimerRef.current = null;
    }, maxFinishMs);
  };

  // Accessibility: fallback to static text if user prefers reduced motion
  if (reduceMotion) {
    return (
      <span className={cn("inline-block", className)} style={style} {...props}>
        {content}
      </span>
    );
  }

  return (
    <span
      onMouseEnter={handleMouseEnter}
      className={cn("inline-flex flex-wrap items-baseline select-none", className)}
      style={style}
      {...props}
    >
      {words.map((chars, wordIdx) => (
        <React.Fragment key={wordIdx}>
          <span className="inline-flex whitespace-nowrap">
            {chars.map((spec) => (
              <m.span
                key={`${wordIdx}-${spec.index}`}
                className="inline-block origin-bottom"
                style={{
                  display: "inline-block",
                  verticalAlign: "baseline",
                }}
                animate={isPlaying ? spec.animate : IDLE_ANIMATE}
                transition={isPlaying ? spec.transition : IDLE_TRANSITION}
              >
                {spec.char}
              </m.span>
            ))}
          </span>

          {/* Preserve space between words */}
          {wordIdx < words.length - 1 && (
            <span className="inline-block whitespace-pre">&nbsp;</span>
          )}
        </React.Fragment>
      ))}
    </span>
  );
}

export default BouncingText;
