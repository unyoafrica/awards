/** Small line icons drawn on a 20px grid with round caps, to sit with the rounded strokes of the Qart wordmark. */
const PATHS = {
  check: 'M5.5 10.5l3 3 6-7',
  clock: 'M10 6v4.5l3 1.8',
  alert: 'M10 6v5M10 14h.01',
  cross: 'M7 7l6 6M13 7l-6 6',
  copy: 'M7.5 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h5.5A1.5 1.5 0 0 1 16 5.5V11a1.5 1.5 0 0 1-1.5 1.5h-2M5.5 7.5H11A1.5 1.5 0 0 1 12.5 9v5.5A1.5 1.5 0 0 1 11 16H5.5A1.5 1.5 0 0 1 4 14.5V9a1.5 1.5 0 0 1 1.5-1.5z',
  draft: 'M6 14l1-3 6.5-6.5 2 2L9 13l-3 1z',
  shield: 'M10 3.5l5.5 2v4c0 3.5-2.3 6-5.5 7-3.2-1-5.5-3.5-5.5-7v-4l5.5-2zM7.5 10l1.8 1.8L12.8 8.3',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 20, ring = false }: { name: IconName; size?: number; ring?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
      {ring && <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth="1.5" />}
      <path d={PATHS[name]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
