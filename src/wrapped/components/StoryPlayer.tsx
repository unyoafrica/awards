import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react'
import { ArrowClockwise, CaretLeft, CaretRight, Pause, Play, ShareFat, X } from '@phosphor-icons/react'
import { slides, CHAPTERS } from '../slides'
import type { SlideDef } from '../slides/types'
import { themes, themeVars } from '../themes'
import { chromeTiming, layerVariants, type Change, type TransitionKind } from '../transitions'
import { AskHeading } from './AskHeading'
import { Backdrop } from './Backdrop'
import { QartLogo } from './QartLogo'
import { ShareSheet } from './ShareSheet'
import { EASE_OUT, SPRING_UI } from '../motion'
import { store } from '../data'

const HOLD_MS = 220
const SWIPE_PX = 44
const FRAME_W = 390

/** Where a transition opens from when it was not started by a tap: the middle, or a button. */
const CENTER = { x: 195, y: 422 }
const PREV_AT = { x: 306, y: 805 }
const NEXT_AT = { x: 354, y: 805 }

/** How long the answer waits for its question to finish moving up. */
const ANSWER_WAIT_MS = 340

interface Nav {
  index: number
  /** Bumps on every change of screen, so a screen shown again replays its entrance. */
  visit: number
  change: Change
}

const FIRST: Change = { kind: 'fade', dir: 1, ...CENTER, draw: true }

/** The latest change of screen, read by screens that are on their way out. */
const ChangeContext = createContext<Change>(FIRST)

/** `?slide=4` opens the story on the fourth slide, so a single slide can be linked to. */
function initialIndex() {
  const n = Number(new URLSearchParams(window.location.search).get('slide'))
  return Number.isInteger(n) && n >= 1 ? Math.min(n, slides.length) - 1 : 0
}

export function StoryPlayer() {
  const reduce = useReducedMotion()
  const [nav, setNav] = useState<Nav>(() => ({ index: initialIndex(), visit: 0, change: FIRST }))
  const { index, visit, change } = nav
  const origin = useRef(CENTER)
  const [playing, setPlaying] = useState(false)
  const [holding, setHolding] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [closed, setClosed] = useState(false)
  const [hidden, setHidden] = useState(false)

  const slide = slides[index]
  const theme = themes[slide.theme]
  const last = index === slides.length - 1
  const paused = !playing || holding || sheetOpen || hidden || closed

  /**
   * Moves to another screen and picks how it arrives. A question hands over to its own
   * answer by moving its words; otherwise the screen being entered (or, going back, the
   * screen being left) names its transition, so back always plays forward in reverse.
   */
  const go = useCallback(
    (to: number) => {
      const at = origin.current
      setNav((cur) => {
        const target = Math.max(0, Math.min(slides.length - 1, to))
        if (target === cur.index) return cur
        const from = slides[cur.index]
        const dest = slides[target]
        const dir = target > cur.index ? 1 : -1
        let kind: TransitionKind = dir > 0 ? dest.enter : from.enter
        if (reduce || Math.abs(target - cur.index) > 1) kind = 'fade'
        if (kind === 'morph' && (!from.ask || from.ask !== dest.ask)) kind = 'fade'
        const draw = !reduce && kind !== 'morph' && from.theme !== dest.theme
        return { index: target, visit: cur.visit + 1, change: { kind, dir, x: at.x, y: at.y, draw } }
      })
    },
    [reduce],
  )

  const next = useCallback(() => {
    if (index === slides.length - 1) {
      setPlaying(false)
      setSheetOpen(true)
      return
    }
    go(index + 1)
  }, [go, index])

  const prev = useCallback(() => go(index - 1), [go, index])

  const replay = useCallback(() => {
    setNav((cur) => ({ ...cur, visit: cur.visit + 1, change: { kind: 'fade', dir: 1, ...CENTER, draw: false } }))
  }, [])

  // A question screen shows its answer on its own once it has been read, even with
  // autoplay off. Coming back to a question leaves it on screen.
  const reveal = slide.askSize === 'big' && change.dir > 0 && !playing && !holding && !sheetOpen && !hidden && !closed
  useEffect(() => {
    if (!reveal) return
    const timer = window.setTimeout(() => {
      origin.current = CENTER
      go(index + 1)
    }, slide.duration * 1000)
    return () => window.clearTimeout(timer)
  }, [reveal, go, index, visit, slide.duration])

  // Pause the story while the tab is in the background.
  useEffect(() => {
    const onVis = () => setHidden(document.visibilityState === 'hidden')
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.meta)
  }, [theme.meta])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sheetOpen || closed || e.metaKey || e.ctrlKey || e.altKey) return
      origin.current = CENTER
      if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
      else if (e.key === ' ' || e.key === 'k') {
        if ((e.target as HTMLElement).closest('button')) return
        e.preventDefault()
        setPlaying((p) => !p)
      } else return
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, sheetOpen, closed])

  // Tap left to go back, tap right to continue, hold to pause, swipe to move.
  const press = useRef<{ x: number; y: number; timer: number; held: boolean } | null>(null)

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || press.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const timer = window.setTimeout(() => {
      if (press.current) press.current.held = true
      setHolding(true)
    }, HOLD_MS)
    press.current = { x: e.clientX, y: e.clientY, timer, held: false }
  }

  function onPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    const p = press.current
    if (!p) return
    press.current = null
    window.clearTimeout(p.timer)
    setHolding(false)
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    const rect = e.currentTarget.getBoundingClientRect()
    const scale = rect.width / FRAME_W
    origin.current = { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale }
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next()
      else prev()
      return
    }
    if (dy < -SWIPE_PX * 1.2) {
      next()
      return
    }
    if (p.held) return
    if ((e.clientX - rect.left) / rect.width < 0.3) prev()
    else next()
  }

  function onPointerCancel() {
    if (press.current) window.clearTimeout(press.current.timer)
    press.current = null
    setHolding(false)
  }

  return (
    <div className="wr-device" style={{ ...themeVars(theme), ...chromeTiming(change) }} data-holding={holding}>
      <div
        className="wr-viewport"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onContextMenu={(e) => e.preventDefault()}
        aria-hidden={sheetOpen || closed}
      >
        <ChangeContext.Provider value={change}>
          <AnimatePresence initial={false} custom={change}>
            <Screen key={`${slide.id}-${visit}`} slide={slide} index={index} visit={visit} change={change} onReplay={replay} />
          </AnimatePresence>
        </ChangeContext.Provider>
      </div>

      <header className="wr-chrome wr-chrome--top" data-dim={holding}>
        {slide.chapter > 0 && (
          <ProgressBar chapter={slide.chapter} index={index} paused={paused} playing={playing} runKey={`${index}-${visit}`} onDone={next} />
        )}
        <div className="wr-head">
          {slide.header === 'store' ? (
            <span className="wr-store">{store.name.toUpperCase()}</span>
          ) : (
            <div className="wr-brand">
              <QartLogo width={74} />
              <span className="wr-eyebrow">WRAPPED ‘26</span>
            </div>
          )}
          <div className="wr-actions">
            <button
              type="button"
              className="wr-icon-btn"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause story' : 'Play story'}
              aria-pressed={playing}
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={playing ? 'pause' : 'play'}
                  style={{ display: 'grid' }}
                  initial={{ opacity: 0, scale: 0.6, filter: 'blur(3px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.6, filter: 'blur(3px)' }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                >
                  {playing ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}
                </motion.span>
              </AnimatePresence>
            </button>
            <button type="button" className="wr-icon-btn" onClick={() => setClosed(true)} aria-label="Close Wrapped">
              <X size={16} weight="bold" />
            </button>
          </div>
        </div>
      </header>

      <footer className="wr-chrome wr-chrome--bottom" data-dim={holding}>
        <motion.div
          key={`rule-${visit}`}
          className="wr-rule"
          initial={reduce ? false : { transform: 'scaleX(0.2)', opacity: 0 }}
          animate={{ transform: 'scaleX(1)', opacity: 1 }}
          transition={{ duration: 0.8, ease: EASE_OUT }}
        />
        <div className="wr-foot">
          <AnimatePresence mode="popLayout" initial={false}>
            {slide.footer === 'share' && (
              <motion.button
                key="share"
                type="button"
                className="wr-pill"
                onClick={() => setSheetOpen(true)}
                initial={{ opacity: 0, transform: 'translateY(6px) scale(0.96)' }}
                animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
                exit={{ opacity: 0, transform: 'translateY(4px) scale(0.96)', transition: { duration: 0.16 } }}
                transition={SPRING_UI}
              >
                Share this story
                <ShareFat size={16} weight="fill" />
              </motion.button>
            )}
            {slide.footer === 'swipe' && (
              <motion.span
                key="swipe"
                className="wr-swipe"
                initial={{ opacity: 0 }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, y: [0, -3, 0] }}
                exit={{ opacity: 0, transition: { duration: 0.16 } }}
                transition={{ opacity: { duration: 0.3 }, y: { duration: 1.8, ease: 'easeInOut', repeat: Infinity, delay: 1.5 } }}
              >
                SWIPE UP
              </motion.span>
            )}
          </AnimatePresence>
          <div className="wr-actions" style={{ marginLeft: 'auto' }}>
            <button
              type="button"
              className="wr-icon-btn wr-icon-btn--bottom"
              onClick={() => {
                origin.current = PREV_AT
                prev()
              }}
              disabled={index === 0}
              aria-label="Previous"
            >
              <CaretLeft size={16} weight="bold" />
            </button>
            <button
              type="button"
              className="wr-icon-btn wr-icon-btn--bottom"
              onClick={() => {
                origin.current = NEXT_AT
                next()
              }}
              aria-label={last ? 'Finish and share' : 'Next'}
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={last ? 'end' : 'next'}
                  style={{ display: 'grid' }}
                  initial={{ opacity: 0, scale: 0.6, filter: 'blur(3px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.6, filter: 'blur(3px)' }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                >
                  {last ? <ArrowClockwise size={16} weight="bold" style={{ transform: 'scaleX(-1)' }} /> : <CaretRight size={16} weight="bold" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </footer>

      <ShareSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />

      <AnimatePresence>
        {closed && (
          <motion.div
            className="wr-closed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          >
            <QartLogo width={110} animate />
            <p className="wr-closed__title">
              Your year,
              <em>wrapped.</em>
            </p>
            <button
              type="button"
              className="wr-pill"
              autoFocus
              onClick={() => {
                setClosed(false)
                setSheetOpen(false)
                setNav((cur) => ({ index: 0, visit: cur.visit + 1, change: FIRST }))
              }}
            >
              Watch again
              <Play size={14} weight="fill" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {`Slide ${index + 1} of ${slides.length}. ${slide.label}`}
      </p>
    </div>
  )
}

interface ScreenProps {
  slide: SlideDef
  index: number
  visit: number
  change: Change
  onReplay: () => void
}

/**
 * One screen of the story. It carries its own colours and backdrop so that every
 * transition moves, clips or turns the whole screen as one piece.
 */
function Screen({ slide, index, visit, change, onReplay }: ScreenProps) {
  const present = useIsPresent()
  const latest = useContext(ChangeContext)
  const morphIn = change.kind === 'morph'
  const morphOut = !present && latest.kind === 'morph' && latest.dir < 0
  const size = slide.askSize ?? 'small'
  const { Component, Scenery } = slide

  return (
    <motion.section
      className="wr-slide wr-layer"
      style={themeVars(themes[slide.theme])}
      data-morph-out={morphOut || undefined}
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${slides.length}: ${slide.label}`}
      custom={change}
      variants={layerVariants}
      initial="enter"
      animate="center"
      exit="exit"
    >
      <Backdrop theme={themes[slide.theme]} draw={change.draw} />
      {Scenery && <Scenery />}
      {Component && (
        <Deferred ms={morphIn && change.dir > 0 ? ANSWER_WAIT_MS : 0}>
          <Component onReplay={onReplay} visit={visit} />
        </Deferred>
      )}
      {slide.ask && <AskHeading ask={slide.ask} size={size} from={morphIn ? (size === 'big' ? 'small' : 'big') : null} />}
    </motion.section>
  )
}

/** Holds content back for a moment, so the answer arrives once the question has moved. */
function Deferred({ ms, children }: { ms: number; children: ReactNode }) {
  const [ready, setReady] = useState(ms <= 0)
  useEffect(() => {
    if (ms <= 0) return
    const timer = window.setTimeout(() => setReady(true), ms)
    return () => window.clearTimeout(timer)
  }, [ms])
  return ready ? children : null
}

interface ProgressBarProps {
  chapter: number
  index: number
  paused: boolean
  playing: boolean
  runKey: string
  onDone: () => void
}

/**
 * One segment per section of the story. The current segment fills slide by slide. While autoplay
 * is on, the fill itself is the timer: a CSS animation whose end advances the story, so
 * holding or pausing simply pauses the animation.
 */
function ProgressBar({ chapter, index, paused, playing, runKey, onDone }: ProgressBarProps) {
  const inChapter = slides.filter((s) => s.chapter === chapter)
  const k = inChapter.indexOf(slides[index])
  const n = inChapter.length
  const duration = slides[index].duration

  return (
    <div className="wr-progress" role="progressbar" aria-label="Story progress" aria-valuemin={1} aria-valuemax={CHAPTERS} aria-valuenow={chapter}>
      {Array.from({ length: CHAPTERS }, (_, i) => {
        const c = i + 1
        if (c !== chapter) {
          return (
            <span key={c} className="wr-progress__seg">
              <span className="wr-progress__fill" style={{ ['--to' as string]: c < chapter ? 1 : 0 }} />
            </span>
          )
        }
        return (
          <span key={c} className="wr-progress__seg">
            <span
              key={playing ? runKey : 'static'}
              className="wr-progress__fill"
              data-running={playing}
              data-paused={paused}
              style={{
                ['--from' as string]: k / n,
                ['--to' as string]: (k + 1) / n,
                ['--dur' as string]: `${duration}s`,
              }}
              onAnimationEnd={playing ? onDone : undefined}
            />
          </span>
        )
      })}
    </div>
  )
}
