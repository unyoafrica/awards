import { PersonalityBadge } from '../components/PersonalityBadge'
import { Fade, Lines } from '../components/Reveal'
import { personality } from '../personality'

/** The merchant's one business personality, revealed as a sticker that flips in. */
export function Personality() {
  const p = personality
  return (
    <div className="wr-slide">
      <div className="s-persona__badge">
        <PersonalityBadge p={p} />
      </div>
      <div className="s-persona__copy">
        <Fade className="t-sub" delay={1.05} y={8}>
          You’re {p.article}
        </Fade>
        <Lines className="s-persona__name" lines={[p.name]} delay={1.12} />
        <Lines className="t-serif" lines={[p.line]} delay={1.3} descender />
        <Fade className="s-persona__because" delay={1.5} y={6}>
          {p.because}
        </Fade>
      </div>
    </div>
  )
}
