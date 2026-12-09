import type { ComponentType } from 'react'
import type { ThemeName } from '../themes'
import type { TransitionKind } from '../transitions'

export interface SlideProps {
  /** Replays the slide's entrance (used by the Replay button on the customers slide). */
  onReplay: () => void
  /** Increments every time the slide is shown, so one-shot animations restart. */
  visit: number
}

/**
 * A question asked on its own screen, then pinned above its answer. Both screens use
 * the same words; only the line breaks differ, so each word can travel to its new place.
 */
export interface Ask {
  /** Line breaks on the question screen. */
  big: string[]
  /** Line breaks once the question is pinned top-left above the answer. */
  small: string[]
  /** Left edge of the big question, from Figma. */
  left: number
}

export interface SlideDef {
  id: string
  label: string
  /** 0 is the cover; 1 to 8 map to the eight progress segments. */
  chapter: number
  theme: ThemeName
  /** Seconds on screen while autoplay is on. A question screen also reveals its answer after this long. */
  duration: number
  header: 'store' | 'brand'
  footer: 'swipe' | 'share' | 'nav'
  /** How this screen arrives when moving forward. Going back plays it in reverse. */
  enter: TransitionKind
  ask?: Ask
  /** Which form of the question this screen shows. */
  askSize?: 'big' | 'small'
  /** Content that fills the screen under the question. Arrives after the question moves up. */
  Component?: ComponentType<SlideProps>
  /** Ambient art shared by a question and its answer. Mounts at once and never waits. */
  Scenery?: ComponentType
}
