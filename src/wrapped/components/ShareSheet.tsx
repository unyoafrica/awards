import { type ReactNode, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, DownloadSimple, ShareFat, X } from '@phosphor-icons/react'
import shareCoin from '../assets/share-coin.webp'
import { QartLogo } from './QartLogo'
import { contourA } from './contourPaths'
import { logoPaths } from './logoPaths'
import { EASE_OUT, SPRING_UI } from '../motion'
import { store } from '../data'

interface ShareSheetProps {
  open: boolean
  onClose: () => void
}

type Status = 'idle' | 'busy' | 'done'

export function ShareSheet({ open, onClose }: ShareSheetProps) {
  const reduce = useReducedMotion()
  const closeRef = useRef<HTMLButtonElement>(null)
  const [shareStatus, setShareStatus] = useState<Status>('idle')
  const [saveStatus, setSaveStatus] = useState<Status>('idle')

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus({ preventScroll: true })
    return () => previous?.focus?.({ preventScroll: true })
  }, [open])

  useEffect(() => {
    if (shareStatus !== 'done' && saveStatus !== 'done') return
    const t = window.setTimeout(() => {
      setShareStatus('idle')
      setSaveStatus('idle')
    }, 1800)
    return () => window.clearTimeout(t)
  }, [shareStatus, saveStatus])

  async function share() {
    setShareStatus('busy')
    const data = { title: 'QART Wrapped 2026', text: `Look how we grew. Thank you for being part of ${store.name}.`, url: location.href }
    try {
      if (navigator.share) await navigator.share(data)
      else await navigator.clipboard.writeText(`${data.text} ${data.url}`)
      setShareStatus('done')
    } catch {
      setShareStatus('idle')
    }
  }

  async function download() {
    setSaveStatus('busy')
    try {
      const blob = await renderCard()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'qart-wrapped-2026.png'
      a.click()
      URL.revokeObjectURL(url)
      setSaveStatus('done')
    } catch {
      setSaveStatus('idle')
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="wr-sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wr-sheet-title"
          onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation()
              onClose()
            }
          }}
        >
          <motion.div
            className="wr-sheet__scrim"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: EASE_OUT } }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
          />
          <motion.div
            className="wr-sheet__panel"
            initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(28px) scale(0.96)' }}
            animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
            exit={{ opacity: 0, transform: reduce ? 'none' : 'translateY(12px) scale(0.98)', transition: { duration: 0.18, ease: EASE_OUT } }}
            transition={SPRING_UI}
          >
            <div className="wr-sheet__head">
              <div>
                <p id="wr-sheet-title" className="wr-sheet__title">
                  Share your story
                </p>
                <p className="wr-sheet__sub">Let your customers know about you</p>
              </div>
              <button ref={closeRef} type="button" className="wr-icon-btn wr-sheet__close" onClick={onClose} aria-label="Close">
                <X size={16} weight="bold" />
              </button>
            </div>

            <ShareCard />

            <div className="wr-sheet__actions">
              <button type="button" className="wr-sheet__btn" onClick={share} disabled={shareStatus === 'busy'}>
                <MorphLabel
                  state={shareStatus === 'done' ? 'done' : 'idle'}
                  idle={<>Share <ShareFat size={16} weight="fill" /></>}
                  done={<>Shared <Check size={16} weight="bold" /></>}
                />
              </button>
              <button type="button" className="wr-sheet__btn wr-sheet__btn--primary" onClick={download} disabled={saveStatus === 'busy'}>
                <MorphLabel
                  state={saveStatus === 'done' ? 'done' : 'idle'}
                  idle={<>Download <DownloadSimple size={16} weight="bold" /></>}
                  done={<>Saved <Check size={16} weight="bold" /></>}
                />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Swaps a button label with a short blur crossfade, so the two states read as one change. */
function MorphLabel({ state, idle, done }: { state: 'idle' | 'done'; idle: ReactNode; done: ReactNode }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={state}
        className="wr-sheet__label"
        initial={{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(6px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)', transform: 'translateY(0px)' }}
        exit={{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(-6px)' }}
        transition={{ duration: 0.22, ease: EASE_OUT }}
      >
        {state === 'done' ? done : idle}
      </motion.span>
    </AnimatePresence>
  )
}

function ShareCard() {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="wr-card"
      initial={reduce ? false : { opacity: 0, transform: 'scale(0.97)' }}
      animate={{ opacity: 1, transform: 'scale(1)' }}
      transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.08 }}
    >
      <svg
        className="wr-contour"
        width={811}
        height={959.5}
        viewBox={contourA.viewBox}
        fill="none"
        aria-hidden
        style={{ left: 145 - 405.5, top: 241.5 - 479.75, rotate: '27.16deg' }}
      >
        {contourA.paths.map((d, i) => (
          <path key={i} d={d} stroke="#1B6850" strokeOpacity={0.1} strokeWidth={contourA.strokeWidth} />
        ))}
      </svg>
      <div className="wr-card__top">
        <QartLogo width={74} />
        <span className="wr-eyebrow">WRAPPED ‘26</span>
      </div>
      <div className="wr-card__copy">
        <div>
          <p className="wr-card__title">Look how</p>
          <p className="wr-card__accent">we grew.</p>
        </div>
        <p className="wr-card__thanks">Thank you for being part of {store.name}.</p>
      </div>
      <motion.img
        className="wr-card__coin"
        src={shareCoin}
        alt=""
        initial={reduce ? false : { transform: 'translate(-50%, 40px)' }}
        animate={{ transform: 'translate(-50%, 0px)' }}
        transition={{ type: 'spring', duration: 0.9, bounce: 0.2, delay: 0.15 }}
        style={{ translate: 'none' }}
      />
    </motion.div>
  )
}

/** Draws the share card to a 3x PNG with the page's own fonts and artwork. */
async function renderCard(): Promise<Blob> {
  const scale = 3
  const W = 290
  const H = 483
  const canvas = document.createElement('canvas')
  canvas.width = W * scale
  canvas.height = H * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.scale(scale, scale)
  await document.fonts.ready

  ctx.save()
  roundRect(ctx, 0, 0, W, H, 20)
  ctx.clip()
  ctx.fillStyle = '#031a12'
  ctx.fillRect(0, 0, W, H)

  // Contours
  ctx.save()
  ctx.translate(145, 241.5)
  ctx.rotate((27.16 * Math.PI) / 180)
  ctx.translate(-405.5, -479.75)
  ctx.strokeStyle = 'rgba(27,104,80,0.1)'
  ctx.lineWidth = contourA.strokeWidth
  for (const d of contourA.paths) ctx.stroke(new Path2D(d))
  ctx.restore()

  // Coin stack
  const coin = await loadImage(shareCoin)
  const cw = 290.4
  const ch = 435.6
  ctx.drawImage(coin, (W - cw) / 2, H + 122.55 - ch, cw, ch)

  // Logo and label
  ctx.save()
  ctx.translate(12, 16 + (16.68 - 15.43) / 2)
  ctx.fillStyle = '#fefbf6'
  for (const d of logoPaths) ctx.fill(new Path2D(d))
  ctx.restore()
  ctx.fillStyle = '#ffffff'
  ctx.font = '500 11px "Geist Variable"'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  ctx.fillText('WRAPPED ‘26', 278, 24.5)

  // Copy
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.font = '600 32px "Geist Variable"'
  ctx.letterSpacing = '-2.4px'
  ctx.fillText('Look how', 12, 84)
  ctx.font = 'italic 400 32px Gelasio'
  ctx.letterSpacing = '-1.28px'
  ctx.fillStyle = '#ffd167'
  ctx.fillText('we grew.', 12, 114)
  ctx.font = '500 14px "Geist Variable"'
  ctx.letterSpacing = '-0.5px'
  ctx.fillStyle = '#ffffff'
  ctx.fillText(`Thank you for being part of ${store.name}.`, 12, 146)
  ctx.restore()

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Export failed'))), 'image/png'),
  )
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}
