import type { ComponentType } from 'react'
import type { ThemeName } from '../themes'

export interface SlideProps {
  /** Replays the slide's entrance (used by the Replay button on the customers slide). */
  onReplay: () => void
  /** Increments every time the slide is shown, so one-shot animations restart. */
  visit: number
}

export interface SlideDef {
  id: string
  label: string
  /** 0 is the cover; 1 to 8 map to the eight progress segments. */
  chapter: number
  theme: ThemeName
  /** Seconds on screen while autoplay is on. */
  duration: number
  header: 'store' | 'brand'
  footer: 'swipe' | 'share' | 'nav'
  Component: ComponentType<SlideProps>
}
