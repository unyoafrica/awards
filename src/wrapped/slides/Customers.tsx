import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowCounterClockwise } from '@phosphor-icons/react'
import { CountUp, Fade, Lines } from '../components/Reveal'
import { SmallQuestion } from './Question'
import { DURATION, EASE_IN_OUT, EASE_OUT, SPRING_POP } from '../motion'
import { customers, regulars } from '../data'
import type { SlideProps } from './types'

// Tick marks and specks from the Figma frame (x, y, height). Yellow ticks alternate with white.
const TICKS: [number, number, number][] = [
  [327, 123, 29],
  [364, 170, 29],
  [239, 123, 14],
  [45, 235, 14],
  [118, 540, 23],
  [151, 618, 15],
  [214, 668, 15],
  [362, 700, 15],
]
const SPECKS: [number, number, number][] = [
  [114, 204, 2],
  [70, 109, 2],
  [205, 63, 2],
  [370, 422, 4],
  [29, 642, 4],
]

/** A quiet field of falling ticks, like receipts drifting past. */
export function TickField() {
  const reduce = useReducedMotion()
  return (
    <div className="s-ticks" aria-hidden>
      {TICKS.map(([x, y, h], i) => (
        <motion.i
          key={`t${i}`}
          style={{ left: x, top: y, height: h, background: i % 2 ? 'rgba(255,255,255,0.7)' : '#ffd167' }}
          initial={{ opacity: 0 }}
          animate={reduce ? { opacity: 0.8 } : { opacity: [0, 0.9, 0.9, 0], y: [-10, 0, 14, 22] }}
          transition={{ duration: 3.6, ease: 'easeInOut', repeat: Infinity, delay: i * 0.37, times: [0, 0.2, 0.75, 1] }}
        />
      ))}
      {SPECKS.map(([x, y, s], i) => (
        <motion.b
          key={`s${i}`}
          style={{ left: x, top: y, width: s, height: s }}
          animate={reduce ? undefined : { opacity: [0.2, 0.9, 0.2] }}
          transition={{ duration: 2.4, ease: 'easeInOut', repeat: Infinity, delay: i * 0.5 }}
        />
      ))}
    </div>
  )
}

// Column geometry from the Figma group: position, column width, ring sizes, ring overlap.
const COLUMNS: { style: CSSProperties; width: number; height: number; sizes: number[]; overlap: number; pillTop: number }[] = [
  { style: { left: 17, top: 197 }, width: 70, height: 212, sizes: [39.5, 46.7, 53.9, 57.5, 61.1, 64.7, 71.9], overlap: 30.5, pillTop: 132 },
  { style: { left: 87, top: 120 }, width: 68, height: 191, sizes: [28.7, 33.9, 39.1, 41.7, 44.3, 47, 52.2].map((s) => s * 1.21), overlap: 26.1, pillTop: 119 },
  { style: { left: 156, top: 217 }, width: 78, height: 236, sizes: [44, 52, 60, 64, 68, 72, 80], overlap: 34, pillTop: 141 },
  { style: { left: 234, top: 120 }, width: 68, height: 154, sizes: [28.7, 33.9, 39.1, 41.7, 44.3, 47, 52.2].map((s) => s * 0.975), overlap: 21.4, pillTop: 90 },
  { style: { left: 306, top: 187 }, width: 68, height: 196, sizes: [36.5, 43.2, 49.8, 53.2, 56.5, 59.8, 66.4], overlap: 28.2, pillTop: 123 },
]

export function Customers({ onReplay }: SlideProps) {
  const reduce = useReducedMotion()

  return (
    <div className="wr-slide">
      <TickField />
      <SmallQuestion lines={['how many people', 'bought from', 'you?']} />

      {regulars.map((r, c) => {
        const col = COLUMNS[c]
        const base = 0.2 + c * 0.08
        return (
          <div
            key={c}
            className="s-cust__col"
            style={{ ...col.style, width: col.width, ['--ring' as string]: r.color } as CSSProperties}
          >
            <div className="s-cust__stack" style={{ height: col.height }}>
              <div className="s-cust__rings">
                {col.sizes.map((size, i) => {
                  const last = i === col.sizes.length - 1
                  return (
                    <motion.span
                      key={i}
                      className="s-cust__ring"
                      style={{ width: size, height: size, marginBottom: last ? 0 : -col.overlap }}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(18px) scale(0.85)' }}
                      animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
                      // Rings stack from the bottom up, like coins being counted.
                      transition={{ duration: 0.5, ease: EASE_OUT, delay: base + (col.sizes.length - 1 - i) * 0.06 }}
                    >
                      {last && r.name && <span className="s-cust__name">{r.name}</span>}
                    </motion.span>
                  )
                })}
              </div>
              <motion.span
                className="s-cust__pill"
                style={{ top: col.pillTop }}
                initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.8)' }}
                animate={{ opacity: 1, transform: 'scale(1)' }}
                transition={{ ...SPRING_POP, delay: base + 0.55 }}
              >
                {r.orders} orders
              </motion.span>
            </div>
            {r.rank && (
              <Fade className="s-cust__rank" delay={base + 0.6} y={6}>
                {r.rank}
              </Fade>
            )}
          </div>
        )
      })}

      <div className="s-cust__summary">
        <div className="s-cust__box">
          <motion.span
            className="s-cust__tab"
            initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(8px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            transition={{ duration: DURATION.enter, ease: EASE_OUT, delay: 0.75 }}
          >
            Your Top 5 regulars
          </motion.span>
          <motion.div
            className="s-cust__panel"
            initial={reduce ? false : { clipPath: 'inset(0 50% 0 50%)' }}
            animate={{ clipPath: 'inset(0 0% 0 0%)' }}
            transition={{ duration: 0.8, ease: EASE_IN_OUT, delay: 0.55 }}
          >
            <span className="s-cust__total">
              <CountUp to={customers.total} delay={0.8} duration={1.2} /> customers
            </span>
            <Lines className="t-serif" lines={[`${customers.returning} came back for another`]} delay={1} descender />
          </motion.div>
        </div>
        <Fade delay={1.2} y={6}>
          <button
            type="button"
            className="wr-replay"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation()
              onReplay()
            }}
          >
            Replay
            <ArrowCounterClockwise size={16} weight="bold" aria-hidden />
          </button>
        </Fade>
      </div>
    </div>
  )
}
