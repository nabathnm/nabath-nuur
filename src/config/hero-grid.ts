import { STICKER_DATA } from "@/components/common/FloatingStickers"
import type { StickerInfo } from "@/components/common/TerminalModal"
import cat1Img from "@/components/sticker/cat1.webp"
import cvImg from "@/components/sticker/cv.webp"
import laptopImg from "@/components/sticker/laptop.webp"
import ubImg from "@/components/sticker/ub.webp"

/* =====================================================
   GRID POSITIONING TYPES
====================================================== */

export type StickerId = "ub" | "laptop" | "cat" | "cv"

export type HeroCellId =
  | "cell-top-left"
  | "cell-top-sub"
  | "cell-top-wide"
  | "cell-top-mid-r"
  | "cell-top-right"
  | "cell-center-upper"
  | "cell-center-lower"
  | "cell-bot-left"
  | "cell-bot-wide"
  | "cell-bot-mid"
  | "cell-bot-mid-r"
  | "cell-bot-right"

export type GridBreakpoint = "desktop" | "tablet" | "mobile"

export interface GridPlacement {
  row: number
  col: number
  rowSpan: number
  colSpan: number
}

export interface HeroGridCellSpec {
  id: HeroCellId
  /** Short editorial coordinate shown subtly in cell corner */
  code: string
  /** Responsive CSS Grid placement classes */
  gridClassName: string
  /** Whether this cell exists on tablet layout */
  tabletVisible: boolean
  desktop: GridPlacement
  tablet?: GridPlacement
}

export interface HeroStickerConfig {
  id: StickerId
  draggable: boolean
  span: { rowSpan: number; colSpan: number }
  defaultCellId: HeroCellId
  info: StickerInfo
  src: string
  alt: string
  hint: string
  glowClass: string
  idleFloat: { y: number; rotate: number; duration: number }
}

export interface StickerGridState {
  id: StickerId
  cellId: HeroCellId
  row: number
  col: number
  rowSpan: number
  colSpan: number
  draggable: boolean
}

export interface StructuralRailSpec {
  id: string
  gridClassName: string
  label?: string
}

/* =====================================================
   ASYMMETRIC GRID TRACK DEFINITIONS
   Desktop (lg+): 8 asymmetric cols × 5 asymmetric rows
   Tablet (md):   4 asymmetric cols × 5 asymmetric rows
====================================================== */

export const HERO_GRID_CONTAINER_CLASSES =
  "grid w-full min-h-screen grid-cols-2 auto-rows-auto " +
  "md:grid-cols-[1.15fr_0.85fr_1fr_1.1fr] " +
  "md:grid-rows-[76px_minmax(116px,0.88fr)_auto_minmax(150px,1fr)_minmax(150px,1fr)] " +
  "lg:grid-cols-[minmax(16px,0.24fr)_1.42fr_0.98fr_1.06fr_minmax(150px,1.08fr)_1.36fr_1.22fr_minmax(16px,0.24fr)] " +
  "lg:grid-rows-[80px_minmax(124px,0.92fr)_minmax(160px,1.35fr)_minmax(150px,1.25fr)_minmax(124px,0.95fr)]"

/* Non-droppable structural perimeter & top navbar clearance rails */
export const HERO_STRUCTURAL_RAILS: StructuralRailSpec[] = [
  // Top navbar clearance band (desktop & tablet)
  {
    id: "rail-top-edge-l",
    gridClassName: "hidden lg:block lg:col-start-1 lg:col-span-1 lg:row-start-1",
  },
  {
    id: "rail-top-a",
    gridClassName:
      "hidden md:flex md:items-end md:px-4 md:pb-2 md:col-start-1 md:col-span-2 md:row-start-1 lg:col-start-2 lg:col-span-2",
    label: "WORKSPACE // 01",
  },
  {
    id: "rail-top-b",
    gridClassName:
      "hidden lg:flex lg:items-end lg:px-4 lg:pb-2 lg:col-start-4 lg:col-span-2 lg:row-start-1",
  },
  {
    id: "rail-top-c",
    gridClassName:
      "hidden md:flex md:items-end md:justify-end md:px-4 md:pb-2 md:col-start-3 md:col-span-2 md:row-start-1 lg:col-start-6 lg:col-span-2",
    label: "MODULAR GRID",
  },
  {
    id: "rail-top-edge-r",
    gridClassName: "hidden lg:block lg:col-start-8 lg:col-span-1 lg:row-start-1",
  },

  // Left vertical rail (desktop, staggered rows 2-3, 4, 5)
  {
    id: "rail-left-upper",
    gridClassName: "hidden lg:block lg:col-start-1 lg:col-span-1 lg:row-start-2 lg:row-span-2",
  },
  {
    id: "rail-left-mid",
    gridClassName: "hidden lg:block lg:col-start-1 lg:col-span-1 lg:row-start-4 lg:row-span-1",
  },
  {
    id: "rail-left-bot",
    gridClassName: "hidden lg:block lg:col-start-1 lg:col-span-1 lg:row-start-5 lg:row-span-1",
  },

  // Right vertical rail (desktop, staggered rows 2, 3-4, 5)
  {
    id: "rail-right-upper",
    gridClassName: "hidden lg:block lg:col-start-8 lg:col-span-1 lg:row-start-2 lg:row-span-1",
  },
  {
    id: "rail-right-mid",
    gridClassName: "hidden lg:block lg:col-start-8 lg:col-span-1 lg:row-start-3 lg:row-span-2",
  },
  {
    id: "rail-right-bot",
    gridClassName: "hidden lg:block lg:col-start-8 lg:col-span-1 lg:row-start-5 lg:row-span-1",
  },
]

/* =====================================================
   INTERACTIVE DROPPABLE GRID CELLS
   Strictly outside Headline (c2..4, r3..4) and Terminal (c6..7, r3..4)
====================================================== */

export const HERO_GRID_CELLS: HeroGridCellSpec[] = [
  // Row 2 upper modular band
  {
    id: "cell-top-left",
    code: "01.A",
    gridClassName:
      "col-span-1 md:col-start-1 md:col-span-1 md:row-start-2 md:row-span-1 lg:col-start-2 lg:col-span-1 lg:row-start-2 lg:row-span-1",
    tabletVisible: true,
    desktop: { row: 2, col: 2, rowSpan: 1, colSpan: 1 },
    tablet: { row: 2, col: 1, rowSpan: 1, colSpan: 1 },
  },
  {
    id: "cell-top-sub",
    code: "01.B",
    gridClassName:
      "hidden md:flex md:col-start-2 md:col-span-1 md:row-start-2 md:row-span-1 lg:col-start-3 lg:col-span-1 lg:row-start-2 lg:row-span-1",
    tabletVisible: true,
    desktop: { row: 2, col: 3, rowSpan: 1, colSpan: 1 },
    tablet: { row: 2, col: 2, rowSpan: 1, colSpan: 1 },
  },
  {
    id: "cell-top-wide",
    code: "01.C",
    gridClassName:
      "hidden lg:flex lg:col-start-4 lg:col-span-2 lg:row-start-2 lg:row-span-1",
    tabletVisible: false,
    desktop: { row: 2, col: 4, rowSpan: 1, colSpan: 2 },
  },
  {
    id: "cell-top-mid-r",
    code: "01.D",
    gridClassName:
      "hidden md:flex md:col-start-3 md:col-span-1 md:row-start-2 md:row-span-1 lg:col-start-6 lg:col-span-1 lg:row-start-2 lg:row-span-1",
    tabletVisible: true,
    desktop: { row: 2, col: 6, rowSpan: 1, colSpan: 1 },
    tablet: { row: 2, col: 3, rowSpan: 1, colSpan: 1 },
  },
  {
    id: "cell-top-right",
    code: "01.E",
    gridClassName:
      "col-span-1 md:col-start-4 md:col-span-1 md:row-start-2 md:row-span-1 lg:col-start-7 lg:col-span-1 lg:row-start-2 lg:row-span-1",
    tabletVisible: true,
    desktop: { row: 2, col: 7, rowSpan: 1, colSpan: 1 },
    tablet: { row: 2, col: 4, rowSpan: 1, colSpan: 1 },
  },

  // Center bridge between Headline & Terminal (desktop c5 r3-4; tablet r4 c3-4)
  {
    id: "cell-center-upper",
    code: "02.A",
    gridClassName:
      "hidden md:flex md:col-start-3 md:col-span-1 md:row-start-4 md:row-span-1 lg:col-start-5 lg:col-span-1 lg:row-start-3 lg:row-span-1",
    tabletVisible: true,
    desktop: { row: 3, col: 5, rowSpan: 1, colSpan: 1 },
    tablet: { row: 4, col: 3, rowSpan: 1, colSpan: 1 },
  },
  {
    id: "cell-center-lower",
    code: "03.A",
    gridClassName:
      "hidden md:flex md:col-start-4 md:col-span-1 md:row-start-4 md:row-span-1 lg:col-start-5 lg:col-span-1 lg:row-start-4 lg:row-span-1",
    tabletVisible: true,
    desktop: { row: 4, col: 5, rowSpan: 1, colSpan: 1 },
    tablet: { row: 4, col: 4, rowSpan: 1, colSpan: 1 },
  },

  // Bottom modular band (desktop r5 c2..7; tablet r5 c3..4)
  {
    id: "cell-bot-left",
    code: "04.A",
    gridClassName:
      "col-span-1 md:col-start-3 md:col-span-1 md:row-start-5 md:row-span-1 lg:col-start-2 lg:col-span-1 lg:row-start-5 lg:row-span-1",
    tabletVisible: true,
    desktop: { row: 5, col: 2, rowSpan: 1, colSpan: 1 },
    tablet: { row: 5, col: 3, rowSpan: 1, colSpan: 1 },
  },
  {
    id: "cell-bot-wide",
    code: "04.B",
    gridClassName:
      "hidden lg:flex lg:col-start-3 lg:col-span-2 lg:row-start-5 lg:row-span-1",
    tabletVisible: false,
    desktop: { row: 5, col: 3, rowSpan: 1, colSpan: 2 },
  },
  {
    id: "cell-bot-mid",
    code: "04.C",
    gridClassName:
      "hidden lg:flex lg:col-start-5 lg:col-span-1 lg:row-start-5 lg:row-span-1",
    tabletVisible: false,
    desktop: { row: 5, col: 5, rowSpan: 1, colSpan: 1 },
  },
  {
    id: "cell-bot-mid-r",
    code: "04.D",
    gridClassName:
      "hidden lg:flex lg:col-start-6 lg:col-span-1 lg:row-start-5 lg:row-span-1",
    tabletVisible: false,
    desktop: { row: 5, col: 6, rowSpan: 1, colSpan: 1 },
  },
  {
    id: "cell-bot-right",
    code: "04.E",
    gridClassName:
      "col-span-1 md:col-start-4 md:col-span-1 md:row-start-5 md:row-span-1 lg:col-start-7 lg:col-span-1 lg:row-start-5 lg:row-span-1",
    tabletVisible: true,
    desktop: { row: 5, col: 7, rowSpan: 1, colSpan: 1 },
    tablet: { row: 5, col: 4, rowSpan: 1, colSpan: 1 },
  },
]

/* =====================================================
   STICKER DEFINITIONS & INITIAL ASSIGNMENTS
====================================================== */

export const HERO_STICKERS: HeroStickerConfig[] = [
  {
    id: "ub",
    draggable: true,
    span: { rowSpan: 1, colSpan: 1 },
    defaultCellId: "cell-top-left",
    info: STICKER_DATA.ub,
    src: ubImg,
    alt: "Universitas Brawijaya",
    hint: "drag or tap",
    glowClass: "hover:drop-shadow-[0_12px_30px_rgba(235,203,139,0.22)]",
    idleFloat: { y: 4, rotate: -2, duration: 5.8 },
  },
  {
    id: "laptop",
    draggable: true,
    span: { rowSpan: 1, colSpan: 1 },
    defaultCellId: "cell-top-right",
    info: STICKER_DATA.laptop,
    src: laptopImg,
    alt: "Developer Workstation",
    hint: "drag or tap",
    glowClass: "hover:drop-shadow-[0_12px_30px_rgba(136,192,208,0.22)]",
    idleFloat: { y: 5, rotate: 2.5, duration: 6.4 },
  },
  {
    id: "cv",
    draggable: true,
    span: { rowSpan: 1, colSpan: 1 },
    defaultCellId: "cell-bot-left",
    info: STICKER_DATA.cv,
    src: cvImg,
    alt: "Curriculum Vitae",
    hint: "drag or tap",
    glowClass: "hover:drop-shadow-[0_12px_30px_rgba(163,190,140,0.22)]",
    idleFloat: { y: 4, rotate: 2, duration: 5.5 },
  },
  {
    id: "cat",
    draggable: true,
    span: { rowSpan: 1, colSpan: 1 },
    defaultCellId: "cell-bot-right",
    info: STICKER_DATA.cat,
    src: cat1Img,
    alt: "Cosmo the Cat",
    hint: "drag or tap Cosmo",
    glowClass: "hover:drop-shadow-[0_12px_35px_rgba(136,192,208,0.18)]",
    idleFloat: { y: 4, rotate: -1.5, duration: 4.9 },
  },
]

export const INITIAL_STICKER_ASSIGNMENTS: Record<StickerId, HeroCellId> = {
  ub: "cell-top-left",
  laptop: "cell-top-right",
  cv: "cell-bot-left",
  cat: "cell-bot-right",
}

/* =====================================================
   PURE GRID POSITIONING & HIT-TESTING HELPERS
====================================================== */

const CELL_BY_ID = new Map<HeroCellId, HeroGridCellSpec>(
  HERO_GRID_CELLS.map((cell) => [cell.id, cell])
)

export function getStickerPlacement(
  sticker: HeroStickerConfig,
  cellId: HeroCellId,
  breakpoint: GridBreakpoint
): StickerGridState {
  const cell = CELL_BY_ID.get(cellId)
  const fallback = { row: 1, col: 1, rowSpan: 1, colSpan: 1 }
  const coords =
    breakpoint === "tablet"
      ? cell?.tablet ?? cell?.desktop ?? fallback
      : cell?.desktop ?? fallback

  return {
    id: sticker.id,
    cellId,
    row: coords.row,
    col: coords.col,
    rowSpan: sticker.span.rowSpan,
    colSpan: sticker.span.colSpan,
    draggable: breakpoint !== "mobile" && sticker.draggable,
  }
}

/** Ensures all stickers live in unique, visible cells for the current breakpoint */
export function normalizeAssignmentsForBreakpoint(
  assignments: Record<StickerId, HeroCellId>,
  breakpoint: GridBreakpoint
): Record<StickerId, HeroCellId> {
  const validCells =
    breakpoint === "tablet"
      ? HERO_GRID_CELLS.filter((c) => c.tabletVisible)
      : HERO_GRID_CELLS
  const validIds = new Set<HeroCellId>(validCells.map((c) => c.id))
  const used = new Set<HeroCellId>()
  const next = { ...assignments }
  const unassigned: HeroStickerConfig[] = []

  // Pass 1: Keep each sticker that already occupies a unique, valid cell
  for (const sticker of HERO_STICKERS) {
    const current = assignments[sticker.id]
    if (validIds.has(current) && !used.has(current)) {
      used.add(current)
      next[sticker.id] = current
    } else {
      unassigned.push(sticker)
    }
  }

  // Pass 2: Place remaining stickers into their default cell if free, else first open cell
  for (const sticker of unassigned) {
    if (validIds.has(sticker.defaultCellId) && !used.has(sticker.defaultCellId)) {
      used.add(sticker.defaultCellId)
      next[sticker.id] = sticker.defaultCellId
      continue
    }

    const openCell = validCells.find((c) => !used.has(c.id))
    if (openCell) {
      used.add(openCell.id)
      next[sticker.id] = openCell.id
    }
  }

  return next
}

/** Find the nearest visible droppable grid cell to a viewport (cx, cy) point */
export function findNearestGridCell(
  cx: number,
  cy: number,
  cellElements: Map<HeroCellId, HTMLElement>
): HeroCellId | null {
  let nearestId: HeroCellId | null = null
  let bestScore = Infinity

  for (const cell of HERO_GRID_CELLS) {
    const el = cellElements.get(cell.id)
    if (!el) continue
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) continue

    // Distance to closest point inside cell rect (0 when pointer is inside the cell)
    const clampedX = Math.max(rect.left, Math.min(cx, rect.right))
    const clampedY = Math.max(rect.top, Math.min(cy, rect.bottom))
    const edgeDist = Math.hypot(cx - clampedX, cy - clampedY)

    // Tie-break by distance to cell center
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const centerDist = Math.hypot(cx - centerX, cy - centerY)

    const score = edgeDist * 1000 + centerDist
    if (score < bestScore) {
      bestScore = score
      nearestId = cell.id
    }
  }

  return nearestId
}

/** Swap or move a sticker cleanly into targetCellId without overlapping other stickers */
export function moveStickerToCell(
  assignments: Record<StickerId, HeroCellId>,
  stickerId: StickerId,
  targetCellId: HeroCellId
): Record<StickerId, HeroCellId> {
  const previousCellId = assignments[stickerId]
  if (previousCellId === targetCellId) return assignments

  const occupant = (Object.keys(assignments) as StickerId[]).find(
    (id) => id !== stickerId && assignments[id] === targetCellId
  )

  const next = { ...assignments, [stickerId]: targetCellId }
  if (occupant) {
    next[occupant] = previousCellId
  }
  return next
}
