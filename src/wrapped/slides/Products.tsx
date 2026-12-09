import { motion, useReducedMotion } from 'motion/react'
import { Fade, Lines } from '../components/Reveal'
import { SmallQuestion } from './Question'
import { DURATION, EASE_IN_OUT, EASE_OUT, SPRING_SOFT } from '../motion'
import { bestseller, products } from '../data'

export function Bestseller() {
  const reduce = useReducedMotion()
  return (
    <div className="wr-slide">
      <SmallQuestion lines={['What', 'was your', 'bestseller?']} />

      <motion.div
        className="s-best__frame"
        initial={reduce ? false : { opacity: 0, transform: 'translateY(-48px) rotate(-7deg) scale(1.04)' }}
        animate={{ opacity: 1, transform: 'translateY(0px) rotate(0deg) scale(1)' }}
        transition={{ ...SPRING_SOFT, delay: 0.12 }}
      >
        <motion.div
          className="s-best__back"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.45 }}
        />
        <div className="s-best__card">
          {/* The photo develops like an instant print. */}
          <motion.img
            className="s-best__photo"
            src={bestseller.image}
            alt={bestseller.name}
            initial={reduce ? false : { filter: 'brightness(1.7) saturate(0) blur(4px)' }}
            animate={{ filter: 'brightness(1) saturate(1) blur(0px)' }}
            transition={{ duration: 1.6, ease: EASE_OUT, delay: 0.4 }}
          />
        </div>
      </motion.div>

      <div className="s-best__copy">
        <div>
          <Lines className="s-best__name" lines={[bestseller.name]} delay={0.5} />
          <Fade className="t-sub s-best__worth" delay={0.65} y={8}>
            {bestseller.sold} sold, worth {bestseller.worth}
          </Fade>
        </div>
        <Lines className="t-serif" lines={['One jacket carried the year.']} delay={0.8} descender />
      </div>
    </div>
  )
}

export function Shelf() {
  const reduce = useReducedMotion()
  return (
    <div className="wr-slide">
      <SmallQuestion lines={['What else', 'flew off', 'your shelf?']} />
      <Fade className="s-shelf__caption" delay={0.18} y={6}>
        Ranked by units sold
      </Fade>
      <ol className="s-shelf__list">
        {products.map((p, i) => (
          <motion.li
            key={p.name}
            className="s-shelf__row"
            initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(16px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            transition={{ duration: DURATION.enter, ease: EASE_OUT, delay: 0.24 + i * 0.07 }}
          >
            {i === 0 && (
              <motion.span
                className="s-shelf__hl"
                aria-hidden
                initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 0.7, ease: EASE_IN_OUT, delay: 0.1 }}
              />
            )}
            <motion.span
              className="s-shelf__thumb"
              initial={reduce ? false : { rotate: i % 2 ? 4 : -4 }}
              animate={{ rotate: 0 }}
              transition={{ ...SPRING_SOFT, delay: 0.3 + i * 0.07 }}
            >
              <img src={p.image} alt="" loading="eager" />
            </motion.span>
            <span className="s-shelf__text">
              <span className="s-shelf__name">{p.name}</span>
              <span className="s-shelf__meta">
                <span>{p.orders} orders</span>
                <span>{p.sales} in sales</span>
              </span>
            </span>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}
