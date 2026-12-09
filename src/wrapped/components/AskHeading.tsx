import { useLayoutEffect, useRef } from 'react'
import { animate, useReducedMotion, type AnimationPlaybackControls } from 'motion/react'
import type { Ask } from '../slides/types'
import { EASE_IN_OUT, EASE_OUT } from '../motion'

type Size = 'big' | 'small'

const FONT: Record<Size, number> = { big: 52, small: 24 }
const WEIGHT: Record<Size, number> = { big: 600, small: 700 }
const MOVE_S = 0.8

interface AskHeadingProps {
  ask: Ask
  size: Size
  /**
   * The size the question had on the screen before. When set, every word starts where it
   * was on that screen and travels to its new place, so the question visibly moves up
   * (or back down) instead of being replaced.
   */
  from: Size | null
}

/**
 * A question asked big on its own screen, then pinned small above its answer.
 * Words are measured against a hidden copy of the previous layout and animated with
 * transforms only, so the move stays on the compositor.
 */
export function AskHeading({ ask, size, from }: AskHeadingProps) {
  const reduce = useReducedMotion()
  const root = useRef<HTMLHeadingElement>(null)
  const ghost = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const words = Array.from(el.querySelectorAll<HTMLElement>('.ask__word'))
    const runs: AnimationPlaybackControls[] = []

    // Start from a clean layout, also when React runs this effect twice in development.
    el.style.fontWeight = ''
    for (const w of words) {
      w.style.transform = ''
      w.style.opacity = ''
    }

    if (from && ghost.current && !reduce) {
      el.style.fontWeight = String(WEIGHT[from])
      const targets = ghost.current.querySelectorAll<HTMLElement>('.ask__word')
      const box = el.getBoundingClientRect()
      const scale = el.offsetWidth ? box.width / el.offsetWidth : 1
      const k = FONT[from] / FONT[size]

      words.forEach((w, i) => {
        const t = targets[i]
        if (!t) {
          w.style.opacity = '0'
          runs.push(animate(w, { opacity: [0, 1] }, { duration: 0.4, ease: EASE_OUT, delay: MOVE_S * 0.6 }))
          return
        }
        const a = t.getBoundingClientRect()
        const b = w.getBoundingClientRect()
        const start = `translate(${(a.left - b.left) / scale}px, ${(a.top - b.top) / scale}px) scale(${k})`
        w.style.transform = start
        runs.push(
          // No stagger: words that lag would cross the lines around them mid-move.
          animate(w, { transform: [start, 'translate(0px, 0px) scale(1)'] }, { duration: MOVE_S, ease: EASE_IN_OUT }),
        )
      })
      // The two sizes use different weights in the design, so the weight travels too.
      runs.push(animate(el, { fontWeight: [WEIGHT[from], WEIGHT[size]] }, { duration: MOVE_S, ease: EASE_IN_OUT }))
    } else {
      // No previous position: the words rise out of their masks one after another.
      const base = size === 'big' ? 0.22 : 0.08
      const step = size === 'big' ? 0.06 : 0.035
      words.forEach((w, i) => {
        if (reduce) {
          w.style.opacity = '0'
          runs.push(animate(w, { opacity: [0, 1] }, { duration: 0.4, ease: EASE_OUT, delay: i * 0.03 }))
          return
        }
        w.style.transform = 'translateY(110%)'
        runs.push(animate(w, { transform: ['translateY(110%)', 'translateY(0%)'] }, { duration: 0.8, ease: EASE_OUT, delay: base + i * step }))
      })
    }

    return () => runs.forEach((r) => r.stop())
  }, [from, size, reduce])

  const lines = size === 'big' ? ask.big : ask.small

  return (
    <>
      {from && (
        <div ref={ghost} className={`ask ask--${from} ask--ghost`} style={from === 'big' ? { left: ask.left } : undefined} aria-hidden>
          <Words lines={from === 'big' ? ask.big : ask.small} open />
        </div>
      )}
      <h2 ref={root} className={`ask ask--${size}`} style={size === 'big' ? { left: ask.left } : undefined}>
        <Words lines={lines} open={!!from && !reduce} />
      </h2>
    </>
  )
}

function Words({ lines, open }: { lines: string[]; open: boolean }) {
  return lines.map((line, li) => (
    <span key={li} className="ask__line">
      {line.split(' ').map((word, wi) => (
        <span key={wi}>
          {wi > 0 && ' '}
          <span className={open ? 'ask__mask ask__mask--open' : 'ask__mask'}>
            <span className="ask__word">{word}</span>
          </span>
        </span>
      ))}
    </span>
  ))
}
