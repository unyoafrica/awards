/**
 * The Qart Basket: the brand's forward-leaning, round-shouldered stepped shape, used as a band.
 * The guidelines treat it as a framing device, so documents use it once, quietly, at the foot of the header.
 * It is decorative: hidden from assistive technology, scaled with its container and never distorted.
 */
export function QartBasket({ teeth = 4, className }: { teeth?: number; className?: string }) {
  // One tooth per 300 units: it rises gently to the right, rounds over its shoulder and drops straight down,
  // the same proportions as the basket on the guidelines' "Overview" page.
  const w = 300
  const top = 2
  const foot = 62
  const h = 84
  const r = 18
  let d = `M0 ${h} L0 ${foot}`
  for (let i = 0; i < teeth; i++) {
    const right = (i + 1) * w
    d += ` L${right - r * 1.6} ${top + 3} Q${right} ${top - 3} ${right} ${top + r}`
    d += ` L${right} ${foot}`
  }
  d += ` L${teeth * w} ${h} Z`
  return (
    <svg className={className} viewBox={`0 0 ${teeth * w} ${h}`} aria-hidden="true" focusable="false">
      <path d={d} fill="currentColor" />
    </svg>
  )
}
