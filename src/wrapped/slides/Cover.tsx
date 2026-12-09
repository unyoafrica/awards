import { motion, useReducedMotion } from 'motion/react'
import { MusicNotes } from '@phosphor-icons/react'
import coins from '../assets/coin-stack.webp'
import coinsStill from '../assets/coin-stack-still.webp'
import { QartLogo } from '../components/QartLogo'
import { Fade } from '../components/Reveal'
import { DURATION, EASE_OUT, SPRING_SOFT } from '../motion'
import type { SlideProps } from './types'

export function Cover({ visit }: SlideProps) {
  const reduce = useReducedMotion()
  // A fresh URL restarts the one-shot coin animation each time the cover is shown.
  // Inline (data: or blob:) images cannot take a query, so those keep their URL.
  const inline = /^(data|blob):/.test(coins)
  const coinSrc = reduce ? coinsStill : inline ? coins : `${coins}?v=${visit}`

  return (
    <div className="wr-slide">
      <motion.div
        className="s-cover__chip"
        initial={{ opacity: 0, transform: 'translateY(-8px) scale(0.96)', filter: 'blur(4px)' }}
        animate={{ opacity: 1, transform: 'translateY(0px) scale(1)', filter: 'blur(0px)' }}
        transition={{ duration: DURATION.enter, ease: EASE_OUT, delay: 0.1 }}
      >
        <motion.span
          style={{ display: 'grid' }}
          animate={reduce ? undefined : { rotate: [0, -10, 8, 0], y: [0, -1.5, 0, 0] }}
          transition={{ duration: 1.6, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1.2 }}
        >
          <MusicNotes size={16} weight="bold" aria-hidden />
        </motion.span>
        QART
        <span className="s-cover__chip-dot" aria-hidden />
        NA YOUR YEAR
      </motion.div>

      <QartLogo className="s-cover__logo" width={179} animate delay={0.22} />

      <Fade className="s-cover__wrapped" delay={0.42} y={18} blur>
        Wrapped
      </Fade>

      <h1 className="s-cover__year" aria-label="Wrapped 2026">
        <span className="wr-mask s-cover__digit" style={{ left: 6 }}>
          <motion.span
            className="wr-mask__inner"
            initial={reduce ? { opacity: 0 } : { transform: 'translateY(100%)' }}
            animate={reduce ? { opacity: 1 } : { transform: 'translateY(0%)' }}
            transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.55 }}
          >
            2
          </motion.span>
        </span>
        <span className="wr-mask s-cover__digit" style={{ right: 4 }}>
          <motion.span
            className="wr-mask__inner"
            initial={reduce ? { opacity: 0 } : { transform: 'translateY(100%)' }}
            animate={reduce ? { opacity: 1 } : { transform: 'translateY(0%)' }}
            transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.63 }}
          >
            26
          </motion.span>
        </span>
      </h1>

      <motion.img
        key={coinSrc}
        className="s-cover__coins"
        src={coinSrc}
        alt=""
        initial={reduce ? false : { opacity: 0, transform: 'translateY(40px)' }}
        animate={{ opacity: 1, transform: 'translateY(0px)' }}
        transition={{ ...SPRING_SOFT, delay: 0.5 }}
      />
    </div>
  )
}
