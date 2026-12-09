import { useId, useLayoutEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { Personality } from '../personality'
import { QartLogo } from './QartLogo'
import { SPRING_POP } from '../motion'

// The sticker is drawn in a 300 unit box and shown at SIZE px.
const SIZE = 280
const UNIT = 300
const C = UNIT / 2

/** Scalloped outline: twelve round lobes around a circle, sampled finely so it stays smooth. */
function scallop(scale = 1, lobes = 12, ring = 106, lobe = 40, steps = 720) {
  const pts: string[] = []
  for (let s = 0; s < steps; s++) {
    const phi = (s / steps) * Math.PI * 2
    const ux = Math.cos(phi)
    const uy = Math.sin(phi)
    let r = 0
    for (let k = 0; k < lobes; k++) {
      const theta = (k / lobes) * Math.PI * 2 - Math.PI / 2
      const dot = ux * Math.cos(theta) * ring + uy * Math.sin(theta) * ring
      const disc = dot * dot - ring * ring + lobe * lobe
      if (disc >= 0) r = Math.max(r, dot + Math.sqrt(disc))
    }
    pts.push(`${((C + ux * r) * scale).toFixed(2)} ${((C + uy * r) * scale).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}

const OUTLINE = scallop()
const OUTLINE_PX = scallop(SIZE / UNIT)

/** The badge waits this long, so it lands after the question has settled at the top. */
const DELAY = 0.15

/** Layers stacked behind the face give the sticker a real edge when it turns. */
const EDGE_LAYERS = 12

const PETALS = Array.from({ length: 18 }, (_, i) => {
  const L = i % 2 ? 72 : 84
  const d = `M ${C} ${C - 16} C ${C + 8} ${C - 40}, ${C + 7} ${C - L + 18}, ${C} ${C - L} C ${C - 7} ${C - L + 18}, ${C - 8} ${C - 40}, ${C} ${C - 16} Z`
  return { d, angle: i * 20 }
})

const RING_R = 96
const RING_MAX = 248 // Longest each copy of the ring text may run, in units of arc.

/**
 * The personality sticker, after the reference: a scalloped badge with its line running
 * around the ring and a smiling flower in the middle. It is built as a real 3D object:
 * a thick body with an edge and a back, and the ring, flower and face lifted to different
 * depths, so they shift against each other as it turns.
 *
 * It flips in like a coin and lands, then floats. With a mouse it tilts toward the
 * pointer on springs, and a highlight follows the tilt.
 */
export function PersonalityBadge({ p }: { p: Personality }) {
  const reduce = useReducedMotion()
  const id = useId().replace(/:/g, '')
  const ringText = `YUP, I’M ${p.article.toUpperCase()} ${p.name.toUpperCase()}!`

  // Pointer tilt, after the Motion Primitives tilt: position to rotation, through springs.
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const spring = { stiffness: 160, damping: 18, mass: 0.6 }
  const sx = useSpring(px, spring)
  const sy = useSpring(py, spring)
  const tiltY = useTransform(sx, [-0.5, 0.5], [-24, 24])
  const tiltX = useTransform(sy, [-0.5, 0.5], [18, -18])
  const gx = useTransform(sx, [-0.5, 0.5], [70, 30])
  const gy = useTransform(sy, [-0.5, 0.5], [70, 20])
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.22), rgba(255,255,255,0) 58%)`

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width - 0.5)
    py.set((e.clientY - r.top) / r.height - 0.5)
  }

  function onPointerLeave() {
    px.set(0)
    py.set(0)
  }

  const colors = {
    '--pb-fill': p.badge.fill,
    '--pb-text': p.badge.text,
    '--pb-petals': p.badge.petals,
    '--pb-ink': p.badge.ink,
    '--pb-tongue': p.badge.tongue,
    width: SIZE,
    height: SIZE,
  } as CSSProperties

  return (
    <div
      className="pb-stage"
      style={colors}
      data-still={reduce || undefined}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      role="img"
      aria-label={`A badge that reads: Yup, I’m ${p.article} ${p.name}!`}
    >
      <motion.div
        className="pb-shadow"
        initial={reduce ? false : { opacity: 0, transform: 'scale(0.3)' }}
        animate={{ opacity: 1, transform: 'scale(1)' }}
        transition={{ duration: 1.1, ease: [0.23, 1, 0.32, 1], delay: DELAY + 0.2 }}
      />

      {/* Opacity lives outside the 3D layers: on them it would flatten the depth. */}
      <motion.div className="pb-fade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, delay: DELAY }}>
      <motion.div className="pb-3d pb-tilt" style={{ rotateX: tiltX, rotateY: tiltY }}>
        <motion.div
          className="pb-3d pb-flip"
          initial={reduce ? false : { rotateY: -540, rotateX: 28, scale: 0.55, y: -46 }}
          animate={{ rotateY: 0, rotateX: 0, scale: 1, y: 0 }}
          transition={{
            // A coin spun into the air: one and a half turns, landing with a little give.
            rotateY: { type: 'spring', duration: 1.7, bounce: 0.22, delay: DELAY },
            rotateX: { type: 'spring', duration: 1.4, bounce: 0.3, delay: DELAY },
            scale: { type: 'spring', duration: 1, bounce: 0.35, delay: DELAY },
            y: { type: 'spring', duration: 1.1, bounce: 0.4, delay: DELAY },
          }}
        >
          <div className="pb-3d pb-float">
            {Array.from({ length: EDGE_LAYERS }, (_, i) => (
              <svg key={i} className="pb-layer pb-edge" viewBox={`0 0 ${UNIT} ${UNIT}`} style={{ transform: `translateZ(${-(i + 1)}px)` }} aria-hidden>
                <path d={OUTLINE} />
              </svg>
            ))}

            {/* The back, seen mid-flip. */}
            <div className="pb-layer pb-back" style={{ transform: `translateZ(${-(EDGE_LAYERS + 1)}px) rotateY(180deg)` }} aria-hidden>
              <svg className="pb-back__shape" viewBox={`0 0 ${UNIT} ${UNIT}`}>
                <path d={OUTLINE} />
              </svg>
              <div className="pb-back__mark">
                <QartLogo width={118} />
                <span>WRAPPED ‘26</span>
              </div>
            </div>

            <svg className="pb-layer pb-face pb-base" viewBox={`0 0 ${UNIT} ${UNIT}`} aria-hidden>
              <path d={OUTLINE} />
            </svg>

            <div className="pb-layer pb-face pb-sheen" style={{ clipPath: `path('${OUTLINE_PX}')`, transform: 'translateZ(1px)' }} aria-hidden>
              <motion.div className="pb-glare" style={{ background: glare }} />
              <div className="pb-sweep" />
            </div>

            <Ring id={id} text={ringText} />

            <motion.svg
              className="pb-layer pb-face pb-petals"
              viewBox={`0 0 ${UNIT} ${UNIT}`}
              initial={reduce ? false : { transform: 'translateZ(12px) scale(0.35) rotate(-70deg)' }}
              animate={{ transform: 'translateZ(12px) scale(1) rotate(0deg)' }}
              transition={{ type: 'spring', duration: 1.1, bounce: 0.3, delay: DELAY + 0.55 }}
              aria-hidden
            >
              <g className="pb-petals__spin">
                {PETALS.map((petal) => (
                  <path key={petal.angle} d={petal.d} transform={`rotate(${petal.angle} ${C} ${C})`} />
                ))}
                <circle cx={C} cy={C} r={30} />
              </g>
            </motion.svg>

            <motion.svg
              className="pb-layer pb-face pb-smile"
              viewBox={`0 0 ${UNIT} ${UNIT}`}
              initial={reduce ? false : { transform: 'translateZ(20px) scale(0.4)', opacity: 0 }}
              animate={{ transform: 'translateZ(20px) scale(1)', opacity: 1 }}
              transition={{ ...SPRING_POP, delay: DELAY + 0.85 }}
              aria-hidden
            >
              <defs>
                <clipPath id={`${id}-mouth`}>
                  <path d={`M ${C - 14} ${C + 1} H ${C + 14} A 14 14 0 0 1 ${C - 14} ${C + 1} Z`} />
                </clipPath>
              </defs>
              <g className="pb-eyes">
                <ellipse cx={C - 9.5} cy={C - 9} rx={3.4} ry={4.2} />
                <ellipse cx={C + 9.5} cy={C - 9} rx={3.4} ry={4.2} />
              </g>
              <path className="pb-mouth" d={`M ${C - 14} ${C + 1} H ${C + 14} A 14 14 0 0 1 ${C - 14} ${C + 1} Z`} />
              <ellipse className="pb-tongue" cx={C + 2} cy={C + 12} rx={8.5} ry={5.5} clipPath={`url(#${id}-mouth)`} />
            </motion.svg>
          </div>
        </motion.div>
      </motion.div>
      </motion.div>
    </div>
  )
}

/** The line runs clockwise around the ring twice, so the lower copy reads upside down, as on the reference. */
function Ring({ id, text }: { id: string; text: string }) {
  const reduce = useReducedMotion()
  const top = useRef<SVGTextElement>(null)
  const bottom = useRef<SVGTextElement>(null)

  // Longer personalities get a slightly smaller ring text, so both copies always fit.
  useLayoutEffect(() => {
    let live = true
    const fit = () => {
      const a = top.current
      const b = bottom.current
      if (!a || !b || !live) return
      a.setAttribute('font-size', '22')
      const size = Math.min(22, (22 * RING_MAX) / Math.max(1, a.getComputedTextLength()))
      a.setAttribute('font-size', size.toFixed(2))
      b.setAttribute('font-size', size.toFixed(2))
    }
    fit()
    document.fonts?.ready.then(fit)
    return () => {
      live = false
    }
  }, [text])

  const path = `M ${C - RING_R} ${C} A ${RING_R} ${RING_R} 0 1 1 ${C + RING_R} ${C} A ${RING_R} ${RING_R} 0 1 1 ${C - RING_R} ${C}`

  return (
    <motion.svg
      className="pb-layer pb-face pb-ring"
      viewBox={`0 0 ${UNIT} ${UNIT}`}
      initial={reduce ? false : { transform: 'translateZ(4px) rotate(-40deg)', opacity: 0 }}
      animate={{ transform: 'translateZ(4px) rotate(0deg)', opacity: 1 }}
      transition={{ duration: 1.2, ease: [0.23, 1, 0.32, 1], delay: DELAY + 0.35 }}
      aria-hidden
    >
      <g className="pb-ring__spin">
        <path id={`${id}-ring`} d={path} fill="none" />
        <text ref={top} textAnchor="middle" fontSize={22}>
          <textPath href={`#${id}-ring`} startOffset="25%">
            {text}
          </textPath>
        </text>
        <text ref={bottom} textAnchor="middle" fontSize={22}>
          <textPath href={`#${id}-ring`} startOffset="75%">
            {text}
          </textPath>
        </text>
        <Asterisk x={C - RING_R - 8} y={C} />
        <Asterisk x={C + RING_R + 8} y={C} />
      </g>
    </motion.svg>
  )
}

/** The small six-petal flowers that sit between the two copies of the line. */
function Asterisk({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 60, 120].map((a) => (
        <ellipse key={a} rx={2.9} ry={8.2} transform={`rotate(${a})`} />
      ))}
    </g>
  )
}
