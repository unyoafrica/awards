import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import cart from '../assets/cart.webp'
import map from '../assets/map.webp'
import signpost from '../assets/signpost.webp'
import { CountUp, Fade, Lines } from '../components/Reveal'
import { SmallQuestion } from './Question'
import { SPRING_POP, SPRING_SOFT } from '../motion'
import { areas, deliveries, sales } from '../data'

interface StatLayoutProps {
  question: string[]
  art: ReactNode
  value: number
  caption: string
  note: string[]
}

function StatLayout({ question, art, value, caption, note }: StatLayoutProps) {
  return (
    <div className="wr-slide">
      <SmallQuestion lines={question} />
      {art}
      <div className="s-stat__copy">
        <div className="s-stat__figure">
          <Fade y={20} delay={0.35}>
            <CountUp className="t-stat" to={value} delay={0.4} duration={1.3} />
          </Fade>
          <Fade className="t-sub" delay={0.55} y={10}>
            {caption}
          </Fade>
        </div>
        <Lines className="t-serif" lines={note} delay={0.7} descender />
      </div>
    </div>
  )
}

interface FloatingArtProps {
  src: string
  alt: string
  box: CSSProperties
  img: CSSProperties
  tilt?: number
}

/** Product art lands with a soft spring, then floats gently while the reader takes in the number. */
function FloatingArt({ src, alt, box, img, tilt = -6 }: FloatingArtProps) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="s-stat__art"
      style={box}
      initial={reduce ? false : { opacity: 0, transform: `translateY(36px) scale(0.9) rotate(${tilt}deg)` }}
      animate={{ opacity: 1, transform: 'translateY(0px) scale(1) rotate(0deg)' }}
      transition={{ ...SPRING_POP, delay: 0.15 }}
    >
      <motion.img
        src={src}
        alt={alt}
        style={img}
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 4.5, ease: 'easeInOut', repeat: Infinity, delay: 1 }}
      />
    </motion.div>
  )
}

export function Sales() {
  return (
    <StatLayout
      question={['How many', 'sales did you', 'make this year ?']}
      art={
        <FloatingArt
          src={cart}
          alt="A shopping cart full of gifts"
          box={{ left: 63, top: 240, width: 264.7, height: 260 }}
          img={{ left: '-13.18%', top: 0, width: '132.96%', height: '100%' }}
        />
      }
      value={sales.total}
      caption="sales, all completed"
      note={['Your storefront brought in the', `most sales, ${sales.storefront} sales.`]}
    />
  )
}

export function Travel() {
  return (
    <StatLayout
      question={['How far did', 'your orders', 'travel ?']}
      art={
        <FloatingArt
          src={map}
          alt="A folded map with a route and a location pin"
          box={{ left: 22, top: 259, width: 345.1, height: 200.1, overflow: 'visible' }}
          img={{ left: 0, top: 0, width: '100%', height: '100%' }}
          tilt={4}
        />
      }
      value={deliveries.total}
      caption={`deliveries across ${deliveries.city}.`}
      note={['Your riders knew the city by heart']}
    />
  )
}

export function Area() {
  const reduce = useReducedMotion()
  const top = areas[0]
  return (
    <div className="wr-slide">
      <SmallQuestion lines={['Which area', 'ordered most ?']} />
      <div className="s-area__name">
        <Lines className="s-area__big" lines={[top.name]} delay={0.15} />
        <Lines className="t-serif" lines={['Showed up !']} delay={0.32} descender />
      </div>
      <Fade className="t-sub s-area__note" delay={0.45} y={10}>
        {top.orders} of your {deliveries.total} orders went to {top.name}.
      </Fade>
      <motion.div
        className="s-area__sign"
        initial={reduce ? false : { opacity: 0, transform: 'translateY(120px) rotate(-4deg)' }}
        animate={{ opacity: 1, transform: 'translateY(0px) rotate(0deg)' }}
        transition={{ ...SPRING_SOFT, delay: 0.35 }}
      >
        <motion.img
          src={signpost}
          alt={`Signpost: ${areas.map((a) => `${a.name}, ${a.orders} orders`).join('; ')}`}
          style={{ transformOrigin: '50% 100%' }}
          animate={reduce ? undefined : { rotate: [0, 0.8, -0.6, 0] }}
          transition={{ duration: 5, ease: 'easeInOut', repeat: Infinity, delay: 1.4 }}
        />
      </motion.div>
    </div>
  )
}
