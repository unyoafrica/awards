import { motion, useReducedMotion } from 'motion/react'
import megaphone from '../assets/megaphone.webp'
import { Fade } from '../components/Reveal'
import { SmallQuestion } from './Question'
import { EASE_IN_OUT, EASE_OUT, SPRING_SOFT } from '../motion'
import { plan } from '../data'

export function Plan() {
  const reduce = useReducedMotion()
  return (
    <div className="wr-slide">
      <SmallQuestion lines={['So what’s', 'the plan', 'for 2027?']} />
      <div className="s-plan">
        <motion.img
          className="s-plan__art"
          src={megaphone}
          alt="A megaphone"
          initial={reduce ? false : { opacity: 0, transform: 'translateY(24px) scale(0.86)' }}
          animate={
            reduce
              ? { opacity: 1 }
              : {
                  opacity: 1,
                  transform: 'translateY(0px) scale(1)',
                  // Announce: a quick double kick once it lands.
                  rotate: [0, 0, -7, 5, -3, 0],
                }
          }
          transition={{
            ...SPRING_SOFT,
            delay: 0.15,
            rotate: { duration: 0.9, ease: 'easeInOut', delay: 0.6, times: [0, 0.1, 0.3, 0.55, 0.8, 1] },
          }}
        />

        <ol className="s-plan__list">
          {plan.map((item, i) => (
            <li key={item.title} className="s-plan__item">
              {i > 0 && (
                <motion.span
                  className="s-plan__divider"
                  aria-hidden
                  initial={reduce ? false : { transform: 'scaleX(0)' }}
                  animate={{ transform: 'scaleX(1)' }}
                  transition={{ duration: 0.7, ease: EASE_IN_OUT, delay: 0.35 + i * 0.08 }}
                />
              )}
              <Fade as="span" className="s-plan__num" delay={0.4 + i * 0.08} y={8}>
                {i + 1}
              </Fade>
              <motion.span
                initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(8px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.45 + i * 0.08 }}
              >
                <span className="s-plan__title">{item.title}</span>
                <span className="s-plan__body" style={{ display: 'block' }}>
                  {item.body}
                </span>
              </motion.span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
