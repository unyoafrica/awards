import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import cart from '../assets/cart.webp'
import badge100 from '../assets/badge-100-still.webp'
import sparkle from '../assets/sparkle.svg'
import { CountUp, Fade, Lines } from '../components/Reveal'
import { SPRING_POP, SPRING_SOFT } from '../motion'
import { signals, store } from '../data'

export function Progress() {
  return (
    <div className="wr-slide">
      <div className="s-progress">
        <Lines className="t-display" lines={[`${store.year} a year`, 'of progress']} delay={0.1} />
        <Lines className="s-progress__quote" lines={['“Here’s your year', 'in five signals”']} delay={0.35} descender />
      </div>
    </div>
  )
}

const TONES: Record<(typeof signals)[number]['tone'], { fill: string; value: string; label: string }> = {
  lilac: { fill: '#a198f8', value: '#031a12', label: 'rgba(3,26,18,0.64)' },
  ink: { fill: '#2b1b00', value: '#ffffff', label: 'rgba(255,255,255,0.64)' },
  cream: { fill: '#ffecb4', value: '#2b1b00', label: 'rgba(43,27,0,0.64)' },
  mint: { fill: '#c4ebac', value: '#031a12', label: 'rgba(3,26,18,0.64)' },
  sun: { fill: '#fbd46b', value: '#2b1b00', label: 'rgba(43,27,0,0.64)' },
}

// Tile origin (top-left of the 20px corner box) and text offset inside the 338px group, from Figma.
const TILE_LAYOUT: { x: number; y: number; text: [number, number] }[] = [
  { x: 0, y: 0, text: [27, 37] },
  { x: 220, y: 23, text: [242, 60] },
  { x: 135, y: 141, text: [175, 178] },
  { x: 0, y: 229, text: [36, 260] },
  { x: 201, y: 269, text: [223, 306] },
]

const CORNERS: [number, number][] = [
  [0, 0],
  [98, 0],
  [0, 98],
  [98, 98],
]

export function LookAtYou() {
  const reduce = useReducedMotion()

  return (
    <div className="wr-slide">
      <motion.div
        className="s-signals__cart"
        initial={reduce ? false : { opacity: 0, transform: 'translate(-36px, -10px) rotate(4deg)' }}
        animate={{ opacity: 1, transform: 'translate(0px, 0px) rotate(24deg)' }}
        transition={{ ...SPRING_SOFT, delay: 0.45 }}
      >
        <img src={cart} alt="" />
      </motion.div>
      <motion.div
        className="s-signals__badge"
        initial={reduce ? false : { opacity: 0, transform: 'translateY(30px) scale(0.8) rotate(12deg)' }}
        animate={{ opacity: 1, transform: 'translateY(0px) scale(1) rotate(0deg)' }}
        transition={{ ...SPRING_POP, delay: 0.7 }}
      >
        <motion.img
          src={badge100}
          alt=""
          animate={reduce ? undefined : { rotate: [0, -4, 3, 0] }}
          transition={{ duration: 4, ease: 'easeInOut', repeat: Infinity, delay: 1.6 }}
        />
      </motion.div>
      <div className="s-signals" role="list">
        {signals.map((s, i) => {
          const layout = TILE_LAYOUT[i]
          const tone = TONES[s.tone]
          const delay = 0.12 + i * 0.1
          return (
            <div key={s.label.join(' ')} role="listitem">
              <motion.div
                className="s-tile"
                style={{ left: layout.x + 10, top: layout.y + (i === 1 ? 8 : 10), transformOrigin: 'center' }}
                initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.82) rotate(-6deg)' }}
                animate={{ opacity: 1, transform: 'scale(1) rotate(0deg)' }}
                transition={{ ...SPRING_POP, delay }}
              >
                <span className="s-tile__fill" style={{ background: tone.fill }} />
              </motion.div>

              {CORNERS.map(([cx, cy], k) => (
                <motion.img
                  key={k}
                  className="s-spark"
                  src={sparkle}
                  alt=""
                  style={{ left: layout.x + cx - 8, top: layout.y + cy - 8 } as CSSProperties}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={
                    reduce
                      ? { opacity: 1, scale: 1 }
                      : { opacity: [0, 1, 0.55, 1], scale: [0.4, 1.1, 0.9, 1], rotate: [0, 45, 45, 90] }
                  }
                  transition={{
                    duration: 2.6,
                    ease: 'easeInOut',
                    delay: delay + 0.2 + k * 0.08,
                    repeat: reduce ? 0 : Infinity,
                    repeatType: 'reverse',
                    repeatDelay: 0.6,
                  }}
                />
              ))}

              <Fade
                className="s-tile__text"
                style={{ left: layout.text[0], top: layout.text[1], color: tone.label }}
                delay={delay + 0.15}
                y={6}
              >
                <CountUp className="s-tile__value" to={s.value} delay={delay + 0.15} duration={1} />
                <span style={{ color: tone.label }}>{s.label.join('\n')}</span>
              </Fade>
            </div>
          )
        })}
      </div>



      <div className="s-signals__copy">
        <div className="s-stat__figure">
          <Lines className="t-display" lines={['Look at you']} delay={0.5} />
          <Fade className="t-sub" delay={0.65} y={8}>
            making moves
          </Fade>
        </div>
        <Lines
          className="t-serif"
          lines={['Here is what your business', `achieved in ${store.year}.`]}
          delay={0.8}
          descender
        />
      </div>
    </div>
  )
}

