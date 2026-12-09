import { useState } from 'react'

/**
 * A negative animation-delay that pins a looping CSS animation to the page clock.
 * Two copies of the same loop, mounted at different moments, then sit at the same
 * phase, so one screen can replace another without the drift or ticks jumping.
 */
export function usePhase(period: number, offset = 0) {
  const [delay] = useState(() => `${offset - ((performance.now() / 1000) % period)}s`)
  return delay
}
