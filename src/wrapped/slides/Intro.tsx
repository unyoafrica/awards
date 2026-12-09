import { motion, useReducedMotion } from 'motion/react'
import boxes from '../assets/boxes.svg'
import { Fade, Lines } from '../components/Reveal'
import { SPRING_SOFT } from '../motion'
import { store } from '../data'

export function Intro() {
  const reduce = useReducedMotion()
  return (
    <div className="wr-slide">
      <div className="s-intro__head">
        <div>
          <Lines as="h2" className="s-intro__title" lines={['Every order']} />
          <Lines className="s-intro__accent" lines={['added up.']} delay={0.12} descender />
        </div>
        <Fade className="s-intro__body" delay={0.32} y={8}>
          {store.name}, meet the people and places
          <br />
          behind your year
        </Fade>
      </div>

      <div className="s-intro__boxes">
        <motion.img
          src={boxes}
          alt="A stack of shipping boxes"
          initial={reduce ? false : { opacity: 0, transform: 'translateY(90px) scale(0.96)' }}
          animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
          transition={{ ...SPRING_SOFT, delay: 0.25 }}
        />
      </div>
    </div>
  )
}
