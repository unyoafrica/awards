// Every colour here is read from the Figma frames (fills, strokes and button states).
// A slide picks a theme by name; the player turns the theme into CSS custom properties,
// so chrome, contours and content all cross-fade together when the theme changes.

export type ContourLayout = 'forest' | 'sun' | 'mint' | 'forestMint'

export interface Theme {
  bg: string
  fg: string
  /** Secondary text, e.g. the "74 of your 212 orders" line. */
  muted: string
  /** Border of the play and close buttons in the header. */
  ctrlTop: string
  /** Border of the previous and next buttons in the footer. */
  ctrlBottom: string
  shareBg: string
  shareFg: string
  progress: string
  progressTrack: string
  /** Topographic contour lines, or a dot grid on the charcoal slides. */
  backdrop:
    | { kind: 'contour'; layout: ContourLayout; color: string; colorB?: string; opacity: number }
    | { kind: 'dots' }
    | { kind: 'none' }
  /** Browser chrome colour while this theme is on screen. */
  meta: string
  /** Highlight for the italic serif line, where it differs from the text colour. */
  accent?: string
}

export const themes = {
  forest: {
    bg: '#031912',
    fg: '#ffffff',
    muted: 'rgba(255,255,255,0.72)',
    ctrlTop: '#ffffff',
    ctrlBottom: '#ffffff',
    shareBg: '#ffffff',
    shareFg: '#222222',
    progress: '#ffffff',
    progressTrack: 'rgba(255,255,255,0.18)',
    backdrop: { kind: 'contour', layout: 'forest', color: '#1B6850', colorB: '#0E4332', opacity: 0.1 },
    meta: '#031912',
  },
  forestMint: {
    bg: '#031912',
    fg: '#c4ebac',
    muted: '#86c1ae',
    ctrlTop: '#c4ebac',
    ctrlBottom: '#c4ebac',
    shareBg: '#c4ebac',
    shareFg: '#222222',
    progress: '#c4ebac',
    progressTrack: 'rgba(196,235,172,0.18)',
    backdrop: { kind: 'contour', layout: 'forestMint', color: '#1B6850', colorB: '#0E4332', opacity: 0.1 },
    meta: '#031912',
  },
  sun: {
    bg: '#fbd46b',
    fg: '#2b1b00',
    muted: 'rgba(43,27,0,0.72)',
    ctrlTop: 'rgba(43,27,0,0.6)',
    ctrlBottom: '#2b1b00',
    shareBg: '#2b1b00',
    shareFg: '#fbd46b',
    progress: '#2b1b00',
    progressTrack: 'rgba(43,27,0,0.16)',
    backdrop: { kind: 'contour', layout: 'sun', color: '#EBB64C', colorB: '#EDB950', opacity: 0.25 },
    meta: '#fbd46b',
  },
  mint: {
    bg: '#c4ebac',
    fg: '#031a12',
    muted: 'rgba(3,26,18,0.72)',
    ctrlTop: '#82a276',
    ctrlBottom: '#031a12',
    shareBg: '#031a12',
    shareFg: '#c4ebac',
    progress: '#031a12',
    progressTrack: 'rgba(3,26,18,0.14)',
    backdrop: { kind: 'contour', layout: 'mint', color: '#8BC793', colorB: '#8EC894', opacity: 0.2 },
    meta: '#c4ebac',
  },
  cream: {
    bg: '#ffecb4',
    fg: '#2b1b00',
    muted: 'rgba(43,27,0,0.72)',
    ctrlTop: 'rgba(43,27,0,0.4)',
    ctrlBottom: '#2b1b00',
    shareBg: '#2b1b00',
    shareFg: '#ffecb4',
    progress: '#2b1b00',
    progressTrack: 'rgba(43,27,0,0.16)',
    backdrop: { kind: 'contour', layout: 'sun', color: '#EBB64C', opacity: 0.18 },
    meta: '#ffecb4',
  },
  paper: {
    bg: '#fff7e0',
    fg: '#2b1b00',
    muted: 'rgba(43,27,0,0.72)',
    ctrlTop: 'rgba(43,27,0,0.4)',
    ctrlBottom: '#2b1b00',
    shareBg: '#2b1b00',
    shareFg: '#fff7e0',
    progress: '#2b1b00',
    progressTrack: 'rgba(43,27,0,0.14)',
    backdrop: { kind: 'contour', layout: 'sun', color: '#F2C84B', opacity: 0.16 },
    meta: '#fff7e0',
  },
  charcoal: {
    bg: '#1e2021',
    fg: '#ffffff',
    muted: 'rgba(255,255,255,0.72)',
    ctrlTop: '#ffffff',
    ctrlBottom: '#ffffff',
    shareBg: '#ffffff',
    shareFg: '#222222',
    progress: '#ffffff',
    progressTrack: 'rgba(255,255,255,0.18)',
    backdrop: { kind: 'dots' },
    meta: '#1e2021',
  },
  lilac: {
    bg: '#a198f8',
    fg: '#04021d',
    muted: 'rgba(4,2,29,0.72)',
    ctrlTop: 'rgba(4,2,29,0.6)',
    ctrlBottom: '#04021d',
    shareBg: '#04021d',
    shareFg: '#a198f8',
    progress: '#04021d',
    progressTrack: 'rgba(4,2,29,0.14)',
    backdrop: { kind: 'contour', layout: 'sun', color: '#6E62E0', opacity: 0.12 },
    meta: '#a198f8',
  },
  // The business personality screens: deep cocoa with gold, from the personality frame.
  cocoa: {
    bg: '#2b1b00',
    fg: '#ffffff',
    muted: 'rgba(255,255,255,0.72)',
    ctrlTop: 'rgba(255,255,255,0.4)',
    ctrlBottom: '#ffffff',
    shareBg: '#ffffff',
    shareFg: '#222222',
    progress: 'rgba(255,255,255,0.8)',
    progressTrack: 'rgba(255,255,255,0.48)',
    backdrop: { kind: 'contour', layout: 'sun', color: '#654009', opacity: 0.2 },
    meta: '#2b1b00',
    accent: '#edb950',
  },
} satisfies Record<string, Theme>

export type ThemeName = keyof typeof themes

/** Contour placement per layout, measured from the Figma groups (centre point and rotation). */
export const contourLayouts: Record<ContourLayout, { a: [number, number, number]; b: [number, number, number] }> = {
  forest: { a: [111.85, 29.67, 27.16], b: [45.27, 859.43, 113.56] },
  sun: { a: [341.85, -100.33, 47.44], b: [85.27, 819.43, 113.56] },
  mint: { a: [341.85, -100.33, 93.63], b: [85.18, 819.32, 90] },
  forestMint: { a: [425.83, -54.6, 89.39], b: [143.32, 894.96, 113.56] },
}

export function themeVars(theme: Theme): Record<string, string> {
  return {
    '--bg': theme.bg,
    '--fg': theme.fg,
    '--muted': theme.muted,
    '--ctrl-top': theme.ctrlTop,
    '--ctrl-bottom': theme.ctrlBottom,
    '--share-bg': theme.shareBg,
    '--share-fg': theme.shareFg,
    '--progress': theme.progress,
    '--progress-track': theme.progressTrack,
    '--accent': theme.accent ?? theme.fg,
  }
}
