import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import badge10 from '../assets/badge-10.webp'
import badge50 from '../assets/badge-50.webp'
import badge100 from '../assets/badge-100.webp'
import badge10Still from '../assets/badge-10-still.webp'
import badge50Still from '../assets/badge-50-still.webp'
import badge100Still from '../assets/badge-100-still.webp'
import { Fade, Lines } from '../components/Reveal'
import { SmallQuestion } from './Question'
import { SPRING_POP } from '../motion'
import { badges } from '../data'

/** Figma's shadow follows the badge's outline, so it is a drop-shadow filter, not a box-shadow. */
const BADGE_SHADOW = 'drop-shadow(0 4px 9px rgba(13,34,32,0.14)) drop-shadow(0 18px 18px rgba(13,34,32,0.1))'

interface BadgeSpec {
  label: number
  src: string
  still: string
  box: CSSProperties
  img: CSSProperties
  delay: number
}

const SPECS: BadgeSpec[] = [
  {
    label: 10,
    src: badge10,
    still: badge10Still,
    box: { left: 0, top: 163.25, width: 150, height: 148 },
    img: { left: '-25.12%', top: '-26.18%', width: '150.23%', height: '152.36%' },
    delay: 0.2,
  },
  {
    label: 50,
    src: badge50,
    still: badge50Still,
    box: { left: 207, top: 163.25, width: 151, height: 148 },
    img: { left: '-23.18%', top: '-26.18%', width: '146.82%', height: '152.36%' },
    delay: 0.38,
  },
  {
    label: 100,
    src: badge100,
    still: badge100Still,
    box: { left: 87.75, top: 0, width: 182.5, height: 188.25, borderRadius: 40 },
    img: { left: '-27.79%', top: '-25.28%', width: '155.3%', height: '150.56%' },
    delay: 0.56,
  },
]

export function Milestones() {
  const reduce = useReducedMotion()
  return (
    <div className="wr-slide">
      <SmallQuestion lines={['What', 'milestones', 'did you cross?']} />

      <div className="s-badges" aria-label={`Badges earned: ${badges.join(', ')} orders`} role="img">
        {SPECS.map((b) => (
          <motion.div
            key={b.label}
            className="s-badge"
            style={{ ...b.box, filter: b.label === 100 ? BADGE_SHADOW : undefined }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(40px) scale(0.7)' }}
            animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
            transition={{ ...SPRING_POP, delay: b.delay }}
          >
            <img src={reduce ? b.still : b.src} alt="" style={b.img} />
          </motion.div>
        ))}
      </div>

      <div className="s-badges__copy">
        <div className="s-stat__figure">
          <Lines className="t-display" lines={[`${badges.length} badges`]} delay={0.6} />
          <Fade className="t-sub" delay={0.75} y={8}>
            {badges.slice(0, -1).join(', ')} and {badges.at(-1)} orders
          </Fade>
        </div>
        <Lines className="t-serif" lines={['Proof people want what you sell.']} delay={0.9} descender />
      </div>
    </div>
  )
}
