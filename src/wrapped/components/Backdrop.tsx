import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { contourA, contourB } from './contourPaths'
import { contourLayouts, type Theme } from '../themes'
import { EASE_IN_OUT, EASE_OUT } from '../motion'

interface BackdropProps {
  theme: Theme
  /** Changes whenever the backdrop should redraw (a new theme). */
  themeKey: string
}

/**
 * The topographic lines behind every slide. They draw themselves in when the theme
 * changes, then drift a few degrees so the screen never feels frozen while you read.
 */
export function Backdrop({ theme, themeKey }: BackdropProps) {
  return (
    <div className="wr-backdrop" aria-hidden>
      <AnimatePresence initial={false}>
        <motion.div
          key={themeKey}
          className="wr-backdrop__layer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: EASE_OUT } }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
        >
          {theme.backdrop.kind === 'contour' && (
            <>
              <ContourGroup
                art={contourA}
                place={contourLayouts[theme.backdrop.layout].a}
                color={theme.backdrop.color}
                opacity={theme.backdrop.opacity}
                drift={3}
              />
              <ContourGroup
                art={contourB}
                place={contourLayouts[theme.backdrop.layout].b}
                color={theme.backdrop.colorB ?? theme.backdrop.color}
                opacity={theme.backdrop.opacity}
                drift={-4}
                delay={0.25}
              />
            </>
          )}
          {theme.backdrop.kind === 'dots' && <div className="wr-dots" />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

interface ContourGroupProps {
  art: typeof contourA | typeof contourB
  place: [number, number, number]
  color: string
  opacity: number
  drift: number
  delay?: number
}

function ContourGroup({ art, place, color, opacity, drift, delay = 0 }: ContourGroupProps) {
  const reduce = useReducedMotion()
  const [cx, cy, rotation] = place
  const [, , w, h] = art.viewBox.split(' ').map(Number)

  return (
    <motion.svg
      className="wr-contour"
      width={w}
      height={h}
      viewBox={art.viewBox}
      fill="none"
      style={{ left: cx - w / 2, top: cy - h / 2, rotate: rotation }}
      animate={reduce ? undefined : { rotate: [rotation, rotation + drift, rotation] }}
      transition={{ duration: 28, ease: 'easeInOut', repeat: Infinity }}
    >
      {art.paths.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          stroke={color}
          strokeOpacity={opacity}
          strokeWidth={art.strokeWidth}
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8, ease: EASE_IN_OUT, delay: delay + i * 0.06 }}
        />
      ))}
    </motion.svg>
  )
}
