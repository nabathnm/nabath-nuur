"use client"

import {
  findNearestGridCell,
  getStickerPlacement,
  HERO_GRID_CELLS,
  HERO_GRID_CONTAINER_CLASSES,
  HERO_STICKERS,
  HERO_STRUCTURAL_RAILS,
  INITIAL_STICKER_ASSIGNMENTS,
  moveStickerToCell,
  normalizeAssignmentsForBreakpoint,
  type GridBreakpoint,
  type HeroCellId,
  type HeroStickerConfig,
  type StickerGridState,
  type StickerId,
} from "@/config/hero-grid"
import { cn } from "@/lib/utils"
import {
  animate,
  m,
  useInView,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "framer-motion"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import type { StickerInfo } from "./TerminalModal"

const HAIRLINE_CELL = "shadow-[inset_-1px_-1px_0_0_rgba(255,255,255,0.06)]"
const DRAG_THRESHOLD_PX = 6
const NAVBAR_CLEARANCE_PX = 76
const SNAP_SPRING = { type: "spring" as const, stiffness: 360, damping: 28, mass: 0.85 }

const STICKER_BY_ID = new Map<StickerId, HeroStickerConfig>(
  HERO_STICKERS.map((sticker) => [sticker.id, sticker])
)

function getGridBreakpoint(): GridBreakpoint {
  if (typeof window === "undefined") return "desktop"
  if (window.matchMedia("(min-width: 1024px)").matches) return "desktop"
  if (window.matchMedia("(min-width: 768px)").matches) return "tablet"
  return "mobile"
}

function useGridBreakpoint(): GridBreakpoint {
  const [breakpoint, setBreakpoint] = useState<GridBreakpoint>(getGridBreakpoint)

  useEffect(() => {
    const lgQuery = window.matchMedia("(min-width: 1024px)")
    const mdQuery = window.matchMedia("(min-width: 768px)")

    const handleChange = () => {
      setBreakpoint(getGridBreakpoint())
    }

    lgQuery.addEventListener("change", handleChange)
    mdQuery.addEventListener("change", handleChange)
    return () => {
      lgQuery.removeEventListener("change", handleChange)
      mdQuery.removeEventListener("change", handleChange)
    }
  }, [])

  return breakpoint
}

/* =====================================================
   STICKER VISUAL CARD
====================================================== */

interface DraggableStickerNodeProps {
  sticker: HeroStickerConfig
  placement: StickerGridState
  isSelected: boolean
  isDragging: boolean
  isInView: boolean
  prefersReducedMotion: boolean
  offsetX: MotionValue<number>
  offsetY: MotionValue<number>
  buttonRef?: (node: HTMLButtonElement | null) => void
  onPointerDown?: (e: React.PointerEvent<HTMLButtonElement>) => void
  onSelect: (info: StickerInfo) => void
}

function DraggableStickerNode({
  sticker,
  placement,
  isSelected,
  isDragging,
  isInView,
  prefersReducedMotion,
  offsetX,
  offsetY,
  buttonRef,
  onPointerDown,
  onSelect,
}: DraggableStickerNodeProps) {
  const animateIdle = !prefersReducedMotion && isInView && !isDragging

  return (
    <m.div
      style={{ x: offsetX, y: offsetY }}
      className={cn(
        "relative select-none will-change-transform",
        isDragging ? "z-50" : "z-20"
      )}
    >
      <m.button
        ref={buttonRef}
        type="button"
        onPointerDown={onPointerDown}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onSelect(sticker.info)
          }
        }}
        onClick={
          !placement.draggable
            ? () => onSelect(sticker.info)
            : undefined
        }
        aria-label={`${sticker.alt} (${sticker.info.badge}) — ${
          placement.draggable ? "drag to move or click to inspect" : "tap to inspect"
        }`}
        aria-pressed={isSelected}
        title={
          placement.draggable
            ? `${sticker.info.title} — drag to grid cell or click to inspect`
            : `${sticker.info.title} — tap to inspect`
        }
        animate={
          isDragging
            ? { scale: 1.12, y: 0, rotate: 0 }
            : animateIdle
              ? {
                  scale: 1,
                  y: [-sticker.idleFloat.y, sticker.idleFloat.y],
                  rotate: [-sticker.idleFloat.rotate, sticker.idleFloat.rotate],
                }
              : { scale: 1, y: 0, rotate: 0 }
        }
        whileHover={!isDragging ? { scale: 1.06 } : undefined}
        transition={
          isDragging
            ? { scale: { duration: 0.16, ease: "easeOut" } }
            : animateIdle
              ? {
                  scale: { duration: 0.2 },
                  y: {
                    duration: sticker.idleFloat.duration,
                    repeat: Infinity,
                    repeatType: "mirror",
                    ease: "easeInOut",
                  },
                  rotate: {
                    duration: sticker.idleFloat.duration * 1.25,
                    repeat: Infinity,
                    repeatType: "mirror",
                    ease: "easeInOut",
                  },
                }
              : { duration: 0.2 }
        }
        className={cn(
          "group/item relative flex items-center justify-center rounded-3xl p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#88C0D0]/70",
          placement.draggable ? isDragging
              ? "cursor-grabbing touch-none"
              : "cursor-grab touch-none active:cursor-grabbing"
            : "cursor-pointer",
          sticker.glowClass,
          isSelected && !isDragging && isDragging &&
            "drop-shadow-[0_20px_36px_rgba(0,0,0,0.45)] ring-1 ring-[#88C0D0]/60 bg-[#2E3440]/50 backdrop-blur-sm"
        )}
      >
        <div className="relative h-20 w-20 sm:h-24 sm:w-24 md:h-24 md:w-24 xl:h-28 xl:w-28">
          <img
            src={sticker.src}
            alt={sticker.alt}
            decoding="async"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-md transition-transform duration-300 group-hover/item:scale-105"
          />

          {!isDragging && (
            <span className="pointer-events-none absolute top-full left-1/2 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-[#2E3440]/90 px-2 py-0.5 text-[10px] font-mono text-[#88C0D0] opacity-0 shadow-md backdrop-blur-sm transition-opacity group-hover/item:opacity-100">
              {sticker.hint}
            </span>
          )}
        </div>
      </m.button>
    </m.div>
  )
}

/* =====================================================
   MAIN HERO MODULAR GRID WORKSPACE
====================================================== */

interface DragSession {
  stickerId: StickerId
  originLeft: number
  originTop: number
  width: number
  height: number
}

export interface HeroModularGridProps {
  headline: ReactNode
  terminal: ReactNode
  selectedStickerId: string | null
  onSelectSticker: (info: StickerInfo) => void
}

export default function HeroModularGrid({
  headline,
  terminal,
  selectedStickerId,
  onSelectSticker,
}: HeroModularGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const cellElementsRef = useRef<Map<HeroCellId, HTMLElement>>(new Map())

  const prefersReducedMotion = useReducedMotion() ?? false
  const isInView = useInView(gridRef, { margin: "100px 0px" })
  const breakpoint = useGridBreakpoint()

  const [assignments, setAssignments] = useState<Record<StickerId, HeroCellId>>(
    INITIAL_STICKER_ASSIGNMENTS
  )
  const [dragSession, setDragSession] = useState<DragSession | null>(null)
  const [hoveredCellId, setHoveredCellId] = useState<HeroCellId | null>(null)

  const hoveredCellRef = useRef<HeroCellId | null>(null)
  const dragCleanupRef = useRef<(() => void) | null>(null)
  const stickerButtonRefs = useRef<Map<StickerId, HTMLElement>>(new Map())
  const pendingFlipRectsRef = useRef<Map<StickerId, DOMRect>>(new Map())

  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)

  // Dedicated snap MotionValues per sticker so swaps never conflict with layoutId
  const ubX = useMotionValue(0)
  const ubY = useMotionValue(0)
  const laptopX = useMotionValue(0)
  const laptopY = useMotionValue(0)
  const cvX = useMotionValue(0)
  const cvY = useMotionValue(0)
  const catX = useMotionValue(0)
  const catY = useMotionValue(0)

  const snapMotionById = useMemo<
    Record<StickerId, { x: MotionValue<number>; y: MotionValue<number> }>
  >(
    () => ({
      ub: { x: ubX, y: ubY },
      laptop: { x: laptopX, y: laptopY },
      cv: { x: cvX, y: cvY },
      cat: { x: catX, y: catY },
    }),
    [ubX, ubY, laptopX, laptopY, cvX, cvY, catX, catY]
  )

  const registerStickerButton = useCallback(
    (id: StickerId) => (node: HTMLButtonElement | null) => {
      if (node) {
        stickerButtonRefs.current.set(id, node)
      }
    },
    []
  )

  const effectiveAssignments = useMemo(
    () => normalizeAssignmentsForBreakpoint(assignments, breakpoint),
    [assignments, breakpoint]
  )

  const cellOccupantMap = useMemo(() => {
    const map = new Map<HeroCellId, StickerId>()
    for (const sticker of HERO_STICKERS) {
      const preferred = effectiveAssignments[sticker.id]
      if (!map.has(preferred)) {
        map.set(preferred, sticker.id)
      } else {
        const fallbackCell = HERO_GRID_CELLS.find((c) => !map.has(c.id))
        if (fallbackCell) {
          map.set(fallbackCell.id, sticker.id)
        }
      }
    }
    return map
  }, [effectiveAssignments])

  const registerCellRef = useCallback(
    (cellId: HeroCellId) => (node: HTMLDivElement | null) => {
      if (node) {
        cellElementsRef.current.set(cellId, node)
      } else {
        cellElementsRef.current.delete(cellId)
      }
    },
    []
  )

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.()
    }
  }, [])

  const startPointerGesture = useCallback(
    (
      e: React.PointerEvent<HTMLButtonElement>,
      sticker: HeroStickerConfig,
      placement: StickerGridState
    ) => {
      if (e.button !== 0) return

      const gridEl = gridRef.current
      if (!gridEl) return

      // On mobile (<768px), rely on native tap click without starting a drag gesture
      if (!placement.draggable) return

      e.preventDefault()

      const pointerTarget = e.currentTarget
      const pointerId = e.pointerId
      try {
        pointerTarget.setPointerCapture(pointerId)
      } catch {
        // Ignore if pointer capture is unavailable on synthetic events
      }

      const startClientX = e.clientX
      const startClientY = e.clientY
      const buttonRect = pointerTarget.getBoundingClientRect()
      const initialGridRect = gridEl.getBoundingClientRect()

      const originLeft = buttonRect.left - initialGridRect.left
      const originTop = buttonRect.top - initialGridRect.top
      const width = buttonRect.width
      const height = buttonRect.height

      let isActivelyDragging = false

      const cleanup = () => {
        try {
          if (pointerTarget.hasPointerCapture(pointerId)) {
            pointerTarget.releasePointerCapture(pointerId)
          }
        } catch {
          // Ignore if already released or unmounted
        }
        window.removeEventListener("pointermove", handlePointerMove)
        window.removeEventListener("pointerup", handlePointerUp)
        window.removeEventListener("pointercancel", handlePointerCancel)
        dragCleanupRef.current = null
      }

      const clampOffsets = (rawDx: number, rawDy: number) => {
        const currentGridRect =
          gridRef.current?.getBoundingClientRect() ?? initialGridRect
        const minDx = -originLeft + 8
        const maxDx = currentGridRect.width - originLeft - width - 8
        const minDy = NAVBAR_CLEARANCE_PX - originTop
        const maxDy = currentGridRect.height - originTop - height - 8

        return {
          dx: Math.max(minDx, Math.min(maxDx, rawDx)),
          dy: Math.max(minDy, Math.min(maxDy, rawDy)),
          gridRect: currentGridRect,
        }
      }

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const rawDx = moveEvent.clientX - startClientX
        const rawDy = moveEvent.clientY - startClientY

        if (!isActivelyDragging) {
          if (Math.hypot(rawDx, rawDy) < DRAG_THRESHOLD_PX) return
          isActivelyDragging = true
          dragX.set(rawDx)
          dragY.set(rawDy)
          setDragSession({
            stickerId: sticker.id,
            originLeft,
            originTop,
            width,
            height,
          })
        }

        const { dx, dy, gridRect: currentGridRect } = clampOffsets(rawDx, rawDy)
        dragX.set(dx)
        dragY.set(dy)

        const centerViewportX = currentGridRect.left + originLeft + dx + width / 2
        const centerViewportY = currentGridRect.top + originTop + dy + height / 2

        const nearestCell = findNearestGridCell(
          centerViewportX,
          centerViewportY,
          cellElementsRef.current
        )

        if (nearestCell !== hoveredCellRef.current) {
          hoveredCellRef.current = nearestCell
          setHoveredCellId(nearestCell)
        }
      }

      const finishGesture = (commitDrop: boolean) => {
        cleanup()

        if (!isActivelyDragging) {
          onSelectSticker(sticker.info)
          return
        }

        const targetCell = commitDrop ? hoveredCellRef.current : null

        // Snapshot all sticker screen rects before committing state for smooth FLIP snap
        const snapshot = new Map<StickerId, DOMRect>()
        for (const item of HERO_STICKERS) {
          const el = stickerButtonRefs.current.get(item.id)
          if (el) snapshot.set(item.id, el.getBoundingClientRect())
        }
        pendingFlipRectsRef.current = snapshot

        hoveredCellRef.current = null
        setHoveredCellId(null)
        setDragSession(null)

        if (targetCell) {
          setAssignments((prev) => {
            const normalized = normalizeAssignmentsForBreakpoint(prev, breakpoint)
            return moveStickerToCell(normalized, sticker.id, targetCell)
          })
        }
      }

      const handlePointerUp = () => finishGesture(true)
      const handlePointerCancel = () => finishGesture(false)

      dragCleanupRef.current?.()
      dragCleanupRef.current = cleanup

      window.addEventListener("pointermove", handlePointerMove)
      window.addEventListener("pointerup", handlePointerUp)
      window.addEventListener("pointercancel", handlePointerCancel)
    },
    [breakpoint, dragX, dragY, onSelectSticker]
  )

  const activeDragSticker = dragSession
    ? STICKER_BY_ID.get(dragSession.stickerId) ?? null
    : null

  // Animate moved/swapped stickers from their previous viewport centers into new grid cells
  useLayoutEffect(() => {
    if (dragSession !== null) return
    const oldRects = pendingFlipRectsRef.current
    if (oldRects.size === 0) return
    pendingFlipRectsRef.current = new Map()

    if (prefersReducedMotion) return

    for (const [id, oldRect] of oldRects) {
      const newEl = stickerButtonRefs.current.get(id)
      if (!newEl) continue
      const newRect = newEl.getBoundingClientRect()
      const dx = oldRect.left + oldRect.width / 2 - (newRect.left + newRect.width / 2)
      const dy = oldRect.top + oldRect.height / 2 - (newRect.top + newRect.height / 2)
      if (Math.hypot(dx, dy) > 1) {
        const mv = snapMotionById[id]
        mv.x.set(dx)
        mv.y.set(dy)
        animate(mv.x, 0, SNAP_SPRING)
        animate(mv.y, 0, SNAP_SPRING)
      }
    }
  }, [effectiveAssignments, dragSession, prefersReducedMotion, snapMotionById])

  return (
    <div
      ref={gridRef}
      className={cn(
        "relative z-10 border-t border-l border-white/[0.06] pt-20 md:pt-0",
        HERO_GRID_CONTAINER_CLASSES
      )}
    >
      {/* 1. Structural perimeter & navbar clearance rails */}
      {HERO_STRUCTURAL_RAILS.map((rail) => (
        <div
          key={rail.id}
          aria-hidden="true"
          className={cn(
            "pointer-events-none select-none",
            HAIRLINE_CELL,
            rail.gridClassName
          )}
        >
          {rail.label && (
            <span className="font-mono text-[9px] uppercase tracking-[0.26em] text-white/20">
              {rail.label}
            </span>
          )}
        </div>
      ))}

      {/* 2. Stationary Headline Cell (protected from sticker drops) */}
      <div
        className={cn(
          "relative z-20 col-span-2 flex items-center px-5 py-7 sm:px-8 sm:py-9 md:col-start-1 md:col-span-4 md:row-start-3 md:row-span-1 lg:col-start-2 lg:col-span-3 lg:row-start-3 lg:row-span-2 lg:px-10 lg:py-8",
          HAIRLINE_CELL
        )}
      >
        <div className="flex w-full pt-2 justify-center text-center items-center pb-10">{headline}</div>
      </div>

      {/* 3. Stationary Terminal Cell (multi-cell span, protected from drops) */}
      <div
        className={cn(
          "relative z-20 col-span-2 flex flex-col justify-center p-4 sm:p-5 md:col-start-1 md:col-span-2 md:row-start-4 md:row-span-2 lg:col-start-6 lg:col-span-2 lg:row-start-3 lg:row-span-2 lg:p-6",
          HAIRLINE_CELL
        )}
      >
        <div className="w-full">{terminal}</div>
      </div>

      {/* 4. Interactive Modular Grid Cells (Drop Targets + Stickers) */}
      {HERO_GRID_CELLS.map((cell) => {
        const occupantId = cellOccupantMap.get(cell.id) ?? null
        const sticker = occupantId ? STICKER_BY_ID.get(occupantId) ?? null : null
        const isBeingDragged =
          sticker !== null && dragSession?.stickerId === sticker.id
        const isDropTarget = dragSession !== null && hoveredCellId === cell.id
        const willSwap =
          isDropTarget && occupantId !== null && occupantId !== dragSession?.stickerId

        const placement = sticker
          ? getStickerPlacement(sticker, cell.id, breakpoint)
          : null

        return (
          <div
            key={cell.id}
            ref={registerCellRef(cell.id)}
            data-grid-cell={cell.id}
            data-drop-active={isDropTarget ? "true" : "false"}
            className={cn(
              "relative flex min-h-[116px] items-center justify-center p-3 transition-[background-color,box-shadow] duration-200 hover:z-30",
              HAIRLINE_CELL,
              cell.gridClassName,
              dragSession &&
                !isDropTarget &&
                "bg-white/[0.01]",
              isDropTarget &&
                "z-30 bg-[#88C0D0]/[0.08] ring-1 ring-inset ring-[#88C0D0]/60"
            )}
          >
            {/* Subtle corner coordinate & drop status */}
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-2.5 left-3 font-mono text-[9px] tracking-[0.2em] transition-colors duration-200",
                isDropTarget ? "text-[#88C0D0]" : "text-white/20"
              )}
            >
              {cell.code}
            </span>

            {isDropTarget && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 right-3 rounded border border-[#88C0D0]/40 bg-[#88C0D0]/15 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.18em] text-[#88C0D0]"
              >
                {willSwap ? "Swap" : "Drop"}
              </span>
            )}

            {/* Resting / Snapped Sticker */}
            {sticker && placement && !isBeingDragged && (
              <DraggableStickerNode
                key={sticker.id}
                sticker={sticker}
                placement={placement}
                isSelected={selectedStickerId === sticker.info.id}
                isDragging={false}
                isInView={isInView}
                prefersReducedMotion={prefersReducedMotion}
                offsetX={snapMotionById[sticker.id].x}
                offsetY={snapMotionById[sticker.id].y}
                buttonRef={registerStickerButton(sticker.id)}
                onPointerDown={(e) => startPointerGesture(e, sticker, placement)}
                onSelect={onSelectSticker}
              />
            )}
          </div>
        )
      })}

      {/* 5. Active Floating Drag Proxy Layer (60fps MotionValues, bounded to Hero) */}
      {dragSession && activeDragSticker && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-50"
          style={{
            left: dragSession.originLeft,
            top: dragSession.originTop,
            width: dragSession.width,
            height: dragSession.height,
          }}
        >
          <DraggableStickerNode
            key={`drag-${activeDragSticker.id}`}
            sticker={activeDragSticker}
            placement={getStickerPlacement(
              activeDragSticker,
              effectiveAssignments[activeDragSticker.id],
              breakpoint
            )}
            isSelected={selectedStickerId === activeDragSticker.info.id}
            isDragging={true}
            isInView={isInView}
            prefersReducedMotion={prefersReducedMotion}
            offsetX={dragX}
            offsetY={dragY}
            buttonRef={registerStickerButton(activeDragSticker.id)}
            onSelect={onSelectSticker}
          />
        </div>
      )}
    </div>
  )
}
