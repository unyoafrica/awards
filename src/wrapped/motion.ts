// One motion vocabulary for the whole story. Curves follow Emil Kowalski's guidance:
// strong ease-out for things entering, ease-in-out for things moving on screen,
// short exits, and springs only where something should feel physical.

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const

/** Story content is explanatory, so entrances may run longer than UI feedback. */
export const DURATION = {
  press: 0.16,
  exit: 0.22,
  ui: 0.28,
  enter: 0.72,
  hero: 1.1,
} as const

export const SPRING_SOFT = { type: 'spring', duration: 0.8, bounce: 0.18 } as const
export const SPRING_POP = { type: 'spring', duration: 0.6, bounce: 0.32 } as const
export const SPRING_UI = { type: 'spring', duration: 0.42, bounce: 0.12 } as const

/** Seconds between staggered siblings. Kept short so the story never feels slow. */
export const STAGGER = 0.07
