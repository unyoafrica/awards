import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowClockwise, CaretLeft, CaretRight, Pause, Play, ShareFat, X } from '@phosphor-icons/react'
import { slides, CHAPTERS } from '../slides'
import { themes, themeVars } from '../themes'
import { Backdrop } from './Backdrop'
import { QartLogo } from './QartLogo'
import { ShareSheet } from './ShareSheet'
import { EASE_OUT, SPRING_UI } from '../motion'
import { store } from '../data'

const HOLD_MS = 220
const SWIPE_PX = 44

/** `?slide=4` opens the story on the fourth slide, so a single slide can be linked to. */
function initialIndex() {
  const n = Number(new URLSearchParams(window.location.search).get('slide'))
  return Number.isInteger(n) && n >= 1 ? Math.min(n, slides.length) - 1 : 0
}

export function StoryPlayer() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(initialIndex)
  const [dir, setDir] = useState<1 | -1>(1)
  const [visit, setVisit] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [holding, setHolding] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [closed, setClosed] = useState(false)
  const [hidden, setHidden] = useState(false)

  const slide = slides[index]
  const theme = themes[slide.theme]
  const last = index === slides.length - 1
  const paused = !playing || holding || sheetOpen || hidden || closed

  const go = useCallback((to: number) => {
    setIndex((current) => {
      const next = Math.max(0, Math.min(slides.length - 1, to))
      if (next === current) return current
      setDir(next > current ? 1 : -1)
      setVisit((v) => v + 1)
      return next
    })
  }, [])

  const next = useCallback(() => {
    if (index === slides.length - 1) {
      setPlaying(false)
      setSheetOpen(true)
      return
    }
    go(index + 1)
  }, [go, index])

  const prev = useCallback(() => go(index - 1), [go, index])
  const replay = useCallback(() => setVisit((v) => v + 1), [])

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
    const rect = e.currentTarget.getBoundingClientRect()
    if ((e.clientX - rect.left) / rect.width < 0.3) prev()
    else next()
  }

  function onPointerCancel() {
    if (press.current) window.clearTimeout(press.current.timer)
    press.current = null
    setHolding(false)
  }

  const SlideComponent = slide.Component

  return (
    <div className="wr-device" style={themeVars(theme)} data-holding={holding}>
      <Backdrop theme={theme} themeKey={slide.theme} />

      <div
        className="wr-viewport"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onContextMenu={(e) => e.preventDefault()}
        aria-hidden={sheetOpen || closed}
      >
        <AnimatePresence initial={false} custom={dir}>
          <motion.section
            key={`${slide.id}-${visit}`}
            className="wr-slide"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}: ${slide.label}`}
            custom={dir}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25, ease: EASE_OUT } }}
            exit={{
              opacity: 0,
              filter: reduce ? 'none' : 'blur(4px)',
              transform: reduce ? 'none' : `translateY(${dir * -14}px)`,
              transition: { duration: 0.22, ease: EASE_OUT },
            }}
          >
            <SlideComponent onReplay={replay} visit={visit} />
          </motion.section>
        </AnimatePresence>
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
            <button type="button" className="wr-icon-btn wr-icon-btn--bottom" onClick={prev} disabled={index === 0} aria-label="Previous">
              <CaretLeft size={16} weight="bold" />
            </button>
            <button type="button" className="wr-icon-btn wr-icon-btn--bottom" onClick={next} aria-label={last ? 'Finish and share' : 'Next'}>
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
                setVisit((v) => v + 1)
                setIndex(0)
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

interface ProgressBarProps {
  chapter: number
  index: number
  paused: boolean
  playing: boolean
  runKey: string
  onDone: () => void
}

/**
 * Eight segments, one per chapter. The current segment fills slide by slide. While autoplay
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
