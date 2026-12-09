import type { CSSProperties } from 'react'
import { motion } from 'motion/react'
import { contourA, contourB } from './contourPaths'
import { contourLayouts, type Theme } from '../themes'
import { EASE_IN_OUT, EASE_OUT } from '../motion'
import { usePhase } from '../clock'

interface BackdropProps {
  theme: Theme
  /** Draw the lines in, used when the theme changes. Otherwise they are already there. */
  draw: boolean
}

const DRIFT_S = 28

/**
 * The topographic lines behind a screen. Every screen carries its own copy so it can
 * move as one piece during a transition. The slow drift runs on the page clock, so the
 * copy on the next screen lines up exactly with the one it replaces.
 */
export function Backdrop({ theme, draw }: BackdropProps) {
  const b = theme.backdrop
  return (
    <div className="wr-backdrop" aria-hidden>
      {b.kind === 'contour' && (
        <>
          <ContourGroup art={contourA} place={contourLayouts[b.layout].a} color={b.color} opacity={b.opacity} drift={3} draw={draw} />
          <ContourGroup
            art={contourB}
            place={contourLayouts[b.layout].b}
            color={b.colorB ?? b.color}
            opacity={b.opacity}
            drift={-4}
            draw={draw}
            delay={0.25}
          />
        </>
      )}
      {b.kind === 'dots' && (
        <motion.div
          className="wr-dots"
          initial={draw ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.2 }}
        />
      )}
    </div>
  )
}

interface ContourGroupProps {
  art: typeof contourA | typeof contourB
  place: [number, number, number]
  color: string
  opacity: number
  drift: number
  draw: boolean
  delay?: number
}

function ContourGroup({ art, place, color, opacity, drift, draw, delay = 0 }: ContourGroupProps) {
  const phase = usePhase(DRIFT_S)
  const [cx, cy, rotation] = place
  const [, , w, h] = art.viewBox.split(' ').map(Number)
  const style = {
    left: cx - w / 2,
    top: cy - h / 2,
    '--r0': `${rotation}deg`,
    '--dr': `${drift}deg`,
    animationDelay: phase,
  } as CSSProperties

  return (
    <svg className="wr-contour" width={w} height={h} viewBox={art.viewBox} fill="none" style={style}>
      {art.paths.map((d, i) =>
        draw ? (
          <motion.path
            key={i}
            d={d}
            stroke={color}
            strokeOpacity={opacity}
            strokeWidth={art.strokeWidth}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.8, ease: EASE_IN_OUT, delay: delay + i * 0.06 }}
          />
        ) : (
          <path key={i} d={d} stroke={color} strokeOpacity={opacity} strokeWidth={art.strokeWidth} />
        ),
      )}
    </svg>
  )
}
