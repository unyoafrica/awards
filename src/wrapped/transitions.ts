import type { Variants } from 'motion/react'
import { EASE_DRAWER, EASE_IN_OUT, EASE_OUT } from './motion'

/**
 * The ways one screen can hand over to the next. Each chapter opens with a different
 * one so the story keeps its rhythm, and a question hands over to its own answer with
 * `morph`, where only the question moves.
 */
export type TransitionKind = 'fade' | 'morph' | 'iris' | 'wipe' | 'diagonal' | 'split' | 'push' | 'cube' | 'zoom'

export interface Change {
  kind: TransitionKind
  dir: 1 | -1
  /** Where the change was asked for, in frame pixels. The iris opens from here. */
  x: number
  y: number
  /** True when the theme changes, so the new backdrop draws its contour lines in. */
  draw: boolean
}

/**
 * One transform template for every kind, so any two states interpolate cleanly and
 * motion never has to start from `none`.
 */
const T = (x = 0, y = 0, s = 1, ry = 0) => `translateX(${x}%) translateY(${y}%) scale(${s}) rotateY(${ry}deg)`
const T0 = T()

const FRAME_W = 390
const FRAME_H = 844
/** Just enough to cover the frame from the origin, so the iris moves from its first frame. */
const reach = (c: Change) => Math.ceil(Math.hypot(Math.max(c.x, FRAME_W - c.x), Math.max(c.y, FRAME_H - c.y))) + 2
const circle = (r: number, c: Change) => `circle(${r}px at ${c.x}px ${c.y}px)`
const INSET_FULL = 'inset(0% 0% 0% 0%)'
const INSET_TOP = 'inset(100% 0% 0% 0%)'
const INSET_SEAM = 'inset(0% 50% 0% 50%)'
const TRI_ZERO = 'polygon(0% 100%, 0% 100%, 0% 100%)'
const TRI_FULL = 'polygon(0% 100%, 220% 100%, 0% -120%)'

const instant = { duration: 0 }

const TIMING = {
  fade: { duration: 0.35, ease: EASE_OUT },
  morph: instant,
  iris: { duration: 0.85, ease: EASE_IN_OUT },
  wipe: { duration: 0.75, ease: EASE_IN_OUT },
  diagonal: { duration: 0.8, ease: EASE_IN_OUT },
  split: { duration: 0.7, ease: EASE_IN_OUT },
  push: { duration: 0.62, ease: EASE_DRAWER },
  cube: { duration: 0.8, ease: EASE_IN_OUT },
  zoom: { duration: 0.55, ease: EASE_OUT },
} as const

/**
 * The header and footer sit over the screen edges and are shared by every screen, so
 * their colours change around the middle of the move rather than at its start.
 */
export function chromeTiming(c: Change): Record<string, string> {
  const d = TIMING[c.kind].duration
  return { '--chrome-delay': `${Math.round(d * 350)}ms`, '--chrome-dur': `${Math.round(Math.max(0.25, d * 0.45) * 1000)}ms` }
}

/** Stacking and pivot changes apply at once; everything else follows the kind's timing. */
const timing = (c: Change, base: object = TIMING[c.kind]) => ({ ...base, zIndex: instant, transformOrigin: instant })

/**
 * Going forward the new screen arrives on top. Going back the old screen leaves on top,
 * so every move plays as the exact reverse of the one that brought you here.
 */
export const layerVariants: Variants = {
  enter: (c: Change) => {
    const fwd = c.dir > 0
    const base = { opacity: 1, transform: T0, transformOrigin: '50% 50%', zIndex: fwd ? 2 : 1 }
    switch (c.kind) {
      case 'fade':
        return { ...base, opacity: 0, zIndex: 2 }
      case 'morph':
        // Same theme on both screens: the new one is identical to the old one at the
        // first frame, and only the question's words move.
        return base
      case 'iris':
        return fwd ? { ...base, clipPath: circle(0, c) } : { ...base, transform: T(0, 0, 0.92) }
      case 'wipe':
        return fwd ? { ...base, clipPath: INSET_TOP } : { ...base, transform: T(0, -12) }
      case 'diagonal':
        return fwd ? { ...base, clipPath: TRI_ZERO } : { ...base, transform: T(0, 0, 0.94) }
      case 'split':
        return fwd ? { ...base, clipPath: INSET_SEAM } : { ...base, transform: T(0, 0, 0.9) }
      case 'push':
        return { ...base, transform: fwd ? T(100) : T(-30) }
      case 'cube':
        return fwd
          ? { ...base, transformOrigin: '0% 50%', transform: T(100, 0, 1, 90) }
          : { ...base, zIndex: 2, transformOrigin: '100% 50%', transform: T(-100, 0, 1, -90) }
      case 'zoom':
        return { ...base, opacity: 0, transform: T(0, 0, fwd ? 0.86 : 1.12) }
    }
  },

  center: (c: Change) => {
    const fwd = c.dir > 0
    const settled = { opacity: 1, transform: T0, transition: timing(c) }
    if (!fwd) return settled
    switch (c.kind) {
      case 'iris':
        return { ...settled, clipPath: circle(reach(c), c) }
      case 'wipe':
      case 'split':
        return { ...settled, clipPath: INSET_FULL }
      case 'diagonal':
        return { ...settled, clipPath: TRI_FULL }
      default:
        return settled
    }
  },

  exit: (c: Change) => {
    const fwd = c.dir > 0
    const t = { transition: timing(c) }
    switch (c.kind) {
      case 'fade':
        // The new screen fades in on top, so the old one only settles back underneath.
        return { ...t, zIndex: 1, transform: [T0, T(0, 0, 0.97)] }
      case 'morph':
        // Forward, the answer screen covers this one at once. Back, this screen lets the
        // question underneath show through (see data-morph-out) while its answer fades.
        return fwd
          ? { zIndex: 1, opacity: 0, transition: timing(c, { duration: 0.2 }) }
          : { zIndex: 2, opacity: [1, 0], transition: timing(c, { duration: 0.32, ease: EASE_OUT }) }
      case 'iris':
        return fwd ? { ...t, zIndex: 1, transform: [T0, T(0, 0, 0.92)] } : { ...t, zIndex: 2, clipPath: [circle(reach(c), c), circle(0, c)] }
      case 'wipe':
        return fwd ? { ...t, zIndex: 1, transform: [T0, T(0, -12)] } : { ...t, zIndex: 2, clipPath: [INSET_FULL, INSET_TOP] }
      case 'diagonal':
        return fwd ? { ...t, zIndex: 1, transform: [T0, T(0, 0, 0.94)] } : { ...t, zIndex: 2, clipPath: [TRI_FULL, TRI_ZERO] }
      case 'split':
        return fwd ? { ...t, zIndex: 1, transform: [T0, T(0, 0, 0.9)] } : { ...t, zIndex: 2, clipPath: [INSET_FULL, INSET_SEAM] }
      case 'push':
        return fwd ? { ...t, zIndex: 1, transform: [T0, T(-30)] } : { ...t, zIndex: 2, transform: [T0, T(100)] }
      case 'cube':
        return fwd
          ? { ...t, zIndex: 1, transformOrigin: '100% 50%', transform: [T0, T(-100, 0, 1, -90)] }
          : { ...t, zIndex: 1, transformOrigin: '0% 50%', transform: [T0, T(100, 0, 1, 90)] }
      case 'zoom':
        return fwd
          ? { ...t, zIndex: 1, opacity: [1, 0], transform: [T0, T(0, 0, 1.12)] }
          : { ...t, zIndex: 2, opacity: [1, 0], transform: [T0, T(0, 0, 0.86)] }
    }
  },
}
