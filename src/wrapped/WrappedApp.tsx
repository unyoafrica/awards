import { useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { StoryPlayer } from './components/StoryPlayer'

const FRAME_W = 390
const FRAME_H = 844
const PHONE_MAX = 520

/** Scale the 390 x 844 Figma frame to the viewport as one unit. */
function useFit() {
  const [fit, setFit] = useState(1)
  useEffect(() => {
    const measure = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      const phone = w <= PHONE_MAX
      // On a phone the story fills the screen; on larger screens leave room for the hint.
      const next = phone ? Math.min(w / FRAME_W, h / FRAME_H) : Math.min((w - 48) / FRAME_W, (h - 96) / FRAME_H, 1.15)
      setFit(Math.max(0.4, next))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  return fit
}

export default function WrappedApp() {
  const fit = useFit()
  return (
    <MotionConfig reducedMotion="user">
      <main className="wr-stage" style={{ ['--fit' as string]: fit }}>
        <div className="wr-fit">
          <StoryPlayer />
        </div>
        <p className="wr-hint">Tap the right side to continue, the left to go back. Hold to pause.</p>
      </main>
    </MotionConfig>
  )
}
