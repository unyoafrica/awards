import { type CSSProperties, type ElementType, type ReactNode, useEffect } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { DURATION, EASE_OUT, STAGGER } from '../motion'

interface LinesProps {
  lines: ReactNode[]
  className?: string
  style?: CSSProperties
  delay?: number
  as?: ElementType
  /** Extra room under each line so italic descenders are not clipped by the mask. */
  descender?: boolean
}

/**
 * Headline lines rise out of a mask one after another. Used for every big question
 * so the reader's eye follows the sentence as it arrives.
 */
export function Lines({ lines, className, style, delay = 0, as: Tag = 'p', descender = false }: LinesProps) {
  const reduce = useReducedMotion()
  return (
    <Tag className={className} style={style}>
      {lines.map((line, i) => (
        <span key={i} className={descender ? 'wr-mask wr-mask--desc' : 'wr-mask'}>
          <motion.span
            className="wr-mask__inner"
            initial={reduce ? { opacity: 0 } : { transform: 'translateY(105%)' }}
            animate={reduce ? { opacity: 1 } : { transform: 'translateY(0%)' }}
            transition={{ duration: DURATION.enter + 0.1, ease: EASE_OUT, delay: delay + i * STAGGER }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

interface FadeProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
  delay?: number
  y?: number
  blur?: boolean
  as?: 'div' | 'p' | 'span' | 'li'
}

/** Soft entrance for supporting text and small elements. */
export function Fade({ children, className, style, delay = 0, y = 12, blur = false, as = 'div' }: FadeProps) {
  const reduce = useReducedMotion()
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      style={style}
      initial={{
        opacity: 0,
        transform: reduce ? 'none' : `translateY(${y}px)`,
        filter: blur && !reduce ? 'blur(6px)' : 'blur(0px)',
      }}
      animate={{ opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' }}
      transition={{ duration: DURATION.enter, ease: EASE_OUT, delay }}
    >
      {children}
    </Comp>
  )
}

interface CountUpProps {
  to: number
  delay?: number
  duration?: number
  className?: string
}

/**
 * Counts from zero to the figure. The value lives in a motion value, so React does not
 * re-render on every frame. Tabular figures keep the width steady while it counts.
 */
export function CountUp({ to, delay = 0, duration = 1.4, className }: CountUpProps) {
  const reduce = useReducedMotion()
  const value = useMotionValue(reduce ? to : 0)
  const text = useTransform(value, (v) => Math.round(v).toLocaleString('en-NG'))

  useEffect(() => {
    if (reduce) return
    const controls = animate(value, to, { duration, delay, ease: EASE_OUT })
    return () => controls.stop()
  }, [to, delay, duration, reduce, value])

  return (
    <motion.span className={className} aria-label={to.toLocaleString('en-NG')}>
      {text}
    </motion.span>
  )
}
