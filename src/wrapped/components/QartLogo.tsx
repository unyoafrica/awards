import { motion, useReducedMotion } from 'motion/react'
import { logoPaths, logoViewBox } from './logoPaths'
import { EASE_OUT } from '../motion'

interface QartLogoProps {
  width: number
  className?: string
  /** Letters rise in one after another, for the cover. */
  animate?: boolean
  delay?: number
}

export function QartLogo({ width, className, animate = false, delay = 0 }: QartLogoProps) {
  const reduce = useReducedMotion()
  const [, , vbW, vbH] = logoViewBox.split(' ').map(Number)
  const height = (width * vbH) / vbW
  const play = animate && !reduce

  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={logoViewBox}
      fill="currentColor"
      role="img"
      aria-label="QART"
    >
      {logoPaths.map((d, i) => (
        <motion.path
          key={d.slice(0, 12)}
          d={d}
          initial={play ? { opacity: 0, transform: 'translateY(6px)' } : false}
          animate={{ opacity: 1, transform: 'translateY(0px)' }}
          transition={{ duration: 0.6, ease: EASE_OUT, delay: delay + i * 0.06 }}
        />
      ))}
    </svg>
  )
}
